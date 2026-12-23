export interface PatientInfo {
  name: string;
  age: number;
  gender: string;
  diagnosedYear: string;
  clinician: string;
  hospital: string;
}

export interface GaitMetrics {
  gaitScore: number;         // 0 - 100
  walkingSpeed: number;      // m/s
  strideVariability: number; // %
  doubleSupportTime: number; // %
  symmetryIndex: number;     // %
}

export interface DailySummary {
  steps: number;
  activeMinutes: number;
  abnormalCount: number;
}

export interface StageDetail {
  stage: number;
  title: string;
  description: string;
  careTips: string;
}

export interface ObservationRecord {
  date: string;
  gaitScore: number;
  normalRangeLow: number;
  normalRangeHigh: number;
  degradationIndex: number; // For progression chart
  walkingSpeed: number;
  strideVariability: number;
  doubleSupportTime: number;
  symmetryIndex: number;
  notes: string;
}

export interface SavedReport {
  id: string;
  createdAt: string;
  dateRange: string;
  patientInfo: PatientInfo;
  gaitScoreAverage: number;
  walkingSpeedAverage: number;
  strideVariabilityAverage: number;
  doubleSupportTimeAverage: number;
  symmetryIndexAverage: number;
  abnormalCount: number;
  currentStage: number;
  stageSpeed: string;
  familyNotes: string;
}
