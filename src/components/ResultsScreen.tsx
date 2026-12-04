import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  HelpCircle,
  MessageSquareQuote,
  Printer,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import type {
  AnalysisResult,
  AnalyzedDocumentSource,
  ContractWarning,
  RiskLevel,
} from '../types/contract';

interface ResultsScreenProps {
  result: AnalysisResult;
  documentSource: AnalyzedDocumentSource;
  onBackToInput: () => void;
}

type FilterKey = 'all' | 'red' | 'yellow' | 'green';
type MobilePane = 'warnings' | 'detail' | 'document';

interface TextSegment {
  text: string;
  item?: ContractWarning;
}

function getLevelMeta(level: RiskLevel) {
  if (level === 'red') {
    return {
      label: 'Trái quy định',
      icon: AlertOctagon,
      cardBorder: 'border-rose-200 dark:border-rose-900/70',
      activeCard: 'border-rose-600 bg-rose-50/70 dark:border-rose-500 dark:bg-rose-950/40',
      textColor: 'text-rose-700 dark:text-rose-400',
      markClass:
        'bg-rose-200/80 text-rose-950 dark:bg-rose-900/70 dark:text-rose-100 rounded px-0.5',
      markActiveClass:
        'bg-rose-500 text-white dark:bg-rose-600 dark:text-white rounded px-1 py-0.5 ring-2 ring-rose-400/60',
    };
  }
  if (level === 'green') {
    return {
      label: 'An toàn',
      icon: CheckCircle2,
      cardBorder: 'border-emerald-200 dark:border-emerald-900/70',
      activeCard:
        'border-emerald-600 bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-950/40',
      textColor: 'text-emerald-700 dark:text-emerald-400',
      markClass:
        'bg-emerald-100/80 text-emerald-950 dark:bg-emerald-900/50 dark:text-emerald-100 rounded px-0.5',
      markActiveClass:
        'bg-emerald-600 text-white dark:bg-emerald-600 dark:text-white rounded px-1 py-0.5 ring-2 ring-emerald-400/60',
    };
  }
  return {
    label: 'Bất lợi / Thiếu cân bằng',
    icon: AlertTriangle,
    cardBorder: 'border-amber-200 dark:border-amber-900/70',
    activeCard: 'border-amber-500 bg-amber-50/70 dark:border-amber-500 dark:bg-amber-950/40',
    textColor: 'text-amber-700 dark:text-amber-400',
    markClass:
      'bg-amber-200/80 text-amber-950 dark:bg-amber-900/65 dark:text-amber-100 rounded px-0.5',
    markActiveClass:
      'bg-amber-500 text-slate-950 dark:bg-amber-500 dark:text-slate-950 rounded px-1 py-0.5 ring-2 ring-amber-400/60',
  };
}

function getScoreAssessment(score: number) {
  if (score >= 80) {
    return {
      label: 'Mức độ an toàn cao',
      colorClass: 'text-emerald-700 dark:text-emerald-400',
      barClass: 'bg-emerald-600 dark:bg-emerald-500',
    };
  }
  if (score >= 50) {
    return {
      label: 'Cần trao đổi & làm rõ',
      colorClass: 'text-amber-700 dark:text-amber-400',
      barClass: 'bg-amber-500 dark:bg-amber-400',
    };
  }
  return {
    label: 'Nhiều điều khoản rủi ro cao',
    colorClass: 'text-rose-700 dark:text-rose-400',
    barClass: 'bg-rose-600 dark:bg-rose-500',
  };
}

function findQuoteRange(
  fullText: string,
  quote: string
): { start: number; end: number } | null {
  const cleanQuote = quote.trim();
  if (!cleanQuote || cleanQuote.length < 6) return null;

  const exactIdx = fullText.indexOf(cleanQuote);
  if (exactIdx !== -1) {
    return { start: exactIdx, end: exactIdx + cleanQuote.length };
  }

  // Fallback khớp gần đúng bỏ qua khác biệt khoảng trắng / xuống dòng
  const lowerFull = fullText.toLowerCase();
  const lowerQuote = cleanQuote.toLowerCase();
  const ciIdx = lowerFull.indexOf(lowerQuote);
  if (ciIdx !== -1) {
    return { start: ciIdx, end: ciIdx + cleanQuote.length };
  }

  // Fallback dùng tiền tố 35 ký tự đầu của trích dẫn
  const words = cleanQuote.split(/\s+/).filter(Boolean);
  if (words.length >= 4) {
    const snippet = words.slice(0, Math.min(6, words.length)).join('\\s+');
    try {
      const regex = new RegExp(snippet.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\\\s\+/g, '\\s+'), 'i');
      const match = regex.exec(fullText);
      if (match) {
        return {
          start: match.index,
          end: Math.min(fullText.length, match.index + cleanQuote.length),
        };
      }
    } catch {
      return null;
    }
  }

  return null;
}

