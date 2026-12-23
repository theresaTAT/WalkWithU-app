import { useEffect, useRef, useState, type FormEvent } from "react";
import { PatientInfo } from "../types";
import { 
  User, 
  Smartphone, 
  Bell, 
  Check, 
  Globe, 
  Wifi, 
  Battery
} from "lucide-react";

interface TabProfileProps {
  patientInfo: PatientInfo;
  onUpdatePatientInfo: (info: PatientInfo) => void;
}

export function TabProfile({ patientInfo, onUpdatePatientInfo }: TabProfileProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(patientInfo.name);
  const [age, setAge] = useState(String(patientInfo.age));
  const [gender, setGender] = useState(patientInfo.gender || "男");
  const [diagnosedYear, setDiagnosedYear] = useState(patientInfo.diagnosedYear || "");
  const [clinician, setClinician] = useState(patientInfo.clinician || "");
  const [hospital, setHospital] = useState(patientInfo.hospital || "");
  const [formErrors, setFormErrors] = useState<{ name?: string; age?: string }>({});
  const nameInputRef = useRef<HTMLInputElement>(null);
  const ageInputRef = useRef<HTMLInputElement>(null);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const wasEditingRef = useRef(false);

  useEffect(() => {
    if (isEditing) nameInputRef.current?.focus();
    else if (wasEditingRef.current) editButtonRef.current?.focus();
    wasEditingRef.current = isEditing;
  }, [isEditing]);

  // Medication reminder switches
  const [morningMed, setMorningMed] = useState(true);
  const [noonMed, setNoonMed] = useState(false);
  const [eveningMed, setEveningMed] = useState(true);

  // Device status mock
  const [isDeviceConnected, setIsDeviceConnected] = useState(true);

  const handleStartEditing = () => {
    // The sidebar can update the shared profile while this tab stays mounted.
    setName(patientInfo.name);
    setAge(String(patientInfo.age));
    setGender(patientInfo.gender || "男");
    setDiagnosedYear(patientInfo.diagnosedYear || "");
    setClinician(patientInfo.clinician || "");
    setHospital(patientInfo.hospital || "");
    setFormErrors({});
    setIsEditing(true);
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedAge = Number(age);
    const errors: { name?: string; age?: string } = {};
    if (!name.trim()) errors.name = "請輸入虛構示例姓名。";
    if (!age.trim() || !Number.isInteger(parsedAge) || parsedAge < 1 || parsedAge > 120) {
      errors.age = "請輸入 1 至 120 的整數年齡。";
    }
    setFormErrors(errors);
    if (errors.name || errors.age) {
      if (errors.name) nameInputRef.current?.focus();
      else ageInputRef.current?.focus();
      return;
    }
    onUpdatePatientInfo({
      name: name.trim(),
      age: parsedAge,
      gender,
      diagnosedYear: diagnosedYear.trim(),
      clinician: clinician.trim(),
      hospital: hospital.trim()
    });
    setIsEditing(false);
  };

  return (
    <div className="space-y-6" id="profile-view">
      
      {/* Patient Basic Profile Card */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-stone-100" id="profile-basic-card">
        <div className="flex items-center justify-between gap-3 mb-4 pb-2 border-b border-stone-105">
          <div className="flex items-center space-x-2 min-w-0">
            <div className="w-10 h-10 shrink-0 rounded-full bg-[#EAF4F3] flex items-center justify-center text-[#2A8B80]">
              <User size={22} className="stroke-[2.5]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-stone-800">長輩基本資料</h3>
              <p className="text-xs text-[#2A8B80] font-sans">請使用虛構資料，供示例報告使用</p>
            </div>
          </div>
          {!isEditing && (
            <button 
              type="button"
              ref={editButtonRef}
              onClick={handleStartEditing}
              className="shrink-0 min-h-11 bg-[#EAF4F3] text-[#2A8B80] hover:bg-[#2A8B80] hover:text-white px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer"
              id="btn-edit-profile-tab"
            >
              修改資料
            </button>
          )}
        </div>

        {isEditing ? (
          <form className="space-y-4" id="profile-edit-form" onSubmit={handleSave} noValidate>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="profile-name" className="text-xs font-bold text-stone-600 block mb-1">長輩姓名</label>
                <input 
                  id="profile-name"
                  ref={nameInputRef}
                  type="text" 
                  required
                  maxLength={80}
                  value={name} 
                  onChange={(e) => {
                    setName(e.target.value);
                    setFormErrors((current) => ({ ...current, name: undefined }));
                  }}
                  aria-invalid={Boolean(formErrors.name)}
                  aria-describedby={formErrors.name ? "profile-name-error" : undefined}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl p-2.5 text-sm text-stone-800 focus:outline-none focus:border-[#2A8B80] font-bold"
                />
                {formErrors.name && <p className="mt-1 text-xs text-red-700" id="profile-name-error" role="alert">{formErrors.name}</p>}
              </div>
              <div>
                <label htmlFor="profile-age" className="text-xs font-bold text-stone-600 block mb-1">年齡 (歲)</label>
                <input 
                  id="profile-age"
                  ref={ageInputRef}
                  type="number" 
                  inputMode="numeric"
                  required
                  min={1}
                  max={120}
                  step={1}
                  value={age} 
                  onChange={(e) => {
                    setAge(e.target.value);
                    setFormErrors((current) => ({ ...current, age: undefined }));
                  }}
                  aria-invalid={Boolean(formErrors.age)}
                  aria-describedby={formErrors.age ? "profile-age-error" : undefined}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl p-2.5 text-sm text-stone-800 focus:outline-none focus:border-[#2A8B80] font-bold"
                />
                {formErrors.age && <p className="mt-1 text-xs text-red-700" id="profile-age-error" role="alert">{formErrors.age}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="profile-gender" className="text-xs font-bold text-stone-600 block mb-1">性別</label>
                <select 
                  id="profile-gender"
                  value={gender} 
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl p-2.5 text-sm text-stone-800 focus:outline-none focus:border-[#2A8B80] font-bold"
                >
                  <option value="男">男</option>
                  <option value="女">女</option>
                </select>
              </div>
              <div>
                <label htmlFor="profile-diagnosis" className="text-xs font-bold text-stone-600 block mb-1">診斷年份與病症</label>
                <input 
                  id="profile-diagnosis"
                  type="text" 
                  value={diagnosedYear} 
                  onChange={(e) => setDiagnosedYear(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl p-2.5 text-sm text-stone-800 focus:outline-none focus:border-[#2A8B80] font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="profile-clinician" className="text-xs font-bold text-stone-600 block mb-1">主治醫師</label>
                <input 
                  id="profile-clinician"
                  type="text" 
                  value={clinician} 
                  onChange={(e) => setClinician(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl p-2.5 text-sm text-stone-800 focus:outline-none focus:border-[#2A8B80] font-bold"
                />
              </div>
              <div>
                <label htmlFor="profile-hospital" className="text-xs font-bold text-stone-600 block mb-1">就診醫院與科別</label>
                <input 
                  id="profile-hospital"
                  type="text" 
                  value={hospital} 
                  onChange={(e) => setHospital(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl p-2.5 text-sm text-stone-800 focus:outline-none focus:border-[#2A8B80] font-bold"
                />
              </div>
            </div>

            <div className="flex space-x-2 pt-2">
              <button 
                type="button"
                onClick={() => setIsEditing(false)}
                className="flex-1 bg-stone-100 hover:bg-stone-200 text-stone-600 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer"
              >
                取消
              </button>
              <button 
                type="submit"
                className="flex-1 bg-[#2A8B80] hover:bg-[#1E6B65] text-white py-3 rounded-xl text-sm font-bold transition-all cursor-pointer shadow-3xs"
              >
                儲存設定
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-2 gap-y-4 gap-x-2 pt-2 text-stone-700" id="profile-info-display">
            <div className="bg-stone-50 p-3 rounded-xl">
              <span className="text-[11px] text-stone-400 block font-sans font-bold">姓名</span>
              <span className="text-sm font-extrabold text-stone-800 break-words">{patientInfo.name}</span>
            </div>
            <div className="bg-stone-50 p-3 rounded-xl">
              <span className="text-[11px] text-stone-400 block font-sans font-bold">年齡與性別</span>
              <span className="text-sm font-extrabold text-stone-800">{patientInfo.age} 歲 / {patientInfo.gender || "男"}</span>
            </div>
            <div className="bg-stone-50 p-3 rounded-xl col-span-2">
              <span className="text-[11px] text-stone-400 block font-sans font-bold">診斷記錄</span>
              <span className="text-sm font-extrabold text-stone-800 block truncate">{patientInfo.diagnosedYear}</span>
            </div>
            <div className="bg-stone-50 p-3 rounded-xl">
              <span className="text-[11px] text-stone-400 block font-sans font-bold">主治醫師</span>
              <span className="text-sm font-extrabold text-stone-800">{patientInfo.clinician}</span>
            </div>
            <div className="bg-stone-50 p-3 rounded-xl">
              <span className="text-[11px] text-stone-400 block font-sans font-bold">所屬醫院科別</span>
              <span className="text-xs font-extrabold text-stone-800 block truncate" title={patientInfo.hospital}>{patientInfo.hospital}</span>
            </div>
          </div>
        )}
      </div>

      {/* Device Connection Status Card */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-stone-100" id="device-connection-card">
        <div className="flex items-center justify-between gap-3 mb-3.5">
          <div className="flex items-center space-x-2 min-w-0">
            <div className="w-10 h-10 shrink-0 rounded-full bg-[#EAF4F3] flex items-center justify-center text-[#2A8B80]">
              <Smartphone size={22} className="stroke-[2.5]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-stone-800">鞋墊連線示例</h3>
              <p className="text-xs text-stone-500 font-sans">切換畫面示例，未連接實體鞋墊</p>
            </div>
          </div>
          <button 
            type="button"
            role="switch"
            aria-checked={isDeviceConnected}
            aria-label="模擬鞋墊連線"
            onClick={() => setIsDeviceConnected(!isDeviceConnected)}
            className={`shrink-0 min-h-11 px-3 py-2 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
              isDeviceConnected 
                ? "bg-emerald-50 text-emerald-600 border border-emerald-200" 
                : "bg-red-50 text-red-600 border border-red-200"
            }`}
          >
            {isDeviceConnected ? "連線中" : "未連線"}
          </button>
        </div>

        {isDeviceConnected ? (
          <div className="bg-[#EAF4F3]/40 rounded-2xl p-4 border border-[#2A8B80]/10 space-y-3" id="device-info-active">
            <div className="flex justify-between items-center text-xs text-stone-600">
              <span className="flex items-center space-x-1.5 font-bold">
                <Wifi size={14} className="text-[#2A8B80]" />
                <span>藍牙訊號（示例）</span>
              </span>
              <span className="font-mono font-bold text-[#2A8B80]">極佳 (非常好)</span>
            </div>
            <div className="flex justify-between items-center text-xs text-stone-600">
              <span className="flex items-center space-x-1.5 font-bold">
                <Battery size={14} className="text-[#2A8B80]" />
                <span>剩餘電量（示例）</span>
              </span>
              <span className="font-mono font-bold text-[#2A8B80]">85%</span>
            </div>
          </div>
        ) : (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-4 text-center space-y-2" id="device-info-inactive">
            <p className="text-xs font-bold text-red-800">未連線狀態示例</p>
            <p className="text-[11px] text-red-600 leading-relaxed font-sans">
              此畫面展示裝置斷線時的提醒樣式。點按上方開關可回到連線示例，不會進行藍牙配對。
            </p>
          </div>
        )}
      </div>

      {/* Medication Reminders Switch Card */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-stone-100" id="medication-reminders-card">
        <div className="flex items-center space-x-2 mb-4">
          <div className="w-10 h-10 rounded-full bg-[#EAF4F3] flex items-center justify-center text-[#2A8B80]">
            <Bell size={22} className="stroke-[2.5]" />
          </div>
          <div>
            <h3 className="text-base font-bold text-stone-800">照護提醒示例</h3>
            <p className="text-xs text-stone-500 font-sans">切換示例設定，不會發出通知或語音</p>
          </div>
        </div>

        <div className="space-y-3" id="medication-switches-list">
          {/* Morning reminder */}
          <button 
            type="button"
            role="switch"
            aria-checked={morningMed}
            aria-label="早上提醒示例，08:00"
            onClick={() => setMorningMed(!morningMed)}
            className="w-full flex items-center justify-between p-3.5 rounded-xl border border-stone-100 bg-stone-50 hover:bg-stone-100/50 transition-all text-left cursor-pointer"
            id="btn-switch-morning"
          >
            <div className="flex items-center space-x-2.5">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all ${
                morningMed ? "bg-[#2A8B80] border-[#2A8B80] text-white" : "border-stone-300 bg-white"
              }`}>
                {morningMed && <Check size={12} className="stroke-[3]" />}
              </div>
              <div>
                <span className="text-sm font-bold text-stone-800 block">早上提醒 (08:00)</span>
                <span className="text-[11px] text-stone-500 font-sans">晨間照護事項示例</span>
              </div>
            </div>
            <span className={`text-xs font-bold ${morningMed ? "text-[#2A8B80]" : "text-stone-400"}`}>
              {morningMed ? "已開啟" : "已關閉"}
            </span>
          </button>

          {/* Noon reminder */}
          <button 
            type="button"
            role="switch"
            aria-checked={noonMed}
            aria-label="中午提醒示例，13:00"
            onClick={() => setNoonMed(!noonMed)}
            className="w-full flex items-center justify-between p-3.5 rounded-xl border border-stone-100 bg-stone-50 hover:bg-stone-100/50 transition-all text-left cursor-pointer"
            id="btn-switch-noon"
          >
            <div className="flex items-center space-x-2.5">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all ${
                noonMed ? "bg-[#2A8B80] border-[#2A8B80] text-white" : "border-stone-300 bg-white"
              }`}>
                {noonMed && <Check size={12} className="stroke-[3]" />}
              </div>
              <div>
                <span className="text-sm font-bold text-stone-800 block">中午提醒 (13:00)</span>
                <span className="text-[11px] text-stone-500 font-sans">午間日常安排示例</span>
              </div>
            </div>
            <span className={`text-xs font-bold ${noonMed ? "text-[#2A8B80]" : "text-stone-400"}`}>
              {noonMed ? "已開啟" : "已關閉"}
            </span>
          </button>

          {/* Evening reminder */}
          <button 
            type="button"
            role="switch"
            aria-checked={eveningMed}
            aria-label="晚上提醒示例，20:00"
            onClick={() => setEveningMed(!eveningMed)}
            className="w-full flex items-center justify-between p-3.5 rounded-xl border border-stone-100 bg-stone-50 hover:bg-stone-100/50 transition-all text-left cursor-pointer"
            id="btn-switch-evening"
          >
            <div className="flex items-center space-x-2.5">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all ${
                eveningMed ? "bg-[#2A8B80] border-[#2A8B80] text-white" : "border-stone-300 bg-white"
              }`}>
                {eveningMed && <Check size={12} className="stroke-[3]" />}
              </div>
              <div>
                <span className="text-sm font-bold text-stone-800 block">晚上提醒 (20:00)</span>
                <span className="text-[11px] text-stone-500 font-sans">晚間照護事項示例</span>
              </div>
            </div>
            <span className={`text-xs font-bold ${eveningMed ? "text-[#2A8B80]" : "text-stone-400"}`}>
              {eveningMed ? "已開啟" : "已關閉"}
            </span>
          </button>
        </div>
      </div>

      {/* Language Settings Card */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-stone-100 font-sans" id="language-settings-card">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 rounded-full bg-[#EAF4F3] flex items-center justify-center text-[#2A8B80]">
              <Globe size={22} className="stroke-[2.5]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-stone-800">介面語言</h3>
              <p className="text-xs text-stone-500">目前介面：繁體中文</p>
            </div>
          </div>
        </div>
      </div>

      {/* Warm direct encouraging note */}
      <div className="p-4 rounded-2xl bg-[#EAF4F3]/30 border border-[#2A8B80]/10 text-center space-y-1" id="support-care-seal">
        <p className="text-xs font-bold text-[#1E6B65]">❤️ 辛苦了，親愛的家屬</p>
        <p className="text-[11px] text-stone-500 leading-relaxed max-w-xs mx-auto">
          照顧阿茲海默長輩是一段漫長且不易的旅程。WalkWithU 希望讓照護者更容易整理資訊與觀察。本原型使用模擬資料展示這個構想。
        </p>
      </div>

    </div>
  );
}
