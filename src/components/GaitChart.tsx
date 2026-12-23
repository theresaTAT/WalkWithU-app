import { useState } from "react";
import { ObservationRecord } from "../types";
import { Info, HelpCircle } from "lucide-react";

interface GaitChartProps {
  historyData: ObservationRecord[];
}

type TimeRange = "1M" | "3M" | "6M" | "1Y";

export function GaitChart({ historyData }: GaitChartProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>("1Y");
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);

  // Filter history data based on selected timeRange
  const getFilteredData = (): ObservationRecord[] => {
    switch (timeRange) {
      case "1M":
        return historyData.slice(-1); // One monthly sample
      case "3M":
        return historyData.slice(-3);
      case "6M":
        return historyData.slice(-6);
      case "1Y":
      default:
        return historyData.slice(-12);
    }
  };

  const filteredData = getFilteredData();
  const dataCount = filteredData.length;

  // Find min and max for chart scaling
  const scores = filteredData.map(d => d.gaitScore);
  const normalHighs = filteredData.map(d => d.normalRangeHigh);
  const normalLows = filteredData.map(d => d.normalRangeLow);
  const allYValues = [...scores, ...normalHighs, ...normalLows];
  
  const yMax = Math.max(...allYValues) + 4;
  const yMin = Math.min(...allYValues) - 4;
  const yRange = yMax - yMin;

  // Chart Dimensions
  const paddingX = 55;
  const paddingY = 25;
  const chartWidth = 500;
  const chartHeight = 200;

  // Helper code to map values to coordinates
  const getX = (index: number) => {
    if (dataCount <= 1) return paddingX + (chartWidth - paddingX * 2) / 2;
    return paddingX + (index / (dataCount - 1)) * (chartWidth - paddingX * 2);
  };

  const getY = (value: number) => {
    return chartHeight - paddingY - ((value - yMin) / yRange) * (chartHeight - paddingY * 2);
  };

  // Generate SVG elements for the Normal Range Area
  const getAreaPath = () => {
    if (dataCount === 0) return "";
    let topPoints = "";
    let bottomPoints = "";
    
    for (let i = 0; i < dataCount; i++) {
      const x = getX(i);
      const yTop = getY(filteredData[i].normalRangeHigh);
      const yBottom = getY(filteredData[i].normalRangeLow);
      
      topPoints += `${i === 0 ? "M" : "L"} ${x} ${yTop} `;
      bottomPoints = `${x} ${yBottom} ` + bottomPoints;
    }
    
    return topPoints + "L " + bottomPoints + "Z";
  };

  // Generate SVG line path for Gait Score Trend
  const getTrendLinePath = () => {
    if (dataCount === 0) return "";
    return filteredData
      .map((d, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(d.gaitScore)}`)
      .join(" ");
  };

  // Selected item metrics (hovered point or last point of series)
  const activeIndex = hoveredPoint !== null ? hoveredPoint : dataCount - 1;
  const activeRecord = filteredData[activeIndex] || filteredData[dataCount - 1];

  // Indicator thresholds and checkers
  const isAbnormalSpeed = (speed: number) => speed < 0.9;
  const isAbnormalVariability = (varPct: number) => varPct > 3.5;
  const isAbnormalDoubleSupport = (supPct: number) => supPct > 30.0;
  const isAbnormalSymmetry = (symIdx: number) => symIdx > 5.0;

  // Degradation Index Bar Chart calculations
  const degMax = Math.max(...filteredData.map(d => d.degradationIndex), 10);
  const degChartHeight = 90;
  const degPaddingY = 10;

  const getDegY = (value: number) => {
    return degChartHeight - degPaddingY - (value / degMax) * (degChartHeight - degPaddingY * 2);
  };

  return (
    <div className="space-y-5" id="gait-chart-container">
      
      {/* 1. Time Selector (1月/3月/6月/1年) */}
      <div className="flex items-center justify-between border-b border-stone-100 pb-2.5" id="timeline-filters">
        <span className="text-xs font-bold text-stone-500 font-sans">請選擇時間區間：</span>
        <div className="bg-stone-100 p-1 rounded-xl flex space-x-1" id="time-filter-buttons">
          {(["1M", "3M", "6M", "1Y"] as TimeRange[]).map((range) => {
            const labels: Record<TimeRange, string> = {
              "1M": "1月",
              "3M": "3月",
              "6M": "6月",
              "1Y": "1年"
            };
            return (
              <button
                key={range}
                onClick={() => {
                  setTimeRange(range);
                  setHoveredPoint(null);
                }}
                className={`text-xs px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  timeRange === range
                    ? "bg-white text-stone-800 shadow-3xs"
                    : "text-stone-500 hover:text-stone-800"
                }`}
                id={`btn-time-${range}`}
              >
                {labels[range]}
              </button>
            );
          })}
        </div>
      </div>

      {/* CHART 1: Gait Score Trend (Stacked with peer normal range shadow) */}
      <div className="bg-white rounded-2xl p-4 border border-stone-100 shadow-3xs" id="chart-panel-trend">
        <div className="flex justify-between items-center mb-2">
          <h4 className="text-xs font-bold text-[#1E6B65]">步態變異指數變化</h4>
          <div className="flex space-x-2 text-[10px] text-stone-400 font-sans">
            <span className="flex items-center">
              <span className="w-2.5 h-2.5 bg-emerald-50 border border-emerald-100 rounded-sm mr-1"></span>
              示例參考帶
            </span>
            <span className="flex items-center">
              <span className="w-3 h-0.5 bg-[#2A8B80] inline-block mr-1"></span>
              示例分數
            </span>
          </div>
        </div>

        <div className="relative overflow-visible" id="svg-chart-wrapper">
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            className="w-full aspect-[500/200] overflow-visible select-none"
          >
            {/* Grid Y Lines */}
            {[0, 0.5, 1].map((p, idx) => {
              const val = yMin + p * yRange;
              const y = getY(val);
              return (
                <g key={idx}>
                  <line
                    x1={paddingX}
                    y1={y}
                    x2={chartWidth - paddingX}
                    y2={y}
                    stroke="#F2EFE9"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={paddingX - 6}
                    y={y + 3}
                    textAnchor="end"
                    className="fill-stone-400 font-mono text-[10px]"
                  >
                    {Math.round(val)}分
                  </text>
                </g>
              );
            })}

            {/* Normal Range shadow area */}
            {dataCount > 1 && (
              <path
                d={getAreaPath()}
                className="fill-emerald-500/10 stroke-emerald-500/15 stroke-1"
              />
            )}

            {/* Gait Score Trend Line */}
            {dataCount > 1 && (
              <path
                d={getTrendLinePath()}
                fill="none"
                stroke="#2A8B80"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Data point circles */}
            {filteredData.map((d, index) => {
              const x = getX(index);
              const y = getY(d.gaitScore);
              const isSelected = index === activeIndex;

              return (
                <g key={index} className="cursor-pointer">
                  {/* Catcher */}
                  <circle
                    cx={x}
                    cy={y}
                    r="15"
                    fill="transparent"
                    onMouseEnter={() => setHoveredPoint(index)}
                    onTouchStart={() => setHoveredPoint(index)}
                  />
                  {isSelected && (
                    <circle
                      cx={x}
                      cy={y}
                      r="8"
                      className="fill-[#2A8B80]/20 stroke-[#2A8B80]/40"
                      strokeWidth="2"
                    />
                  )}
                  <circle
                    cx={x}
                    cy={y}
                    r={isSelected ? "5.5" : "4.5"}
                    className={
                      isSelected
                        ? d.gaitScore < 60
                          ? "fill-[#DC2626] stroke-white"
                          : d.gaitScore < 80
                          ? "fill-[#D97706] stroke-white"
                          : "fill-[#2A8B80] stroke-white"
                        : "fill-stone-600 stroke-white"
                    }
                    strokeWidth="1.5"
                  />
                </g>
              );
            })}

            {/* X-axis date labels */}
            {filteredData.map((d, index) => {
              if (dataCount > 6 && index % 3 !== 0 && index !== dataCount - 1) return null;
              const x = getX(index);
              const parts = d.date.split("-");
              const label = `${parts[1]}月`;
              return (
                <text
                  key={index}
                  x={x}
                  y={chartHeight - 6}
                  textAnchor="middle"
                  className="fill-stone-400 font-mono text-[10px] font-bold"
                >
                  {label}
                </text>
              );
            })}
          </svg>
        </div>
      </div>

      {/* CHART 2: Degradation Trend Bar Chart */}
      <div className="bg-white rounded-2xl p-4 border border-stone-100 shadow-3xs" id="chart-panel-degradation">
        <h4 className="text-xs font-bold text-[#1E6B65] mb-2">認知趨勢介面（示例）</h4>

        <div className="relative overflow-visible" id="degradation-bar-wrapper">
          <svg
            viewBox={`0 0 ${chartWidth} ${degChartHeight}`}
            className="w-full aspect-[500/90] overflow-visible select-none"
          >
            <line
              x1={paddingX}
              y1={degChartHeight - degPaddingY}
              x2={chartWidth - paddingX}
              y2={degChartHeight - degPaddingY}
              stroke="#EBE8E2"
              strokeWidth="1"
            />

            {filteredData.map((d, index) => {
              const x = getX(index);
              const barWidth = Math.min(24, (chartWidth - paddingX * 2) / (dataCount * 1.5));
              const startY = getDegY(0);
              const endY = getDegY(d.degradationIndex);
              const barHeight = Math.max(2, startY - endY);
              const isSelected = index === activeIndex;

              return (
                <g key={index} className="cursor-pointer">
                  <rect
                    x={x - barWidth}
                    y={degPaddingY}
                    width={barWidth * 2}
                    height={degChartHeight - degPaddingY * 2}
                    fill="transparent"
                    onMouseEnter={() => setHoveredPoint(index)}
                    onTouchStart={() => setHoveredPoint(index)}
                  />
                  <rect
                    x={x - barWidth / 2}
                    y={endY}
                    width={barWidth}
                    height={barHeight}
                    rx="3"
                    className={`transition-all duration-300 ${
                      isSelected ? "fill-[#2A8B80]" : "fill-stone-300"
                    }`}
                  />
                  {isSelected && (
                    <text
                      x={x}
                      y={endY - 3}
                      textAnchor="middle"
                      className="fill-stone-700 font-mono text-[9px] font-bold"
                    >
                      {d.degradationIndex}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
        <div className="text-[10px] text-stone-400 text-right font-sans font-medium mt-1">
          * 合成月度資料，僅展示趨勢介面，不代表疾病評估
        </div>
      </div>

    </div>
  );
}
