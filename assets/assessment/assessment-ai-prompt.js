// Builds the prompt a visitor pastes into their own AI (ChatGPT, Gemini, Claude…) and parses the block the AI hands back.
// Both come from the same question data, so the AI's answer ids always match the form.
import { DOMAINS } from './assessment-questions.js';
import * as F from './assessment-profile-fields.js';

export const MARKER = 'MINDKITE_ASSESSMENT_V1';

const opts = (arr) => arr.map((x) => `"${x}"`).join(' | ');

export function buildPrompt() {
  const questions = DOMAINS.map((d) => {
    const qs = d.questions.map((qq) => `- ${qq.id}: ${qq.text}\n${qq.options.map((o, i) => `    ${i + 1}. ${o}`).join('\n')}`).join('\n');
    return `### ${d.name}\n${qs}`;
  }).join('\n\n');

  return `Bạn là chuyên gia tư vấn chuyển đổi số và dữ liệu cho doanh nghiệp Việt Nam. Hãy giúp tôi làm nhanh bài tự đánh giá mức độ trưởng thành dữ liệu của MindKite Labs.

CÁCH LÀM
1. Nếu trong cuộc trò chuyện này (hoặc bộ nhớ của bạn) đã có thông tin về doanh nghiệp của tôi, hãy tự điền trước những gì suy ra được và chỉ hỏi để tôi xác nhận.
2. Hỏi tôi lần lượt theo từng nhóm, mỗi lượt tối đa 5 câu, câu hỏi ngắn gọn bằng tiếng Việt. Tôi có thể trả lời tự do; bạn chọn mức gần nhất (1–5) và nói ngắn gọn bạn đã chọn mức nào.
3. Nếu tôi không biết, ghi 0 ("không rõ"). Đừng đoán quá mức cho đẹp: đánh giá trung thực mới có ích.
4. KHÔNG hỏi và KHÔNG ghi tên người, số điện thoại, email, mật khẩu, số tài khoản. Tôi sẽ tự điền thông tin liên hệ trên website.
5. Khi đủ thông tin, xuất DUY NHẤT một khối mã như mẫu ở cuối, đúng định dạng JSON, để tôi copy dán lại vào trang đánh giá.

PHẦN A. THÔNG TIN DOANH NGHIỆP (chọn đúng một giá trị trong danh sách)
- company.name: tên doanh nghiệp (có thể viết tắt)
- company.industry: ${opts(F.INDUSTRIES)}
- company.size: ${opts(F.SIZES)}
- company.revenue: ${opts(F.REVENUES)}
- company.itTeam: ${opts(F.IT_TEAMS)}
- company.dataTeam: ${opts(F.DATA_TEAMS)}
- company.systems (chọn nhiều): ${opts(F.SYSTEMS)}

PHẦN B. 24 CÂU ĐÁNH GIÁ (mỗi câu chọn mức 1–5, hoặc 0 nếu không rõ)

${questions}

PHẦN C. NHU CẦU
- needs.goals (tối đa ${F.MAX_GOALS}): ${opts(F.GOALS)}
- needs.support (chọn nhiều): ${opts(F.SUPPORT)}
- needs.timeline: ${opts(F.TIMELINES)}
- needs.budget: ${opts(F.BUDGETS)}
- needs.pains: vấn đề lớn nhất hiện nay (1–3 câu)
- needs.questions: những câu hỏi lãnh đạo muốn dữ liệu trả lời được (1–3 câu)

MẪU KẾT QUẢ (giữ nguyên dòng ${MARKER} ở đầu):
\`\`\`
${MARKER}
{
  "company": { "name": "", "industry": "", "size": "", "revenue": "", "itTeam": "", "dataTeam": "", "systems": [] },
  "answers": { ${DOMAINS.flatMap((d) => d.questions.map((qq) => `"${qq.id}": 0`)).join(', ')} },
  "needs": { "goals": [], "support": [], "timeline": "", "budget": "", "pains": "", "questions": "" }
}
\`\`\`

Bắt đầu bằng cách chào ngắn và hỏi nhóm câu đầu tiên.`;
}

export class PasteError extends Error {}

/** Finds the JSON after the marker (or the first {...} block) and returns {company, answers, needs}. */
export function parsePasted(raw) {
  const s = String(raw || '');
  const from = s.indexOf(MARKER) >= 0 ? s.indexOf(MARKER) + MARKER.length : 0;
  const start = s.indexOf('{', from);
  const end = s.lastIndexOf('}');
  if (start < 0 || end <= start) throw new PasteError('Không tìm thấy khối kết quả. Hãy copy cả đoạn bắt đầu bằng ' + MARKER + '.');
  const block = s.slice(start, end + 1);
  let data;
  try {
    data = JSON.parse(block);
  } catch {
    // Some chats turn quotes into “smart” quotes or leave trailing commas; repair only when the raw text fails.
    try { data = JSON.parse(block.replace(/[“”]/g, '"').replace(/,\s*([}\]])/g, '$1')); } catch {
      throw new PasteError('Khối kết quả không đúng định dạng JSON. Hãy nhờ AI xuất lại đúng mẫu rồi dán lại.');
    }
  }
  const answers = {};
  for (const d of DOMAINS) for (const qq of d.questions) {
    const n = Number(data?.answers?.[qq.id]);
    if (Number.isInteger(n) && n >= 0 && n <= 5) answers[qq.id] = n;
  }
  if (Object.keys(answers).length < 12) throw new PasteError('Kết quả có quá ít câu trả lời (cần ít nhất 12/24). Hãy nhờ AI hỏi tiếp rồi xuất lại.');
  return { company: data.company || {}, answers, needs: data.needs || {} };
}
