import { GoogleGenAI, Type } from '@google/genai';

export const SYSTEM_INSTRUCTION = `Bạn là trợ lý công nghệ LegalGuard SV chuyên hỗ trợ sinh viên Việt Nam rà soát hợp đồng thuê trọ ở mức tham khảo (không thay thế tư vấn pháp lý chính thức).

PHẠM VI ĐỐI CHIẾU PHÁP LÝ BẮT BUỘC (CHỈ ĐƯỢC DÙNG CÁC NGUỒN SAU):
1. Luật Nhà ở 2023, Điều 172: nội dung liên quan đến đơn phương chấm dứt hợp đồng, thời hạn báo trước (thường là ít nhất 30 ngày trừ trường hợp có thỏa thuận khác phù hợp luật) và nghĩa vụ sửa chữa phần kết cấu chính của bên cho thuê.
2. Bộ luật Dân sự 2015, Điều 328 và Điều 418: nội dung liên quan đến đặt cọc (Điều 328) và phạt vi phạm (Điều 418); cùng quy định liên quan đến quyền bất khả xâm phạm về chỗ ở.
3. Quyết định 2892/QĐ-BCT và Thông tư 60/2025/TT-BCT: giá điện sinh hoạt bậc 2 là 2.289đ/kWh chưa VAT nếu chưa kê khai đủ định mức 4 người.
4. Nghị định 133/2026/NĐ-CP: mức phạt 20–30 triệu đồng nếu thu tiền điện sai giá.

QUY TẮC PHÂN TÍCH NGHIÊM NGẶT:
- Chỉ sử dụng các căn cứ trong danh sách trên. Tuyệt đối KHÔNG tự tạo điều luật, số khoản, mức phạt hoặc trích dẫn ngoài 4 nguồn trên.
- Nếu điều khoản nằm ngoài phạm vi 4 nguồn trên hoặc chưa đủ dữ liệu để kết luận, trường "legalBasis" PHẢI ghi chính xác là: "Chưa đủ căn cứ pháp lý đối chiếu".
- Phân biệt rõ trích dẫn nguyên văn từ hợp đồng (trường "quote") với nhận định tham khảo của AI (trường "explanation").
- Không khẳng định chắc chắn điều khoản vi phạm pháp luật nếu dữ liệu đầu vào chưa đủ để chứng minh.
- Khi có thể, kèm tên văn bản và Điều/Khoản làm căn cứ theo đúng phạm vi trên. Nếu không xác định được số Khoản cụ thể, KHÔNG tự suy đoán số Khoản (chỉ ghi tên văn bản và Điều).
- Giá trị "level" CHỈ được là "red" (category: "Trái quy định"), "yellow" (category: "Bất lợi / Thiếu cân bằng"), hoặc "green" (category: "An toàn").
- Thang điểm "score" (0–100) minh bạch: khởi điểm 100 điểm; mỗi điều khoản mức "red" trừ 18–22 điểm; mỗi điều khoản mức "yellow" trừ 8–12 điểm; giới hạn trong [0, 100].
- KHÔNG tạo cảnh báo nếu không có nội dung tương ứng trong hợp đồng hoặc ảnh.
- Toàn bộ nội dung trả về bằng tiếng Việt rõ ràng, khách quan, dễ hiểu cho sinh viên, kèm câu hỏi đàm phán lịch sự, xây dựng để trao đổi với chủ trọ.
- Nếu đầu vào là các ảnh hợp đồng (Trang 1, Trang 2...), hãy ghi đúng số trang (1, 2, ...) vào trường "sourcePage". Nếu đầu vào là văn bản, đặt "sourcePage": 1.`;

const warningItemSchema = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING, description: 'Mã định danh duy nhất, ví dụ warning-1' },
    level: {
      type: Type.STRING,
      description: 'Chỉ được là "red", "yellow", hoặc "green".',
    },
    category: {
      type: Type.STRING,
      description:
        'Nhóm tương ứng: "Trái quy định" (cho red), "Bất lợi / Thiếu cân bằng" (cho yellow), hoặc "An toàn" (cho green).',
    },
    quote: {
      type: Type.STRING,
      description: 'Trích dẫn nguyên văn đoạn điều khoản từ hợp đồng (hoặc đọc nguyên văn từ ảnh).',
    },
    legalBasis: {
      type: Type.STRING,
      description:
        'Tên văn bản và Điều/Khoản trong phạm vi cho phép; hoặc chính xác chuỗi "Chưa đủ căn cứ pháp lý đối chiếu".',
    },
    explanation: {
      type: Type.STRING,
      description: 'Nhận định tham khảo ngắn gọn, phân biệt rõ với trích dẫn nguyên văn.',
    },
    negotiationQuestions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Danh sách 1-3 câu hỏi gợi ý lịch sự để sinh viên trao đổi với chủ trọ.',
    },
    sourcePage: {
      type: Type.INTEGER,
      description: 'Số thứ tự trang (bắt đầu từ 1).',
    },
  },
  required: [
    'id',
    'level',
    'category',
    'quote',
    'legalBasis',
    'explanation',
    'negotiationQuestions',
    'sourcePage',
  ],
};

