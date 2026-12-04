import type { AnalysisResult, ContractWarning } from '../types/contract';

/**
 * Tách văn bản hợp đồng thành các câu/mục thực tế để trích dẫn nguyên văn
 * từ chính tài liệu người dùng nhập (tuyệt đối không hardcode câu chữ mẫu).
 */
function extractClauses(text: string): string[] {
  return text
    .split(/\n+/)
    .flatMap((line) => line.split(/(?<=[.;!?])\s+/))
    .map((s) => s.trim())
    .filter((s) => s.length >= 12);
}

function findMatchingClause(clauses: string[], pattern: RegExp): string | null {
  for (const clause of clauses) {
    if (pattern.test(clause)) {
      return clause;
    }
  }
  return null;
}

/**
 * Bộ phân tích quy tắc cục bộ (Offline Rule-based Fallback).
 * Chỉ sử dụng khi người dùng chủ động kích hoạt lúc không kết nối được Gemini API.
 * Luôn trích dẫn nguyên văn đoạn điều khoản thật trong văn bản đầu vào.
 */
export function runOfflineRuleBasedAnalysis(redactedText: string): AnalysisResult {
  const clauses = extractClauses(redactedText);
  const warnings: ContractWarning[] = [];
  const safeClauses: ContractWarning[] = [];
  const insufficientBasis: ContractWarning[] = [];

  let warnIdx = 1;
  let safeIdx = 1;

  // 1. Kiểm tra giá điện sinh hoạt
  const elecClause = findMatchingClause(clauses, /(?:tiền\s*điện|điện\s*sinh\s*hoạt|kwh|\/số\s*điện)/i);
  if (elecClause) {
    const priceMatch = elecClause.match(/(\d{1,2}[.,]\d{3}|\d{4,5})\s*(?:đ|vnđ|vnd|đồng)?\s*\/\s*(?:kwh|số)/i);
    const parsedPrice = priceMatch ? Number(priceMatch[1].replace(/[.,]/g, '')) : null;

    if (parsedPrice !== null && parsedPrice > 2500) {
      warnings.push({
        id: `offline-warn-${warnIdx++}`,
        level: 'red',
        category: 'Trái quy định',
        quote: elecClause,
        legalBasis: 'Quyết định 2892/QĐ-BCT, Thông tư 60/2025/TT-BCT và Nghị định 133/2026/NĐ-CP',
        explanation: `Đơn giá điện ghi nhận khoảng ${parsedPrice.toLocaleString('vi-VN')}đ/kWh cao hơn mức tham chiếu bậc 2 (2.289đ/kWh chưa VAT khi chưa kê khai đủ định mức 4 người). Việc thu tiền điện sinh hoạt cao hơn giá quy định có thể thuộc khung xử phạt 20–30 triệu đồng theo Nghị định 133/2026/NĐ-CP.`,
        negotiationQuestions: [
          'Anh/chị có thể hỗ trợ đăng ký định mức 4 người/hộ để tính tiền điện theo đúng hóa đơn điện lực nhà nước không ạ?',
          'Trường hợp chưa kê khai đủ định mức, mình có thể áp dụng mức giá điện sinh hoạt bậc 2 theo quy định (2.289đ/kWh chưa VAT) được không ạ?',
        ],
        sourcePage: 1,
      });
    } else if (/2[.,]289|giá\s*nhà\s*nước|biểu\s*giá\s*bán\s*lẻ/i.test(elecClause)) {
      safeClauses.push({
        id: `offline-safe-${safeIdx++}`,
        level: 'green',
        category: 'An toàn',
        quote: elecClause,
        legalBasis: 'Quyết định 2892/QĐ-BCT & Thông tư 60/2025/TT-BCT',
        explanation:
          'Điều khoản tiền điện thể hiện việc áp dụng theo khung giá điện sinh hoạt của Nhà nước / mức bậc 2 tham chiếu.',
        negotiationQuestions: [],
        sourcePage: 1,
      });
    }
  }

  // 2. Kiểm tra điều khoản mất cọc / phạt vi phạm nặng / khóa cửa
  const depositPenaltyClause = findMatchingClause(
    clauses,
    /(?:mất\s*(?:toàn\s*bộ\s*)?(?:số\s*)?tiền\s*(?:đặt\s*)?cọc|khóa\s*cửa|phạt\s*(?:vi\s*phạm)?\s*\d+)/i
  );
  if (depositPenaltyClause) {
    const isSevere = /khóa\s*cửa|mất\s*toàn\s*bộ/i.test(depositPenaltyClause);
    warnings.push({
      id: `offline-warn-${warnIdx++}`,
      level: isSevere ? 'red' : 'yellow',
      category: isSevere ? 'Trái quy định' : 'Bất lợi / Thiếu cân bằng',
      quote: depositPenaltyClause,
      legalBasis: 'Bộ luật Dân sự 2015, Điều 328 & Điều 418',
      explanation:
        'Điều khoản quy định mức phạt hoặc mất toàn bộ tiền cọc / khóa cửa bất cân xứng. Theo Bộ luật Dân sự 2015, cần tách bạch rõ nghĩa vụ đặt cọc (Điều 328) và phạt vi phạm (Điều 418), đồng thời bảo đảm quyền sử dụng hợp pháp chỗ ở.',
      negotiationQuestions: [
        'Mình có thể bổ sung điều khoản hoàn cọc tương ứng khi báo trước đủ 30 ngày hoặc có lý do bất khả kháng không ạ?',
        'Nếu chậm đóng tiền nhà vì lý do khách quan, anh/chị có thể cho phép thời gian nhắc nhở hợp lý thay vì áp dụng mức phạt cao hoặc khóa cửa phòng không ạ?',
      ],
      sourcePage: 1,
    });
  }

  // 3. Kiểm tra đơn phương lấy lại phòng gấp không báo trước 30 ngày
  const evictionClause = findMatchingClause(
    clauses,
    /(?:48\s*giờ|24\s*giờ|không\s*cần\s*báo\s*trước\s*30\s*ngày|lấy\s*lại\s*phòng.*(?:ngay|gấp))/i
  );
  if (evictionClause) {
    warnings.push({
      id: `offline-warn-${warnIdx++}`,
      level: 'red',
      category: 'Trái quy định',
      quote: evictionClause,
      legalBasis: 'Luật Nhà ở 2023, Điều 172',
      explanation:
        'Điều khoản cho phép bên cho thuê thu hồi phòng trong thời gian quá ngắn mà không báo trước 30 ngày là thiếu cân bằng và không phù hợp tinh thần Điều 172 Luật Nhà ở 2023 về đơn phương chấm dứt hợp đồng.',
      negotiationQuestions: [
        'Để em có đủ thời gian tìm chỗ ở mới khi cần chuyển đi, hợp đồng có thể thống nhất cả hai bên đều báo trước ít nhất 30 ngày theo Điều 172 Luật Nhà ở 2023 không ạ?',
      ],
      sourcePage: 1,
    });
  }

  // 4. Kiểm tra tự ý vào phòng / chìa khóa dự phòng
  const privacyClause = findMatchingClause(
    clauses,
    /(?:chìa\s*khóa\s*dự\s*phòng|tự\s*ý\s*mở\s*cửa|vào\s*kiểm\s*tra.*(?:bất\s*kỳ|vắng\s*mặt))/i
  );
  if (privacyClause) {
    warnings.push({
      id: `offline-warn-${warnIdx++}`,
      level: 'red',
      category: 'Trái quy định',
      quote: privacyClause,
      legalBasis: 'Bộ luật Dân sự 2015 (quyền bất khả xâm phạm về chỗ ở)',
      explanation:
        'Cho phép bên cho thuê tự ý mở cửa vào phòng khi người thuê vắng mặt tiềm ẩn rủi ro xâm phạm quyền riêng tư và bất khả xâm phạm về chỗ ở.',
      negotiationQuestions: [
        'Trừ trường hợp khẩn cấp như cháy nổ hay rò rỉ nước, anh/chị có thể bổ sung điều khoản luôn báo trước và chỉ vào phòng khi có sự đồng ý của em không ạ?',
      ],
      sourcePage: 1,
    });
  }

  // 5. Kiểm tra đẩy nghĩa vụ sửa chữa kết cấu chính sang sinh viên
  const repairRiskClause = findMatchingClause(
    clauses,
    /(?:bên\s*b\s*tự\s*chịu|người\s*thuê.*chịu).*(?:kết\s*cấu\s*chính|thấm\s*dột|nứt\s*tường|âm\s*tường)/i
  );
  if (repairRiskClause) {
    warnings.push({
      id: `offline-warn-${warnIdx++}`,
      level: 'yellow',
      category: 'Bất lợi / Thiếu cân bằng',
      quote: repairRiskClause,
      legalBasis: 'Luật Nhà ở 2023, Điều 172',
      explanation:
        'Việc chuyển trách nhiệm sửa chữa hư hỏng thuộc phần kết cấu chính (mái, tường chịu lực, hệ thống âm tường) sang người thuê là bất lợi; nghĩa vụ sửa chữa lớn vốn gắn với bên cho thuê.',
      negotiationQuestions: [
        'Em xin chịu trách nhiệm sửa các hư hỏng nhỏ do quá trình sử dụng, còn các hư hỏng kết cấu lớn như thấm dột trần hay ống nước âm tường anh/chị hỗ trợ sửa chữa giúp em được không ạ?',
      ],
      sourcePage: 1,
    });
  }

  // 6. Kiểm tra điều khoản tự động gia hạn ràng buộc
  const autoRenewClause = findMatchingClause(clauses, /tự\s*động\s*gia\s*hạn/i);
  if (autoRenewClause) {
    warnings.push({
      id: `offline-warn-${warnIdx++}`,
      level: 'yellow',
      category: 'Bất lợi / Thiếu cân bằng',
      quote: autoRenewClause,
      legalBasis: 'Luật Nhà ở 2023, Điều 172',
      explanation:
        'Điều khoản tự động gia hạn kèm thời hạn báo trước dài dễ khiến sinh viên bị ràng buộc thêm kỳ thuê mới nếu quên gửi thông báo.',
      negotiationQuestions: [
        'Khi gần hết hạn hợp đồng, hai bên có thể trao đổi xác nhận bằng tin nhắn/văn bản trước 30 ngày thay vì tự động gia hạn mặc định không ạ?',
      ],
      sourcePage: 1,
    });
  }

  // 7. Nhận diện một số điều khoản cân bằng, an toàn
  const notice30Safe = findMatchingClause(
    clauses,
    /(?:báo\s*trước.*30\s*ngày.*(?:điều\s*172|một\s*trong\s*hai\s*bên)|hoàn\s*trả\s*đầy\s*đủ\s*tiền\s*cọc)/i
  );
  if (notice30Safe) {
    safeClauses.push({
      id: `offline-safe-${safeIdx++}`,
      level: 'green',
      category: 'An toàn',
      quote: notice30Safe,
      legalBasis: 'Luật Nhà ở 2023, Điều 172 & Bộ luật Dân sự 2015, Điều 328',
      explanation:
        'Điều khoản về thời hạn báo trước hoặc hoàn trả tiền cọc tương đối minh bạch và cân bằng cho hai bên.',
      negotiationQuestions: [],
      sourcePage: 1,
    });
  }

  const repairSafe = findMatchingClause(
    clauses,
    /(?:bên\s*a\s*có\s*nghĩa\s*vụ\s*bảo\s*trì|tôn\s*trọng\s*quyền\s*bất\s*khả\s*xâm\s*phạm)/i
  );
  if (repairSafe) {
    safeClauses.push({
      id: `offline-safe-${safeIdx++}`,
      level: 'green',
      category: 'An toàn',
      quote: repairSafe,
      legalBasis: 'Luật Nhà ở 2023, Điều 172 & Bộ luật Dân sự 2015',
      explanation:
        'Điều khoản phân định hợp lý trách nhiệm sửa chữa lớn của bên cho thuê hoặc tôn trọng quyền riêng tư chỗ ở.',
      negotiationQuestions: [],
      sourcePage: 1,
    });
  }

  // Nếu không khớp quy tắc cụ thể nào, ghi nhận minh bạch thay vì bịa cảnh báo
  if (warnings.length === 0 && safeClauses.length === 0 && clauses.length > 0) {
    insufficientBasis.push({
      id: 'offline-insufficient-1',
      level: 'yellow',
      category: 'Bất lợi / Thiếu cân bằng',
      quote: clauses[0].slice(0, 260),
      legalBasis: 'Chưa đủ căn cứ pháp lý đối chiếu',
      explanation:
        'Bộ lọc quy tắc cục bộ chưa phát hiện từ khóa rủi ro điển hình trong 4 nguồn luật đối chiếu. Bạn nên thử kết nối lại Gemini AI để phân tích ngữ nghĩa sâu hơn.',
      negotiationQuestions: [
        'Anh/chị có thể làm rõ thêm cách tính tiền điện, thời hạn báo trước khi trả phòng và điều kiện hoàn cọc trong hợp đồng không ạ?',
      ],
      sourcePage: 1,
    });
  }

  const redCount = warnings.filter((w) => w.level === 'red').length;
  const yellowCount = warnings.filter((w) => w.level === 'yellow').length;
  const score = Math.max(15, Math.min(95, 100 - redCount * 20 - yellowCount * 10));

  const summary =
    redCount > 0
      ? `Chế độ quy tắc cục bộ (dự phòng) phát hiện ${redCount} điều khoản có dấu hiệu rủi ro cao và ${yellowCount} điểm cần trao đổi thêm trực tiếp từ văn bản bạn cung cấp. Nên rà soát lại với Gemini AI khi kết nối ổn định.`
      : yellowCount > 0
        ? `Chế độ quy tắc cục bộ (dự phòng) ghi nhận ${yellowCount} điều khoản cần làm rõ thêm trước khi ký.`
        : 'Chế độ quy tắc cục bộ (dự phòng) chưa phát hiện dấu hiệu rủi ro lớn rõ rệt theo các từ khóa đối chiếu cơ bản.';

  return {
    score,
    summary,
    warnings,
    safeClauses,
    insufficientBasis,
    isOfflineFallback: true,
    modelUsed: 'offline-rule-based',
  };
}
