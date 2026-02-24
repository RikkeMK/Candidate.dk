import type { DateRange } from "react-day-picker";

export type AdminBoundedPresetId = "7days" | "1month" | "3months";
export type AdminDashboardPreset = AdminBoundedPresetId | "custom";

export interface AdminDateFilter {
  $gte?: Date;
  $lte?: Date;
}

export interface AdminDashboardRange {
  preset: AdminDashboardPreset;
  fromDate: Date;
  toDate: Date;
  dateFilter: {
    $gte: Date;
    $lte: Date;
  };
  snapshotRange: {
    from: Date;
    to: Date;
  };
  uiLabel: string;
}

export interface AdminDatePickerState {
  range: DateRange | undefined;
  activePresetId: string;
}

export interface AdminCompleteDateRange {
  from: Date;
  to: Date;
}

export interface AdminSnapshotData {
  time: Date;
  educations: Array<Record<string, number | undefined>>;
  candidates?: {
    count: number;
    activeCount: number;
    visibleCount: number;
    wantInternship: number;
    wantPartTime: number;
    wantFullTime: number;
  } | null;
  recruiters?: {
    count: number;
    activeCount: number;
  } | null;
}

export interface AdminOverviewRangeMeta {
  preset: AdminDashboardPreset;
  chartPeriodLabel: string;
}

export interface OverviewContentProps {
  snapshotTo: AdminSnapshotData;
  snapshotFrom: AdminSnapshotData;
  rangeMeta: AdminOverviewRangeMeta;
  topViewedCandidates?: Array<{
    id: string;
    label: string;
    value: number;
  }>;
  topContactedCandidates?: Array<{
    id: string;
    label: string;
    value: number;
  }>;
  snapshots: Array<AdminSnapshotData>;
}

export interface CompletionRateData {
  _id: string;
  averageContacts: number;
  candidateCount: number;
}

export interface CandidatesContentProps {
  snapshotTo: AdminSnapshotData;
  snapshotFrom: AdminSnapshotData;
  reasonStats: Array<{
    _id: string;
    reason: string;
    count: number;
  }>;
  educationStats: Array<{
    _id: string;
    title: string;
    count: number;
  }>;
  contactedEducations?: Array<{ channel: string; count: number }>;
  contactRateByCompletionLevel: CompletionRateData[];
  profileFillStats: Array<{ section: string; percentage: number }>;
  jobPreferencesByEducation: Array<{
    _id: string;
    educationTitle: string;
    wantInternship: number;
    wantPartTime: number;
    wantFullTime: number;
    totalCandidates: number;
  }>;
}

export interface SnapshotWithTime {
  time: Date;
}

export interface AdminContactFilter {
  "profileSnapshot.education": { $exists: boolean };
  createdAt?: AdminDateFilter;
}
