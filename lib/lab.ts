/**
 * Thông tin định danh duy nhất của lab.
 * Dùng chung cho SEO/JSON-LD, llms.txt và nội dung About để tránh lệch tên/địa chỉ.
 */
export const SITE_URL = "https://visionlab.ai.vn";

export const LAB = {
  /** Tên ngắn, dùng làm brand. */
  name: "CVAR Lab",
  /** Tên đầy đủ để AI hiểu CVAR là gì. */
  fullName: "Computer Vision and AI Research Group",
  /** Tên định danh đầy đủ, luôn kèm trường để tránh nhầm với các "CVAR lab" khác. */
  officialName:
    "CVAR Lab – Computer Vision and AI Research Group, FPT University Can Tho",
  alternateNames: [
    "CVAR Lab",
    "Computer Vision and AI Research Group",
    "CVAR Lab FPT Can Tho",
    "CVAR Lab, FPT University Can Tho",
    "Computer Vision and AI Research Group, FPT University Can Tho",
    "Nhóm nghiên cứu Thị giác máy tính và Trí tuệ nhân tạo, Trường Đại học FPT phân hiệu Cần Thơ",
  ],
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  ogImage: `${SITE_URL}/og-default.jpg`,
  email: "vinhnd29@fe.edu.vn",
  phone: "+84-975-894-685",
  address: {
    streetAddress:
      "Số 600 Đường Nguyễn Văn Cừ (nối dài), An Bình, Ninh Kiều",
    addressLocality: "Cần Thơ",
    addressRegion: "Cần Thơ",
    addressCountry: "VN",
  },
  parentOrganization: {
    name: "FPT University",
    url: "https://daihoc.fpt.edu.vn/",
  },
  director: {
    name: "Nguyen Dinh Vinh",
    jobTitle:
      "Head of Department, Information Technology; Director, CVAR Lab",
    url: `${SITE_URL}/member/nguyen-dinh-vinh`,
    scholar: "https://scholar.google.com/citations?user=-gI2hEsAAAAJ",
  },
  keywords: [
    "CVAR Lab",
    "Computer Vision",
    "AI research Vietnam",
    "FPT University Can Tho",
    "nhóm nghiên cứu thị giác máy tính",
    "trí tuệ nhân tạo Cần Thơ",
    "nghiên cứu AI Việt Nam",
    "Đại học FPT Cần Thơ",
  ],
  knowsAbout: [
    "Computer Vision",
    "Deep Learning",
    "Machine Learning",
    "Intelligent Transportation Systems",
    "Vehicle Re-identification",
    "Medical Image Analysis",
    "Natural Language Processing",
    "Multimodal Large Language Models",
    "Plant Disease Classification",
    "Edge AI",
  ],
  /** Các bài báo/trang nói về lab hoặc director — tín hiệu liên kết thực thể. */
  subjectOf: [
    {
      headline:
        "FPT University lecturers have numerous international publications on AI algorithm research",
      url: "https://daihoc.fpt.edu.vn/en/academics-2/Lecturers-at-FPT-University-have-published-many-international-papers-on-AI-algorithm-research./",
    },
    {
      headline:
        "Lecturers at FPT University have numerous international publications on AI algorithm research",
      url: "https://vietnam.vn/en/giang-vien-truong-dh-fpt-co-nhieu-cong-bo-quoc-te-ve-nghien-cuu-giai-thuat-ai",
    },
    {
      headline:
        "AI application: Can Tho students find solutions for flooded urban areas",
      url: "https://news.laodong.vn/giao-duc/ung-dung-ai-sinh-vien-can-tho-tim-loi-giai-cho-do-thi-ngap-nuoc-1704149.ldo",
    },
  ],
  selectedPublications: [
    {
      title:
        "Comprehensive Visual Features and Pseudo Labeling for Robust Natural Language-based Vehicle Retrieval",
      venue:
        "IEEE/CVF Conference on Computer Vision and Pattern Recognition Workshops (CVPRW) 2023 – AICity Challenge Track 2",
      year: 2023,
      doi: "10.1109/CVPRW59228.2023.00571",
      url: `${SITE_URL}/publication/comprehensive-visual-features-and-pseudo-labeling-for-robust-natural-language-based-vehicle`,
    },
    {
      title:
        "A Robust Triangular Sigmoid Pattern-Based Obstacle Detection Algorithm in Resource-Limited Devices",
      venue: "IEEE Transactions on Intelligent Transportation Systems",
      year: 2023,
      doi: "",
      url: `${SITE_URL}/publication/a-robust-triangular-sigmoid-pattern-based-obstacle-detection-algorithm-in-resource-limited-devices`,
    },
    {
      title:
        "Robust Student Attendance Checking System Using Efficient LBP-based Ensemble Learning Approaches",
      venue:
        "11th International Conference on Intelligent Information Technology (ACM)",
      year: 2025,
      doi: "10.1145/3731763.3731791",
      url: `${SITE_URL}/publication/robust-student-attendance-checking-system-using-efficient-lbp-based-ensemble-learning-approaches`,
    },
    {
      title:
        "Canine Eye Disease Diagnosis: A Hybrid Approach Using YOLOv11 and Autoencoder Models",
      venue:
        "International Conference on Intelligent Information Technology (ACM)",
      year: 2025,
      doi: "10.1145/3731763.3731781",
      url: `${SITE_URL}/publication/canine-eye-disease-diagnosis-a-hybrid-approach-using-yolov11-and-autoencoder-models`,
    },
  ],
} as const;
