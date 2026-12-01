import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const SYSTEM_INSTRUCTION = `Bạn là trợ lý công nghệ LegalGuard SV chuyên hỗ trợ sinh viên Việt Nam rà soát hợp đồng thuê trọ ở mức tham khảo (không thay thế tư vấn pháp lý chính thức).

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
- Điểm "score" nằm trong khoảng 0 đến 100 (càng an toàn, cân bằng thì điểm càng cao; có điều khoản trái quy định nghiêm trọng thì điểm thấp).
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

interface NormalizedItem {
  id: string;
  level: 'red' | 'yellow' | 'green';
  category: string;
  quote: string;
  legalBasis: string;
  explanation: string;
  negotiationQuestions: string[];
  sourcePage: number;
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

async function generateWithRetry(
  ai: GoogleGenAI,
  parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }>,
  maxRetries = 2
) {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: analysisResponseSchema,
        },
      });
    } catch (err: unknown) {
      lastError = err;
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: unknown }).status)
          : 0;
      const isRetryable = status >= 500 || status === 0;
      if (!isRetryable || attempt === maxRetries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * Math.pow(2, attempt)));
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '30mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, hasApiKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post('/api/analyze', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.status(503).json({
          error:
            'Máy chủ chưa được cấu hình GEMINI_API_KEY hợp lệ. Vui lòng thiết lập biến môi trường GEMINI_API_KEY trong bảng Settings > Secrets hoặc file .env phía máy chủ.',
        });
        return;
      }

      const { mode, text, images } = req.body ?? {};

      if (mode !== 'text' && mode !== 'images') {
        res.status(400).json({ error: 'Chế độ phân tích không hợp lệ.' });
        return;
      }

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

      if (mode === 'text') {
        if (typeof text !== 'string' || text.trim().length < 20) {
          res.status(400).json({
            error: 'Nội dung hợp đồng trống hoặc quá ngắn. Vui lòng nhập đầy đủ điều khoản hợp đồng để phân tích.',
          });
          return;
        }
        if (text.length > 60000) {
          res.status(400).json({
            error: 'Văn bản hợp đồng vượt quá độ dài tối đa cho phép (60.000 ký tự).',
          });
          return;
        }
        parts.push({
          text: `Hãy rà soát văn bản hợp đồng thuê trọ đã được ẩn danh dưới đây theo đúng phạm vi đối chiếu quy định và trả về kết quả JSON chuẩn:\n\n---\n${text.trim()}\n---`,
        });
      } else {
        if (!Array.isArray(images) || images.length === 0) {
          res.status(400).json({
            error: 'Chưa có trang ảnh hợp đồng nào được gửi lên để phân tích.',
          });
          return;
        }
        if (images.length > 12) {
          res.status(400).json({
            error: 'Tối đa chỉ hỗ trợ phân tích 12 trang ảnh trong một lần.',
          });
          return;
        }

        parts.push({
          text: `Dưới đây là ${images.length} trang ảnh hợp đồng thuê trọ (các vùng che đen là dữ liệu cá nhân đã được người dùng bôi đen bảo mật — không cố khôi phục vùng đã che). Hãy đọc toàn bộ nội dung chữ nhìn thấy ở từng trang (đánh số sourcePage từ 1 đến ${images.length}), đối chiếu theo đúng phạm vi 4 nguồn pháp lý đã quy định và trả về kết quả JSON chuẩn.`,
        });

        for (let i = 0; i < images.length; i++) {
          const item = images[i];
          if (!item || typeof item.dataUrl !== 'string') {
            res.status(400).json({ error: `Dữ liệu ảnh ở Trang ${i + 1} không hợp lệ.` });
            return;
          }
          const match = item.dataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/i);
          if (!match) {
            res.status(400).json({
              error: `Định dạng ảnh Trang ${i + 1} không hợp lệ (chỉ hỗ trợ PNG, JPEG, WEBP).`,
            });
            return;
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

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await generateWithRetry(ai, parts);
      const rawOutput = response.text;

      if (!rawOutput || !rawOutput.trim()) {
        res.status(502).json({
          error: 'Mô hình AI trả về nội dung trống. Vui lòng kiểm tra lại ảnh/văn bản đầu vào và thử lại.',
        });
        return;
      }

      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(extractJsonText(rawOutput));
      } catch {
        res.status(502).json({
          error: 'Dữ liệu phản hồi từ AI không đúng định dạng JSON hợp lệ. Vui lòng thử phân tích lại.',
        });
        return;
      }

      const rawScore = typeof parsed.score === 'number' ? parsed.score : 50;
      const score = Math.max(0, Math.min(100, Math.round(rawScore)));
      const summary =
        typeof parsed.summary === 'string' && parsed.summary.trim()
          ? parsed.summary.trim()
          : 'Đã hoàn tất đối chiếu hợp đồng theo phạm vi tham khảo của LegalGuard SV.';

      const result = {
        score,
        summary,
        warnings: normalizeItems(parsed.warnings, 'warning'),
        safeClauses: normalizeItems(parsed.safeClauses, 'safe'),
        insufficientBasis: normalizeItems(parsed.insufficientBasis, 'insufficient'),
      };

      res.json(result);
    } catch (err: unknown) {
      console.error('Analyze API error:', err);
      const errMsg = err instanceof Error ? err.message : String(err);
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: unknown }).status)
          : 500;

      if (status === 429 || errMsg.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error:
            'Hệ thống đang vượt quá giới hạn lượt gọi Gemini API (429). Vui lòng đợi một lát rồi thử lại hoặc kiểm tra hạn mức API key.',
        });
        return;
      }

      if (status === 400 || status === 403 || errMsg.includes('API_KEY_INVALID') || errMsg.includes('PERMISSION_DENIED')) {
        res.status(403).json({
          error:
            'Không thể xác thực với Gemini API. Vui lòng kiểm tra lại GEMINI_API_KEY trong phần Settings > Secrets của môi trường máy chủ.',
        });
        return;
      }

      res.status(500).json({
        error: 'Đã xảy ra lỗi khi phân tích hợp đồng qua Gemini API. Vui lòng thử lại sau ít phút.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LegalGuard SV server running at http://localhost:${PORT}`);
  });
}

startServer();
