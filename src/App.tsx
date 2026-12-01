import { useEffect, useState } from 'react';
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

  // Dữ liệu phiên chỉ lưu trong bộ nhớ tạm (không lưu lâu dài)
  const [pages, setPages] = useState<ContractPageImage[]>([]);
  const [rawText, setRawText] = useState('');
  const [selectedDemoId, setSelectedDemoId] = useState(DEMO_SAMPLES[0].id);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [analyzedSource, setAnalyzedSource] = useState<AnalyzedDocumentSource | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleResetSession = () => {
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
    setIsAnalyzing(false);
    setHasConsent(false);
    setActiveTab('images');
    setStep('brand');
    window.scrollTo({ top: 0 });
  };

  const handleAnalyzeImages = async () => {
    if (!hasConsent || pages.length === 0) return;
    setErrorMessage(null);
    setIsAnalyzing(true);

    const payloadImages = pages.map((p, index) => ({
      pageNumber: index + 1,
      dataUrl: p.redactedDataUrl,
    }));

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'images',
          images: payloadImages,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Không thể phân tích ảnh hợp đồng.');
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
      setErrorMessage(
        err instanceof Error ? err.message : 'Có lỗi kết nối đến máy chủ phân tích.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAnalyzeText = async (redactedText: string, title?: string) => {
    if (!hasConsent) return;
    if (redactedText.trim().length < 20) {
      setErrorMessage('Nội dung hợp đồng quá ngắn. Vui lòng nhập đầy đủ văn bản để đối chiếu.');
      return;
    }

    setErrorMessage(null);
    setIsAnalyzing(true);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'text',
          text: redactedText,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Không thể phân tích văn bản hợp đồng.');
      }

      setAnalysisResult(data as AnalysisResult);
      setAnalyzedSource({
        mode: 'text',
        text: redactedText,
        title: title || 'Hợp đồng văn bản đã ẩn danh',
      });
      setStep('results');
      window.scrollTo({ top: 0 });
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Có lỗi kết nối đến máy chủ phân tích.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors duration-150 dark:bg-slate-950 dark:text-slate-100">
        <Header
          currentStep={step}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onResetSession={handleResetSession}
          onNavigateStep={(target) => {
            setErrorMessage(null);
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
                    setActiveTab(tab);
                  }}
                  pages={pages}
                  onPagesChange={setPages}
                  rawText={rawText}
                  onRawTextChange={setRawText}
                  selectedDemoId={selectedDemoId}
                  onSelectDemoId={setSelectedDemoId}
                  onAnalyzeImages={() => void handleAnalyzeImages()}
                  onAnalyzeText={(redacted, title) => void handleAnalyzeText(redacted, title)}
                  isAnalyzing={isAnalyzing}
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

        <footer className="border-t border-slate-200 bg-white px-4 py-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
          LegalGuard SV · Công cụ hỗ trợ rà soát văn bản tham khảo, không thay thế tư vấn pháp lý chính thức.
        </footer>
      </div>
    </MotionConfig>
  );
}
