// The maturity model: 6 domains (weights sum to 1), 4 questions each, every option maps to level 1–5.
// Answer 0 = "Không rõ" and scores as level 1 (what nobody can answer is not yet measured).
// Shared by the public page, the AI prompt builder and the admin list, so ids must never be renamed.

export const LEVELS = [
  { n: 1, name: 'Ad-hoc', vi: 'Tự phát', desc: 'Excel thủ công, phụ thuộc cá nhân, số liệu khó tin cậy.' },
  { n: 2, name: 'Controlled', vi: 'Có hệ thống', desc: 'Đã có phần mềm (ERP, POS, kế toán) nhưng dữ liệu chưa kết nối, còn đối soát tay.' },
  { n: 3, name: 'Standardized', vi: 'Chuẩn hoá', desc: 'Có danh mục gốc, KPI thống nhất và dashboard cho các báo cáo chính.' },
  { n: 4, name: 'Measurable', vi: 'Đo lường được', desc: 'Vận hành theo KPI, có chuẩn chất lượng dữ liệu, dự báo được đo độ chính xác.' },
  { n: 5, name: 'Optimized', vi: 'Tối ưu', desc: 'Dữ liệu và AI hỗ trợ quyết định hằng ngày, cải tiến liên tục.' },
];

const q = (id, text, options, hint = '') => ({ id, text, options, hint });

