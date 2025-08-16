import { apiRequest } from "@/lib/queryClient";
import type { 
  County, 
  PermitPackageWithDetails, 
  PermitPackage,
  ChecklistItem,
  Document,
  StatusHistory,
  InsertPermitPackage,
  InsertChecklistItem
} from "@shared/schema";
import type { DashboardStats, PermitFilters } from "@/types";

export const api = {
  // Counties
  getCounties: async (): Promise<County[]> => {
    const response = await apiRequest("GET", "/api/counties");
    return response.json();
  },

  // Permit Packages
  getPermits: async (filters?: PermitFilters): Promise<PermitPackageWithDetails[]> => {
    const params = new URLSearchParams();
    if (filters?.county) params.append("county", filters.county);
    if (filters?.status) filters.status.forEach(s => params.append("status", s));
    if (filters?.dateFrom) params.append("dateFrom", filters.dateFrom);
    if (filters?.dateTo) params.append("dateTo", filters.dateTo);
    if (filters?.search) params.append("search", filters.search);
    
    const url = `/api/permits${params.toString() ? `?${params.toString()}` : ""}`;
    const response = await apiRequest("GET", url);
    return response.json();
  },

  getPermit: async (id: string): Promise<PermitPackageWithDetails> => {
    const response = await apiRequest("GET", `/api/permits/${id}`);
    return response.json();
  },

  createPermit: async (data: InsertPermitPackage): Promise<PermitPackage> => {
    const response = await apiRequest("POST", "/api/permits", data);
    return response.json();
  },

  updatePermit: async (id: string, data: Partial<PermitPackage>): Promise<PermitPackage> => {
    const response = await apiRequest("PUT", `/api/permits/${id}`, data);
    return response.json();
  },

  deletePermit: async (id: string): Promise<void> => {
    await apiRequest("DELETE", `/api/permits/${id}`);
  },

  // Checklist Items
  getChecklistItems: async (permitId: string): Promise<ChecklistItem[]> => {
    const response = await apiRequest("GET", `/api/permits/${permitId}/checklist`);
    return response.json();
  },

  createChecklistItem: async (permitId: string, data: Omit<InsertChecklistItem, "permitId">): Promise<ChecklistItem> => {
    const response = await apiRequest("POST", `/api/permits/${permitId}/checklist`, data);
    return response.json();
  },

  updateChecklistItem: async (id: string, data: Partial<ChecklistItem>): Promise<ChecklistItem> => {
    const response = await apiRequest("PUT", `/api/checklist/${id}`, data);
    return response.json();
  },

  deleteChecklistItem: async (id: string): Promise<void> => {
    await apiRequest("DELETE", `/api/checklist/${id}`);
  },

  // Documents
  getDocuments: async (permitId: string): Promise<Document[]> => {
    const response = await apiRequest("GET", `/api/permits/${permitId}/documents`);
    return response.json();
  },

  // Status History
  getStatusHistory: async (permitId: string): Promise<StatusHistory[]> => {
    const response = await apiRequest("GET", `/api/permits/${permitId}/history`);
    return response.json();
  },

  // Dashboard
  getDashboardStats: async (userId?: string): Promise<DashboardStats> => {
    const params = userId ? `?userId=${userId}` : "";
    const response = await apiRequest("GET", `/api/dashboard/stats${params}`);
    return response.json();
  },
};
