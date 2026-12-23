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
      3: "中度偏離",
      4: "中度偏離",
      5: "嚴重偏離"
    };

    const currentStageName = stageNames[currentStage] || `第 ${currentStage} 階段`;

    if (currentStage <= 2) {
      return {
        title: "AI 趨勢分析：健康平穩，穩定追蹤",
        colorClass: "text-[#2A8B80]",
        bgClass: "bg-[#EAF4F3]/40 border-[#2A8B80]/20",
        iconColor: "#2A8B80",
        content: `最新數據顯示，${patientName} 處於「${currentStageName}」狀態，目前步態安全分數為 ${lastScore} 分，近期走勢${trendDirection}。長輩的雙腳重心協調度良好，跌倒風險低。請繼續維持每日溫和散步，並定期回診。`
      };
    } else if (currentStage <= 4) {
      return {
        title: "AI 趨勢分析：波動預警，建議攙扶",
        colorClass: "text-[#D97706]",
        bgClass: "bg-amber-50/50 border-amber-500/15",
        iconColor: "#D97706",
        content: `監測警示：${patientName} 正處於「${currentStageName}」階段，最新步態安全分數為 ${lastScore} 分，近期走勢${trendDirection}。步伐控制力與雙腳對稱性有所減弱。建議長輩起立行走時，照護者需給予適度引導，防範突發晃動。`
      };
    } else {
      return {
        title: "AI 趨勢分析：高危預警，需防摔保護",
        colorClass: "text-red-600",
        bgClass: "bg-red-50/50 border-red-500/15",
        iconColor: "#DC2626",
        content: `極高危警告：${patientName} 正處於「${currentStageName}」嚴重偏離期，最新步態安全分數降至 ${lastScore} 分，近期走勢${trendDirection}。對動作平衡的自主調整力已高度受限，拖行與身體擺晃顯著。建議實施 24 小時貼身看護，並在起居通道增設防滑條與防護手把。`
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
    if (currentStage <= 2) {
      advice.push({
        title: "步態穩定，正常活動",
        description: "今日步態穩定度正常，長者可以進行日常正常活動。繼續維持現有習慣與規律散步。",
        icon: "✅"
      });
    } else if (currentStage <= 4) {
      advice.push({
        title: "中度偏離，使用輔具",
        description: "長者步態控制力下降，建議在室內外活動時使用拐杖或助行器，降低跌倒風險。",
        icon: "⚠️ "
      });
    } else {
      advice.push({
        title: "嚴重偏離，貼身看護",
        description: "步態已進入嚴重偏離階段，必須實施 24 小時貼身看護。室內應增設防滑條與防護手把。",
        icon: "🚨"
      });
    }

    // Trend-specific advice
    if (historyData.length >= 3) {
      if (trendScore < -5) {
        advice.push({
          title: "加速下滑，預約複查",
          description: "過去三天步態分數呈加速下滑趨勢，建議盡快預約門診複查，與主治醫師討論治療調整。",
          icon: "🏥"
        });
      } else // if (trendScore < -2) 
      {
        advice.push({
          title: "輕微下降，適度提醒",
          description: "過去三天步態分數輕微下降，建議每日早晨與長者進行10分鐘坐姿腿部訓練，維持肌肉力量。",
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
          <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider px-1">照護建議卡片</h4>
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
