import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { PatientInfo, ObservationRecord } from "../types";
import { getMonthlyDateRange } from "../reportPeriods";
import { 
  Calendar, 
  FileText, 
  Eye, 
  Download, 
  AlertCircle, 
  CheckCircle,
  X
} from "lucide-react";

interface TabReportsProps {
  patientInfo: PatientInfo;
  currentStage: number;
  historyData: ObservationRecord[];
  isActive?: boolean;
}

type ReportRange = "1M" | "3M" | "6M" | "CUSTOM";

export function TabReports({
  patientInfo,
  currentStage,
  historyData,
  isActive = true
}: TabReportsProps) {
  const sampleMonths = historyData.map(record => record.date);
  const initialRange = getMonthlyDateRange(sampleMonths, 1);
  const [reportRange, setReportRange] = useState<ReportRange>("1M");
  const [startDate, setStartDate] = useState<string>(initialRange.start);
  const [endDate, setEndDate] = useState<string>(initialRange.end);
  const [familyNote, setFamilyNote] = useState<string>("");
  const [showExportSuccess, setShowExportSuccess] = useState<boolean>(false);
  const [showPdfModal, setShowPdfModal] = useState<boolean>(false);
  const pdfDialogRef = useRef<HTMLDivElement>(null);
  const pdfCloseRef = useRef<HTMLButtonElement>(null);
  const exportNoticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (exportNoticeTimer.current !== null) clearTimeout(exportNoticeTimer.current);
  }, []);

  useEffect(() => {
    if (!isActive) setShowPdfModal(false);
  }, [isActive]);

  // Presets use whole sample months, so 1/3/6 months select the expected records.
  useEffect(() => {
    if (reportRange === "CUSTOM") return;
    const length = reportRange === "1M" ? 1 : reportRange === "3M" ? 3 : 6;
    const dates = getMonthlyDateRange(historyData.map(record => record.date), length);
    setStartDate(dates.start);
    setEndDate(dates.end);
  }, [reportRange, historyData]);

  // The original dataset contains monthly illustrative summaries, not raw daily readings.
  const orderedHistory = [...historyData].sort((a, b) => a.date.localeCompare(b.date));
  const availableStart = orderedHistory.length ? orderedHistory[0].date + "-01" : "";
  const lastMonth = orderedHistory[orderedHistory.length - 1]?.date;
  const availableEnd = initialRange.end;
  const validDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value)
    && !Number.isNaN(Date.parse(value))
    && new Date(value).toISOString().slice(0, 10) === value;
  const rangeError = !orderedHistory.length
    ? "目前沒有可供示範的資料。"
    : !validDate(startDate) || !validDate(endDate)
    ? "請選擇有效的開始及結束日期。"
    : startDate > endDate
    ? "結束日期必須與開始日期相同或較後。"
    : startDate < availableStart || endDate > availableEnd
    ? `示例資料範圍為 ${availableStart} 至 ${availableEnd}，請在範圍內選擇。`
    : "";
  const selectedHistory = rangeError ? [] : orderedHistory.filter(record =>
    record.date >= startDate.slice(0, 7) && record.date <= endDate.slice(0, 7)
  );
  const canExport = !rangeError && selectedHistory.length > 0;

  useEffect(() => {
    if (!isActive || !showPdfModal || !canExport) return;
    const dialog = pdfDialogRef.current;
    if (!dialog) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.classList.add("report-print-open");
    const focusableElements = () => [...dialog.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )].filter(element => element.getClientRects().length > 0);
    pdfCloseRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setShowPdfModal(false);
        return;
      }
      if (event.key !== "Tab") return;
      const elements = focusableElements();
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (!first || !last) {
        event.preventDefault();
        dialog.focus();
      } else if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };
    const keepFocusInside = (event: FocusEvent) => {
      if (event.target instanceof Node && !dialog.contains(event.target)) {
        (focusableElements()[0] || dialog).focus();
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("focusin", keepFocusInside);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("focusin", keepFocusInside);
      document.body.style.overflow = previousOverflow;
      document.body.classList.remove("report-print-open");
      if (opener?.isConnected && opener.getClientRects().length > 0) opener.focus();
    };
  }, [isActive, showPdfModal, canExport]);
  const firstRecord = selectedHistory[0];
  const lastRecord = selectedHistory[selectedHistory.length - 1];
  const mean = (key: keyof ObservationRecord, precision: number) => selectedHistory.length
    ? Number((selectedHistory.reduce((total, record) => total + Number(record[key]), 0) / selectedHistory.length).toFixed(precision))
    : 0;
  const change = (key: keyof ObservationRecord, precision: number) => {
    const value = firstRecord && lastRecord ? Number(lastRecord[key]) - Number(firstRecord[key]) : 0;
    return `${value > 0 ? "+" : ""}${value.toFixed(precision)}`;
  };
  const scoreChange = firstRecord && lastRecord ? lastRecord.gaitScore - firstRecord.gaitScore : 0;
  const metrics = {
    avgGaitScore: mean("gaitScore", 1),
    trend: selectedHistory.length < 2 ? "單月示例" : scoreChange > 0 ? "分數上升" : scoreChange < 0 ? "分數下降" : "分數持平",
    trendColor: scoreChange < 0 ? "text-[#D97706]" : "text-[#2A8B80]",
    abnormalCount: selectedHistory.length,
    walkingSpeedAvg: mean("walkingSpeed", 2),
    strideVariabilityAvg: mean("strideVariability", 1),
    doubleSupportAvg: mean("doubleSupportTime", 1),
    symmetryIndexAvg: mean("symmetryIndex", 1),
    walkingSpeedChange: change("walkingSpeed", 2),
    strideVariabilityChange: change("strideVariability", 1),
    doubleSupportChange: change("doubleSupportTime", 1),
    symmetryIndexChange: change("symmetryIndex", 1)
  };
  const abnormalLogs = selectedHistory.map(record => ({ date: record.date, severity: record.notes }));

  const handleExport = () => {
    if (!canExport) return;
    const csvCell = (value: string | number) => {
      let text = String(value);
      if (typeof value === "string" && /^[\s]*[=+@-]/.test(text)) text = "'" + text;
      return `"${text.replace(/"/g, '""')}"`;
    };
    const header = ["sample_month", "simulated_gait_score_0_100", "walking_speed_m_s", "stride_variability_pct", "double_support_time_pct", "symmetry_index_pct", "sample_observation", "fictional_caregiver_note"];
    const rows = selectedHistory.map(record => [record.date, record.gaitScore, record.walkingSpeed, record.strideVariability, record.doubleSupportTime, record.symmetryIndex, record.notes, familyNote]);
    const csv = "\ufeff" + [header, ...rows].map(row => row.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `WalkWithU_sample_monthly_${startDate}_${endDate}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    if (exportNoticeTimer.current !== null) clearTimeout(exportNoticeTimer.current);
    setShowExportSuccess(true);
    exportNoticeTimer.current = setTimeout(() => setShowExportSuccess(false), 4000);
  };

  const renderStaticStageBarChart = () => {
    // Render static 7-stage timeline of the selected period (Stage 1 to 7)
    const clampedStage = Math.max(1, Math.min(7, currentStage));

      return (
        <div className="space-y-3" id="static-stage-line-timeline">
          <div className="flex justify-between text-[10px] text-stone-400 font-sans font-bold">
            <span>示例情境 1</span>
            <span className="text-[#2A8B80]">目前情境 ({currentStage})</span>
            <span>示例情境 7</span>
          </div>
          <div className="relative bg-stone-50 rounded-xl px-3 py-4 border border-stone-100">
            <div className="absolute inset-x-4 top-1/2 h-px bg-stone-200" />
            <div className="relative grid grid-cols-7 gap-0">
              {[1, 2, 3, 4, 5, 6, 7].map((stageNum) => {
                const isCurrent = stageNum === clampedStage;
                return (
                  <div key={stageNum} className="flex flex-col items-center">
                    <div
                      className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full border transition-all ${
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
    const pts = selectedHistory.map(record => ({ score: record.gaitScore, normL: record.normalRangeLow, normH: record.normalRangeHigh, label: record.date }));
    const xVal = (index: number) => pts.length === 1 ? chartW / 2 : padX + (index / (pts.length - 1)) * (chartW - padX * 2);
    const yVal = (val: number) => chartH - padY - (Math.max(0, Math.min(100, val)) / 100) * (chartH - padY * 2);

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
          <span>所選月份趨勢（陰影為示例範圍）</span>
          <span className="font-bold text-[#2A8B80]">平均：{metrics.avgGaitScore}分</span>
        </div>
        <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-[90px]" role="img" aria-label={`所選 ${selectedHistory.length} 個月份的模擬步態分數走勢，平均 ${metrics.avgGaitScore} 分`}>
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
        <div className="grid grid-cols-4 gap-1.5 bg-stone-100 p-1 rounded-xl text-center" id="report-range-buttons" role="group" aria-label="報告時間範圍">
          {(["1M", "3M", "6M", "CUSTOM"] as ReportRange[]).map((r) => {
            const lbl = r === "1M" ? "1月" : r === "3M" ? "3月" : r === "6M" ? "6月" : "自訂";
            return (
              <button
                key={r}
                type="button"
                aria-pressed={reportRange === r}
                onClick={() => setReportRange(r)}
                className={`min-h-11 text-xs py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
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

        {startDate && endDate && (
          <p className="mt-2 text-[10px] text-stone-500 text-center" id="report-selected-period">
            {startDate} 至 {endDate}
          </p>
        )}

        {/* Custom date range selectors */}
        {reportRange === "CUSTOM" && (
          <div className="grid grid-cols-2 gap-3 mt-3 animate-slide-down" id="custom-date-inputs">
            <div>
              <label htmlFor="report-start-date" className="text-[10px] text-stone-400 block font-bold mb-0.5">開始日期</label>
              <input
                type="date"
                id="report-start-date"
                aria-invalid={Boolean(rangeError)}
                aria-describedby={rangeError ? "report-range-error report-sample-scope" : "report-sample-scope"}
                min={availableStart}
                max={availableEnd}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full text-xs border border-stone-200 p-2 rounded-xl focus:outline-none focus:border-[#2A8B80] font-mono font-bold"
              />
            </div>
            <div>
              <label htmlFor="report-end-date" className="text-[10px] text-stone-400 block font-bold mb-0.5">結束日期</label>
              <input
                type="date"
                id="report-end-date"
                aria-invalid={Boolean(rangeError)}
                aria-describedby={rangeError ? "report-range-error report-sample-scope" : "report-sample-scope"}
                min={availableStart}
                max={availableEnd}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full text-xs border border-stone-200 p-2 rounded-xl focus:outline-none focus:border-[#2A8B80] font-mono font-bold"
              />
            </div>
          </div>
        )}
      </div>

      <p className="text-xs text-stone-500 leading-relaxed" id="report-sample-scope">
        模擬資料｜報告與 CSV 使用所選日期重疊月份的完整月度示例（{selectedHistory.length} 筆），並非逐日原始量測；參考範圍僅作介面示範。
      </p>
      {(rangeError || !selectedHistory.length) && <p id="report-range-error" role="alert" className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm text-amber-800">{rangeError || "所選範圍沒有示例資料。"}</p>}
      {canExport && <>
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
        <div className="border border-stone-200 rounded-2xl bg-white p-4.5 space-y-4 relative overflow-hidden" id="mini-report-preview" style={{ overflowWrap: "anywhere" }}>
          


          {/* Section A: Patient Info */}
          <div className="space-y-1.5" id="rep-sec-patient">
            <span className="text-[10px] text-stone-400 block font-bold font-sans uppercase tracking-wider">一、 示例人物資料</span>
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
            <span className="text-[10px] text-stone-400 block font-bold font-sans uppercase tracking-wider">二、 月度示例摘要</span>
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
                <span className="text-[9px] text-stone-400 block font-sans font-bold">月度紀錄</span>
                <span className="text-lg font-black font-mono text-[#D97706]">{metrics.abnormalCount}筆</span>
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
                    <th className="py-1 text-right">首末月差</th>
                    <th className="py-1 text-right">示例參考</th>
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
                    <td className="py-1.5 text-right font-mono text-red-500">{metrics.strideVariabilityChange}</td>
                    <td className="py-1.5 text-right font-mono text-stone-400">&lt;3.5</td>
                  </tr>
                  <tr className="border-b border-stone-100">
                    <td className="py-1.5">雙支撐時間</td>
                    <td className="py-1.5 text-right font-mono">{metrics.doubleSupportAvg}%</td>
                    <td className="py-1.5 text-right font-mono text-red-500">{metrics.doubleSupportChange}</td>
                    <td className="py-1.5 text-right font-mono text-stone-400">20-30</td>
                  </tr>
                  <tr className="border-b border-stone-100">
                    <td className="py-1.5">不對稱指數</td>
                    <td className="py-1.5 text-right font-mono">{metrics.symmetryIndexAvg}%</td>
                    <td className="py-1.5 text-right font-mono text-red-500">{metrics.symmetryIndexChange}</td>
                    <td className="py-1.5 text-right font-mono text-stone-400">&lt;5.0</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Section D: Abnormal Records */}
          <div className="border-t border-stone-100 pt-3.5 space-y-1.5" id="rep-sec-logs">
            <span className="text-[10px] text-stone-400 block font-bold font-sans uppercase tracking-wider">四、 月度示例觀察</span>
            <div className="space-y-1.5 text-[10px] font-sans" id="logs-mini-list">
              {abnormalLogs.map((log, idx) => (
                <div key={idx} className="flex flex-col items-start gap-1 bg-stone-50 p-1.5 rounded border border-stone-100 text-stone-600 font-bold">
                  <span>{log.date}</span>
                  <span className="text-amber-600 font-extrabold">{log.severity}</span>

                </div>
              ))}
            </div>
          </div>

          {/* Section E: Degradation Stage (Static 5-stage bar chart) */}
          <div className="border-t border-stone-100 pt-3.5 space-y-1.5" id="rep-sec-stages">
            <span className="text-[10px] text-stone-400 block font-bold font-sans uppercase tracking-wider">
              五、 目前示例情境（共 7 級）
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
          <label htmlFor="textarea-family-note" className="text-xs font-bold text-stone-600 font-sans flex justify-between items-center">
            <span>新增家屬備註（請使用虛構資料）</span>
          </label>
          <textarea
            placeholder="請只輸入虛構的照護觀察，示範如何將家屬備註加入報告。"
            value={familyNote}
            onChange={(e) => setFamilyNote(e.target.value)}
            rows={3}
            maxLength={1000}
            aria-describedby="family-note-limit"
            className="w-full border border-stone-200 rounded-xl p-2.5 text-xs placeholder:text-stone-400 font-sans focus:outline-none focus:border-[#2A8B80] bg-white font-bold"
            id="textarea-family-note"
          />
          <span id="family-note-limit" className="text-[10px] text-stone-500 text-right">{familyNote.length} / 1000 字</span>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3" id="report-action-buttons">
          <button
            onClick={() => {
              if (canExport) setShowPdfModal(true);
            }}
            className="bg-[#EAF4F3] hover:bg-[#2A8B80] hover:text-white text-[#2A8B80] text-xs font-bold py-3 px-4 rounded-xl flex items-center justify-center space-x-1 transition-all shadow-3xs cursor-pointer"
            id="btn-preview-pdf"
            disabled={!canExport}
          >
            <Eye size={15} />
            <span>預覽 PDF 報告</span>
          </button>
          
          <button
            onClick={handleExport}
            className="bg-[#2A8B80] hover:bg-[#1E6B65] text-white text-xs font-bold py-3 px-4 rounded-xl flex items-center justify-center space-x-1 transition-all shadow-3xs cursor-pointer"
            id="btn-export-csv"
            disabled={!canExport}
          >
            <Download size={15} className="text-white" />
            <span>下載示例 CSV</span>
          </button>
        </div>

        {showExportSuccess && (
          <div className="bg-emerald-50 border border-emerald-150 rounded-xl p-3.5 text-emerald-800 flex items-center space-x-2 animate-fade-in" id="export-success-toast" role="status" aria-live="polite" aria-atomic="true">
            <CheckCircle size={16} className="text-emerald-500 shrink-0" />
            <div className="text-xs font-bold text-emerald-950 font-sans flex-1">
              已開始下載所選月份的模擬資料 CSV。PDF 可於預覽視窗使用列印／儲存功能。
            </div>
          </div>
        )}
      </div>

      </>}
      {/* PDF HIGH FIDELITY MOCK PREVIEW MODAL */}
      {isActive && showPdfModal && canExport && createPortal(
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto animate-fade-in" id="pdf-preview-modal" onClick={event => {
          if (event.target === event.currentTarget) setShowPdfModal(false);
        }}>
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl flex flex-col max-h-[90vh] overflow-hidden border border-stone-200 animate-scale-up" id="pdf-content-panel" ref={pdfDialogRef} role="dialog" aria-modal="true" aria-labelledby="pdf-dialog-title" tabIndex={-1}>
            {/* Header */}
            <div className="print-hide bg-[#2A8B80] p-3.5 flex items-center justify-between text-white shrink-0">
              <span id="pdf-dialog-title" className="text-xs font-bold font-sans tracking-wide">WalkWithU · 示例照護報告（PDF 預覽）</span>
              <button 
                onClick={() => setShowPdfModal(false)}
                className="text-white/80 hover:text-white min-w-11 min-h-11 flex items-center justify-center p-1 rounded cursor-pointer"
                id="btn-close-pdf-modal"
                type="button"
                ref={pdfCloseRef}
                aria-label="關閉 PDF 預覽"
              >
                <X size={18} />
              </button>
            </div>

            {/* Simulated Printed Paper sheet */}
            <div className="p-5 overflow-y-auto bg-stone-100 flex-1" id="a4-printed-mock-container">
              <div className="bg-white aspect-[1/1.414] w-full p-6 shadow-sm rounded-sm border border-stone-250 text-stone-700 flex flex-col justify-between font-sans leading-relaxed text-xs" id="a4-printed-sheet" style={{ overflowWrap: "anywhere" }}>
                
                {/* Header info */}
                <div className="border-b-2 border-[#2A8B80] pb-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-sm font-black text-stone-800 tracking-tight">WalkWithU SAMPLE CARE REPORT</h2>
                      <h1 className="text-base font-black text-stone-900 mt-0.5">WalkWithU 步態與平衡示例報告</h1>
                    </div>
                    <span className="text-[9px] bg-stone-100 text-stone-500 border border-stone-250 font-bold px-1 rounded">
                      模擬資料・非醫療評估
                    </span>
                  </div>
                  <div className="flex justify-between text-[9px] text-stone-400 mt-1.5 font-mono">
                    <span>時間區間: {startDate} 至 {endDate}</span>
                    <span>示例資料截至: {lastMonth}</span>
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
                    一、 月度示例平均與紀錄數
                  </h3>
                  <div className="grid grid-cols-3 gap-2" id="pdf-gauges-row">
                    <div className="bg-stone-50 p-2 rounded text-center border border-stone-150">
                      <span className="text-[8px] text-stone-400 block font-bold">步態平均得分</span>
                      <span className="text-base font-extrabold text-[#2A8B80] block mt-0.5">{metrics.avgGaitScore} 分</span>
                    </div>
                    <div className="bg-stone-50 p-2 rounded text-center border border-stone-150">
                      <span className="text-[8px] text-stone-400 block font-bold">月度紀錄</span>
                      <span className="text-base font-extrabold text-[#D97706] block mt-0.5">{metrics.abnormalCount} 筆</span>
                    </div>
                    <div className="bg-stone-50 p-2 rounded text-center border border-stone-150">
                      <span className="text-[8px] text-stone-400 block font-bold">目前示例情境</span>
                      <span className="text-xs font-extrabold text-stone-800 block mt-1">情境 {currentStage} / 7</span>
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
                        <th className="p-1 text-right">示例參考範圍</th>
                        <th className="p-1 text-right">資料類型</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-stone-100 text-stone-700">
                        <td className="p-1">行走速度</td>
                        <td className="p-1 text-right font-mono">{metrics.walkingSpeedAvg} m/s</td>
                        <td className="p-1 text-right font-mono text-stone-400">&ge; 0.90 m/s</td>
                        <td className="p-1 text-right">模擬值</td>
                      </tr>
                      <tr className="border-b border-stone-100 text-stone-700">
                        <td className="p-1">步幅變異性 (CV)</td>
                        <td className="p-1 text-right font-mono">{metrics.strideVariabilityAvg}%</td>
                        <td className="p-1 text-right font-mono text-stone-400">&lt; 3.5%</td>
                        <td className="p-1 text-right">模擬值</td>
                      </tr>
                      <tr className="border-b border-stone-100 text-stone-700">
                        <td className="p-1">雙支撐時間佔比</td>
                        <td className="p-1 text-right font-mono">{metrics.doubleSupportAvg}%</td>
                        <td className="p-1 text-right font-mono text-stone-400">20 - 30%</td>
                        <td className="p-1 text-right">模擬值</td>
                      </tr>
                      <tr className="border-b border-stone-100 text-stone-700">
                        <td className="p-1">雙腳不對稱指數</td>
                        <td className="p-1 text-right font-mono">{metrics.symmetryIndexAvg}%</td>
                        <td className="p-1 text-right font-mono text-stone-400">&lt; 5.0%</td>
                        <td className="p-1 text-right">模擬值</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Family Notes in PDF */}
                <div className="my-2 space-y-1">
                  <h3 className="text-[11px] font-bold text-[#1E6B65] border-l-2 border-[#2A8B80] pl-1.5">
                    三、 家屬日常照護觀察備註
                  </h3>
                  <div className="bg-stone-50 p-2 rounded border border-stone-150 text-[10px] text-stone-600 font-bold whitespace-pre-wrap min-h-[45px]" style={{ overflowWrap: "anywhere" }}>
                    {familyNote || "（家屬未填寫本次報告的備註內容）"}
                  </div>
                </div>

                {/* Disclaimer block on PDF */}
                <div className="mt-3 pt-2 border-t border-dashed border-stone-250 text-center space-y-0.5">
                  <div className="flex items-center justify-center space-x-1 text-[9px] text-stone-500 font-bold">
                    <AlertCircle size={10} className="text-stone-400 shrink-0" />
                    <span>【互動原型 · 所有數據均為模擬資料】</span>
                  </div>
                  <p className="text-[8px] text-stone-400 leading-normal max-w-sm mx-auto font-medium">
                    本報告使用虛構人物與月度合成示例資料，並未連接實體鞋墊。區間統計包括與所選日期重疊的月份（{selectedHistory.length} 筆）；並非逐日原始量測。
                    示範數字及參考範圍未經臨床驗證，不可作診斷、治療或照護決策依據。
                  </p>
                </div>

              </div>
            </div>

            {/* Print trigger */}
            <div className="print-hide bg-stone-100 p-3.5 flex justify-end space-x-2 border-t border-stone-200">
              <button
                onClick={() => setShowPdfModal(false)}
                className="min-h-11 bg-white hover:bg-stone-200 border border-stone-300 text-stone-700 text-xs font-bold py-2 px-4 rounded-xl transition cursor-pointer"
              >
                關閉預覽
              </button>
              <button
                onClick={() => window.print()}
                className="min-h-11 bg-[#2A8B80] hover:bg-[#1E6B65] text-white text-xs font-bold py-2 px-4 rounded-xl transition cursor-pointer flex items-center space-x-1"
              >
                <span>呼叫列印 (儲存為 PDF)</span>
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

    </div>
  );
}
