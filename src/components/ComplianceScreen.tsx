import { AlertCircle, ArrowLeft, ArrowRight, CheckSquare, ShieldAlert, Square } from 'lucide-react';

interface ComplianceScreenProps {
  hasConsent: boolean;
  onConsentChange: (checked: boolean) => void;
  onContinue: () => void;
  onBack: () => void;
}

const LEGAL_SCOPE_SOURCES = [
  {
    code: 'Luật Nhà ở 2023, Điều 172',
    detail:
      'Đơn phương chấm dứt hợp đồng thuê nhà ở, thời hạn báo trước và nghĩa vụ sửa chữa phần kết cấu chính của bên cho thuê.',
  },
  {
    code: 'Bộ luật Dân sự 2015, Điều 328 & Điều 418',
    detail:
      'Quy định về đặt cọc, phạt vi phạm hợp đồng và các nguyên tắc liên quan đến quyền bất khả xâm phạm về chỗ ở.',
  },
  {
    code: 'Quyết định 2892/QĐ-BCT & Thông tư 60/2025/TT-BCT',
    detail:
      'Giá điện sinh hoạt bậc 2 là 2.289đ/kWh (chưa VAT) nếu chưa kê khai đủ định mức 4 người.',
  },
  {
    code: 'Nghị định 133/2026/NĐ-CP',
    detail: 'Khung xử phạt từ 20–30 triệu đồng đối với hành vi thu tiền điện sai giá quy định.',
  },
];

export function ComplianceScreen({
  hasConsent,
  onConsentChange,
  onContinue,
  onBack,
}: ComplianceScreenProps) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <div className="flex items-start gap-3.5 border-b border-slate-200 pb-6 dark:border-slate-800">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
              Bước 02 · Tuân thủ pháp lý & Bảo vệ dữ liệu
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Lưu ý quan trọng trước khi rà soát hợp đồng
            </h1>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-sm leading-relaxed text-slate-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-slate-200 sm:p-5">
          <p className="font-semibold text-amber-950 dark:text-amber-200">
            Thông báo phạm vi & bảo vệ dữ liệu cá nhân:
          </p>
          <p className="mt-2">
            “LegalGuard SV là công cụ công nghệ hỗ trợ sinh viên rà soát và đối chiếu văn bản tham
            khảo, không thay thế tư vấn pháp lý chính thức. Việc xử lý dữ liệu cần tuân thủ các
            nguyên tắc bảo vệ dữ liệu cá nhân theo Luật BVDLCN 91/2025/QH15.”
          </p>
        </div>

        <div className="mt-6">
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
            Phạm vi nguồn đối chiếu của hệ thống
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Hệ thống chỉ đối chiếu dựa trên 4 nguồn văn bản sau. Các điều khoản ngoài phạm vi sẽ được
            đánh dấu “Chưa đủ căn cứ pháp lý đối chiếu”.
          </p>

          <ul className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
            {LEGAL_SCOPE_SOURCES.map((source) => (
              <li key={source.code} className="p-4">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {source.code}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {source.detail}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
          <button
            type="button"
            role="checkbox"
            aria-checked={hasConsent}
            onClick={() => onConsentChange(!hasConsent)}
            className="flex w-full items-start gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded-lg"
          >
            <span className="mt-0.5 shrink-0 text-blue-800 dark:text-blue-400">
              {hasConsent ? (
                <CheckSquare className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Square className="h-5 w-5 text-slate-400 dark:text-slate-500" aria-hidden="true" />
              )}
            </span>
            <span className="text-sm font-medium leading-relaxed text-slate-800 dark:text-slate-100">
              Tôi đã đọc, hiểu rõ thông báo miễn trừ trách nhiệm tham khảo nêu trên và đồng ý tự ẩn
              danh dữ liệu cá nhân (bôi đen ảnh hoặc kiểm tra bản ẩn danh Regex) trước khi phân tích.
            </span>
          </button>
        </div>

        {!hasConsent && (
          <p className="mt-3 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Vui lòng tích ô xác nhận để mở khóa khu vực nhập và phân tích hợp đồng.</span>
          </p>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-6 dark:border-slate-800">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Quay lại</span>
          </button>

          <button
            type="button"
            disabled={!hasConsent}
            onClick={onContinue}
            className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0 ${
              hasConsent
                ? 'bg-blue-900 text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500'
                : 'cursor-not-allowed bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-500'
            }`}
          >
            <span>Tiếp tục nhập hợp đồng</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
