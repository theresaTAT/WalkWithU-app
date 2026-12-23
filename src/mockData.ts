import { PatientInfo, StageDetail, ObservationRecord, SavedReport } from "./types";

export const defaultPatientInfo: PatientInfo = {
  name: "陳大明",
  age: 78,
  gender: "男",
  diagnosedYear: "2024年 (阿茲海默症)",
  clinician: "張傑祺 醫師",
  hospital: "將軍澳醫院 腦神經內科"
};

export const ALZ_STAGES: StageDetail[] = [
  {
    stage: 1,
    title: "無認知衰退",
    description: "患者無任何自覺記憶障礙，臨床檢查亦無記憶缺損或功能退化跡象。日常生活與一般同齡健康長者無異。",
    careTips: "維持規律運動與社交活動，均衡攝取抗氧化飲食。"
  },
  {
    stage: 2,
    title: "極輕微認知衰退",
    description: "老人家可能偶爾忘記熟人名字或放錯物品。此階段通常被視為正常老化，親友與臨床測試難以明確察覺。",
    careTips: "鼓勵使用記事本，加強日常健腦遊戲，注意步態穩定防範早摔。"
  },
  {
    stage: 3,
    title: "輕度認知衰退",
    description: "開始出現工作表現下降、重複提問。在不熟悉環境中容易迷路。步態可能伴隨輕微節律變異、步伐變小，此階段為輕度認知障礙 (MCI)。",
    careTips: "居家走道清除雜物。安排固定作息。可以開始使用穩步APP記錄步態軌跡。"
  },
  {
    stage: 4,
    title: "中度認知衰退",
    description: "患者對近期事件記憶明顯喪失，理財或規劃行程出現困難。此時步態穩定度常伴隨顯著下降，行走速度變慢，雙支撐時間增加。",
    careTips: "設置明亮夜照明與防滑墊。家屬需陪伴外出，防止在長距離步行時因疲憊導致蹣跚或跌倒。"
  },
  {
    stage: 5,
    title: "中重度認知衰退",
    description: "患者無法在沒有協助下獨立生活，忘記自己地址或電話。穿衣需協助。步法出現顯著拖行，轉彎時失去平衡風險極高。",
    careTips: "加裝浴廁扶手。購買高貼合力、防滑與具備足踝支撐的照護鞋。外出必須全程攙扶或備妥助行器。"
  },
  {
    stage: 6,
    title: "重度認知衰退",
    description: "幾乎完全忘記近期經歷，可能忘記配偶或家屬姓名。睡眠週期混亂，性格與行為改變。行走極度緩慢，雙腳拖行，不對稱指數高。",
    careTips: "需 24 小時安全看護。室內移除床邊地毯，使用門窗警報器，確保每一步都有家屬守護。"
  },
];

