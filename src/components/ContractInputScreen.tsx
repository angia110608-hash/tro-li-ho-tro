import { AlertTriangle, Camera, FileCode2, FileText, Loader2, ShieldAlert, X } from 'lucide-react';
import type { ContractPageImage, InputTab } from '../types/contract';
import { DemoContractsTab } from './DemoContractsTab';
import { ImageRedactorTab } from './ImageRedactorTab';
import { TextAnonymizerTab } from './TextAnonymizerTab';

interface ContractInputScreenProps {
  activeTab: InputTab;
  onTabChange: (tab: InputTab) => void;
  pages: ContractPageImage[];
  onPagesChange: (pages: ContractPageImage[]) => void;
  rawText: string;
  onRawTextChange: (value: string) => void;
  selectedDemoId: string;
  onSelectDemoId: (id: string) => void;
  onAnalyzeImages: () => void;
  onAnalyzeText: (redactedText: string, title?: string, sourceTab?: InputTab) => void;
  onCancelAnalysis: () => void;
  onRunOfflineFallback?: () => void;
  analyzingTab: InputTab | null;
  errorMessage: string | null;
}

const TABS: { key: InputTab; label: string; shortLabel: string; icon: typeof Camera }[] = [
  {
    key: 'images',
    label: 'Ảnh & Camera (≤12 trang)',
    shortLabel: 'Ảnh / Camera',
    icon: Camera,
  },
  {
    key: 'text',
    label: 'Dán văn bản (Ẩn danh Regex)',
    shortLabel: 'Dán văn bản',
    icon: FileCode2,
  },
  {
    key: 'demo',
    label: '3 Hợp đồng mẫu demo',
    shortLabel: 'Mẫu demo',
    icon: FileText,
  },
];

export function ContractInputScreen({
  activeTab,
  onTabChange,
  pages,
  onPagesChange,
  rawText,
  onRawTextChange,
  selectedDemoId,
  onSelectDemoId,
  onAnalyzeImages,
  onAnalyzeText,
  onCancelAnalysis,
  onRunOfflineFallback,
  analyzingTab,
  errorMessage,
}: ContractInputScreenProps) {
  const isAnyAnalyzing = analyzingTab !== null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6">
        <p className="font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
          Bước 03 · Chuẩn bị tài liệu & Bảo mật thông tin
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl">
          Nhập hợp đồng thuê trọ để rà soát
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
          Chọn chụp/tải ảnh nhiều trang kèm bút bôi đen bảo mật, dán văn bản để lọc Regex tự động,
          hoặc chạy thử với 3 hợp đồng mẫu có sẵn.
        </p>
      </div>

      {isAnyAnalyzing && (
        <div
          role="status"
          aria-live="polite"
          className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs text-blue-950 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-100"
        >
          <div className="flex items-center gap-2.5">
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-blue-700 dark:text-blue-400" aria-hidden="true" />
            <span className="font-medium">
              Đang gửi dữ liệu đã ẩn danh qua máy chủ bảo mật để đối chiếu 4 nguồn pháp lý...
            </span>
          </div>
          <button
            type="button"
            onClick={onCancelAnalysis}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-blue-300 bg-white px-3 py-1 text-xs font-semibold text-blue-900 hover:bg-blue-100 dark:border-blue-800 dark:bg-slate-900 dark:text-blue-200 dark:hover:bg-blue-900/40 whitespace-nowrap shrink-0"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Hủy phân tích</span>
          </button>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mb-6 flex flex-col gap-3 rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200 sm:flex-row sm:items-start sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
            <div>
              <p className="font-semibold">Không thể hoàn tất phân tích AI</p>
              <p className="mt-0.5 text-xs leading-relaxed">{errorMessage}</p>
            </div>
          </div>
          {onRunOfflineFallback && (
            <button
              type="button"
              onClick={onRunOfflineFallback}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-amber-700 whitespace-nowrap shrink-0"
            >
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Chạy phân tích quy tắc cục bộ (dự phòng)</span>
            </button>
          )}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        {/* Thanh chuyển 3 tab — không cắt chữ trên màn hình lớn */}
        <div
          role="tablist"
          aria-label="Phương thức nhập hợp đồng"
          className="mb-6 grid grid-cols-1 gap-2 rounded-xl bg-slate-100 p-1.5 dark:bg-slate-800/80 sm:grid-cols-3"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onTabChange(tab.key)}
                className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 lg:text-sm ${
                  active
                    ? 'bg-white text-blue-900 shadow-xs dark:bg-slate-900 dark:text-blue-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden lg:inline">{tab.label}</span>
                <span className="lg:hidden">{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {activeTab === 'images' && (
          <ImageRedactorTab
            pages={pages}
            onPagesChange={onPagesChange}
            onAnalyzeImages={onAnalyzeImages}
            isAnalyzing={analyzingTab === 'images'}
            isDisabled={isAnyAnalyzing}
          />
        )}

        {activeTab === 'text' && (
          <TextAnonymizerTab
            rawText={rawText}
            onRawTextChange={onRawTextChange}
            onAnalyzeText={(redacted) =>
              onAnalyzeText(redacted, 'Hợp đồng văn bản đã ẩn danh', 'text')
            }
            isAnalyzing={analyzingTab === 'text'}
            isDisabled={isAnyAnalyzing}
          />
        )}

        {activeTab === 'demo' && (
          <DemoContractsTab
            selectedSampleId={selectedDemoId}
            onSelectSample={onSelectDemoId}
            onAnalyzeDemo={(redacted, title) => onAnalyzeText(redacted, title, 'demo')}
            isAnalyzing={analyzingTab === 'demo'}
            isDisabled={isAnyAnalyzing}
          />
        )}
      </div>
    </section>
  );
}
