import { PatientInfo, DailySummary } from "../types";
import { 
  AlertTriangle, 
  CheckCircle, 
  ChevronRight, 
  Clock, 
  Heart, 
  Sparkles,
  Info,
  ShieldCheck,
  Droplet,
  Dumbbell
} from "lucide-react";

interface TabHomeProps {
  patientInfo: PatientInfo;
  gaitScore: number;
  dailySummary: DailySummary;
  onChangeTab: (tab: number) => void;
  onTriggerAlertSim: () => void;
  showSimulatedAlert: boolean;
  onDismissAlert: () => void;
  currentStage: number;
}

export function TabHome({
  patientInfo,
  gaitScore,
  dailySummary,
  onChangeTab,
  onTriggerAlertSim,
  showSimulatedAlert,
  onDismissAlert,
  currentStage
}: TabHomeProps) {

  // Risk Color Determination:
  // Normal (gaitScore >= 80): Deep Charcoal (#2E2D2B)
  // Abnormal / Warning (gaitScore >= 60 && < 80): Orange (#D97706)
  // Severe (gaitScore < 60): Red (#DC2626)
  const getStageColorClass = (score: number) => {
    if (score >= 80) {
      return "text-[#2E2D2B]"; // Deep Charcoal
    } else if (score >= 60) {
      return "text-[#D97706]"; // Warning Orange
    } else {
      return "text-[#DC2626]"; // Critical Red
    }
  };

  const getStageStatusText = (score: number) => {
    if (score >= 80) {
      return "低";
    } else if (score >= 60) {
      return "中";
    } else {
      return "高";
    }
  };

  // Calculate fall risk percentage dynamically
  const fallRisk = Math.max(
    10,
    Math.min(
      99,
      Math.round((100 - gaitScore) * 1.1 + currentStage * 4.5)
    )
  );

  // AI colloquial trend explanations (1 or 2 warm sentences)
  const getAiTrendMessage = (score: number, stage: number) => {
    if (score >= 80) {
      return `在這組模擬情境中，「${patientInfo.name}」的步態示例分數為 ${score} 分，畫面呈現較平穩的行走模式。你可以到「病情」查看示例趨勢，或在報告加入家屬觀察。`;
    } else if (score >= 60) {
      return `這組模擬讀數呈現步態變化：「${patientInfo.name}」的示例分數為 ${score} 分。畫面示範照護者如何留意變化、補充觀察，並整理資料供討論。`;
    } else {
      return `⚠️ 異常提醒示例：「${patientInfo.name}」的模擬分數為 ${score} 分。這張卡片展示出現較大變化時的提醒樣式；讀數並非來自真人或鞋墊。`;
    }
  };

  const stageColorClass = getStageColorClass(gaitScore);
  const aiTrendMessage = getAiTrendMessage(gaitScore, currentStage);

  return (
    <div className="space-y-6" id="home-view">
      
      {/* 1. TOP BIG STAGE VALUE SECTION */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 text-center flex flex-col items-center justify-center relative" id="top-stage-status">
        <span className="text-[26px] font-bold text-stone-500 font-sans tracking-wide">
          目前步態異常指數
        </span>
        
        {/* Elegant SVG circular progress ring (大圓環) for Cognitive Stage */}
        <div className="my-5 flex flex-col items-center justify-center relative" id="stage-circular-gauge">
          <div className="relative w-44 h-44 flex items-center justify-center">
            {/* SVG Progress Ring */}
            <svg className="w-full h-full transform -rotate-90 select-none overflow-visible">
              {/* Background circle track */}
              <circle
                cx="88"
                cy="88"
                r="68"
                className="stroke-stone-100 fill-none"
                strokeWidth="10"
              />
              {/* Seven demonstration scenarios, consistent with the controls and report. */}
              <circle
                cx="88"
                cy="88"
                r="68"
                className="fill-none transition-all duration-550 ease-out"
                stroke={
                  gaitScore >= 80
                    ? "#2A8B80" // Warm Teal
                    : gaitScore >= 60
                    ? "#D97706" // Warning Amber
                    : "#DC2626" // Severe Red
                }
                strokeWidth="10"
                strokeDasharray={2 * Math.PI * 68}
                strokeDashoffset={2 * Math.PI * 68 * (1 - Math.max(1, Math.min(7, currentStage)) / 7)}
                strokeLinecap="round"
              />
            </svg>

            {/* Content centered in the ring */}
            <div className="absolute inset-0 flex flex-col items-center justify-center" id="gauge-inner-content">
              <span className="text-[11px] font-bold text-stone-400 font-sans tracking-widest">DEMO</span>
              <span className={`text-6xl font-black font-mono tracking-tighter leading-none my-0.5 transition-colors duration-500 ${
                gaitScore >= 80
                  ? "text-[#2A8B80]" 
                  : gaitScore >= 60
                  ? "text-[#D97706]" 
                  : "text-[#DC2626]"
              }`}>
                {currentStage}
              </span>
              <span className="text-[10px] font-bold text-stone-500 font-sans bg-stone-100 px-2 py-0.5 rounded-full">
                共 7 個示例
              </span>
            </div>
          </div>

          {/* Current Stage description pill */}
          <span className="mt-4 text-sm text-stone-600 font-extrabold bg-stone-50 border border-stone-150 px-4 py-1.5 rounded-2xl shadow-3xs">
            示例 {currentStage}：{
              currentStage === 1 ? "無偏離" :
              currentStage === 2 ? "輕微偏離" :
              currentStage === 3 ? "可見偏離" :
              currentStage === 4 ? "中度偏離" :
              currentStage === 5 ? "明顯偏離" :
              currentStage === 6 ? "較大偏離" : "高度偏離"
            }
          </span>
        </div>

        {/* Dynamic Warning Indicator (no small badge, pure text high contrast) */}
        <div className="text-base font-bold text-stone-400 font-sans mt-2" id="stage-risk-label">
          示例提醒程度：
          <span className={`font-black text-base underline ${stageColorClass}`}>
            {getStageStatusText(gaitScore)}
          </span>
        </div>
      </div>


      {/* 3. AI COLLOQUIAL TREND ANALYSIS */}
      <div className="bg-[#EAF4F3] border border-[#2A8B80]/15 rounded-2xl p-5" id="ai-trend-analysis-card">
        <h4 className="text-sm font-bold text-[#1E6B65] flex items-center mb-2">
          <Sparkles size={14} className="text-[#2A8B80] mr-1" />
          <span>最新步態趨勢摘要（示例）</span>
        </h4>
        <p className="text-sm font-bold text-stone-800 leading-relaxed font-sans">
          {aiTrendMessage}
        </p>
      </div>

    </div>
  );
}
