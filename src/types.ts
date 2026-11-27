export type PortalView = 'home' | 'student' | 'council';

export type ReportStatus = 'pending' | 'investigating' | 'resolved';

export interface GrievanceReportInput {
  studentDepartment: string;
  studentYear: string;
  studentSection: string;
  studentRollNumber: string;
  studentName?: string;
  seniorName: string;
  seniorBranch: string;
  seniorYear: string;
  incidentDescription: string;
}

export interface GrievanceReport extends GrievanceReportInput {
  id: string;
  referenceCode: string;
  studentName: string;
  status: ReportStatus;
  councilNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubmissionReceipt {
  referenceCode: string;
  createdAt: string;
  studentDepartment: string;
  studentYear: string;
  seniorName: string;
}

export interface CouncilAuthSession {
  token: string;
  councilId: string;
  expiresAt: string;
}