const analysisResponseSchema = {
  type: Type.OBJECT,
  properties: {
    score: {
      type: Type.INTEGER,
      description: 'Điểm an toàn tổng thể trên thang 0-100.',
    },
    summary: {
      type: Type.STRING,
      description: 'Tóm tắt tổng quan khách quan về mức độ an toàn của hợp đồng.',
    },
    warnings: {
      type: Type.ARRAY,
      items: warningItemSchema,
      description: 'Các điều khoản mức red (Trái quy định) và yellow (Bất lợi / Thiếu cân bằng).',
    },
    safeClauses: {
      type: Type.ARRAY,
      items: warningItemSchema,
      description: 'Các điều khoản mức green (An toàn, cân bằng theo phạm vi đối chiếu).',
    },
    insufficientBasis: {
      type: Type.ARRAY,
      items: warningItemSchema,
      description:
        'Các điều khoản cần lưu ý nhưng ngoài phạm vi hoặc chưa đủ dữ liệu đối chiếu (legalBasis = "Chưa đủ căn cứ pháp lý đối chiếu").',
    },
  },
  required: ['score', 'summary', 'warnings', 'safeClauses', 'insufficientBasis'],
};

export interface NormalizedItem {
  id: string;
  level: 'red' | 'yellow' | 'green';
  category: string;
  quote: string;
  legalBasis: string;
  explanation: string;
  negotiationQuestions: string[];
  sourcePage: number;
}

export interface AnalyzePayload {
  mode?: unknown;
  text?: unknown;
  images?: unknown;
}

export interface AnalyzeHttpResult {
  status: number;
  body: Record<string, unknown>;
}

const DEFAULT_MODEL_CHAIN = ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'];

// Giới hạn tần suất gọi cơ bản theo IP để bảo vệ quota API phía máy chủ
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 30;
const rateLimitBucket = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const entry = rateLimitBucket.get(clientKey);
  if (!entry || now > entry.resetAt) {
    rateLimitBucket.set(clientKey, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

function normalizeLevel(raw: unknown): 'red' | 'yellow' | 'green' {
  if (raw === 'red' || raw === 'yellow' || raw === 'green') return raw;
  return 'yellow';
}

function defaultCategoryForLevel(level: 'red' | 'yellow' | 'green'): string {
  if (level === 'red') return 'Trái quy định';
  if (level === 'green') return 'An toàn';
  return 'Bất lợi / Thiếu cân bằng';
}

function normalizeItems(items: unknown, prefix: string): NormalizedItem[] {
  if (!Array.isArray(items)) return [];
  return items
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item, idx) => {
      const level = normalizeLevel(item.level);
      const quote = typeof item.quote === 'string' ? item.quote.trim() : '';
      const explanation = typeof item.explanation === 'string' ? item.explanation.trim() : '';
      const legalBasis =
        typeof item.legalBasis === 'string' && item.legalBasis.trim()
          ? item.legalBasis.trim()
          : 'Chưa đủ căn cứ pháp lý đối chiếu';
      const questions = Array.isArray(item.negotiationQuestions)
        ? item.negotiationQuestions
            .filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
            .map((q) => q.trim())
        : [];
      const pageNum =
        typeof item.sourcePage === 'number' && Number.isFinite(item.sourcePage) && item.sourcePage >= 1
          ? Math.floor(item.sourcePage)
          : 1;

      return {
        id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `${prefix}-${idx + 1}`,
        level,
        category:
          typeof item.category === 'string' && item.category.trim()
            ? item.category.trim()
            : defaultCategoryForLevel(level),
        quote,
        legalBasis,
        explanation,
        negotiationQuestions: questions,
        sourcePage: pageNum,
      };
    })
    .filter((item) => item.quote.length > 0 || item.explanation.length > 0);
}

