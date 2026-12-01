import { ArrowRight, EyeOff, FileSearch, Lock, Scale, ShieldCheck } from 'lucide-react';

interface BrandScreenProps {
  onStart: () => void;
}

export function BrandScreen({ onStart }: BrandScreenProps) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16 lg:py-20">
      <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col justify-center lg:col-span-7">
          <p className="text-xs font-semibold tracking-wide text-blue-800 dark:text-blue-400">
            Công cụ tham khảo dành cho sinh viên thuê trọ · Bảo mật dữ liệu tại trình duyệt
          </p>

          <h1
            className="mt-4 font-display font-extrabold tracking-tight text-slate-900 dark:text-slate-50"
            style={{
              fontSize: 'clamp(2.1rem, 3.8vw, 3.35rem)',
              lineHeight: 1.15,
              textWrap: 'balance',
            }}
          >
            LegalGuard SV — Trợ lý rà soát hợp đồng thuê trọ
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
            Kiểm tra nhanh hợp đồng thuê phòng trọ bằng ảnh chụp hoặc văn bản. Nhận diện các điều
            khoản bất lợi, đối chiếu căn cứ pháp lý trong phạm vi tham khảo và chuẩn bị sẵn câu hỏi
            trao đổi với chủ trọ trước khi đặt bút ký.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onStart}
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl bg-blue-900 px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500 whitespace-nowrap shrink-0"
            >
              <span>Bắt đầu rà soát hợp đồng</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <span className="text-xs text-slate-500 dark:text-slate-400">
              Không lưu hợp đồng lâu dài · Tích hợp sẵn 3 hợp đồng mẫu demo
            </span>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 border-t border-slate-200 pt-8 dark:border-slate-800 sm:grid-cols-3">
            <div>
              <p className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                01. Che & Ẩn danh
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                Xử lý trước khi gửi AI
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Bút bôi đen trực tiếp trên ảnh và bộ lọc Regex ẩn CCCD, SĐT, STK ngay tại trình duyệt.
              </p>
            </div>

            <div>
              <p className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                02. Đối chiếu chuẩn
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                Phạm vi văn bản xác định
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Chỉ đối chiếu theo 4 nguồn quy định về nhà ở, đặt cọc, phạt vi phạm và giá điện sinh hoạt.
              </p>
            </div>

            <div>
              <p className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                03. Đàm phán rõ ràng
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                Câu hỏi trao đổi chủ trọ
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Gợi ý cách hỏi lịch sự, có căn cứ cho từng điều khoản để sao chép và trao đổi trực tiếp.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col">
          <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-900 dark:bg-blue-950 dark:text-blue-300">
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                      Kiến trúc bảo vệ dữ liệu
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Tuân thủ nguyên tắc Luật BVDLCN 91/2025/QH15
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-5">
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Bôi đen ảnh & ẩn danh văn bản tại chỗ
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      Thông tin nhân thân được che thành khối đen hoặc thay bằng{' '}
                      <code className="font-mono text-[11px] text-slate-800 dark:text-slate-200">
                        [THONG_TIN_AN]
                      </code>{' '}
                      trước khi gửi phân tích.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    <Scale className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Phân loại 3 mức độ trực quan
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      Tách bạch rõ trích dẫn nguyên văn từ hợp đồng với nhận định tham khảo theo mức
                      Đỏ (Trái quy định), Vàng (Bất lợi), Xanh (An toàn).
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    <FileSearch className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Minh bạch phạm vi & giới hạn
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      Mọi điều khoản ngoài phạm vi đối chiếu đều được ghi rõ “Chưa đủ căn cứ pháp
                      lý đối chiếu”, không suy đoán số khoản hay mức phạt.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
              <Lock className="h-4 w-4 shrink-0 text-blue-800 dark:text-blue-400" aria-hidden="true" />
              <span>
                Phiên làm việc chỉ tồn tại tạm thời trên trình duyệt và có thể xóa sạch bất kỳ lúc nào.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
