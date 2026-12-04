import { useMemo } from 'react';
import { FileText, Loader2, Play } from 'lucide-react';
import { DEMO_SAMPLES } from '../data/demoContracts';
import { anonymizeContractText } from '../utils/anonymizer';

interface DemoContractsTabProps {
  selectedSampleId: string;
  onSelectSample: (sampleId: string) => void;
  onAnalyzeDemo: (redactedText: string, title: string) => void;
  isAnalyzing: boolean;
  isDisabled?: boolean;
}

export function DemoContractsTab({
  selectedSampleId,
  onSelectSample,
  onAnalyzeDemo,
  isAnalyzing,
  isDisabled = false,
}: DemoContractsTabProps) {
  const activeSample =
    DEMO_SAMPLES.find((s) => s.id === selectedSampleId) ?? DEMO_SAMPLES[0];

  const { redactedText, stats } = useMemo(
    () => anonymizeContractText(activeSample.content),
    [activeSample.content]
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        {DEMO_SAMPLES.map((sample, index) => {
          const isActive = sample.id === activeSample.id;
          return (
            <button
              key={sample.id}
              type="button"
              onClick={() => onSelectSample(sample.id)}
              className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                isActive
                  ? 'border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/30'
                  : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono font-semibold tabular-nums">
                    Mẫu 0{index + 1}
                  </span>
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {sample.focusTag}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                  {sample.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {sample.subtitle}
                </p>
              </div>
              <p className="mt-4 text-xs font-semibold text-blue-800 dark:text-blue-400">
                {isActive ? 'Đang xem nội dung mẫu' : 'Chọn nạp mẫu này'}
              </p>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-blue-800 dark:text-blue-400" aria-hidden="true" />
            <h4 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
              {activeSample.title}
            </h4>
          </div>
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Đã tự động ẩn {stats.total} thông tin cá nhân mẫu
          </span>
        </div>

        <pre className="mt-3 max-h-[340px] overflow-y-auto whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800 dark:text-slate-200">
          {redactedText}
        </pre>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5 dark:border-slate-800">
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Dữ liệu demo được ẩn danh tự động qua bộ lọc Regex trước khi gọi Gemini AI phân tích.
        </p>
        <button
          type="button"
          disabled={isAnalyzing || isDisabled}
          onClick={() => onAnalyzeDemo(redactedText, activeSample.title)}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-blue-900 px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500 whitespace-nowrap shrink-0"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Đang phân tích hợp đồng mẫu...</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>Chạy thử phân tích mẫu này</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
