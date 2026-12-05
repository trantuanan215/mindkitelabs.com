// Scores a set of answers: per-domain average, weighted overall, level, target, top gaps, consulting fit and next steps.
// Pure functions, used by the public page and the admin list.
import { DOMAINS, LEVELS } from './assessment-questions.js';

const round1 = (n) => Math.round(n * 10) / 10;
const levelValue = (v) => (Number.isInteger(v) && v >= 1 && v <= 5 ? v : 1);

export function levelOf(score) {
  const n = score < 1.8 ? 1 : score < 2.6 ? 2 : score < 3.4 ? 3 : score < 4.2 ? 4 : 5;
  return LEVELS[n - 1];
}

/** Realistic 12-month target: weak domains aim for level 3, the middle for 4, strong ones for 5. */
export const targetOf = (score) => (score < 1.75 ? 3 : score < 3.75 ? 4 : 5);

const ACTIONS = {
  m: ['Xây danh mục sản phẩm gốc (Product Master) và quy tắc đặt mã', 'Map mã giữa ERP, POS và các sàn', 'Kết nối dữ liệu các hệ thống chính về một kho chung'],
  o: ['Dựng màn hình tồn kho toàn hệ thống', 'Viết SOP cho 3–5 quy trình cốt lõi', 'Chốt bộ KPI vận hành có người chịu trách nhiệm'],
  s: ['Dashboard lợi nhuận theo sản phẩm và kênh', 'Phân bổ chi phí sàn, vận chuyển, khuyến mãi', 'Đo hiệu quả khuyến mãi và marketing'],
  r: ['Tự động hoá 3–5 báo cáo Excel tốn công nhất', 'Rút thời gian ra báo cáo tháng xuống dưới 2 ngày', 'Giảm phụ thuộc vào người làm báo cáo'],
  g: ['Chỉ định người chịu trách nhiệm cho từng dữ liệu chính', 'Lập từ điển dữ liệu và định nghĩa chỉ số', 'Rà soát phân quyền và tuân thủ bảo vệ dữ liệu cá nhân'],
  a: ['Gom SOP và tri thức nội bộ về một nơi', 'Ban hành quy định dùng AI an toàn', 'Thử 1–2 trường hợp AI có KPI rõ'],
};

const PACKAGES = [
  { max: 2.6, name: 'Khởi động: chuẩn hoá nền tảng dữ liệu', duration: '0–3 tháng',
    body: 'Khảo sát hiện trạng 2–3 tuần, chuẩn hoá KPI và danh mục gốc, chỉ định người phụ trách dữ liệu, làm 1–2 dashboard “thắng nhanh”.' },
  { max: 3.4, name: 'Tăng tốc: dashboard và quản trị dữ liệu', duration: '3–6 tháng',
    body: 'Dashboard lợi nhuận và tồn kho, từ điển dữ liệu, chuẩn hoá quy trình báo cáo, chuẩn bị dữ liệu cho dự báo.' },
  { max: 99, name: 'Bứt phá: dự báo và AI ứng dụng', duration: '6–12 tháng',
    body: 'Dự báo nhu cầu và bổ sung hàng, khung quản trị dữ liệu, kho tri thức và trợ lý AI trên dữ liệu nội bộ.' },
];

export function scoreAssessment(answers = {}, needs = {}) {
  const domains = DOMAINS.map((d) => {
    const vals = d.questions.map((qq) => levelValue(answers[qq.id]));
    const unknown = d.questions.filter((qq) => answers[qq.id] === 0).length;
    const score = round1(vals.reduce((s, v) => s + v, 0) / vals.length);
    return { id: d.id, name: d.name, weight: d.weight, score, target: targetOf(score), unknown };
  });
  const overall = round1(domains.reduce((s, d) => s + d.score * d.weight, 0));
  const target = round1(domains.reduce((s, d) => s + d.target * d.weight, 0));
  const level = levelOf(overall);
  const gaps = [...domains].sort((x, y) => (y.target - y.score) * y.weight - (x.target - x.score) * x.weight).slice(0, 3)
    .map((d) => ({ ...d, actions: ACTIONS[d.id] }));
  const pkg = PACKAGES.find((p) => overall < p.max);

  const byId = Object.fromEntries(domains.map((d) => [d.id, d]));
  const notes = [];
  const goals = needs.goals || [];
  if (goals.some((g) => g.includes('AI')) && (byId.m.score < 2.5 || byId.g.score < 2.5)) {
    notes.push('Anh/chị muốn ứng dụng AI, nhưng dữ liệu nền tảng và quản trị dữ liệu còn yếu. AI chỉ trả lời đúng khi dữ liệu đúng, nên nên làm nền dữ liệu song song hoặc trước.');
  }
  const unknownTotal = domains.reduce((s, d) => s + d.unknown, 0);
  if (unknownTotal >= 4) notes.push(`Có ${unknownTotal} câu “không rõ”. Chính việc chưa ai trả lời được là một tín hiệu cần đo lường lại hiện trạng.`);
  if (byId.r.score <= 2 && answers.r3 <= 2) notes.push('Báo cáo đang phụ thuộc vào cá nhân: rủi ro gián đoạn cao nếu nhân sự chủ chốt nghỉ.');

  const soon = ['Trong 1 tháng tới', '1–3 tháng'].includes(needs.timeline);
  const gapSize = target - overall;
  const fit = overall >= 4.2 ? 'low' : overall < 3.4 && ((gapSize >= 1 && soon) || gapSize >= 1.5) ? 'high' : 'medium';
  return { overall, target, level, domains, gaps, pkg, notes, fit };
}

export const FIT_LABEL = {
  high: { label: 'Rất phù hợp để tư vấn ngay', body: 'Khoảng cách giữa hiện trạng và mục tiêu lớn, làm đúng thứ tự sẽ thấy kết quả trong 3 tháng đầu.' },
  medium: { label: 'Phù hợp, nên bắt đầu bằng buổi trao đổi 30 phút', body: 'Doanh nghiệp đã có nền tảng nhất định. Một buổi trao đổi giúp chọn đúng 1–2 việc tạo tác động lớn nhất.' },
  low: { label: 'Đã ở mức trưởng thành cao', body: 'Doanh nghiệp có thể tự vận hành phần lớn. Tư vấn chỉ cần cho các bài toán chuyên sâu như dự báo hoặc AI.' },
};