function buildHighlightedSegments(text: string, items: ContractWarning[]): TextSegment[] {
  if (!text) return [];
  const matches: { start: number; end: number; item: ContractWarning }[] = [];

  for (const item of items) {
    const range = findQuoteRange(text, item.quote);
    if (range) {
      matches.push({ ...range, item });
    }
  }

  // Sắp xếp theo vị trí bắt đầu và loại bỏ phần chồng lấn
  matches.sort((a, b) => a.start - b.start || b.end - a.end);
  const nonOverlapping: typeof matches = [];
  let cursor = 0;
  for (const m of matches) {
    if (m.start >= cursor) {
      nonOverlapping.push(m);
      cursor = m.end;
    }
  }

  const segments: TextSegment[] = [];
  let lastIndex = 0;
  for (const m of nonOverlapping) {
    if (m.start > lastIndex) {
      segments.push({ text: text.slice(lastIndex, m.start) });
    }
    segments.push({ text: text.slice(m.start, m.end), item: m.item });
    lastIndex = m.end;
  }
  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex) });
  }

  return segments;
}

export function ResultsScreen({
  result,
  documentSource,
  onBackToInput,
}: ResultsScreenProps) {
  const allItems = useMemo<ContractWarning[]>(() => {
    const combined = [
      ...result.warnings,
      ...result.insufficientBasis,
      ...result.safeClauses,
    ];
    // Đảm bảo id duy nhất để cuộn & chọn chính xác
    const seen = new Set<string>();
    return combined.map((item, index) => {
      let id = item.id || `clause-${index + 1}`;
      if (seen.has(id)) id = `${id}-${index + 1}`;
      seen.add(id);
      return { ...item, id };
    });
  }, [result]);

  const [filter, setFilter] = useState<FilterKey>('all');
  const [selectedId, setSelectedId] = useState<string | null>(() =>
    allItems.length > 0 ? allItems[0].id : null
  );
  const [mobilePane, setMobilePane] = useState<MobilePane>('warnings');
  const [copyToast, setCopyToast] = useState<string | null>(null);

  const highlightRefs = useRef<Record<string, HTMLElement | null>>({});
  const pageRefs = useRef<Record<number, HTMLDivElement | null>>({});

  useEffect(() => {
    if (allItems.length > 0 && !allItems.some((item) => item.id === selectedId)) {
      setSelectedId(allItems[0].id);
    }
  }, [allItems, selectedId]);

  const counts = useMemo(() => {
    return {
      all: allItems.length,
      red: allItems.filter((i) => i.level === 'red').length,
      yellow: allItems.filter((i) => i.level === 'yellow').length,
      green: allItems.filter((i) => i.level === 'green').length,
    };
  }, [allItems]);

  const filteredItems = useMemo(() => {
    if (filter === 'all') return allItems;
    return allItems.filter((item) => item.level === filter);
  }, [allItems, filter]);

  const selectedItem =
    allItems.find((i) => i.id === selectedId) ?? filteredItems[0] ?? null;

  const textSegments = useMemo(() => {
    if (documentSource.mode !== 'text' || !documentSource.text) return [];
    return buildHighlightedSegments(documentSource.text, allItems);
  }, [documentSource, allItems]);

  const scrollToSourceSegment = (item: ContractWarning) => {
    setSelectedId(item.id);
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = prefersReduced ? 'auto' : 'smooth';

    requestAnimationFrame(() => {
      if (documentSource.mode === 'text') {
        const el = highlightRefs.current[item.id];
        if (el) {
          el.scrollIntoView({ behavior, block: 'center' });
        }
      } else if (item.sourcePage) {
        const pageEl = pageRefs.current[item.sourcePage];
        if (pageEl) {
          pageEl.scrollIntoView({ behavior, block: 'nearest' });
        }
      }
    });
  };

  const handleCopyQuestions = async (questions: string[]) => {
    if (questions.length === 0) return;
    const formatted = questions.map((q, idx) => `${idx + 1}. ${q}`).join('\n');
    try {
      await navigator.clipboard.writeText(formatted);
      setCopyToast('Đã sao chép câu hỏi đàm phán vào khay nhớ tạm.');
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = formatted;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopyToast('Đã sao chép câu hỏi đàm phán.');
    }
    window.setTimeout(() => setCopyToast(null), 2600);
  };

  const scoreMeta = getScoreAssessment(result.score);

  const renderDocumentPane = () => (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-blue-800 dark:text-blue-400" aria-hidden="true" />
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
            Tài liệu đối chiếu
          </h2>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {documentSource.mode === 'text' ? 'Bản đã ẩn danh' : `${documentSource.pages?.length ?? 0} trang ảnh`}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 lg:max-h-[680px]">
        {documentSource.mode === 'text' ? (
          <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800 dark:text-slate-200">
            {textSegments.map((seg, idx) => {
              if (!seg.item) return <span key={idx}>{seg.text}</span>;
              const meta = getLevelMeta(seg.item.level);
              const isActive = selectedItem?.id === seg.item.id;
              return (
                <mark
                  key={`${seg.item.id}-${idx}`}
                  ref={(el) => {
                    if (seg.item) highlightRefs.current[seg.item.id] = el;
                  }}
                  onClick={() => setSelectedId(seg.item!.id)}
                  className={`cursor-pointer transition-colors duration-150 ${
                    isActive ? meta.markActiveClass : meta.markClass
                  }`}
                >
                  {seg.text}
                </mark>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4">
            {(documentSource.pages ?? []).map((page) => {
              const isHighlightedPage = selectedItem?.sourcePage === page.pageNumber;
              return (
                <div
                  key={page.pageNumber}
                  ref={(el) => {
                    pageRefs.current[page.pageNumber] = el;
                  }}
                  className={`overflow-hidden rounded-xl border p-2 transition-colors duration-150 ${
                    isHighlightedPage
                      ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-500/20 dark:border-blue-500 dark:bg-blue-950/20'
                      : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950'
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between px-1 text-xs">
                    <span className="font-mono font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                      Trang {page.pageNumber}
                    </span>
                    {isHighlightedPage && (
                      <span className="font-semibold text-blue-800 dark:text-blue-400">
                        Đang xem điều khoản tại trang này
                      </span>
                    )}
                  </div>
                  <img
                    src={page.dataUrl}
                    alt={`Hợp đồng Trang ${page.pageNumber}`}
                    referrerPolicy="no-referrer"
                    className="w-full rounded-lg border border-slate-200 object-contain dark:border-slate-800"
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  const renderWarningsListPane = () => (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="border-b border-slate-200 p-4 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
            Danh sách thẻ cảnh báo ({counts.all})
          </h2>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {(
            [
              { key: 'all', label: `Tất cả (${counts.all})` },
              { key: 'red', label: `Đỏ (${counts.red})` },
              { key: 'yellow', label: `Vàng (${counts.yellow})` },
              { key: 'green', label: `Xanh (${counts.green})` },
            ] as { key: FilterKey; label: string }[]
          ).map((btn) => (
            <button
              key={btn.key}
              type="button"
              onClick={() => setFilter(btn.key)}
              className={`min-h-[36px] rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors duration-150 tabular-nums whitespace-nowrap ${
                filter === btn.key
                  ? 'bg-blue-900 text-white dark:bg-blue-600'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 space-y-2.5 overflow-y-auto p-4 lg:max-h-[620px]">
        {filteredItems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center dark:border-slate-800">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Không có điều khoản nào thuộc nhóm đang chọn
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {allItems.length === 0
                ? 'Không phát hiện cảnh báo hoặc nội dung đối chiếu cụ thể trong tài liệu.'
                : 'Chọn “Tất cả” để xem các nhóm điều khoản khác.'}
            </p>
          </div>
        ) : (
          filteredItems.map((item) => {
            const meta = getLevelMeta(item.level);
            const Icon = meta.icon;
            const isSelected = selectedItem?.id === item.id;
            const isInsufficient =
              item.legalBasis.trim().toLowerCase() === 'chưa đủ căn cứ pháp lý đối chiếu';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  scrollToSourceSegment(item);
                  setMobilePane('detail');
                }}
                className={`w-full rounded-xl border p-3.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  isSelected
                    ? meta.activeCard
                    : `${meta.cardBorder} bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800/70`
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${meta.textColor}`}>
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{meta.label}</span>
                  </span>

                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {item.sourcePage ? `Trang ${item.sourcePage}` : ''}
                  </span>
                </div>

                <p className="mt-2 line-clamp-2 text-xs font-medium leading-relaxed text-slate-900 dark:text-slate-100">
                  “{item.quote || item.explanation}”
                </p>

                <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                  {isInsufficient ? 'Chưa đủ căn cứ pháp lý đối chiếu' : item.legalBasis}
                </p>
              </button>
            );
          })
        )}
      </div>
    </div>
  );

  const renderDetailPane = () => {
    if (!selectedItem) {
      return (
        <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900">
          <Scale className="h-8 w-8 text-slate-400" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
            Chưa có điều khoản được chọn
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Chọn một thẻ ở danh sách giữa để xem trích dẫn nguyên văn, căn cứ pháp lý và câu hỏi
            đàm phán.
          </p>
        </div>
      );
    }

    const meta = getLevelMeta(selectedItem.level);
    const Icon = meta.icon;

    return (
      <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <div className={`inline-flex items-center gap-2 text-sm font-bold ${meta.textColor}`}>
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{meta.label}</span>
          </div>
          {selectedItem.sourcePage && (
            <button
              type="button"
              onClick={() => {
                scrollToSourceSegment(selectedItem);
                setMobilePane('document');
              }}
              className="font-mono text-xs font-semibold text-blue-800 hover:underline dark:text-blue-400 tabular-nums"
            >
              Xem tại Trang {selectedItem.sourcePage}
            </button>
          )}
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-4 lg:max-h-[680px]">
          {/* Trích dẫn nguyên văn từ hợp đồng */}
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <MessageSquareQuote className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Trích dẫn nguyên văn từ hợp đồng</span>
            </div>
            <blockquote className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm italic leading-relaxed text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100">
              “{selectedItem.quote}”
            </blockquote>
          </div>

          {/* Căn cứ đối chiếu */}
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Căn cứ đối chiếu trong phạm vi</span>
            </div>
            <p className="mt-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
              {selectedItem.legalBasis}
            </p>
          </div>

          {/* Nhận định tham khảo của AI */}
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <Scale className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Nhận định tham khảo của AI</span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {selectedItem.explanation}
            </p>
          </div>

          {/* Gợi ý câu hỏi đàm phán với chủ trọ */}
          <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900/60 dark:bg-blue-950/30">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-sm font-bold text-blue-950 dark:text-blue-200">
                <HelpCircle className="h-4 w-4 text-blue-800 dark:text-blue-400" aria-hidden="true" />
                <span>Gợi ý câu hỏi đàm phán với chủ trọ</span>
              </div>

              {selectedItem.negotiationQuestions.length > 0 && (
                <button
                  type="button"
                  onClick={() => void handleCopyQuestions(selectedItem.negotiationQuestions)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-blue-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 whitespace-nowrap shrink-0"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sao chép nhanh</span>
                </button>
              )}
            </div>

            {selectedItem.negotiationQuestions.length > 0 ? (
              <ul className="mt-3 space-y-2.5">
                {selectedItem.negotiationQuestions.map((q, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 rounded-lg border border-blue-100 bg-white p-3 text-xs leading-relaxed text-slate-800 dark:border-blue-900/50 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <span className="font-mono font-bold text-blue-800 dark:text-blue-400 tabular-nums">
                      0{index + 1}.
                    </span>
                    <span className="flex-1">{q}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                Điều khoản này hiện tương đối rõ ràng, chưa cần bổ sung câu hỏi đàm phán riêng.
              </p>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Thông báo sao chép thành công — đặt phía trên bên phải để tránh bị huy hiệu Netlify che */}
      {copyToast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed top-20 right-4 z-50 flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-950 px-4 py-3 text-xs font-semibold text-white shadow-lg dark:border-emerald-700"
        >
          <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          <span>{copyToast}</span>
        </div>
      )}

      {result.isOfflineFallback && (
        <div
          role="note"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          <span>
            <strong>Đang hiển thị kết quả phân tích quy tắc cục bộ (dự phòng):</strong> Các trích dẫn
            bên dưới được tách trực tiếp từ văn bản bạn đã nhập do không thể kết nối Gemini AI. Hãy
            thử phân tích lại với AI khi mạng/API ổn định để có đánh giá ngữ nghĩa đầy đủ hơn.
          </span>
        </div>
      )}

      {/* Thanh tổng quan điểm an toàn và tóm tắt */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
              Kết quả rà soát tham khảo · {documentSource.title || 'Hợp đồng thuê trọ'}
            </p>
            <h1 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-slate-50 sm:text-2xl">
              Báo cáo đối chiếu điều khoản hợp đồng
            </h1>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-900 px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 whitespace-nowrap shrink-0 sm:text-sm"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>In / Lưu PDF</span>
            </button>

            <button
              type="button"
              onClick={onBackToInput}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors duration-150 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Rà soát hợp đồng khác</span>
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-6 md:grid-cols-12 md:items-center">
          <div className="md:col-span-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Điểm an toàn tham khảo
              </span>
              <span className={`text-xs font-bold ${scoreMeta.colorClass}`}>
                {scoreMeta.label}
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="font-mono text-4xl font-extrabold text-slate-900 dark:text-slate-50 tabular-nums">
                {result.score}
              </span>
              <span className="font-mono text-sm font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                / 100
              </span>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-300 ${scoreMeta.barClass}`}
                style={{ width: `${result.score}%` }}
              />
            </div>
          </div>

          <div className="md:col-span-8 space-y-2.5">
            <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              {result.summary}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="tabular-nums">Trái quy định: {counts.red}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Bất lợi / Thiếu cân bằng: {counts.yellow}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">An toàn: {counts.green}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bộ chuyển tab cho điện thoại / máy tính bảng */}
      <div className="no-print mb-4 grid grid-cols-3 gap-1.5 rounded-xl bg-slate-200/70 p-1 dark:bg-slate-800 lg:hidden">
        {(
          [
            { key: 'warnings', label: `Cảnh báo (${counts.all})` },
            { key: 'detail', label: 'Chi tiết' },
            { key: 'document', label: 'Tài liệu' },
          ] as { key: MobilePane; label: string }[]
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setMobilePane(tab.key)}
            className={`min-h-[44px] rounded-lg px-2 py-2 text-xs font-semibold transition-colors ${
              mobilePane === tab.key
                ? 'bg-white text-blue-900 shadow-xs dark:bg-slate-900 dark:text-blue-400'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bố cục 3 cột trên máy tính (trái: Tài liệu, giữa: Cảnh báo, phải: Chi tiết) */}
      <div className="no-print grid gap-5 lg:grid-cols-12">
        <div className={`lg:col-span-5 ${mobilePane === 'document' ? 'block' : 'hidden lg:block'}`}>
          {renderDocumentPane()}
        </div>

        <div className={`lg:col-span-3 ${mobilePane === 'warnings' ? 'block' : 'hidden lg:block'}`}>
          {renderWarningsListPane()}
        </div>

        <div className={`lg:col-span-4 ${mobilePane === 'detail' ? 'block' : 'hidden lg:block'}`}>
          {renderDetailPane()}
        </div>
      </div>

      {/* Bản đầy đủ dành riêng cho chế độ In / Lưu PDF */}
      <div className="print-only space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Chi tiết toàn bộ điều khoản đã rà soát ({allItems.length} mục)
        </h2>
        {allItems.map((item, idx) => {
          const meta = getLevelMeta(item.level);
          return (
            <div
              key={`print-${item.id}`}
              className="break-inside-avoid rounded-xl border border-slate-300 bg-white p-4"
            >
              <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                <span>
                  {idx + 1}. {meta.label}
                </span>
                <span>{item.sourcePage ? `Trang ${item.sourcePage}` : ''}</span>
              </div>
              <p className="mt-2 text-xs italic text-slate-800">“{item.quote}”</p>
              <p className="mt-2 text-xs text-slate-900">
                <strong>Căn cứ đối chiếu:</strong> {item.legalBasis}
              </p>
              <p className="mt-1 text-xs text-slate-800">
                <strong>Nhận định tham khảo:</strong> {item.explanation}
              </p>
              {item.negotiationQuestions.length > 0 && (
                <div className="mt-2 text-xs text-slate-800">
                  <strong>Gợi ý đàm phán với chủ trọ:</strong>
                  <ul className="mt-1 list-disc pl-5 space-y-1">
                    {item.negotiationQuestions.map((q, qIdx) => (
                      <li key={qIdx}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
        <p className="pt-2 text-[11px] text-slate-600">
          Lưu ý: Báo cáo được tạo bởi LegalGuard SV ở mức tham khảo, không thay thế tư vấn pháp lý
          chính thức.
        </p>
      </div>
    </section>
  );
}
