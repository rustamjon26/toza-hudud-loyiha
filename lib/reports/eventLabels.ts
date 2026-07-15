import { uz } from "@/lib/i18n/uz";

export function eventLabel(type: string): string {
  switch (type) {
    case "CREATED":
      return uz.reportDetail.eventCreated;
    case "AI_VERIFIED":
      return uz.reportDetail.eventAi;
    case "ASSIGNED":
      return uz.reportDetail.eventAssigned;
    case "GEOFENCE_ENTER":
    case "GEOFENCE":
      return uz.reportDetail.eventGeofence;
    case "AFTER_PHOTO":
      return uz.reportDetail.eventAfterPhoto;
    case "RESOLVED":
      return uz.reportDetail.eventResolved;
    case "REJECTED":
      return uz.reportDetail.eventRejected;
    case "REOPENED":
      return uz.reportDetail.eventReopened;
    case "CITIZEN_CONFIRMED":
      return uz.reportDetail.eventCitizen;
    case "IN_PROGRESS":
      return uz.status.IN_PROGRESS;
    case "ARCHIVED":
      return uz.status.ARCHIVED;
    default:
      return type;
  }
}
