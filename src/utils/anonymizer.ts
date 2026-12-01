import type { AnonymizationResult } from '../types/contract';

const MASK_TOKEN = '[THONG_TIN_AN]';

/**
 * Bộ lọc Regex chạy hoàn toàn trên trình duyệt để ẩn danh dữ liệu nhạy cảm
 * trước khi gửi văn bản đến bước phân tích AI.
 */
export function anonymizeContractText(rawText: string): AnonymizationResult {
  if (!rawText) {
    return {
      redactedText: '',
      stats: { names: 0, cccd: 0, phones: 0, bankAccounts: 0, total: 0 },
    };
  }

  let text = rawText;
  let namesCount = 0;
  let cccdCount = 0;
  let phonesCount = 0;
  let bankAccountsCount = 0;

  // 1. Ẩn số CCCD 12 chữ số (hoặc dạng tách nhóm 3-3-3-3 / 4-4-4)
  const cccdRegex =
    /(?:(?:Số\s*)?(?:CCCD|Căn cước công dân|CMND\/CCCD|CMND)\s*(?:số|:)?\s*)?(\b\d{3}[\s.-]?\d{3}[\s.-]?\d{3}[\s.-]?\d{3}\b|\b\d{12}\b)/gi;
  text = text.replace(cccdRegex, (match, digits) => {
    if (match.includes(MASK_TOKEN)) return match;
    cccdCount += 1;
    return match.replace(digits, MASK_TOKEN);
  });

  // 2. Ẩn số điện thoại 10 chữ số Việt Nam (03x, 05x, 07x, 08x, 09x hoặc +84...)
  const phoneRegex =
    /(?:\+84|0)(?:3|5|7|8|9)(?:[\s.-]?\d){8}\b/g;
  text = text.replace(phoneRegex, (match) => {
    if (match.includes(MASK_TOKEN)) return match;
    phonesCount += 1;
    return MASK_TOKEN;
  });

  // 3. Ẩn số tài khoản ngân hàng (thường 8–19 chữ số đi kèm từ khóa tài khoản / STK)
  const bankRegex =
    /((?:Số\s*tài\s*khoản|Số\s*TK|STK|Tài\s*khoản(?:\s*ngân\s*hàng)?|TK\s*ngân\s*hàng)\s*(?:số|:)?\s*)(\d[\d\s.-]{6,20}\d)/gi;
  text = text.replace(bankRegex, (match, prefix, accountNum) => {
    if (accountNum.includes(MASK_TOKEN)) return match;
    const digitLen = accountNum.replace(/\D/g, '').length;
    if (digitLen < 8 || digitLen > 20) return match;
    bankAccountsCount += 1;
    return `${prefix}${MASK_TOKEN}`;
  });

  // 4. Ẩn họ tên tiếng Việt đi sau các nhãn nhân thân phổ biến trong hợp đồng
  // Hỗ trợ cả viết hoa đầu từ hoặc IN HOA toàn bộ
  const vnUpper = 'A-ZÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝYỶỸĐ';
  const vnLower = 'a-zàáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ';
  const wordCap = `[${vnUpper}][${vnUpper}${vnLower}]{1,15}`;
  const fullNamePattern = `${wordCap}(?:\\s+${wordCap}){1,4}`;

  const labeledNameRegex = new RegExp(
    `((?:Họ\\s*(?:và\\s*)?tên|Ông\\/Bà|Ông|Bà|Anh|Chị|Chủ\\s*tài\\s*khoản|Đại\\s*diện|Tôi\\s*tên\\s*là|Bên\\s*cho\\s*thuê\\s*\\(Bên\\s*A\\)|Bên\\s*thuê\\s*\\(Bên\\s*B\\)|Chủ\\s*nhà|Người\\s*thuê)\\s*(?:là|:)?\\s*)(${fullNamePattern})(?=[\\s,;.)\\]\\n]|$)`,
    'gm'
  );

  text = text.replace(labeledNameRegex, (match, prefix, namePart) => {
    if (namePart.includes(MASK_TOKEN)) return match;
    // Bỏ qua các cụm từ chỉ vai trò pháp lý không phải tên riêng
    const lower = namePart.toLowerCase();
    if (
      lower.includes('bên cho thuê') ||
      lower.includes('bên thuê') ||
      lower.includes('chủ trọ') ||
      lower.includes('sinh viên') ||
      lower.includes('cộng hòa')
    ) {
      return match;
    }
    namesCount += 1;
    return `${prefix}${MASK_TOKEN}`;
  });

  // 5. Bắt thêm mẫu tên ở dòng chữ ký hoặc sau "Bên A:" / "Bên B:" nếu chưa được che
  const partyLineRegex = new RegExp(
    `((?:BÊN\\s*A|BÊN\\s*B|Bên\\s*A|Bên\\s*B)\\s*(?:\\([^)]*\\))?\\s*:\\s*(?:Ông\\/Bà|Ông|Bà)?\\s*)(${fullNamePattern})(?=[\\s,;.)\\]\\n]|$)`,
    'gm'
  );

  text = text.replace(partyLineRegex, (match, prefix, namePart) => {
    if (namePart.includes(MASK_TOKEN)) return match;
    const lower = namePart.toLowerCase();
    if (
      lower.includes('bên cho thuê') ||
      lower.includes('bên thuê') ||
      lower.includes('chủ trọ') ||
      lower.includes('sinh viên')
    ) {
      return match;
    }
    namesCount += 1;
    return `${prefix}${MASK_TOKEN}`;
  });

  return {
    redactedText: text,
    stats: {
      names: namesCount,
      cccd: cccdCount,
      phones: phonesCount,
      bankAccounts: bankAccountsCount,
      total: namesCount + cccdCount + phonesCount + bankAccountsCount,
    },
  };
}