export const DOMAINS = [
  {
    id: 'm', name: 'Dữ liệu nền tảng', weight: 0.2,
    about: 'Danh mục sản phẩm, khách hàng và mức độ kết nối giữa các hệ thống.',
    questions: [
      q('m1', 'Danh mục sản phẩm / dịch vụ (mã, tên, nhóm, giá) đang được quản lý thế nào?', [
        'Mỗi bộ phận, mỗi kênh tự đặt mã, nằm trong các file Excel riêng',
        'Có trong ERP / phần mềm bán hàng nhưng mỗi kênh, mỗi sàn vẫn dùng một mã khác',
        'Có một danh mục gốc với quy tắc đặt mã, các kênh đều map về',
        'Danh mục gốc có người phụ trách, được kiểm tra trùng / thiếu định kỳ',
        'Tự động đồng bộ sang mọi hệ thống, mọi thay đổi có quy trình duyệt và lịch sử',
      ]),
      q('m2', 'Dữ liệu khách hàng đang ở đâu và dùng được đến mức nào?', [
        'Gần như không có (bán qua sàn, đại lý) hoặc nằm rải rác trong điện thoại, chat',
        'Có trong CRM / POS nhưng trùng lặp, thiếu thông tin',
        'Hồ sơ khách hàng thống nhất ở một nơi, mỗi khách một mã',
        'Phân nhóm khách hàng, đo được tần suất mua và giá trị vòng đời',
        'Dùng dữ liệu khách hàng để cá nhân hoá và dự đoán hành vi',
      ]),
      q('m3', 'Cùng một con số (doanh thu, số đơn, tồn kho) ở các hệ thống khác nhau có khớp nhau không?', [
        'Thường lệch và không ai giải thích được',
        'Lệch, phải đối soát tay hằng tháng',
        'Có quy tắc đối soát, chênh lệch đều giải thích được',
        'Đối soát tự động, lệch là có cảnh báo',
        'Chỉ có một nguồn số liệu chuẩn duy nhất cho cả công ty',
      ]),
      q('m4', 'Các hệ thống (bán hàng, kho, kế toán, sàn TMĐT, marketing) kết nối với nhau ra sao?', [
        'Không kết nối, nhân viên nhập lại bằng tay',
        'Vài kết nối, phần lớn vẫn xuất / nhập file',
        'Các hệ thống chính đã kết nối, dữ liệu đổ về một kho chung',
        'Kho dữ liệu tập trung cập nhật hằng ngày, có giám sát lỗi',
        'Gần thời gian thực qua API, có giám sát chất lượng dữ liệu',
      ]),
    ],
  },
  {
    id: 'o', name: 'Vận hành & chuỗi cung ứng', weight: 0.2,
    about: 'Tồn kho, lập kế hoạch, quy trình và KPI vận hành.',
    questions: [
      q('o1', 'Muốn biết tồn kho (hoặc năng lực phục vụ) của toàn hệ thống lúc này, anh/chị làm thế nào?', [
        'Gọi điện hỏi từng kho, từng cửa hàng',
        'Mở từng hệ thống xem riêng rồi cộng lại',
        'Có một màn hình tổng hợp, cập nhật hằng ngày',
        'Có thêm vòng quay, tồn kho an toàn, cảnh báo thiếu / tồn lâu',
        'Thời gian thực, hệ thống tự đề xuất bổ sung hàng',
      ]),
      q('o2', 'Kế hoạch nhập hàng / sản xuất / nhân sự được lập ra sao?', [
        'Theo kinh nghiệm của người phụ trách',
        'Excel dựa trên số kỳ trước',
        'Công thức chuẩn, có tính mùa vụ và khuyến mãi',
        'Dự báo bằng mô hình, có đo độ chính xác dự báo',
        'Dự báo tự động, tự điều chỉnh theo kết quả thực tế',
      ]),
      q('o3', 'Các quy trình vận hành cốt lõi đang ở trạng thái nào?', [
        'Truyền miệng, mỗi người làm một kiểu',
        'Một số quy trình trên giấy, nhiều bước duyệt thủ công',
        'Quy trình chính đã được viết thành SOP',
        'Quy trình chạy trên phần mềm, đo được thời gian và lỗi từng bước',
        'Tự động hoá phần lớn, cải tiến định kỳ theo số liệu',
      ]),
      q('o4', 'Doanh nghiệp theo dõi KPI vận hành thế nào?', [
        'Chưa có KPI rõ ràng',
        'Chỉ có vài chỉ số tài chính cuối tháng',
        'Bộ KPI vận hành thống nhất về cách tính',
        'KPI theo dõi hằng tuần / hằng ngày, có mục tiêu và người chịu trách nhiệm',
        'KPI nối với chiến lược, có cảnh báo sớm khi lệch mục tiêu',
      ]),
    ],
  },
  {
    id: 's', name: 'Doanh thu, chi phí & lợi nhuận', weight: 0.2,
    about: 'Hiểu lợi nhuận thật theo sản phẩm, kênh, chiến dịch và dòng tiền.',
    questions: [
      q('s1', 'Doanh nghiệp biết lợi nhuận thật theo từng sản phẩm / dịch vụ đến mức nào?', [
        'Chỉ biết tổng lãi lỗ cuối kỳ',
        'Biết doanh thu theo sản phẩm, chưa biết lợi nhuận',
        'Biết lãi gộp theo sản phẩm',
        'Biết lợi nhuận sau khi phân bổ phí vận chuyển, khuyến mãi, phí sàn',
        'Theo dõi liên tục và mô phỏng được tác động khi đổi giá',
      ]),
      q('s2', 'Hiệu quả theo từng kênh bán (cửa hàng, sàn, đại lý, online) được đo thế nào?', [
        'Không tách được theo kênh',
        'Biết doanh thu từng kênh',
        'Biết lãi gộp từng kênh',
        'Biết lợi nhuận ròng từng kênh sau toàn bộ chi phí',
        'Phân bổ nguồn lực giữa các kênh dựa trên số liệu này',
      ]),
      q('s3', 'Hiệu quả khuyến mãi và marketing được đo ra sao?', [
        'Không đo',
        'Chỉ xem doanh số trong đợt chạy',
        'So sánh trước / sau, tính chi phí trên mỗi đơn',
        'Đo lợi nhuận trên chi phí theo chiến dịch, kênh, có nhóm đối chứng',
        'Ngân sách được tối ưu tự động theo dữ liệu',
      ]),
      q('s4', 'Dòng tiền và công nợ được theo dõi thế nào?', [
        'Kế toán tổng hợp khi lãnh đạo hỏi',
        'Báo cáo cuối tháng',
        'Báo cáo hằng tuần, theo dõi công nợ quá hạn',
        'Dashboard cập nhật hằng ngày, có dự báo dòng tiền',
        'Dự báo dòng tiền theo nhiều kịch bản để ra quyết định',
      ]),
    ],
  },
  {
    id: 'r', name: 'Báo cáo & ra quyết định', weight: 0.15,
    about: 'Tốc độ, độ tin cậy của báo cáo và cách lãnh đạo dùng số liệu.',
    questions: [
      q('r1', 'Báo cáo quản trị đang được làm thế nào?', [
        'Excel thủ công, gom từ nhiều nguồn',
        'Excel theo mẫu cố định nhưng vẫn nhập tay',
        'Dashboard cho các báo cáo chính, Excel bổ sung phần còn lại',
        'Dashboard là nguồn chính, tự cập nhật',
        'Lãnh đạo tự tra cứu, hỏi đáp số liệu bằng ngôn ngữ tự nhiên',
      ]),
      q('r2', 'Sau khi kết thúc tháng, mất bao lâu để có báo cáo quản trị?', [
        'Hơn 10 ngày', '5–10 ngày', '2–4 ngày', 'Trong 1 ngày', 'Gần như ngay lập tức',
      ]),
      q('r3', 'Nếu người làm báo cáo chính nghỉ việc thì sao?', [
        'Không ai làm thay được',
        'Mất vài tuần để người khác làm lại',
        'Có tài liệu hướng dẫn, người khác làm được',
        'Báo cáo đã tự động, không phụ thuộc cá nhân',
        'Tự động và mọi định nghĩa chỉ số đều được văn bản hoá, kiểm soát thay đổi',
      ]),
      q('r4', 'Lãnh đạo ra quyết định quan trọng dựa trên gì?', [
        'Chủ yếu kinh nghiệm và cảm nhận',
        'Có xem số liệu nhưng thường chậm hoặc không tin',
        'Họp định kỳ dựa trên số liệu',
        'Mỗi quyết định có chỉ số mục tiêu và đo lại kết quả',
        'Thử nghiệm có đối chứng, dữ liệu dẫn dắt văn hoá ra quyết định',
      ]),
    ],
  },
  {
    id: 'g', name: 'Quản trị dữ liệu & bảo mật', weight: 0.15,
    about: 'Ai chịu trách nhiệm dữ liệu, định nghĩa chỉ số, phân quyền và tuân thủ.',
    questions: [
      q('g1', 'Ai chịu trách nhiệm cho các dữ liệu chính (doanh thu, sản phẩm, khách hàng, tồn kho)?', [
        'Không ai cụ thể',
        'IT lo tất cả',
        'Mỗi loại dữ liệu chính có một người phụ trách',
        'Vai trò rõ ràng, có quy trình xử lý khi dữ liệu sai',
        'Có khung quản trị dữ liệu, họp rà soát định kỳ',
      ]),
      q('g2', 'Định nghĩa các chỉ số (doanh thu thuần, khách hàng mới, tồn kho…) có thống nhất không?', [
        'Không, mỗi phòng hiểu một kiểu',
        'Vài định nghĩa rải rác',
        'Có từ điển dữ liệu cho các chỉ số chính',
        'Từ điển được cập nhật khi thay đổi và dùng chung toàn công ty',
        'Gắn trực tiếp vào công cụ báo cáo, tự kiểm tra chất lượng',
      ]),
      q('g3', 'Quyền truy cập dữ liệu được quản lý ra sao?', [
        'Dùng chung tài khoản, file chia sẻ tự do',
        'Phân quyền cơ bản trong từng phần mềm',
        'Phân quyền theo vai trò, thu hồi ngay khi nhân sự nghỉ',
        'Có nhật ký truy cập và rà soát quyền định kỳ',
        'Chính sách bảo mật đầy đủ, được kiểm toán',
      ]),
      q('g4', 'Bảo vệ dữ liệu cá nhân và sao lưu đang ở mức nào?', [
        'Chưa quan tâm',
        'Biết có quy định nhưng chưa làm gì',
        'Có chính sách, xin đồng ý của khách hàng, sao lưu định kỳ',
        'Có đánh giá tác động và thử khôi phục dữ liệu định kỳ',
        'Tuân thủ đầy đủ, có kiểm tra độc lập',
      ], 'Theo quy định pháp luật Việt Nam về bảo vệ dữ liệu cá nhân.'),
    ],
  },
  {
    id: 'a', name: 'Con người, tri thức & sẵn sàng AI', weight: 0.1,
    about: 'Tri thức nội bộ, năng lực đội ngũ, tâm thế thay đổi và mức dùng AI.',
    questions: [
      q('a1', 'Quy trình, kinh nghiệm, tri thức nội bộ đang nằm ở đâu?', [
        'Trong đầu những người làm lâu năm',
        'Rải rác trong email, nhóm chat, file cá nhân',
        'Tập trung một nơi, có cấu trúc',
        'Được cập nhật định kỳ, tìm kiếm dễ dàng',
        'Có trợ lý AI hỏi đáp trên kho tri thức nội bộ',
      ]),
      q('a2', 'Năng lực làm việc với dữ liệu của đội ngũ?', [
        'Chủ yếu Excel cơ bản',
        'Vài người giỏi Excel, pivot',
        'Có người làm được dashboard / SQL',
        'Có nhóm dữ liệu chuyên trách',
        'Các phòng ban đều tự phân tích được, văn hoá dữ liệu lan toả',
      ]),
      q('a3', 'Tâm thế với thay đổi trong doanh nghiệp?', [
        'Ngại thay đổi, quen làm theo thói quen',
        'Lãnh đạo muốn đổi nhưng nhân viên còn e dè',
        'Có người dẫn dắt và ngân sách để thử nghiệm',
        'Có chương trình đào tạo và cơ chế khuyến khích đổi mới',
        'Cải tiến liên tục đã thành văn hoá',
      ]),
      q('a4', 'Doanh nghiệp đang dùng AI (ChatGPT, Gemini, Claude, Copilot…) thế nào?', [
        'Chưa dùng',
        'Một số người tự dùng, chưa có quy định',
        'Có quy định sử dụng AI và vài trường hợp thử nghiệm',
        'AI nằm trong quy trình làm việc, có đo hiệu quả',
        'AI chạy trên dữ liệu nội bộ ở nhiều quy trình',
      ]),
    ],
  },
];

export const ALL_QUESTIONS = DOMAINS.flatMap((d) => d.questions.map((qq) => ({ ...qq, domain: d.id })));
