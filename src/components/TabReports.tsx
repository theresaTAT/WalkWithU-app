import { useState, useEffect } from "react";
import { PatientInfo, ObservationRecord, SavedReport } from "../types";
import { 
  Calendar, 
  FileText, 
  Eye, 
  Download, 
  AlertCircle, 
  Info,
  CheckCircle,
  X,
  User,
  Activity,
  ArrowRight
} from "lucide-react";

interface TabReportsProps {
  patientInfo: PatientInfo;
  currentStage: number;
  stageSpeed: string;
  gaitScore: number;
  historyData: ObservationRecord[];
  savedReports: SavedReport[];
  onAddReport: (newReport: SavedReport) => void;
  onDeleteReport: (id: string) => void;
}

type ReportRange = "30D" | "3M" | "6M" | "CUSTOM";

export function TabReports({
  patientInfo,
  currentStage,
  stageSpeed,
  gaitScore,
  historyData,
  savedReports,
  onAddReport,
  onDeleteReport
}: TabReportsProps) {
  const [reportRange, setReportRange] = useState<ReportRange>("30D");
  const [startDate, setStartDate] = useState<string>("2026-05-26");
  const [endDate, setEndDate] = useState<string>("2026-06-25");
  const [familyNote, setFamilyNote] = useState<string>("");
  const [showExportSuccess, setShowExportSuccess] = useState<boolean>(false);
  const [showPdfModal, setShowPdfModal] = useState<boolean>(false);

  // Set dates depending on range
  useEffect(() => {
    if (reportRange === "30D") {
      setStartDate("2026-05-26");
      setEndDate("2026-06-25");
    } else if (reportRange === "3M") {
      setStartDate("2026-03-26");
      setEndDate("2026-06-25");
    } else if (reportRange === "6M") {
      setStartDate("2025-12-26");
      setEndDate("2026-06-25");
    }
  }, [reportRange]);

  // Wear rate mock
  const deviceWearRate = "94%";

  // Formulate dynamic but deterministic metrics for report range
  const getReportMetrics = () => {
    let multiplier = 1.0;
    let trend = "穩定 ➔";
    let trendColor = "text-[#2E2D2B]";
    let abnormalCount = 5;

    if (reportRange === "3M") {
      multiplier = 1.08;
      trend = "輕微下降 ↘";
      trendColor = "text-[#D97706]";
      abnormalCount = 18;
    } else if (reportRange === "6M") {
      multiplier = 1.15;
      trend = "退化 ↘";
      trendColor = "text-[#DC2626]";
      abnormalCount = 38;
    } else if (reportRange === "CUSTOM") {
      multiplier = 1.05;
      trend = "波動 ➔";
      trendColor = "text-[#D97706]";
      abnormalCount = 12;
    }

    const avgGaitScore = Math.round(gaitScore * multiplier > 94 ? 94 : gaitScore * multiplier);
    
    // Core metrics calculation
    const walkingSpeedAvg = +(0.68 * multiplier).toFixed(2);
    const strideVariabilityAvg = +(6.2 / multiplier).toFixed(1);
    const doubleSupportAvg = +(35.5 / multiplier).toFixed(1);
    const symmetryIndexAvg = +(7.6 / multiplier).toFixed(1);

    // Prior changes (e.g., last month)
    const walkingSpeedChange = -0.04;
    const strideVariabilityChange = +0.3;
    const doubleSupportChange = +1.1;
    const symmetryIndexChange = +0.2;

    return {
      avgGaitScore,
      trend,
      trendColor,
      abnormalCount,
      walkingSpeedAvg,
      strideVariabilityAvg,
      doubleSupportAvg,
      symmetryIndexAvg,
      walkingSpeedChange,
      strideVariabilityChange,
      doubleSupportChange,
      symmetryIndexChange
    };
  };

  const metrics = getReportMetrics();

  // Mock abnormal records list
  const abnormalLogs = [
    { date: "2026-06-22", time: "16:45", severity: "中度拖行", duration: "12秒" },
    { date: "2026-06-12", time: "19:15", severity: "輕度晃動", duration: "25秒" },
    { date: "2026-06-05", time: "08:20", severity: "中度拖行", duration: "15秒" },
  ].slice(0, reportRange === "30D" ? 4 : reportRange === "3M" ? 6 : 8);

  const handleExport = () => {
    setShowExportSuccess(true);
    setTimeout(() => {
      setShowExportSuccess(false);
    }, 4000);
  };
  
  const renderStaticStageBarChart = () => {
    // Render static 7-stage timeline of the selected period (Stage 1 to 7)
    const clampedStage = currentStage > 5 ? 5 : currentStage;

      return (
        <div className="space-y-3" id="static-stage-line-timeline">
          <div className="flex justify-between text-[10px] text-stone-400 font-sans font-bold">
            <span>無偏離 (階段1)</span>
            <span className="text-[#2A8B80]">目前階段 ({currentStage})</span>
            <span>嚴重偏離 (階段5)</span>
          </div>
          <div className="relative bg-stone-50 rounded-xl px-3 py-4 border border-stone-100">
            <div className="absolute inset-x-4 top-1/2 h-px bg-stone-200" />
            <div className="relative grid grid-cols-5 gap-0">
              {[1, 2, 3, 4, 5].map((stageNum) => {
                const isCurrent = stageNum === clampedStage;
                return (
                  <div key={stageNum} className="flex flex-col items-center">
                    <div
                      className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border transition-all ${
                        isCurrent ? "border-[#2A8B80] bg-[#2A8B80]" : "border-stone-300 bg-white"
                      }`}
                    >
                      <span className={`text-[11px] font-bold ${isCurrent ? "text-white" : "text-stone-500"}`}>
                        {stageNum}
                      </span>
                    </div>
                    <span className={`mt-2 text-[10px] font-bold ${isCurrent ? "text-[#2A8B80]" : "text-stone-400"}`}>
                      {isCurrent ? "目前" : ""}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      );
  };

  // Render embedded gait score chart with peer normal range shadow
  const renderEmbeddedLineChart = () => {
    const chartW = 320;
    const chartH = 90;
    const padX = 15;
    const padY = 10;
    const pts = [
      { score: 62, normL: 65, normH: 78, label: "01月" },
      { score: 68, normL: 64, normH: 77, label: "02月" },
      { score: 63, normL: 62, normH: 75, label: "03月" },
      { score: 61, normL: 62, normH: 75, label: "04月" },
      { score: 65, normL: 61, normH: 74, label: "05月" },
      { score: metrics.avgGaitScore, normL: 50, normH: 60, label: "06月" }
    ];

    const xVal = (index: number) => padX + (index / (pts.length - 1)) * (chartW - padX * 2);
    const yVal = (val: number) => chartH - padY - ((val - 50) / 45) * (chartH - padY * 2);

    let areaPath = "";
    pts.forEach((pt, i) => {
      const x = xVal(i);
      const y = yVal(pt.normH);
      areaPath += `${i === 0 ? "M" : "L"} ${x} ${y} `;
    });
    for (let i = pts.length - 1; i >= 0; i--) {
      const x = xVal(i);
      const y = yVal(pts[i].normL);
      areaPath += `L ${x} ${y} `;
    }
    areaPath += "Z";

    let linePath = "";
    pts.forEach((pt, i) => {
      const x = xVal(i);
      const y = yVal(pt.score);
      linePath += `${i === 0 ? "M" : "L"} ${x} ${y} `;
    });

    return (
      <div className="bg-stone-50 p-3 rounded-xl border border-stone-100 space-y-1">
        <div className="flex justify-between items-center text-[9px] text-stone-400">
          <span>歷史趨勢 (對比同齡區間陰影)</span>
          <span className="font-bold text-[#2A8B80]">目前：{metrics.avgGaitScore}分</span>
        </div>
        <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-[90px]">
          {/* Normal range path */}
          <path d={areaPath} className="fill-emerald-500/10 stroke-none" />
          {/* Gait score path */}
          <path d={linePath} fill="none" stroke="#2A8B80" strokeWidth="2.5" />
          {/* Points */}
          {pts.map((pt, i) => (
            <circle key={i} cx={xVal(i)} cy={yVal(pt.score)} r="2.5" fill="#2A8B80" />
          ))}
          {/* Baseline */}
          <line x1={padX} y1={chartH - padY} x2={chartW - padX} y2={chartH - padY} stroke="#EBE8E2" strokeWidth="1" />
        </svg>
      </div>
    );
  };

  return (
    <div className="space-y-6" id="reports-view">
      
      {/* 1. TOP TIME SELECTOR */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-stone-100" id="range-picker-panel">
        <h4 className="text-xs font-bold text-stone-500 mb-2.5 flex items-center space-x-1">
          <Calendar size={14} className="text-[#2A8B80]" />
          <span>請選擇報告生成的時間範圍</span>
        </h4>
        
        {/* Toggle options */}
        <div className="grid grid-cols-4 gap-1.5 bg-stone-100 p-1 rounded-xl text-center" id="report-range-buttons">
          {(["30D", "3M", "6M", "CUSTOM"] as ReportRange[]).map((r) => {
            const lbl = r === "30D" ? "30天" : r === "3M" ? "3月" : r === "6M" ? "6月" : "自訂";
            return (
              <button
                key={r}
                onClick={() => setReportRange(r)}
                className={`text-xs py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  reportRange === r 
                    ? "bg-white text-stone-850 shadow-3xs" 
                    : "text-stone-500 hover:text-stone-800"
                }`}
                id={`btn-range-${r}`}
              >
                {lbl}
              </button>
            );
          })}
        </div>

        {/* Custom date range selectors */}
        {reportRange === "CUSTOM" && (
          <div className="grid grid-cols-2 gap-3 mt-3 animate-slide-down" id="custom-date-inputs">
            <div>
              <label className="text-[10px] text-stone-400 block font-bold mb-0.5">開始日期</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full text-xs border border-stone-200 p-2 rounded-xl focus:outline-none focus:border-[#2A8B80] font-mono font-bold"
              />
            </div>
            <div>
              <label className="text-[10px] text-stone-400 block font-bold mb-0.5">結束日期</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full text-xs border border-stone-200 p-2 rounded-xl focus:outline-none focus:border-[#2A8B80] font-mono font-bold"
              />
            </div>
          </div>
        )}
      </div>

      {/* 2. REPORT PREVIEW SHEET (SCROLLABLE, NO AI OPINION) */}
      <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-5 space-y-4" id="live-compiled-preview">
        <div className="flex items-center justify-between border-b border-stone-100 pb-2">
          <div className="flex items-center space-x-1.5">
            <div className="p-1 rounded-full bg-[#EAF4F3] text-[#2A8B80]">
              <FileText size={15} />
            </div>
            <span className="text-sm font-bold text-stone-800">報告預覽</span>
          </div>
        </div>

        {/* Scrollable sheet frame */}
        <div className="border border-stone-200 rounded-2xl bg-white p-4.5 space-y-4 relative overflow-hidden" id="mini-report-preview">
          


          {/* Section A: Patient Info */}
          <div className="space-y-1.5" id="rep-sec-patient">
            <span className="text-[10px] text-stone-400 block font-bold font-sans uppercase tracking-wider">一、 患者基本資料</span>
            <div className="grid grid-cols-2 gap-2 text-xs text-stone-700 font-sans" id="patient-mini-profile">
              <div>
                <span className="text-stone-400 font-bold">姓名：</span>
                <span className="font-extrabold text-stone-800">{patientInfo.name}</span>
              </div>
              <div>
                <span className="text-stone-400 font-bold">年齡：</span>
                <span className="font-extrabold text-stone-800">{patientInfo.age} 歲</span>
              </div>
            </div>
          </div>

          {/* Section B: Gait Summary */}
          <div className="border-t border-stone-100 pt-3.5 space-y-1.5" id="rep-sec-summary">
            <span className="text-[10px] text-stone-400 block font-bold font-sans uppercase tracking-wider">二、 步態健康摘要</span>
            <div className="grid grid-cols-3 gap-2 text-center" id="gait-brief-summary">
              <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-100">
                <span className="text-[9px] text-stone-400 block font-sans font-bold">平均分數</span>
                <span className="text-lg font-black font-mono text-stone-800">{metrics.avgGaitScore}分</span>
              </div>
              <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-100">
                <span className="text-[9px] text-stone-400 block font-sans font-bold">趨勢變化</span>
                <span className={`text-[10px] font-extrabold ${metrics.trendColor}`}>{metrics.trend}</span>
              </div>
              <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-100">
                <span className="text-[9px] text-stone-400 block font-sans font-bold">異常次數</span>
                <span className="text-lg font-black font-mono text-[#D97706]">{metrics.abnormalCount}次</span>
              </div>
            </div>
          </div>

          {/* Section C: Key Indicators Table */}
          <div className="border-t border-stone-100 pt-3.5 space-y-1.5" id="rep-sec-table">
            <span className="text-[10px] text-stone-400 block font-bold font-sans uppercase tracking-wider">三、 步態關鍵指標對照</span>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[10px] border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 text-stone-400 font-bold font-sans">
                    <th className="py-1">指標</th>
                    <th className="py-1 text-right">區間平均</th>
                    <th className="py-1 text-right">前期變化</th>
                    <th className="py-1 text-right">同齡常模</th>
                  </tr>
                </thead>
                <tbody className="text-stone-700 font-bold">
                  <tr className="border-b border-stone-100">
                    <td className="py-1.5">行走速度</td>
                    <td className="py-1.5 text-right font-mono">{metrics.walkingSpeedAvg} m/s</td>
                    <td className="py-1.5 text-right font-mono text-red-500">{metrics.walkingSpeedChange}</td>
                    <td className="py-1.5 text-right font-mono text-stone-400">&ge;0.90</td>
                  </tr>
                  <tr className="border-b border-stone-100">
                    <td className="py-1.5">步幅變異</td>
                    <td className="py-1.5 text-right font-mono">{metrics.strideVariabilityAvg}%</td>
                    <td className="py-1.5 text-right font-mono text-red-500">+{metrics.strideVariabilityChange}</td>
                    <td className="py-1.5 text-right font-mono text-stone-400">&lt;3.5</td>
                  </tr>
                  <tr className="border-b border-stone-100">
                    <td className="py-1.5">雙支撐時間</td>
                    <td className="py-1.5 text-right font-mono">{metrics.doubleSupportAvg}%</td>
                    <td className="py-1.5 text-right font-mono text-red-500">+{metrics.doubleSupportChange}</td>
                    <td className="py-1.5 text-right font-mono text-stone-400">20-30</td>
                  </tr>
                  <tr className="border-b border-stone-100">
                    <td className="py-1.5">不對稱指數</td>
                    <td className="py-1.5 text-right font-mono">{metrics.symmetryIndexAvg}%</td>
                    <td className="py-1.5 text-right font-mono text-red-500">+{metrics.symmetryIndexChange}</td>
                    <td className="py-1.5 text-right font-mono text-stone-400">&lt;5.0</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Section D: Abnormal Records */}
          <div className="border-t border-stone-100 pt-3.5 space-y-1.5" id="rep-sec-logs">
            <span className="text-[10px] text-stone-400 block font-bold font-sans uppercase tracking-wider">四、 異常步態記錄</span>
            <div className="space-y-1.5 text-[10px] font-sans" id="logs-mini-list">
              {abnormalLogs.map((log, idx) => (
                <div key={idx} className="flex justify-between items-center bg-stone-50 p-1.5 rounded border border-stone-100 text-stone-600 font-bold">
                  <span>{log.date} {log.time}</span>
                  <span className="text-amber-600 font-extrabold">{log.severity}</span>
                  <span className="text-stone-400">持續{log.duration}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Section E: Degradation Stage (Static 5-stage bar chart) */}
          <div className="border-t border-stone-100 pt-3.5 space-y-1.5" id="rep-sec-stages">
            <span className="text-[10px] text-stone-400 block font-bold font-sans uppercase tracking-wider">
              五、 當前步態偏離階段
            </span>
            {renderStaticStageBarChart()}
          </div>

          {/* Section F: Gait score line chart */}
          <div className="border-t border-stone-100 pt-3.5 space-y-1.5" id="rep-sec-line-chart">
            <span className="text-[10px] text-stone-400 block font-bold font-sans uppercase tracking-wider">六、 步態分數時間走勢對比</span>
            {renderEmbeddedLineChart()}
          </div>

        </div>

        {/* Add Family Note form */}
        <div className="flex flex-col gap-1" id="form-note-input">
          <label className="text-xs font-bold text-stone-600 font-sans flex justify-between items-center">
            <span>新增家屬備註</span>
          </label>
          <textarea
            placeholder="請輸入您最近觀察到長輩的異常狀況（例如：最近常頭暈），這能幫助醫生看診時對照參考..."
            value={familyNote}
            onChange={(e) => setFamilyNote(e.target.value)}
            rows={2.5}
            className="w-full border border-stone-200 rounded-xl p-2.5 text-xs placeholder:text-stone-400 font-sans focus:outline-none focus:border-[#2A8B80] bg-white font-bold"
            id="textarea-family-note"
          />
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3" id="report-action-buttons">
          <button
            onClick={() => {
              setShowPdfModal(true);
            }}
            className="bg-[#EAF4F3] hover:bg-[#2A8B80] hover:text-white text-[#2A8B80] text-xs font-bold py-3 px-4 rounded-xl flex items-center justify-center space-x-1 transition-all shadow-3xs cursor-pointer"
            id="btn-preview-pdf"
          >
            <Eye size={15} />
            <span>預覽 PDF 報告</span>
          </button>
          
          <button
            onClick={handleExport}
            className="bg-[#2A8B80] hover:bg-[#1E6B65] text-white text-xs font-bold py-3 px-4 rounded-xl flex items-center justify-center space-x-1 transition-all shadow-3xs cursor-pointer"
            id="btn-export-pdf"
          >
            <Download size={15} className="text-white" />
            <span>匯出 PDF 報告</span>
          </button>
        </div>

        {showExportSuccess && (
          <div className="bg-emerald-50 border border-emerald-150 rounded-xl p-3.5 text-emerald-800 flex items-center space-x-2 animate-fade-in" id="export-success-toast">
            <CheckCircle size={16} className="text-emerald-500 shrink-0" />
            <div className="text-xs font-bold text-emerald-950 font-sans flex-1">
              🎉 報告已成功匯出至手機！您可直接將 PDF 分享至家屬群組，或看診時出示給主治醫師。
            </div>
          </div>
        )}
      </div>

      {/* PDF HIGH FIDELITY MOCK PREVIEW MODAL */}
      {showPdfModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto animate-fade-in" id="pdf-preview-modal">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl flex flex-col max-h-[90vh] overflow-hidden border border-stone-200 animate-scale-up" id="pdf-content-panel">
            {/* Header */}
            <div className="bg-[#2A8B80] p-3.5 flex items-center justify-between text-white shrink-0">
              <span className="text-xs font-bold font-sans tracking-wide">穩步 · 長輩專用步態與平衡篩檢數據表 (PDF預覽)</span>
              <button 
                onClick={() => setShowPdfModal(false)}
                className="text-white/80 hover:text-white p-1 rounded focus:outline-none cursor-pointer"
                id="btn-close-pdf-modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Simulated Printed Paper sheet */}
            <div className="p-5 overflow-y-auto bg-stone-100 flex-1" id="a4-printed-mock-container">
              <div className="bg-white aspect-[1/1.414] w-full p-6 shadow-sm rounded-sm border border-stone-250 text-stone-700 flex flex-col justify-between font-sans leading-relaxed text-xs" id="a4-printed-sheet">
                
                {/* Header info */}
                <div className="border-b-2 border-[#2A8B80] pb-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-sm font-black text-stone-800 tracking-tight">WALKWELL CLINICAL REPORT</h2>
                      <h1 className="text-base font-black text-stone-900 mt-0.5">穩步長輩步態與足底平衡篩檢數據對照表</h1>
                    </div>
                    <span className="text-[9px] bg-stone-100 text-stone-500 border border-stone-250 font-bold px-1 rounded">
                      臨床看診參考用
                    </span>
                  </div>
                  <div className="flex justify-between text-[9px] text-stone-400 mt-1.5 font-mono">
                    <span>時間區間: {startDate} 至 {endDate}</span>
                    <span>報告生成: 2026-06-25</span>
                  </div>
                </div>

                {/* Patient Profile */}
                <div className="my-2 bg-stone-50 p-2.5 rounded border border-stone-150 grid grid-cols-2 gap-y-1 gap-x-3 text-[11px] font-bold text-stone-600" id="pdf-m-patient">
                  <div>姓名：<span className="text-stone-800">{patientInfo.name}</span></div>
                  <div>年齡：<span className="text-stone-800">{patientInfo.age} 歲 ({patientInfo.gender})</span></div>
                  <div>就診醫院科別：<span className="text-stone-800">{patientInfo.hospital}</span></div>
                  <div>主治醫師：<span className="text-stone-800">{patientInfo.clinician}</span></div>
                  <div className="col-span-2">診斷病因：<span className="text-stone-800">{patientInfo.diagnosedYear}</span></div>
                </div>

                {/* Score Section */}
                <div className="my-2 space-y-1">
                  <h3 className="text-[11px] font-bold text-[#1E6B65] border-l-2 border-[#2A8B80] pl-1.5">
                    一、 步態平均得分與失衡累計
                  </h3>
                  <div className="grid grid-cols-3 gap-2" id="pdf-gauges-row">
                    <div className="bg-stone-50 p-2 rounded text-center border border-stone-150">
                      <span className="text-[8px] text-stone-400 block font-bold">步態平均得分</span>
                      <span className="text-base font-extrabold text-[#2A8B80] block mt-0.5">{metrics.avgGaitScore} 分</span>
                    </div>
                    <div className="bg-stone-50 p-2 rounded text-center border border-stone-150">
                      <span className="text-[8px] text-stone-400 block font-bold">步態異常波動</span>
                      <span className="text-base font-extrabold text-[#D97706] block mt-0.5">{metrics.abnormalCount} 次</span>
                    </div>
                    <div className="bg-stone-50 p-2 rounded text-center border border-stone-150">
                      <span className="text-[8px] text-stone-400 block font-bold">大腦病程階段</span>
                      <span className="text-xs font-extrabold text-stone-800 block mt-1">階段 {currentStage} ({stageSpeed})</span>
                    </div>
                  </div>
                </div>

                {/* Key Metrics Table */}
                <div className="my-2 space-y-1">
                  <h3 className="text-[11px] font-bold text-[#1E6B65] border-l-2 border-[#2A8B80] pl-1.5">
                    二、 行走動力學關鍵指標對照表
                  </h3>
                  <table className="w-full text-left text-[9.5px] border-collapse font-bold">
                    <thead>
                      <tr className="bg-stone-50 border-b border-stone-200 text-stone-500">
                        <th className="p-1">測試指標</th>
                        <th className="p-1 text-right">期平均值</th>
                        <th className="p-1 text-right">同齡正常範圍</th>
                        <th className="p-1 text-right">健康狀態</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-stone-100 text-stone-700">
                        <td className="p-1">行走速度</td>
                        <td className="p-1 text-right font-mono">{metrics.walkingSpeedAvg} m/s</td>
                        <td className="p-1 text-right font-mono text-stone-400">&ge; 0.90 m/s</td>
                        <td className="p-1 text-right">{metrics.walkingSpeedAvg < 0.9 ? "偏慢" : "正常"}</td>
                      </tr>
                      <tr className="border-b border-stone-100 text-stone-700">
                        <td className="p-1">步幅變異性 (CV)</td>
                        <td className="p-1 text-right font-mono">{metrics.strideVariabilityAvg}%</td>
                        <td className="p-1 text-right font-mono text-stone-400">&lt; 3.5%</td>
                        <td className="p-1 text-right">{metrics.strideVariabilityAvg > 3.5 ? "偏高" : "正常"}</td>
                      </tr>
                      <tr className="border-b border-stone-100 text-stone-700">
                        <td className="p-1">雙支撐時間佔比</td>
                        <td className="p-1 text-right font-mono">{metrics.doubleSupportAvg}%</td>
                        <td className="p-1 text-right font-mono text-stone-400">20 - 30%</td>
                        <td className="p-1 text-right">{metrics.doubleSupportAvg > 30 ? "拖曳" : "正常"}</td>
                      </tr>
                      <tr className="border-b border-stone-100 text-stone-700">
                        <td className="p-1">雙腳不對稱指數</td>
                        <td className="p-1 text-right font-mono">{metrics.symmetryIndexAvg}%</td>
                        <td className="p-1 text-right font-mono text-stone-400">&lt; 5.0%</td>
                        <td className="p-1 text-right">{metrics.symmetryIndexAvg > 5 ? "失衡" : "正常"}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Family Notes in PDF */}
                <div className="my-2 space-y-1">
                  <h3 className="text-[11px] font-bold text-[#1E6B65] border-l-2 border-[#2A8B80] pl-1.5">
                    三、 家屬日常照護觀察備註
                  </h3>
                  <div className="bg-stone-50 p-2 rounded border border-stone-150 text-[10px] text-stone-600 font-bold whitespace-pre-wrap min-h-[45px]">
                    {familyNote || "（家屬未填寫本次報告的備註內容）"}
                  </div>
                </div>

                {/* Disclaimer block on PDF */}
                <div className="mt-3 pt-2 border-t border-dashed border-stone-250 text-center space-y-0.5">
                  <div className="flex items-center justify-center space-x-1 text-[9px] text-stone-500 font-bold">
                    <AlertCircle size={10} className="text-stone-400 shrink-0" />
                    <span>【免責聲明：純數據申報 · 無AI臨床診斷】</span>
                  </div>
                  <p className="text-[8px] text-stone-400 leading-normal max-w-sm mx-auto font-medium">
                    本數據由智慧鞋墊自動演算，
                    <span className="underline font-bold text-stone-500">不含有任何人工智慧 (AI) 臨床診斷或診斷處方</span>。
                    所有生物學指標僅供看診看主治醫師、物理治療師輔助對照分析，不作正式處方依據。
                  </p>
                </div>

              </div>
            </div>

            {/* Print trigger */}
            <div className="bg-stone-100 p-3.5 flex justify-end space-x-2 border-t border-stone-200">
              <button
                onClick={() => setShowPdfModal(false)}
                className="bg-white hover:bg-stone-200 border border-stone-300 text-stone-700 text-xs font-bold py-2 px-4 rounded-xl transition cursor-pointer"
              >
                關閉預覽
              </button>
              <button
                onClick={() => window.print()}
                className="bg-[#2A8B80] hover:bg-[#1E6B65] text-white text-xs font-bold py-2 px-4 rounded-xl transition cursor-pointer flex items-center space-x-1"
              >
                <span>呼叫列印 (儲存為 PDF)</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
