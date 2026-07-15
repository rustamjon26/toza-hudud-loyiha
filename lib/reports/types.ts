import type { ReportStatus, Severity, WasteType } from "@prisma/client";

export type ReportListItem = {
  id: string;
  publicId: string;
  lat: number;
  lng: number;
  address: string | null;
  photoBefore: string;
  photoAfter: string | null;
  severity: Severity | null;
  wasteType: WasteType | null;
  aiConfidence: number | null;
  aiVerifiedBefore: boolean;
  aiVerifiedAfter: boolean;
  status: ReportStatus;
  duplicateCount: number;
  mahallaId: string | null;
  createdAt: string;
  resolvedAt: string | null;
  mahalla: { id: string; name: string } | null;
  citizen: { id: string; name: string | null; phone: string | null };
  assignedVehicle: {
    id: string;
    plateNumber: string;
    driverName: string;
  } | null;
  events?: ReportEventDto[];
};

export type ReportEventDto = {
  id: string;
  type: string;
  meta: unknown;
  createdAt: string;
};

export type ReportDetail = ReportListItem & {
  events: ReportEventDto[];
  duplicates: { id: string; publicId: string; createdAt: string }[];
};

export type ReportsListResponse = {
  items: ReportListItem[];
  page: number;
  pageSize: number;
  total: number;
  counts: {
    all: number;
    open: number;
    in_progress: number;
    resolved: number;
    rejected: number;
  };
  canWrite: boolean;
};

export type VehicleOption = {
  id: string;
  plateNumber: string;
  driverName: string;
  districtId: string;
};
