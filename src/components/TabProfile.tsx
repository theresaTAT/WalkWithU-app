import { useState } from "react";
import { PatientInfo } from "../types";
import { 
  User, 
  Smartphone, 
  Bell, 
  Check, 
  Globe, 
  Heart, 
  CheckCircle, 
  Wifi, 
  Battery, 
  ChevronRight,
  Shield,
  Clock,
  Settings
} from "lucide-react";

interface TabProfileProps {
  patientInfo: PatientInfo;
  onUpdatePatientInfo: (info: PatientInfo) => void;
}

export function TabProfile({ patientInfo, onUpdatePatientInfo }: TabProfileProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(patientInfo.name);
  const [age, setAge] = useState(patientInfo.age);
  const [gender, setGender] = useState(patientInfo.gender || "男");
  const [diagnosedYear, setDiagnosedYear] = useState(patientInfo.diagnosedYear || "2024年 (阿茲海默症)");
  const [clinician, setClinician] = useState(patientInfo.clinician || "王立德 醫師");
  const [hospital, setHospital] = useState(patientInfo.hospital || "臺北榮民總醫院");

  // Medication reminder switches
  const [morningMed, setMorningMed] = useState(true);
  const [noonMed, setNoonMed] = useState(false);
  const [eveningMed, setEveningMed] = useState(true);

  // Device status mock
  const [isDeviceConnected, setIsDeviceConnected] = useState(true);

  const handleSave = () => {
    onUpdatePatientInfo({
      name,
      age: Number(age),
      gender,
      diagnosedYear,
      clinician,
      hospital
    });
    setIsEditing(false);
  };

  return (
    <div className="space-y-6" id="profile-view">
      
      {/* Patient Basic Profile Card */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-stone-100" id="profile-basic-card">
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-stone-105">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 rounded-full bg-[#EAF4F3] flex items-center justify-center text-[#2A8B80]">
              <User size={22} className="stroke-[2.5]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-stone-800">長輩基本資料</h3>
              <p className="text-xs text-[#2A8B80] font-sans">虛構人物資料，用於示例報告</p>
            </div>
          </div>
          {!isEditing && (
            <button 
              onClick={() => setIsEditing(true)}
              className="bg-[#EAF4F3] text-[#2A8B80] hover:bg-[#2A8B80] hover:text-white px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer"
              id="btn-edit-profile-tab"
            >
              修改資料
            </button>
          )}
        </div>

        {isEditing ? (
          <div className="space-y-4" id="profile-edit-form">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">長輩姓名</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl p-2.5 text-sm text-stone-800 focus:outline-none focus:border-[#2A8B80] font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">年齡 (歲)</label>
                <input 
                  type="number" 
                  value={age} 
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl p-2.5 text-sm text-stone-800 focus:outline-none focus:border-[#2A8B80] font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">性別</label>
                <select 
                  value={gender} 
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl p-2.5 text-sm text-stone-800 focus:outline-none focus:border-[#2A8B80] font-bold"
                >
                  <option value="男">男</option>
                  <option value="女">女</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">診斷年份與病症</label>
                <input 
                  type="text" 
                  value={diagnosedYear} 
                  onChange={(e) => setDiagnosedYear(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl p-2.5 text-sm text-stone-800 focus:outline-none focus:border-[#2A8B80] font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">主治醫師</label>
                <input 
                  type="text" 
                  value={clinician} 
                  onChange={(e) => setClinician(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl p-2.5 text-sm text-stone-800 focus:outline-none focus:border-[#2A8B80] font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">就診醫院與科別</label>
                <input 
                  type="text" 
                  value={hospital} 
                  onChange={(e) => setHospital(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl p-2.5 text-sm text-stone-800 focus:outline-none focus:border-[#2A8B80] font-bold"
                />
              </div>
            </div>

            <div className="flex space-x-2 pt-2">
              <button 
                onClick={() => setIsEditing(false)}
                className="flex-1 bg-stone-100 hover:bg-stone-200 text-stone-600 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer"
              >
                取消
              </button>
              <button 
                onClick={handleSave}
                className="flex-1 bg-[#2A8B80] hover:bg-[#1E6B65] text-white py-3 rounded-xl text-sm font-bold transition-all cursor-pointer shadow-3xs"
              >
                儲存設定
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-y-4 gap-x-2 pt-2 text-stone-700" id="profile-info-display">
            <div className="bg-stone-50 p-3 rounded-xl">
              <span className="text-[11px] text-stone-400 block font-sans font-bold">姓名</span>
              <span className="text-sm font-extrabold text-stone-800">{patientInfo.name}</span>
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
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 rounded-full bg-[#EAF4F3] flex items-center justify-center text-[#2A8B80]">
              <Smartphone size={22} className="stroke-[2.5]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-stone-800">無螢幕步態配戴裝置</h3>
              <p className="text-xs text-stone-400 font-sans">長輩穿戴的智慧防摔感應鞋墊</p>
            </div>
          </div>
          <button 
            onClick={() => setIsDeviceConnected(!isDeviceConnected)}
            className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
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
                <span>藍牙訊號強度</span>
              </span>
              <span className="font-mono font-bold text-[#2A8B80]">極佳 (非常好)</span>
            </div>
            <div className="flex justify-between items-center text-xs text-stone-600">
              <span className="flex items-center space-x-1.5 font-bold">
                <Battery size={14} className="text-[#2A8B80]" />
                <span>剩餘電量</span>
              </span>
              <span className="font-mono font-bold text-[#2A8B80]">85% (尚可使用 4 天)</span>
            </div>
          </div>
        ) : (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-4 text-center space-y-2" id="device-info-inactive">
            <p className="text-xs font-bold text-red-800">⚠️ 找不到感應鞋墊連線</p>
            <p className="text-[11px] text-red-600 leading-relaxed font-sans">
              請確認長輩是否已穿上感應鞋，或嘗試走動 3 步以喚醒鞋墊藍牙。若仍未連線，請檢查充電底座是否接通。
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
            <h3 className="text-base font-bold text-stone-800">用藥與喝水提醒</h3>
            <p className="text-xs text-stone-400 font-sans">手機定時語音播報，減輕家屬叮嚀壓力</p>
          </div>
        </div>

        <div className="space-y-3" id="medication-switches-list">
          {/* Morning reminder */}
          <button 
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
                <span className="text-sm font-bold text-stone-800 block">早上用藥提醒 (08:00)</span>
                <span className="text-[11px] text-stone-400 font-sans">阿茲海默核心藥物、早餐後服用</span>
              </div>
            </div>
            <span className={`text-xs font-bold ${morningMed ? "text-[#2A8B80]" : "text-stone-400"}`}>
              {morningMed ? "已開啟" : "已關閉"}
            </span>
          </button>

          {/* Noon reminder */}
          <button 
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
                <span className="text-sm font-bold text-stone-800 block">中午喝水提醒 (13:00)</span>
                <span className="text-[11px] text-stone-400 font-sans">補充足夠水分，防止低血壓暈眩</span>
              </div>
            </div>
            <span className={`text-xs font-bold ${noonMed ? "text-[#2A8B80]" : "text-stone-400"}`}>
              {noonMed ? "已開啟" : "已關閉"}
            </span>
          </button>

          {/* Evening reminder */}
          <button 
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
                <span className="text-sm font-bold text-stone-800 block">晚上用藥與防摔巡檢 (20:00)</span>
                <span className="text-[11px] text-stone-400 font-sans">夜間安定藥物、巡查起居通道淨空</span>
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
              <h3 className="text-base font-bold text-stone-800">語言與字體設定</h3>
              <p className="text-xs text-stone-400">目前設定：繁體中文 (超大字體模式已啟用)</p>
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
