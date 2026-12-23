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
      return `「${patientInfo.name}爺爺」今天步伐流暢、左右腳踩踏對稱。與多數第 ${stage} 階段長輩相比，他的行走表現極為平穩，您可以很安心。`;
    } else if (score >= 60) {
      return `「${patientInfo.name}爺爺」最近起步稍微有些遲緩，兩側步伐不夠對稱。起立或轉彎時，請在一旁給予適度扶助，避免意外。`;
    } else {
      return `⚠️ 特別注意！「${patientInfo.name}爺爺」今日走路雙腳拖地行進明顯，雙腳踩踏很不一致。此時極易被起伏處絆倒，請家屬即刻隨行攙扶。`;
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
              {/* Active progress arc representing stage (out of 5) */}
              <circle
                cx="88"
                cy="88"
                r="68"
                className="fill-none transition-all duration-550 ease-out"
                stroke={
                  currentStage <= 2 
                    ? "#2A8B80" // Warm Teal
                    : currentStage <= 4 
                    ? "#D97706" // Warning Amber
                    : "#DC2626" // Severe Red
                }
                strokeWidth="10"
                strokeDasharray={2 * Math.PI * 68}
                strokeDashoffset={2 * Math.PI * 68 * (1 - currentStage / 5)}
                strokeLinecap="round"
              />
            </svg>

            {/* Content centered in the ring */}
            <div className="absolute inset-0 flex flex-col items-center justify-center" id="gauge-inner-content">
              <span className="text-[11px] font-bold text-stone-400 font-sans tracking-widest">STAGE</span>
              <span className={`text-6xl font-black font-mono tracking-tighter leading-none my-0.5 transition-colors duration-500 ${
                currentStage <= 2 
                  ? "text-[#2A8B80]" 
                  : currentStage <= 4 
                  ? "text-[#D97706]" 
                  : "text-[#DC2626]"
              }`}>
                {currentStage}
              </span>
              <span className="text-[10px] font-bold text-stone-500 font-sans bg-stone-100 px-2 py-0.5 rounded-full">
                共 5 階段
              </span>
            </div>
          </div>

          {/* Current Stage description pill */}
          <span className="mt-4 text-sm text-stone-600 font-extrabold bg-stone-50 border border-stone-150 px-4 py-1.5 rounded-2xl shadow-3xs">
            第 {currentStage} 階段：{
              currentStage === 1 ? "無偏離" :
              currentStage === 2 ? "輕微偏離" :
              currentStage === 3 ? "中度偏離" :
              currentStage === 4 ? "中度偏離" : "嚴重偏離"
            }
          </span>
        </div>

        {/* Dynamic Warning Indicator (no small badge, pure text high contrast) */}
        <div className="text-base font-bold text-stone-400 font-sans mt-2" id="stage-risk-label">
          跌倒風險：
          <span className={`font-black text-base underline ${stageColorClass}`}>
            {getStageStatusText(gaitScore)}
          </span>
        </div>
      </div>


      {/* 3. AI COLLOQUIAL TREND ANALYSIS */}
      <div className="bg-[#EAF4F3] border border-[#2A8B80]/15 rounded-2xl p-5" id="ai-trend-analysis-card">
        <h4 className="text-sm font-bold text-[#1E6B65] flex items-center mb-2">
          <Sparkles size={14} className="text-[#2A8B80] mr-1" />
          <span>最新步態 AI 趨勢分析</span>
        </h4>
        <p className="text-sm font-bold text-stone-800 leading-relaxed font-sans">
          {aiTrendMessage}
        </p>
      </div>

    </div>
  );
}