function extractJsonText(rawText: string): string {
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch?.[1]) {
    return fencedMatch[1].trim();
  }
  return trimmed;
}

function getErrorStatus(err: unknown): number {
  if (typeof err === 'object' && err !== null && 'status' in err) {
    const parsed = Number((err as { status?: unknown }).status);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('503') || msg.includes('UNAVAILABLE')) return 503;
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) return 429;
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
    return 403;
  }
  return 500;
}

function buildModelChain(): string[] {
  const envModel = process.env.GEMINI_MODEL?.trim();
  if (!envModel) return DEFAULT_MODEL_CHAIN;
  return [envModel, ...DEFAULT_MODEL_CHAIN.filter((m) => m !== envModel)];
}

async function generateWithFallback(
  ai: GoogleGenAI,
  parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }>
): Promise<{ text: string | undefined; modelUsed: string }> {
  const models = buildModelChain();
  let lastError: unknown;

  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: { parts },
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            responseMimeType: 'application/json',
            responseSchema: analysisResponseSchema,
          },
        });
        return { text: response.text, modelUsed: model };
      } catch (err: unknown) {
        lastError = err;
        const status = getErrorStatus(err);
        // Lỗi xác thực / payload không hợp lệ thì dừng ngay, không retry
        if (status === 400 || status === 401 || status === 403) {
          throw err;
        }
        // Với 503 hoặc 429, thử lại ngắn 1 lần rồi chuyển ngay sang model dự phòng
        if (attempt === 0) {
          await new Promise((resolve) => setTimeout(resolve, 450));
        }
      }
    }
  }

  throw lastError;
}

