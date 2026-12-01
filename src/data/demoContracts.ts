import type { DemoSample } from '../types/contract';

export const DEMO_SAMPLES: DemoSample[] = [
  {
    id: 'demo-1',
    title: 'Mẫu 1: Thu tiền điện 4.500đ/kWh và mất cọc khi báo trước muộn',
    subtitle: 'Chứa điều khoản thu điện vượt khung quy định và mất toàn bộ tiền cọc nếu không báo trước 3 ngày.',
    focusTag: 'Rủi ro cao',
    content: `HỢP ĐỒNG THUÊ PHÒNG TRỌ SINH VIÊN

Hôm nay, ngày 15 tháng 09 năm 2026, tại Quận Bình Thạnh, TP. Hồ Chí Minh, chúng tôi gồm:

BÊN CHO THUÊ (Bên A): Ông Nguyễn Văn Minh
Số CCCD: 079082014589
Số điện thoại: 0908456123
Số tài khoản: 19034567891011 tại Ngân hàng Techcombank

BÊN THUÊ (Bên B): Bà Trần Thị Lan Anh
Số CCCD: 049304008712
Số điện thoại: 0987654321

Hai bên thống nhất ký kết hợp đồng thuê phòng số 302 với các điều khoản sau:

Điều 1. Giá thuê và chi phí sinh hoạt
1.1. Giá thuê phòng cố định là 3.500.000 đồng/tháng, thanh toán vào ngày 05 hàng tháng.
1.2. Tiền điện được Bên A thu thống nhất theo đồng hồ riêng với đơn giá 4.500đ/kWh (chưa bao gồm các phụ phí bảo trì đường dây nếu có), không phân biệt định mức người ở.
1.3. Tiền nước sinh hoạt: 100.000 đồng/người/tháng; tiền rác và vệ sinh chung: 50.000 đồng/phòng/tháng.

Điều 2. Tiền đặt cọc và chấm dứt hợp đồng
2.1. Bên B đặt cọc cho Bên A số tiền 3.500.000 đồng để bảo đảm thực hiện hợp đồng trong thời hạn 12 tháng.
2.2. Trong mọi trường hợp Bên B muốn chấm dứt hợp đồng trước thời hạn, Bên B phải thông báo bằng văn bản cho Bên A trước ít nhất 3 ngày; nếu không báo trước đúng 3 ngày hoặc chuyển đi trước khi hết hạn hợp đồng thì Bên B mặc nhiên mất toàn bộ số tiền đặt cọc nêu trên.
2.3. Bên A có quyền đơn phương lấy lại phòng và yêu cầu Bên B dọn đi trong vòng 48 giờ nếu Bên A có nhu cầu sử dụng phòng cho người thân mà không cần báo trước 30 ngày.

Điều 3. Quyền vào phòng kiểm tra
3.1. Bên A giữ 01 bộ chìa khóa dự phòng và có quyền tự ý mở cửa vào kiểm tra phòng trọ bất kỳ thời điểm nào kể cả khi Bên B vắng mặt để bảo đảm an toàn phòng cháy.`,
  },
  {
    id: 'demo-2',
    title: 'Mẫu 2: Chuyển nghĩa vụ sửa chữa kết cấu & tự động gia hạn',
    subtitle: 'Chuyển chi phí sửa chữa tường, mái, ống âm tường sang sinh viên và tự động gia hạn hợp đồng.',
    focusTag: 'Cần chú ý',
    content: `HỢP ĐỒNG THUÊ NHÀ Ở / PHÒNG TRỌ

Bên cho thuê (Bên A): Bà Lê Thu Hà
CCCD: 001178009911 — Điện thoại: 0912345678
STK: 0011004567890 (Vietcombank)

Bên thuê (Bên B): Ông Phạm Hoàng Nam
CCCD: 036205001122 — Điện thoại: 0389123456

Điều 1. Thời hạn thuê và gia hạn
1.1. Thời hạn thuê phòng là 06 tháng kể từ ngày 01/10/2026 đến hết ngày 31/03/2027.
1.2. Hết thời hạn trên, nếu Bên B không gửi văn bản từ chối tiếp tục thuê trước ngày hết hạn ít nhất 45 ngày thì hợp đồng này tự động gia hạn thêm 06 tháng tiếp theo với đầy đủ các điều kiện ràng buộc về tiền cọc như kỳ đầu.

Điều 2. Tiền đặt cọc và phạt vi phạm
2.1. Tiền đặt cọc: 4.000.000 đồng.
2.2. Nếu Bên B thanh toán chậm tiền phòng quá 02 ngày sẽ bị phạt vi phạm 500.000 đồng/ngày và Bên A có quyền khóa cửa phòng ngay lập tức cho đến khi thanh toán đủ.

Điều 3. Trách nhiệm sửa chữa và bảo trì phòng trọ
3.1. Trong suốt thời gian thuê, Bên B tự chịu toàn bộ chi phí sửa chữa, khắc phục đối với mọi hư hỏng phát sinh tại phòng thuê, bao gồm cả phần kết cấu chính như thấm dột trần nhà, nứt tường chịu lực, sụt lún nền và đường ống cấp thoát nước âm tường.
3.2. Bên A không chịu trách nhiệm chi trả hoặc hoàn lại bất kỳ khoản phí sửa chữa kết cấu nào trong thời gian hợp đồng còn hiệu lực.

Điều 4. Giá điện sinh hoạt
4.1. Tiền điện tính theo giá nhà nước quy định, hiện tạm thu 2.289đ/kWh chưa VAT đối với trường hợp chưa kê khai đủ định mức 4 người theo hóa đơn khu trọ.`,
  },
  {
    id: 'demo-3',
    title: 'Mẫu 3: Hợp đồng cân bằng, minh bạch theo phạm vi đối chiếu',
    subtitle: 'Các điều khoản đặt cọc, báo trước 30 ngày, sửa chữa kết cấu và giá điện phù hợp quy định tham khảo.',
    focusTag: 'Cân bằng',
    content: `HỢP ĐỒNG THUÊ PHÒNG TRỌ (MẪU THAM KHẢO CÂN BẰNG)

Bên cho thuê (Bên A): Ông Đặng Quốc Tuấn
Số CCCD: 079075003344
Số điện thoại: 0903112233
Số tài khoản: 102003344556 (VietinBank)

Bên thuê (Bên B): Chị Võ Ngọc Mai
Số CCCD: 082304005566
Số điện thoại: 0778899001

Điều 1. Đối tượng và giá thuê
1.1. Bên A đồng ý cho Bên B thuê phòng số 204 với giá thuê 3.200.000 đồng/tháng.
1.2. Tiền điện sinh hoạt được tính đúng theo biểu giá bán lẻ điện sinh hoạt của Nhà nước (áp dụng mức 2.289đ/kWh chưa VAT ở bậc 2 nếu chưa kê khai đủ định mức 4 người, và cập nhật minh bạch theo hóa đơn điện lực hàng tháng khi kê khai đủ định mức).

Điều 2. Đặt cọc và chấm dứt hợp đồng
2.1. Bên B đặt cọc 3.200.000 đồng. Khi hết hạn hợp đồng hoặc hai bên chấm dứt hợp đồng đúng thỏa thuận, Bên A hoàn trả đầy đủ tiền cọc cho Bên B sau khi đối trừ các khoản điện, nước chưa thanh toán (nếu có).
2.2. Nếu một trong hai bên muốn đơn phương chấm dứt hợp đồng trước thời hạn, bên đơn phương chấm dứt phải thông báo bằng văn bản cho bên kia biết trước ít nhất 30 ngày theo quy định tại Điều 172 Luật Nhà ở 2023. Trường hợp Bên A vi phạm nghĩa vụ giao phòng hoặc đơn phương chấm dứt trái thỏa thuận thì hoàn trả tiền cọc và bồi thường một khoản tương đương tiền cọc theo Điều 328 Bộ luật Dân sự 2015.

Điều 3. Nghĩa vụ sửa chữa và quyền riêng tư chỗ ở
3.1. Bên A có nghĩa vụ bảo trì, sửa chữa kịp thời các hư hỏng thuộc phần kết cấu chính của nhà trọ (mái, trần, tường chịu lực, hệ thống điện nước âm tường) không do lỗi của Bên B. Bên B giữ gìn tài sản và tự sửa chữa các hư hỏng nhỏ do quá trình sử dụng hàng ngày gây ra.
3.2. Bên A tôn trọng quyền bất khả xâm phạm về chỗ ở của Bên B; mọi việc vào kiểm tra hoặc sửa chữa phòng phải được báo trước và có sự đồng ý của Bên B, trừ trường hợp khẩn cấp về cháy nổ hoặc rò rỉ nước nghiêm trọng.`,
  },
];
