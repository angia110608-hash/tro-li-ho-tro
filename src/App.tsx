import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { MotionConfig, AnimatePresence, motion } from 'motion/react';
import { BrandScreen } from './components/BrandScreen';
import { ComplianceScreen } from './components/ComplianceScreen';
import { ContractInputScreen } from './components/ContractInputScreen';
import { Header } from './components/Header';
import { ResultsScreen } from './components/ResultsScreen';
import { DEMO_SAMPLES } from './data/demoContracts';
import type {
  AnalysisResult,
  AnalyzedDocumentSource,
  AppStep,
  ContractPageImage,
  InputTab,
} from './types/contract';
import { runOfflineRuleBasedAnalysis } from './utils/offlineFallback';

const REQUEST_TIMEOUT_MS = 35_000;

function formatFriendlyError(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    return 'Không thể kết nối đến máy chủ phân tích. Vui lòng thử lại sau ít phút.';
  }
  // Tránh hiển thị nguyên chuỗi JSON lỗi kỹ thuật ra giao diện người dùng
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    if (trimmed.includes('503') || trimmed.includes('UNAVAILABLE')) {
      return 'Dịch vụ Gemini AI đang tạm thời quá tải (503). Vui lòng thử lại hoặc dùng chế độ phân tích dự phòng.';
    }
    if (trimmed.includes('429') || trimmed.includes('RESOURCE_EXHAUSTED')) {
      return 'Hệ thống đang vượt giới hạn lượt gọi API (429). Vui lòng đợi một lát rồi thử lại.';
    }
    return 'Đã xảy ra lỗi phản hồi từ dịch vụ AI. Vui lòng thử lại hoặc dùng chế độ phân tích dự phòng.';
  }
  return trimmed;
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  });

  const [step, setStep] = useState<AppStep>('brand');
  const [hasConsent, setHasConsent] = useState(false);
  const [activeTab, setActiveTab] = useState<InputTab>('images');

  // Dữ liệu phiên chỉ lưu trong bộ nhớ tạm (RAM)
  const [pages, setPages] = useState<ContractPageImage[]>([]);
  const [rawText, setRawText] = useState('');
  const [selectedDemoId, setSelectedDemoId] = useState(DEMO_SAMPLES[0].id);

  const [analyzingTab, setAnalyzingTab] = useState<InputTab | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingTextFallback, setPendingTextFallback] = useState<{
    redactedText: string;
    title: string;
  } | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [analyzedSource, setAnalyzedSource] = useState<AnalyzedDocumentSource | null>(null);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  // Chống race condition & hủy request đang chạy khi Xóa phiên hoặc Hủy phân tích
  const abortControllerRef = useRef<AbortController | null>(null);
  const activeRequestIdRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (message: string) => {
    setStatusToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setStatusToast(null);
      toastTimerRef.current = null;
    }, 2800);
  };

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const cancelInFlightRequest = () => {
    activeRequestIdRef.current += 1;
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setAnalyzingTab(null);
  };

  const handleCancelAnalysis = () => {
    cancelInFlightRequest();
    setErrorMessage('Đã hủy yêu cầu phân tích theo yêu cầu của bạn.');
  };

  const handleResetSession = () => {
    // Hủy mọi request AI đang chạy ngầm để tránh ghi đè ngược vào phiên mới
    cancelInFlightRequest();
    try {
      sessionStorage.clear();
    } catch {
      // Ignore storage access errors
    }
    setPages([]);
    setRawText('');
    setSelectedDemoId(DEMO_SAMPLES[0].id);
    setAnalysisResult(null);
    setAnalyzedSource(null);
    setErrorMessage(null);
    setPendingTextFallback(null);
    setHasConsent(false);
    setActiveTab('images');
    setStep('brand');
    window.scrollTo({ top: 0 });
    showToast('Đã xóa sạch dữ liệu phiên khỏi RAM và hủy mọi tác vụ đang chạy.');
  };

  const handleRunOfflineFallback = () => {
    if (!pendingTextFallback) return;
    cancelInFlightRequest();
    const fallbackResult = runOfflineRuleBasedAnalysis(pendingTextFallback.redactedText);
    setErrorMessage(null);
    setAnalysisResult(fallbackResult);
    setAnalyzedSource({
      mode: 'text',
      text: pendingTextFallback.redactedText,
      title: pendingTextFallback.title,
    });
    setPendingTextFallback(null);
    setStep('results');
    window.scrollTo({ top: 0 });
  };

  const handleAnalyzeImages = async () => {
    if (!hasConsent || pages.length === 0) return;

    cancelInFlightRequest();
    const requestId = activeRequestIdRef.current;
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setErrorMessage(null);
    setPendingTextFallback(null);
    setAnalyzingTab('images');

    const payloadImages = pages.map((p, index) => ({
      pageNumber: index + 1,
      dataUrl: p.redactedDataUrl,
    }));

    const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          mode: 'images',
          images: payloadImages,
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      const data = contentType.includes('application/json') ? await response.json() : null;

      if (requestId !== activeRequestIdRef.current) return;

      if (!response.ok) {
        throw new Error(data?.error || `Máy chủ phản hồi lỗi (${response.status}).`);
      }

      setAnalysisResult(data as AnalysisResult);
      setAnalyzedSource({
        mode: 'images',
        pages: payloadImages,
        title: `Ảnh hợp đồng (${payloadImages.length} trang đã bôi đen)`,
      });
      setStep('results');
      window.scrollTo({ top: 0 });
    } catch (err: unknown) {
      if (requestId !== activeRequestIdRef.current) return;
      if (err instanceof DOMException && err.name === 'AbortError') {
        setErrorMessage(
          'Yêu cầu phân tích ảnh vượt quá thời gian chờ (35 giây) hoặc đã bị hủy. Vui lòng giảm số trang ảnh hoặc thử lại.'
        );
      } else {
        setErrorMessage(
          formatFriendlyError(
            err instanceof Error ? err.message : 'Có lỗi kết nối đến máy chủ phân tích.'
          )
        );
      }
    } finally {
      window.clearTimeout(timeoutId);
      if (requestId === activeRequestIdRef.current) {
        abortControllerRef.current = null;
        setAnalyzingTab(null);
      }
    }
  };

  const handleAnalyzeText = async (
    redactedText: string,
    title?: string,
    sourceTab: InputTab = 'text'
  ) => {
    if (!hasConsent) return;
    if (redactedText.trim().length < 20) {
      setErrorMessage('Nội dung hợp đồng quá ngắn. Vui lòng nhập đầy đủ văn bản để đối chiếu.');
      return;
    }

    cancelInFlightRequest();
    const requestId = activeRequestIdRef.current;
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const resolvedTitle = title || 'Hợp đồng văn bản đã ẩn danh';
    setErrorMessage(null);
    setPendingTextFallback(null);
    setAnalyzingTab(sourceTab);

    const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          mode: 'text',
          text: redactedText,
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      const data = contentType.includes('application/json') ? await response.json() : null;

      if (requestId !== activeRequestIdRef.current) return;

      if (!response.ok) {
        throw new Error(data?.error || `Máy chủ phản hồi lỗi (${response.status}).`);
      }

      setAnalysisResult(data as AnalysisResult);
      setAnalyzedSource({
        mode: 'text',
        text: redactedText,
        title: resolvedTitle,
      });
      setStep('results');
      window.scrollTo({ top: 0 });
    } catch (err: unknown) {
      if (requestId !== activeRequestIdRef.current) return;
      setPendingTextFallback({ redactedText, title: resolvedTitle });
      if (err instanceof DOMException && err.name === 'AbortError') {
        setErrorMessage(
          'Yêu cầu phân tích vượt quá thời gian chờ (35 giây). Bạn có thể thử lại hoặc chạy chế độ phân tích quy tắc cục bộ dự phòng bên dưới.'
        );
      } else {
        setErrorMessage(
          formatFriendlyError(
            err instanceof Error ? err.message : 'Có lỗi kết nối đến máy chủ phân tích.'
          )
        );
      }
    } finally {
      window.clearTimeout(timeoutId);
      if (requestId === activeRequestIdRef.current) {
        abortControllerRef.current = null;
        setAnalyzingTab(null);
      }
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors duration-150 dark:bg-slate-950 dark:text-slate-100">
        {statusToast && (
          <div
            role="status"
            aria-live="polite"
            className="no-print fixed top-20 right-4 z-50 flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-950 px-4 py-3 text-xs font-semibold text-white shadow-lg dark:border-emerald-700"
          >
            <Check className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
            <span>{statusToast}</span>
          </div>
        )}

        <Header
          currentStep={step}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onResetSession={handleResetSession}
          onNavigateStep={(target) => {
            setErrorMessage(null);
            setPendingTextFallback(null);
            setStep(target);
            window.scrollTo({ top: 0 });
          }}
          hasConsent={hasConsent}
          hasResult={Boolean(analysisResult && analyzedSource)}
        />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {step === 'brand' && (
                <BrandScreen
                  onStart={() => {
                    setStep('compliance');
                    window.scrollTo({ top: 0 });
                  }}
                />
              )}

              {step === 'compliance' && (
                <ComplianceScreen
                  hasConsent={hasConsent}
                  onConsentChange={setHasConsent}
                  onBack={() => {
                    setStep('brand');
                    window.scrollTo({ top: 0 });
                  }}
                  onContinue={() => {
                    if (hasConsent) {
                      setStep('input');
                      window.scrollTo({ top: 0 });
                    }
                  }}
                />
              )}

              {step === 'input' && (
                <ContractInputScreen
                  activeTab={activeTab}
                  onTabChange={(tab) => {
                    setErrorMessage(null);
                    setPendingTextFallback(null);
                    setActiveTab(tab);
                  }}
                  pages={pages}
                  onPagesChange={setPages}
                  rawText={rawText}
                  onRawTextChange={setRawText}
                  selectedDemoId={selectedDemoId}
                  onSelectDemoId={setSelectedDemoId}
                  onAnalyzeImages={() => void handleAnalyzeImages()}
                  onAnalyzeText={(redacted, title, sourceTab) =>
                    void handleAnalyzeText(redacted, title, sourceTab)
                  }
                  onCancelAnalysis={handleCancelAnalysis}
                  onRunOfflineFallback={pendingTextFallback ? handleRunOfflineFallback : undefined}
                  analyzingTab={analyzingTab}
                  errorMessage={errorMessage}
                />
              )}

              {step === 'results' && analysisResult && analyzedSource && (
                <ResultsScreen
                  result={analysisResult}
                  documentSource={analyzedSource}
                  onBackToInput={() => {
                    setStep('input');
                    window.scrollTo({ top: 0 });
                  }}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="no-print border-t border-slate-200 bg-white px-4 pt-4 pb-14 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 sm:pb-6">
          LegalGuard SV · Công cụ hỗ trợ rà soát văn bản tham khảo, không thay thế tư vấn pháp lý chính thức.
        </footer>
      </div>
    </MotionConfig>
  );
}