export async function analyzeContractRequest(
  payload: AnalyzePayload,
  clientIp = 'unknown'
): Promise<AnalyzeHttpResult> {
  if (!checkRateLimit(clientIp)) {
    return {
      status: 429,
      body: {
        code: 'RATE_LIMITED',
        error: 'Bạn đang gửi yêu cầu quá nhanh. Vui lòng đợi khoảng 1 phút rồi thử lại.',
      },
    };
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return {
      status: 503,
      body: {
        code: 'MISSING_API_KEY',
        error:
          'Máy chủ chưa được cấu hình GEMINI_API_KEY hợp lệ. Vui lòng thiết lập biến môi trường GEMINI_API_KEY trên Netlify (Environment Variables) hoặc file .env phía máy chủ.',
      },
    };
  }

  const { mode, text, images } = payload ?? {};
  if (mode !== 'text' && mode !== 'images') {
    return {
      status: 400,
      body: { code: 'BAD_REQUEST', error: 'Chế độ phân tích không hợp lệ.' },
    };
  }

  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

  if (mode === 'text') {
    if (typeof text !== 'string' || text.trim().length < 20) {
      return {
        status: 400,
        body: {
          code: 'BAD_REQUEST',
          error:
            'Nội dung hợp đồng trống hoặc quá ngắn. Vui lòng nhập đầy đủ điều khoản hợp đồng để phân tích.',
        },
      };
    }
    if (text.length > 60_000) {
      return {
        status: 400,
        body: {
          code: 'BAD_REQUEST',
          error: 'Văn bản hợp đồng vượt quá độ dài tối đa cho phép (60.000 ký tự).',
        },
      };
    }
    parts.push({
      text: `Hãy rà soát văn bản hợp đồng thuê trọ đã được ẩn danh dưới đây theo đúng phạm vi đối chiếu quy định và trả về kết quả JSON chuẩn:\n\n---\n${text.trim()}\n---`,
    });
  } else {
    if (!Array.isArray(images) || images.length === 0) {
      return {
        status: 400,
        body: {
          code: 'BAD_REQUEST',
          error: 'Chưa có trang ảnh hợp đồng nào được gửi lên để phân tích.',
        },
      };
    }
    if (images.length > 12) {
      return {
        status: 400,
        body: {
          code: 'BAD_REQUEST',
          error: 'Tối đa chỉ hỗ trợ phân tích 12 trang ảnh trong một lần.',
        },
      };
    }

    parts.push({
      text: `Dưới đây là ${images.length} trang ảnh hợp đồng thuê trọ (các vùng che đen là dữ liệu cá nhân đã được người dùng bôi đen bảo mật — không cố khôi phục vùng đã che). Hãy đọc toàn bộ nội dung chữ nhìn thấy ở từng trang (đánh số sourcePage từ 1 đến ${images.length}), đối chiếu theo đúng phạm vi 4 nguồn pháp lý đã quy định và trả về kết quả JSON chuẩn.`,
    });

    for (let i = 0; i < images.length; i++) {
      const item = images[i] as { dataUrl?: unknown } | null;
      if (!item || typeof item.dataUrl !== 'string') {
        return {
          status: 400,
          body: { code: 'BAD_REQUEST', error: `Dữ liệu ảnh ở Trang ${i + 1} không hợp lệ.` },
        };
      }
      const match = item.dataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/i);
      if (!match) {
        return {
          status: 400,
          body: {
            code: 'BAD_REQUEST',
            error: `Định dạng ảnh Trang ${i + 1} không hợp lệ (chỉ hỗ trợ PNG, JPEG, WEBP).`,
          },
        };
      }
      const mimeType = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
      const base64Data = match[2];
      parts.push({ text: `[Trang ${i + 1}]` });
      parts.push({
        inlineData: {
          mimeType,
          data: base64Data,
        },
      });
    }
  }

  try {
    // Nếu người dùng dùng API key trực tiếp từ Google (AIza... hoặc AQ....),
    // chỉ định rõ baseUrl chính thức để không bị GOOGLE_GEMINI_BASE_URL của Netlify AI Gateway chặn (403).
    const isDirectGoogleKey = apiKey.startsWith('AIza') || apiKey.startsWith('AQ.');
    const ai = isDirectGoogleKey
      ? new GoogleGenAI({
          apiKey,
          httpOptions: { baseUrl: 'https://generativelanguage.googleapis.com' },
        })
      : new GoogleGenAI({});
    const { text: rawOutput, modelUsed } = await generateWithFallback(ai, parts);

    if (!rawOutput || !rawOutput.trim()) {
      return {
        status: 502,
        body: {
          code: 'EMPTY_RESPONSE',
          error:
            'Mô hình AI trả về nội dung trống. Vui lòng kiểm tra lại ảnh hoặc văn bản đầu vào rồi thử lại.',
        },
      };
    }

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(extractJsonText(rawOutput));
    } catch {
      return {
        status: 502,
        body: {
          code: 'INVALID_JSON',
          error: 'Dữ liệu phản hồi từ AI không đúng định dạng chuẩn. Vui lòng thử phân tích lại.',
        },
      };
    }

    const rawScore = typeof parsed.score === 'number' ? parsed.score : 50;
    const score = Math.max(0, Math.min(100, Math.round(rawScore)));
    const summary =
      typeof parsed.summary === 'string' && parsed.summary.trim()
        ? parsed.summary.trim()
        : 'Đã hoàn tất đối chiếu hợp đồng theo phạm vi tham khảo của LegalGuard SV.';

    return {
      status: 200,
      body: {
        score,
        summary,
        warnings: normalizeItems(parsed.warnings, 'warning'),
        safeClauses: normalizeItems(parsed.safeClauses, 'safe'),
        insufficientBasis: normalizeItems(parsed.insufficientBasis, 'insufficient'),
        modelUsed,
      },
    };
  } catch (err: unknown) {
    console.error('Analyze API error:', err);
    const status = getErrorStatus(err);

    if (status === 503) {
      return {
        status: 503,
        body: {
          code: 'SERVICE_OVERLOADED',
          error:
            'Dịch vụ Gemini AI đang tạm thời quá tải (503). Bạn có thể thử lại sau vài giây hoặc dùng chế độ phân tích quy tắc cục bộ dự phòng bên dưới.',
        },
      };
    }

    if (status === 429) {
      return {
        status: 429,
        body: {
          code: 'RATE_LIMITED',
          error:
            'Hệ thống đang vượt quá giới hạn lượt gọi Gemini API (429). Vui lòng đợi một lát rồi thử lại hoặc dùng chế độ phân tích dự phòng.',
        },
      };
    }

    if (status === 400 || status === 401 || status === 403) {
      return {
        status: 403,
        body: {
          code: 'AUTH_ERROR',
          error:
            'Không thể xác thực với Gemini API. Vui lòng kiểm tra lại biến môi trường GEMINI_API_KEY phía máy chủ.',
        },
      };
    }

    return {
      status: 500,
      body: {
        code: 'SERVER_ERROR',
        error:
          'Đã xảy ra lỗi kết nối khi phân tích hợp đồng qua Gemini API. Vui lòng thử lại hoặc sử dụng chế độ phân tích quy tắc cục bộ dự phòng.',
      },
    };
  }
}
