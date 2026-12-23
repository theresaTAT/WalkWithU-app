import { PatientInfo, ObservationRecord } from "../types";
import { GaitChart } from "./GaitChart";
import { Activity, Sparkles } from "lucide-react";

interface TabConditionProps {
  patientInfo: PatientInfo;
  currentStage: number;
  stageSpeed: "穩定" | "逐漸變化" | "加速變化";
  historyData: ObservationRecord[];
  onUpdateStage: (stage: number, speed: "穩定" | "逐漸變化" | "加速變化") => void;
}

export function TabCondition({
  patientInfo,
  currentStage,
  stageSpeed,
  historyData,
  onUpdateStage
}: TabConditionProps) {
  
  // Calculate a smart clinical recommendation / trend analysis dynamically
  const getAITrendAnalysis = () => {
    if (historyData.length === 0) return null;
    
    const currentRecord = historyData[historyData.length - 1];
    const lastScore = currentRecord.gaitScore;
    const patientName = patientInfo.name;

    // Analyze the trend over the last 3 records
    let trendDirection = "保持穩定";
    if (historyData.length >= 3) {
      const lastThree = historyData.slice(-3);
      const firstOfThree = lastThree[0].gaitScore;
      const lastOfThree = lastThree[2].gaitScore;
      const diff = lastOfThree - firstOfThree;
      
      if (diff < -5) {
        trendDirection = "呈緩步下滑";
      } else if (diff > 5) {
        trendDirection = "有逐漸好轉趨勢";
      } else {
        trendDirection = "處於平穩起伏";
      }
    }

    // Map stage index to readable clinical name
    const stageNames: Record<number, string> = {
      1: "無偏離",
      2: "輕微偏離",
      3: "可見偏離",
      4: "中度偏離",
      5: "明顯偏離",
      6: "較大偏離",
      7: "高度偏離"
    };

    const currentStageName = stageNames[currentStage] || `示例 ${currentStage}`;

    if (lastScore >= 80) {
      return {
        title: "趨勢摘要示例：平穩追蹤",
        colorClass: "text-[#2A8B80]",
        bgClass: "bg-[#EAF4F3]/40 border-[#2A8B80]/20",
        iconColor: "#2A8B80",
        content: `在這組模擬資料中，${patientName} 對應「${currentStageName}」情境，最新示例分數為 ${lastScore} 分，最近三筆月度紀錄${trendDirection}。此摘要展示趨勢呈現方式，並非真人的健康評估。`
      };
    } else if (lastScore >= 60) {
      return {
        title: "趨勢摘要示例：留意變化",
        colorClass: "text-[#D97706]",
        bgClass: "bg-amber-50/50 border-amber-500/15",
        iconColor: "#D97706",
        content: `這組模擬讀數呈現「${currentStageName}」情境。${patientName} 的最新示例分數為 ${lastScore} 分，最近三筆月度紀錄${trendDirection}。照護者可以在報告加入觀察，將變化連同背景一起整理。`
      };
    } else {
      return {
        title: "趨勢摘要示例：明顯變化提醒",
        colorClass: "text-red-600",
        bgClass: "bg-red-50/50 border-red-500/15",
        iconColor: "#DC2626",
        content: `提醒樣式示例：${patientName} 對應「${currentStageName}」情境，最新模擬分數為 ${lastScore} 分，最近三筆月度紀錄${trendDirection}。此畫面用來展示較大變化的提醒，不代表實際跌倒機率或疾病階段。`
      };
    }
  };

  const aiAnalysis = getAITrendAnalysis();


  // Generate actionable care advice cards
  const getCareAdvice = () => {
    if (historyData.length === 0) return [];
    
    const currentRecord = historyData[historyData.length - 1];
    const lastScore = currentRecord.gaitScore;
    const advice: { title: string; description: string; icon: string }[] = [];

    // Analyze trend over last 3 records
    let trendScore = 0;
    if (historyData.length >= 3) {
      const lastThree = historyData.slice(-3);
      const firstOfThree = lastThree[0].gaitScore;
      const lastOfThree = lastThree[2].gaitScore;
      trendScore = lastOfThree - firstOfThree;
    }

    // Generate advice based on stage and trend
    if (lastScore >= 80) {
      advice.push({
        title: "示例：持續觀察",
        description: "示範在較平穩的模式下，查看不同月份的讀數並記錄日常觀察。",
        icon: "✅"
      });
    } else if (lastScore >= 60) {
      advice.push({
        title: "示例：補充變化背景",
        description: "在家屬備註記錄觀察到的情境，讓報告呈現讀數以外的背景資料。",
        icon: "⚠️ "
      });
    } else {
      advice.push({
        title: "示例：整理資料供討論",
        description: "將所選時間範圍的示例讀數與觀察整理成報告，展示照護者與專業人員溝通的流程。",
        icon: "🚨"
      });
    }

    // Trend-specific advice
    if (historyData.length >= 3) {
      if (trendScore < -5) {
        advice.push({
          title: "示例：查看月度變化",
          description: "最近三筆月度示例分數下降。可比較所選區間，並在報告中補充觀察。",
          icon: "🏥"
        });
      } else // if (trendScore < -2) 
      {
        advice.push({
          title: "示例：保留觀察紀錄",
          description: "這些資料以月份為單位。備註可用來補充不同月份的情境，避免將月度示例當作每日量度。",
          icon: "🔔"
        });
      } 
      /* else {
        advice.push({
          title: "趨勢改善，持續努力",
          description: "最近步態分數有逐漸好轉的跡象，說明目前的活動與照護方式有效，請繼續維持。",
          icon: "💪"
        });
      }
      */
    }

    return advice;
  };

  const careAdvice = getCareAdvice();

  return (
    <div className="space-y-4" id="condition-view">
      

      {/* Main analytical dashboard with clean charts */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-stone-100" id="gait-analytical-dashboard">
        <GaitChart historyData={historyData} />
      </div>

      {/* Short AI Analysis replacing key indicators */}
      {aiAnalysis && (
        <div className={`rounded-2xl p-4.5 border ${aiAnalysis.bgClass} flex items-start space-x-3.5 transition-all duration-300`} id="ai-trend-analysis-card">
          <div className="p-2 rounded-xl bg-white shadow-3xs shrink-0 mt-0.5">
            <Sparkles size={16} color={aiAnalysis.iconColor} className="stroke-[2.5] animate-pulse" />
          </div>
          <div className="space-y-1">
            <h4 className={`text-xs font-black tracking-wide ${aiAnalysis.colorClass}`}>
              {aiAnalysis.title}
            </h4>
            <p className="text-xs text-stone-600 font-medium leading-relaxed">
              {aiAnalysis.content}
            </p>
          </div>
        </div>
      )}
      {/* Care Suggestion Cards */}
      {careAdvice.length > 0 && (
        <div className="space-y-2.5" id="care-advice-section">
          <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider px-1">照護流程卡片（示例）</h4>
          <div className="space-y-2">
            {careAdvice.map((advice, idx) => (
              <div 
                key={idx}
                className="rounded-2xl p-3.5 border border-stone-200 bg-stone-50/60 hover:bg-stone-100/40 transition-all cursor-default"
                id={`care-advice-${idx}`}
              >
                <div className="flex items-start space-x-3">
                  <span className="text-lg shrink-0 mt-0.5">{advice.icon}</span>
                  <div className="space-y-0.5 flex-1">
                    <p className="text-sm font-bold text-stone-800">
                      {advice.title}
                    </p>
                    <p className="text-xs text-stone-600 leading-relaxed">
                      {advice.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