// Generate structured telemetry data for line and bar charts (1 year historical data, monthly points)
export const mockObservationHistory: ObservationRecord[] = [
  {
    date: "2025-07",
    gaitScore: 64,
    normalRangeLow: 55,
    normalRangeHigh: 68,
    degradationIndex: 15,
    walkingSpeed: 1.05,
    strideVariability: 3.1,
    doubleSupportTime: 23.5,
    symmetryIndex: 3.8,
    notes: "行走流暢，無不平衡現象"
  },
  {
    date: "2025-08",
    gaitScore: 62,
    normalRangeLow: 55,
    normalRangeHigh: 67,
    degradationIndex: 16,
    walkingSpeed: 1.02,
    strideVariability: 3.3,
    doubleSupportTime: 24.0,
    symmetryIndex: 4.0,
    notes: "日常行走穩定，下午精神疲憊時偶有微幅搖晃"
  },
  {
    date: "2025-09",
    gaitScore: 63,
    normalRangeLow: 54,
    normalRangeHigh: 65,
    degradationIndex: 18,
    walkingSpeed: 1.03,
    strideVariability: 3.2,
    doubleSupportTime: 23.8,
    symmetryIndex: 3.9,
    notes: "與上月持平，步幅規則"
  },
  {
    date: "2025-10",
    gaitScore: 68,
    normalRangeLow: 54,
    normalRangeHigh: 67,
    degradationIndex: 22,
    walkingSpeed: 0.94,
    strideVariability: 3.9, // Abnormal (>3.5)
    doubleSupportTime: 26.2,
    symmetryIndex: 4.5,
    notes: "感冒後步頻微降，步伐寬度略增"
  },
  {
    date: "2025-11",
    gaitScore: 59,
    normalRangeLow: 53,
    normalRangeHigh: 69,
    degradationIndex: 25,
    walkingSpeed: 0.96,
    strideVariability: 3.7,
    doubleSupportTime: 25.8,
    symmetryIndex: 4.4,
    notes: "身體康復，速度稍有回升，但仍較夏季慢"
  },
  {
    date: "2025-12",
    gaitScore: 56,
    normalRangeLow: 53,
    normalRangeHigh: 66,
    degradationIndex: 30,
    walkingSpeed: 0.89, // Abnormal (<0.9)
    strideVariability: 4.1, // Abnormal
    doubleSupportTime: 27.5,
    symmetryIndex: 4.9,
    notes: "冬季天氣濕冷，關節僵硬影響起步"
  },
  {
    date: "2026-01",
    gaitScore: 53,
    normalRangeLow: 52,
    normalRangeHigh: 67,
    degradationIndex: 35,
    walkingSpeed: 0.85, // Abnormal
    strideVariability: 4.4, // Abnormal
    doubleSupportTime: 28.5,
    symmetryIndex: 5.2, // Abnormal (>5.0)
    notes: "起步時有拖行，需提醒腳抬高。跨步稍有不對稱"
  },
  {
    date: "2026-02",
    gaitScore: 51,
    normalRangeLow: 52,
    normalRangeHigh: 65,
    degradationIndex: 40,
    walkingSpeed: 0.82, // Abnormal
    strideVariability: 4.6, // Abnormal
    doubleSupportTime: 29.8,
    symmetryIndex: 5.6, // Abnormal
    notes: "左腳抬升不足，偶有重心偏右"
  },
  {
    date: "2026-03",
    gaitScore: 48,
    normalRangeLow: 51,
    normalRangeHigh: 64,
    degradationIndex: 48,
    walkingSpeed: 0.78, // Abnormal
    strideVariability: 4.9, // Abnormal
    doubleSupportTime: 31.0, // Abnormal (>30)
    symmetryIndex: 6.2, // Abnormal
    notes: "認知能力衰退至階段4，空間方向感不佳，導致步行遲疑"
  },
  {
    date: "2026-04",
    gaitScore: 45,
    normalRangeLow: 51,
    normalRangeHigh: 64,
    degradationIndex: 53,
    walkingSpeed: 0.74, // Abnormal
    strideVariability: 5.3, // Abnormal
    doubleSupportTime: 32.5, // Abnormal
    symmetryIndex: 6.8, // Abnormal
    notes: "轉彎時失去平衡風險增加，建議室內家屬攙扶"
  },
  {
    date: "2026-05",
    gaitScore: 42,
    normalRangeLow: 50,
    normalRangeHigh: 63,
    degradationIndex: 62,
    walkingSpeed: 0.71, // Abnormal
    strideVariability: 5.8, // Abnormal
    doubleSupportTime: 34.0, // Abnormal
    symmetryIndex: 7.2, // Abnormal
    notes: "步伐細碎，明顯雙腳拖地行進。下午黃昏症候群發作時步行狀態最差"
  },
  {
    date: "2026-06",
    gaitScore: 40,
    normalRangeLow: 50,
    normalRangeHigh: 63,
    degradationIndex: 68,
    walkingSpeed: 0.68, // Abnormal
    strideVariability: 6.2, // Abnormal
    doubleSupportTime: 35.5, // Abnormal
    symmetryIndex: 7.6, // Abnormal
    notes: "雙重支持時間加長，表示對平衡極度缺乏信心。不對稱指標達 7.6% 新高"
  }
];

export const defaultSavedReports: SavedReport[] = [
  {
    id: "rep-001",
    createdAt: "2026-03-15 10:30",
    dateRange: "2026-02-15 至 2026-03-15",
    patientInfo: defaultPatientInfo,
    gaitScoreAverage: 55,
    walkingSpeedAverage: 0.79,
    strideVariabilityAverage: 4.8,
    doubleSupportTimeAverage: 30.5,
    symmetryIndexAverage: 6.0,
    abnormalCount: 14,
    currentStage: 4,
    stageSpeed: "逐漸變化",
    familyNotes: "陳爺爺最近出門散步常有些猶豫，尤其是到路口處。配合醫師調整了抗認知退化藥物，需要密切觀察雙腳抬高的狀況。"
  },
  {
    id: "rep-002",
    createdAt: "2026-05-10 14:15",
    dateRange: "2026-04-10 至 2026-05-10",
    patientInfo: defaultPatientInfo,
    gaitScoreAverage: 60,
    walkingSpeedAverage: 0.72,
    strideVariabilityAverage: 5.6,
    doubleSupportTimeAverage: 33.2,
    symmetryIndexAverage: 7.0,
    abnormalCount: 22,
    currentStage: 4,
    stageSpeed: "逐漸變化",
    familyNotes: "爺爺開始有些微的拖步，左腳好像使不上力。我們已經把客廳茶几移走，並在走道裝了自動感應夜燈，減少摔倒危險。"
  }
];
