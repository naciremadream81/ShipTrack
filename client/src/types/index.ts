export interface DashboardStats {
  total: number;
  inProgress: number;
  approved: number;
  issues: number;
  active: number;
  thisMonth: number;
  completed: number;
}

export interface PermitFilters {
  county?: string;
  status?: string[];
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}

export interface PermitFormData {
  projectName: string;
  projectAddress: string;
  projectDescription?: string;
  countyId: string;
  contractor: string;
  expectedStartDate?: string;
  userId: string;
}

export const PERMIT_STATUSES = {
  draft: { label: "Draft", color: "bg-gray-100 text-gray-800" },
  submitted: { label: "Submitted", color: "bg-blue-100 text-blue-800" },
  under_review: { label: "Under Review", color: "bg-yellow-100 text-yellow-800" },
  approved: { label: "Approved", color: "bg-green-100 text-green-800" },
  revision_required: { label: "Revision Required", color: "bg-red-100 text-red-800" },
  rejected: { label: "Rejected", color: "bg-red-100 text-red-800" },
} as const;

export type PermitStatus = keyof typeof PERMIT_STATUSES;
