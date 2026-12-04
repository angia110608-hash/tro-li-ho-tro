import { useMemo } from 'react';
import { EyeOff, Loader2, ShieldCheck, Trash2 } from 'lucide-react';
import { anonymizeContractText } from '../utils/anonymizer';

interface TextAnonymizerTabProps {
  rawText: string;
  onRawTextChange: (value: string) => void;
  onAnalyzeText: (redactedText: string) => void;
  isAnalyzing: boolean;
  isDisabled?: boolean;
}

function renderHighlightedPreview(redactedText: string) {
  const parts = redactedText.split(/(\[THONG_TIN_AN\])/g);
  return parts.map((part, idx) => {
    if (part === '[THONG_TIN_AN]') {
      return (
        <span
          key={idx}
          className="mx-0.5 inline-block rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-white dark:bg-blue-500/20 dark:text-blue-200"
        >
          [THONG_TIN_AN]
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function TextAnonymizerTab({
  rawText,
  onRawTextChange,
  onAnalyzeText,
  isAnalyzing,
  isDisabled = false,
}: TextAnonymizerTabProps) {
  const { redactedText, stats } = useMemo(() => anonymizeContractText(rawText), [rawText]);
  const canAnalyze = redactedText.trim().length >= 20 && !isAnalyzing && !isDisabled;

  return (
    <div className="space-y-6">
      {/* Thống kê số lượng thông tin đã che */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <ShieldCheck className="h-4 w-4 text-blue-800 dark:text-blue-400" aria-hidden="true" />
            <span>Bộ lọc Regex ẩn danh tự động ngay trên trình duyệt</span>
          </div>
          <span className="font-mono text-xs font-semibold text-blue-900 dark:text-blue-300 tabular-nums">
            Tổng đã che: {stats.total} mục
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
            <p className="text-xs text-slate-500 dark:text-slate-400">Họ tên</p>
            <p className="mt-0.5 font-mono text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {stats.names}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
            <p className="text-xs text-slate-500 dark:text-slate-400">Số CCCD (12 số)</p>
            <p className="mt-0.5 font-mono text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {stats.cccd}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
            <p className="text-xs text-slate-500 dark:text-slate-400">Số điện thoại</p>
            <p className="mt-0.5 font-mono text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {stats.phones}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
            <p className="text-xs text-slate-500 dark:text-slate-400">Số tài khoản</p>
            <p className="mt-0.5 font-mono text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {stats.bankAccounts}
            </p>
          </div>
          <div className="col-span-2 rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900 sm:col-span-1">
            <p className="text-xs text-slate-500 dark:text-slate-400">Email</p>
            <p className="mt-0.5 font-mono text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {stats.emails}
            </p>
          </div>
        </div>
      </div>

      {/* Khu vực dán văn bản và xem trước bản ẩn danh */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="flex flex-col">
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="raw-contract-input"
              className="text-sm font-semibold text-slate-900 dark:text-slate-100"
            >
              1. Dán nội dung hợp đồng gốc (chỉ lưu tạm trên trình duyệt)
            </label>
            {rawText && (
              <button
                type="button"
                onClick={() => onRawTextChange('')}
                className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline dark:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Xóa nội dung</span>
              </button>
            )}
          </div>
          <textarea
            id="raw-contract-input"
            value={rawText}
            onChange={(e) => onRawTextChange(e.target.value)}
            rows={14}
            placeholder="Dán toàn bộ văn bản hợp đồng thuê trọ tại đây (ví dụ: Bên A: Ông Nguyễn Văn A, CCCD: 079099001122, SĐT: 0901234567, STK: 190345678910...)..."
            className="w-full flex-1 rounded-xl border border-slate-300 bg-white p-4 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>

        <div className="flex flex-col">
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <EyeOff className="h-4 w-4 text-blue-800 dark:text-blue-400" aria-hidden="true" />
              <span>2. Bản xem trước đã ẩn danh (dữ liệu thực tế gửi AI)</span>
            </span>
          </div>
          <div className="min-h-[320px] max-h-[380px] flex-1 overflow-y-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
            {redactedText.trim() ? (
              renderHighlightedPreview(redactedText)
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Bản đã ẩn danh với các thẻ <code className="font-mono">[THONG_TIN_AN]</code> sẽ hiển
                thị tại đây để bạn kiểm tra trước khi bấm phân tích.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5 dark:border-slate-800">
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Cam kết: Hệ thống chỉ gửi bản đã thay thế <code className="font-mono">[THONG_TIN_AN]</code>.
          Vui lòng rà lại khung xem trước để xóa thêm địa chỉ nhà hoặc tên không có danh xưng nếu cần.
        </p>
        <button
          type="button"
          disabled={!canAnalyze}
          onClick={() => onAnalyzeText(redactedText)}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-blue-900 px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 dark:bg-blue-600 dark:hover:bg-blue-500 dark:disabled:bg-slate-800 dark:disabled:text-slate-500 whitespace-nowrap shrink-0"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Đang phân tích bản đã ẩn danh...</span>
            </>
          ) : (
            <span>Phân tích bản đã ẩn danh</span>
          )}
        </button>
      </div>
    </div>
  );
}
