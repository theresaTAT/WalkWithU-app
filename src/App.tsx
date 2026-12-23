import { useState, useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { 
  defaultPatientInfo, 
  mockObservationHistory
} from "./mockData";
import { PatientInfo, ObservationRecord } from "./types";
import { TabHome } from "./components/TabHome";
import { TabCondition } from "./components/TabCondition";
import { TabReports } from "./components/TabReports";
import { TabProfile } from "./components/TabProfile";
import { 
  Home, 
  TrendingUp, 
  FileText, 
  User, 
  Activity,
  Award,
  BatteryCharging,
  Wifi,
  Signal,
  Edit2
} from "lucide-react";

// Hand-authored fictional fixtures keep every view on the same scenario.
// These numbers are presentation examples, not a medical model or prediction.
const scenarioReadings: Pick<ObservationRecord, "gaitScore" | "walkingSpeed" | "strideVariability" | "doubleSupportTime" | "symmetryIndex" | "degradationIndex">[] = [
  { gaitScore: 92, walkingSpeed: 1.12, strideVariability: 2.4, doubleSupportTime: 22, symmetryIndex: 2.5, degradationIndex: 8 },
  { gaitScore: 86, walkingSpeed: 1.04, strideVariability: 3.0, doubleSupportTime: 24, symmetryIndex: 3.2, degradationIndex: 15 },
  { gaitScore: 78, walkingSpeed: 0.92, strideVariability: 3.8, doubleSupportTime: 27, symmetryIndex: 4.6, degradationIndex: 30 },
  { gaitScore: 58, walkingSpeed: 0.68, strideVariability: 6.2, doubleSupportTime: 35.5, symmetryIndex: 7.6, degradationIndex: 68 },
  { gaitScore: 46, walkingSpeed: 0.60, strideVariability: 7.0, doubleSupportTime: 38, symmetryIndex: 9.0, degradationIndex: 78 },
  { gaitScore: 32, walkingSpeed: 0.48, strideVariability: 8.5, doubleSupportTime: 42, symmetryIndex: 11.0, degradationIndex: 88 },
  { gaitScore: 15, walkingSpeed: 0.35, strideVariability: 10.0, doubleSupportTime: 46, symmetryIndex: 14.0, degradationIndex: 95 }
];

export default function App() {
  // Mobile app central state keepers
  const [activeTab, setActiveTab] = useState<number>(0);
  const [patientInfo, setPatientInfo] = useState<PatientInfo>(defaultPatientInfo);
  const [gaitScore, setGaitScore] = useState<number>(58); // default red warning score (需注意)
  
  const [currentStage, setCurrentStage] = useState<number>(4); // Demonstration scenario, not a clinical stage
  const [historyData, setHistoryData] = useState<ObservationRecord[]>(() => mockObservationHistory.map((record, index) =>
    index === mockObservationHistory.length - 1 ? { ...record, ...scenarioReadings[3], notes: "示例情境 4：模擬讀數" } : { ...record }
  ));
  
  // Settings profile manager state
  const [isEditingProfile, setIsEditingProfile] = useState<boolean>(false);
  const [tempProfile, setTempProfile] = useState<PatientInfo>({ ...defaultPatientInfo });
  const [isFullscreenMode, setIsFullscreenMode] = useState<boolean>(false);
  const [mobileSettingsOpen, setMobileSettingsOpen] = useState<boolean>(false);
  const [profileError, setProfileError] = useState("");
  const sidebarRef = useRef<HTMLElement>(null);
  const settingsButtonRef = useRef<HTMLButtonElement>(null);

  // Simulates a gait shift when stage changes
  const handleUpdateStage = (stage: number) => {
    stage = Math.max(1, Math.min(7, Math.round(stage)));
    setCurrentStage(stage);
    
    // Each demonstration scenario has a consistent synthetic score and history point.
    const readings = scenarioReadings[stage - 1];
    const targetScore = readings.gaitScore;
    setGaitScore(targetScore);

    // Append / adjust last history item for charts to reflect current state
    setHistoryData(previous => previous.map((record, index) =>
      index === previous.length - 1
        ? { ...record, ...readings, notes: `示例情境 ${stage}：模擬讀數` }
        : record
    ));
  };

  useEffect(() => {
    document.getElementById("tab-scroller")?.scrollTo({ top: 0 });
  }, [activeTab]);

  useEffect(() => {
    if (!mobileSettingsOpen) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const sidebar = sidebarRef.current;
    sidebar?.querySelector<HTMLButtonElement>(".mobile-settings-close")?.focus();
    const handleSettingsKeys = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileSettingsOpen(false);
      }
      if (event.key !== "Tab" || !sidebar) return;
      const controls = Array.from(sidebar.querySelectorAll<HTMLElement>(
        'button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )).filter(element => element.offsetParent !== null && !element.hasAttribute("disabled"));
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first?.focus();
      }
    };
    window.addEventListener("keydown", handleSettingsKeys);
    return () => {
      window.removeEventListener("keydown", handleSettingsKeys);
      if (settingsButtonRef.current?.offsetParent !== null) settingsButtonRef.current?.focus();
      else if (opener?.isConnected) opener.focus();
    };
  }, [mobileSettingsOpen]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const closeOnDesktop = () => { if (desktop.matches) setMobileSettingsOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  // Profile saver helper
  const handleSaveProfile = () => {
    if (!tempProfile.name.trim()) {
      setProfileError("請輸入示例姓名。");
      document.getElementById("sidebar-profile-name")?.focus();
      return;
    }
    if (!Number.isInteger(tempProfile.age) || tempProfile.age < 1 || tempProfile.age > 120) {
      setProfileError("請輸入 1 至 120 的整數年齡。");
      document.getElementById("sidebar-profile-age")?.focus();
      return;
    }
    setPatientInfo({ ...tempProfile, name: tempProfile.name.trim() });
    setProfileError("");
    setIsEditingProfile(false);
  };

  // The alert shortcut uses the same scenario update as the level controls.
  const handleSimulateAlert = () => {
    handleUpdateStage(5);
    setActiveTab(0);
    setMobileSettingsOpen(false);
  };

  const handleTabKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % 4;
    else if (event.key === "ArrowLeft") next = (index + 3) % 4;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = 3;
    else return;
    event.preventDefault();
    setActiveTab(next);
    document.getElementById(`navigation-tab-${next}`)?.focus();
  };

  return (
    <div className="min-h-screen bg-[#1F1E1C] text-stone-100 font-sans flex flex-col md:flex-row" id="applet-viewport">
      
      {/* LEFT STATIC DYNAMIC SIDEBAR CONTROL CENTER - Premium professional environment mockup */}
      <aside ref={sidebarRef} className={`w-full md:w-85 border-b md:border-b-0 md:border-r border-stone-800 p-5 shrink-0 flex flex-col justify-between bg-[#1A1917] ${mobileSettingsOpen ? "mobile-settings-open" : ""}`} id="control-sidebar" aria-label="示範設定" role={mobileSettingsOpen ? "dialog" : undefined} aria-modal={mobileSettingsOpen || undefined}>
        <button type="button" className="mobile-settings-close" onClick={() => setMobileSettingsOpen(false)}>返回應用程式 ×</button>
        <div className="space-y-6">
          {/* App Branding block wrapper */}
          <div className="flex items-center space-x-3" id="brand-logo">
            <div className="w-9 h-9 rounded-xl bg-[#EAF4F3] flex items-center justify-center text-[#2A8B80] shadow">
              <Activity size={20} className="stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center space-x-1">
                <h1 className="text-lg font-black tracking-wider text-white">WalkWithU 穩步</h1>
                <span className="text-[10px] bg-[#2A8B80] text-white font-bold px-1.5 py-0.5 rounded uppercase">PROTOTYPE</span>
              </div>
              <p className="text-[11px] text-stone-400 font-sans">長者步態照護介面 · 模擬資料示範</p>
            </div>
          </div>

          {/* Quick patient info dashboard widgets */}
          <div className="bg-stone-900/50 rounded-2xl p-4 border border-stone-800" id="sidebar-patient-status">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold text-[#2A8B80] tracking-wider">示例長者資訊</span>
              <button 
                onClick={() => {
                  setTempProfile({ ...patientInfo });
                  setProfileError("");
                  setIsEditingProfile(!isEditingProfile);
                }}
                className="text-xs text-stone-400 hover:text-white flex items-center space-x-1 cursor-pointer font-sans font-bold"
                id="btn-edit-patient-profile"
              >
                <Edit2 size={10} />
                <span>{isEditingProfile ? "取消" : "編輯"}</span>
              </button>
            </div>

            {isEditingProfile ? (
              <form className="space-y-2 mt-2 animate-fade-in" id="edit-profile-form" noValidate onSubmit={(event) => { event.preventDefault(); handleSaveProfile(); }}>
                <p className="text-xs text-stone-400">請只輸入虛構示例資料。</p>
                <div>
                  <label htmlFor="sidebar-profile-name" className="text-xs text-stone-400 block">長輩名稱</label>
                  <input 
                    id="sidebar-profile-name" required maxLength={60}
                    type="text" 
                    value={tempProfile.name}
                    onChange={(e) => setTempProfile({ ...tempProfile, name: e.target.value })}
                    className="w-full bg-stone-800 border border-stone-700 rounded-lg p-1.5 text-xs focus:outline-none focus:border-[#2A8B80] text-white font-bold"
                  />
                </div>
                <div>
                  <label htmlFor="sidebar-profile-age" className="text-xs text-stone-400 block">年齡 (歲)</label>
                  <input 
                    id="sidebar-profile-age" min={1} max={120} step={1} required
                    type="number" 
                    value={tempProfile.age}
                    onChange={(e) => setTempProfile({ ...tempProfile, age: Number(e.target.value) })}
                    className="w-full bg-stone-800 border border-stone-700 rounded-lg p-1.5 text-xs focus:outline-none focus:border-[#2A8B80] text-white font-bold"
                  />
                </div>
                <div>
                  <label htmlFor="sidebar-profile-clinician" className="text-xs text-stone-400 block">看診主治醫生</label>
                  <input 
                    id="sidebar-profile-clinician" maxLength={80}
                    type="text" 
                    value={tempProfile.clinician}
                    onChange={(e) => setTempProfile({ ...tempProfile, clinician: e.target.value })}
                    className="w-full bg-stone-800 border border-stone-700 rounded-lg p-1.5 text-xs focus:outline-none focus:border-[#2A8B80] text-white font-bold"
                  />
                </div>
                <div>
                  <label htmlFor="sidebar-profile-hospital" className="text-xs text-stone-400 block">診斷照護醫院</label>
                  <input 
                    id="sidebar-profile-hospital" maxLength={120}
                    type="text" 
                    value={tempProfile.hospital}
                    onChange={(e) => setTempProfile({ ...tempProfile, hospital: e.target.value })}
                    className="w-full bg-stone-800 border border-stone-700 rounded-lg p-1.5 text-xs focus:outline-none focus:border-[#2A8B80] text-white font-bold"
                  />
                </div>
                {profileError && <p id="sidebar-profile-error" role="alert" className="text-sm text-red-200">{profileError}</p>}
                <button type="submit"
                  className="w-full bg-[#2A8B80] hover:bg-[#1E6B65] text-white text-xs font-bold py-2 px-2 rounded-lg tracking-wide transition cursor-pointer shadow-xs"
                  id="btn-save-profile"
                >
                  儲存變更
                </button>
              </form>
            ) : (
              <div className="space-y-1.5 text-xs text-stone-300 font-sans" id="profile-details-display">
                <p className="text-[11px] text-stone-400 mb-3">以下為虛構示例，請勿輸入真實個人資料。</p>
                <div className="flex justify-between">
                  <span className="text-stone-500 font-bold">長輩名：</span>
                  <span className="font-extrabold text-white">{patientInfo.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500 font-bold">年齡對照：</span>
                  <span className="font-bold">{patientInfo.age} 歲 ({patientInfo.gender})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500 font-bold">病理性診斷：</span>
                  <span className="text-right text-[11px] font-bold truncate w-32" title={patientInfo.diagnosedYear}>{patientInfo.diagnosedYear}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500 font-bold">主治醫療：</span>
                  <span className="truncate w-32 text-right font-bold" title={patientInfo.clinician}>{patientInfo.clinician}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500 font-bold">所屬醫院：</span>
                  <span className="text-[11px] truncate w-32 text-right font-bold" title={patientInfo.hospital}>{patientInfo.hospital}</span>
                </div>
              </div>
            )}
          </div>

          {/* Quick simulation alerts section */}
          <div className="bg-stone-900/50 rounded-2xl p-4 border border-stone-800 space-y-2.5" id="simulation-tools-panel">
            <span className="text-[10px] font-bold text-[#2A8B80] tracking-wider block">示例情境設定</span>
            <div className="grid grid-cols-2 gap-2" id="sim-trigger-buttons">
              <button 
                onClick={handleSimulateAlert}
                className="bg-red-950 hover:bg-red-900 border border-red-900 text-red-200 text-[10px] font-bold py-2 px-2 rounded-xl text-center transition cursor-pointer"
                id="sidebar-btn-alert"
              >
                🚨 模擬異常警訊
              </button>
              <button 
                onClick={() => handleUpdateStage(1)}
                className="bg-stone-800 hover:bg-stone-700 text-stone-200 text-[10px] font-bold py-2 px-2 rounded-xl text-center transition cursor-pointer border border-stone-700"
                id="sidebar-btn-stage1"
              >
                🟢 回復穩定示例
              </button>
            </div>
            
            {/* Quick selector for stages */}
            <div className="space-y-1 pt-1 border-t border-stone-800/80">
              <label className="text-[9px] text-stone-500 block font-bold">快速切換示例情境 (1–7)：</label>
              <div className="grid grid-cols-7 gap-1">
                {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                  <button
                    key={num}
                    onClick={() => handleUpdateStage(num)}
                    aria-label={`示例情境 ${num}`} aria-pressed={currentStage === num}
                    className={`text-[10px] py-1 rounded font-mono font-bold transition ${
                      currentStage === num
                        ? "bg-[#2A8B80] text-white"
                        : "bg-stone-800 text-stone-400 hover:text-white"
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-[10px] text-stone-500 leading-normal" id="sim-explanatory-text">
              切換七種虛構情境，查看畫面、分數與歷史圖表如何聯動。情境編號不代表疾病階段，所有讀數均為模擬資料。
            </div>
          </div>
        </div>

        {/* Environmental features details */}
        <div className="space-y-3 pt-5 border-t border-stone-800 text-xs text-stone-500" id="copyright-block">
          <div className="flex items-center space-x-1.5" id="aesthetic-description">
            <Award size={14} className="text-stone-400" />
            <span className="font-sans font-bold">照護者介面示範 · 非醫療評估</span>
          </div>
          <p className="leading-relaxed font-sans font-medium text-stone-500">
            本應用遵循純淨、極簡與高對比的人文親善設計。米白底色配合柔和藍綠色為主色，配合大字體與大按鈕，專注為有照護重擔的失智症家庭提供溫柔可靠的支持。
          </p>
          <div className="flex justify-between mt-2 pt-2 border-t border-stone-800/60" id="version-strip">
            <span>WalkWithU · 互動原型</span>
            <button
              onClick={() => setIsFullscreenMode(!isFullscreenMode)}
              className="text-[11px] text-[#2A8B80] hover:text-[#1E6B65] font-bold underline cursor-pointer"
            >
              {isFullscreenMode ? "進入手機框" : "全螢幕寬屏模式"}
            </button>
          </div>
        </div>
      </aside>

      {/* CENTRAL PHONE SIMULATOR FRAME OR EXTENDED CANVAS ZONE */}
      <main inert={mobileSettingsOpen || undefined} className="flex-1 flex items-center justify-center p-3 md:p-6 bg-radial-gradient from-stone-900 to-stone-950 relative overflow-y-auto" id="simulator-canvas">
        
        {/* If fullscreen-mode was toggled, remove smartphone shell frame and expand app beautifully */}
        <div 
          className={`w-full transition-all duration-300 ease-out bg-[#FAF9F5] text-stone-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col ${
            isFullscreenMode 
              ? "max-w-5xl h-[88vh] border border-stone-800" 
              : "max-w-[410px] h-[780px] border-[12px] border-stone-800"
          }`}
          id="virtual-app-body"
        >
          {/* VIRTUAL SMARTPHONE SHELL HEADER - Status bar mockup for realistic visual feel (only showed in non-fullscreen) */}
          {!isFullscreenMode && (
            <div className="bg-[#FAF9F5] px-5 pt-2.5 pb-1.5 flex justify-between items-center text-[10px] text-stone-500 font-sans tracking-wide border-b border-stone-150 select-none" id="phone-top-bar">
              <span className="font-bold font-mono">09:41 AM</span>
              {/* Notch mock decoration */}
              <div className="w-16 h-3.5 bg-stone-800 rounded-b-xl absolute top-0 left-1/2 transform -translate-x-1/2 z-10" id="notch-mock" />
              <div className="flex items-center space-x-1" id="network-indicators">
                <Wifi size={10} className="shrink-0" />
                <Signal size={10} className="shrink-0" />
                <BatteryCharging size={11} className="shrink-0" />
              </div>
            </div>
          )}

          {/* APP INNER HEADER - WalkWithYou app global branding */}
          <header className="bg-white border-b border-stone-100 py-3.5 px-4 flex items-center justify-between shadow-3xs" id="app-internal-header">
            <div>
              <div className="flex items-center space-x-1">
                <h2 className="text-base font-extrabold text-[#1E6B65] font-sans tracking-tight">WalkWithU</h2>
                <div className="w-1.5 h-1.5 bg-[#2A8B80] rounded-full animate-pulse" />
              </div>
            </div>
            <div className="app-header-actions">
              <span className="prototype-label">互動原型｜模擬資料</span>
              <button ref={settingsButtonRef} type="button" className="mobile-settings-toggle" onClick={() => setMobileSettingsOpen(true)} aria-expanded={mobileSettingsOpen} aria-controls="control-sidebar">示範設定</button>
            </div>
          </header>

          {/* ACTIVE TAB CONTAINER PANEL PANEL */}
          <div className="flex-1 overflow-y-auto p-4 bg-[#FAF9F5] relative font-sans text-stone-800" id="tab-scroller">
            <section id="tab-panel-0" role="tabpanel" aria-labelledby="navigation-tab-0" hidden={activeTab !== 0} tabIndex={0}>
              <TabHome
                patientInfo={patientInfo}
                gaitScore={gaitScore}
                currentStage={currentStage}
              />
            </section>
            <section id="tab-panel-1" role="tabpanel" aria-labelledby="navigation-tab-1" hidden={activeTab !== 1} tabIndex={0}>
              <TabCondition
                patientInfo={patientInfo}
                currentStage={currentStage}
                historyData={historyData}
              />
            </section>
            <section id="tab-panel-2" role="tabpanel" aria-labelledby="navigation-tab-2" hidden={activeTab !== 2} tabIndex={0}>
              <TabReports
                isActive={activeTab === 2}
                patientInfo={patientInfo}
                currentStage={currentStage}
                historyData={historyData}
              />
            </section>
            <section id="tab-panel-3" role="tabpanel" aria-labelledby="navigation-tab-3" hidden={activeTab !== 3} tabIndex={0}>
              <TabProfile
                patientInfo={patientInfo}
                onUpdatePatientInfo={(info) => setPatientInfo(info)}
              />
            </section>
          </div>

          {/* 4-TAB BOTTOM NAVIGATION NAV-BAR */}
          <nav role="tablist" aria-label="應用程式分頁" className="bg-white border-t border-stone-100 px-2 py-2 flex justify-around items-center select-none shrink-0 shadow-xs" id="bottom-bar-navigation">
            
            {/* Tab 1: Home */}
            <button
              onClick={() => setActiveTab(0)}
              className={`flex flex-col items-center justify-center p-1.5 rounded-xl transition-all focus:outline-none cursor-pointer ${
                activeTab === 0 ? "text-[#2A8B80] bg-[#EAF4F3]/40" : "text-stone-400 hover:text-stone-600"
              }`}
              style={{ width: "22%" }}
              id="navigation-tab-0"
              role="tab" aria-selected={activeTab === 0} aria-controls="tab-panel-0" tabIndex={activeTab === 0 ? 0 : -1} onKeyDown={(event) => handleTabKeyDown(event, 0)}
            >
              <Home size={22} className={activeTab === 0 ? "stroke-[2.5]" : "stroke-[1.8]"} />
              <span className={`text-[11px] mt-1 font-bold font-sans ${activeTab === 0 ? "text-[#1E6B65]" : "text-stone-400"}`}>
                首頁
              </span>
            </button>

            {/* Tab 2: Condition */}
            <button
              onClick={() => setActiveTab(1)}
              className={`flex flex-col items-center justify-center p-1.5 rounded-xl transition-all focus:outline-none cursor-pointer ${
                activeTab === 1 ? "text-[#2A8B80] bg-[#EAF4F3]/40" : "text-stone-400 hover:text-stone-600"
              }`}
              style={{ width: "22%" }}
              id="navigation-tab-1"
              role="tab" aria-selected={activeTab === 1} aria-controls="tab-panel-1" tabIndex={activeTab === 1 ? 0 : -1} onKeyDown={(event) => handleTabKeyDown(event, 1)}
            >
              <TrendingUp size={22} className={activeTab === 1 ? "stroke-[2.5]" : "stroke-[1.8]"} />
              <span className={`text-[11px] mt-1 font-bold font-sans ${activeTab === 1 ? "text-[#1E6B65]" : "text-stone-400"}`}>
                病情
              </span>
            </button>

            {/* Tab 3: Reports */}
            <button
              onClick={() => setActiveTab(2)}
              className={`flex flex-col items-center justify-center p-1.5 rounded-xl transition-all focus:outline-none cursor-pointer ${
                activeTab === 2 ? "text-[#2A8B80] bg-[#EAF4F3]/40" : "text-stone-400 hover:text-stone-600"
              }`}
              style={{ width: "22%" }}
              id="navigation-tab-2"
              role="tab" aria-selected={activeTab === 2} aria-controls="tab-panel-2" tabIndex={activeTab === 2 ? 0 : -1} onKeyDown={(event) => handleTabKeyDown(event, 2)}
            >
              <div>
                <FileText size={22} className={activeTab === 2 ? "stroke-[2.5]" : "stroke-[1.8]"} />
              </div>
              <span className={`text-[11px] mt-1 font-bold font-sans ${activeTab === 2 ? "text-[#1E6B65]" : "text-stone-400"}`}>
                報告
              </span>
            </button>

            {/* Tab 4: Profile */}
            <button
              onClick={() => setActiveTab(3)}
              className={`flex flex-col items-center justify-center p-1.5 rounded-xl transition-all focus:outline-none cursor-pointer ${
                activeTab === 3 ? "text-[#2A8B80] bg-[#EAF4F3]/40" : "text-stone-400 hover:text-stone-600"
              }`}
              style={{ width: "22%" }}
              id="navigation-tab-3"
              role="tab" aria-selected={activeTab === 3} aria-controls="tab-panel-3" tabIndex={activeTab === 3 ? 0 : -1} onKeyDown={(event) => handleTabKeyDown(event, 3)}
            >
              <User size={22} className={activeTab === 3 ? "stroke-[2.5]" : "stroke-[1.8]"} />
              <span className={`text-[11px] mt-1 font-bold font-sans ${activeTab === 3 ? "text-[#1E6B65]" : "text-stone-400"}`}>
                個人
              </span>
            </button>

          </nav>
        </div>
      </main>

    </div>
  );
}
