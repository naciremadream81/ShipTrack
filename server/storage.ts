import { 
  type User, 
  type InsertUser,
  type County,
  type InsertCounty,
  type PermitPackage,
  type InsertPermitPackage,
  type ChecklistItem,
  type InsertChecklistItem,
  type Document,
  type InsertDocument,
  type StatusHistory,
  type InsertStatusHistory,
  type PermitPackageWithDetails
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Counties
  getCounties(): Promise<County[]>;
  getCounty(id: string): Promise<County | undefined>;
  createCounty(county: InsertCounty): Promise<County>;

  // Permit Packages
  getPermitPackages(userId?: string, filters?: {
    county?: string;
    status?: string[];
    dateFrom?: Date;
    dateTo?: Date;
    search?: string;
  }): Promise<PermitPackageWithDetails[]>;
  getPermitPackage(id: string): Promise<PermitPackageWithDetails | undefined>;
  createPermitPackage(permitPackage: InsertPermitPackage): Promise<PermitPackage>;
  updatePermitPackage(id: string, updates: Partial<PermitPackage>): Promise<PermitPackage | undefined>;
  deletePermitPackage(id: string): Promise<boolean>;

  // Checklist Items
  getChecklistItems(permitId: string): Promise<ChecklistItem[]>;
  createChecklistItem(item: InsertChecklistItem): Promise<ChecklistItem>;
  updateChecklistItem(id: string, updates: Partial<ChecklistItem>): Promise<ChecklistItem | undefined>;
  deleteChecklistItem(id: string): Promise<boolean>;

  // Documents
  getDocuments(permitId: string): Promise<Document[]>;
  createDocument(document: InsertDocument): Promise<Document>;
  deleteDocument(id: string): Promise<boolean>;

  // Status History
  getStatusHistory(permitId: string): Promise<StatusHistory[]>;
  createStatusHistory(history: InsertStatusHistory): Promise<StatusHistory>;

  // Dashboard Stats
  getDashboardStats(userId?: string): Promise<{
    total: number;
    inProgress: number;
    approved: number;
    issues: number;
    active: number;
    thisMonth: number;
    completed: number;
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private counties: Map<string, County>;
  private permitPackages: Map<string, PermitPackage>;
  private checklistItems: Map<string, ChecklistItem>;
  private documents: Map<string, Document>;
  private statusHistory: Map<string, StatusHistory>;

  constructor() {
    this.users = new Map();
    this.counties = new Map();
    this.permitPackages = new Map();
    this.checklistItems = new Map();
    this.documents = new Map();
    this.statusHistory = new Map();

    // Seed some initial data
    this.seedData();
  }

  private seedData() {
    // Create default user
    const defaultUser: User = {
      id: "user-1",
      username: "demo",
      password: "demo123",
      email: "demo@example.com",
      firstName: "John",
      lastName: "Smith",
      createdAt: new Date(),
    };
    this.users.set(defaultUser.id, defaultUser);

    // Florida Counties with common requirements
    const floridaCounties = [
      "Alachua", "Baker", "Bay", "Bradford", "Brevard", "Broward", "Calhoun", "Charlotte", "Citrus", "Clay",
      "Collier", "Columbia", "DeSoto", "Dixie", "Duval", "Escambia", "Flagler", "Franklin", "Gadsden", "Gilchrist",
      "Glades", "Gulf", "Hamilton", "Hardee", "Hendry", "Hernando", "Highlands", "Hillsborough", "Holmes", "Indian River",
      "Jackson", "Jefferson", "Lafayette", "Lake", "Lee", "Leon", "Levy", "Liberty", "Madison", "Manatee",
      "Marion", "Martin", "Miami-Dade", "Monroe", "Nassau", "Okaloosa", "Okeechobee", "Orange", "Osceola", "Palm Beach",
      "Pasco", "Pinellas", "Polk", "Putnam", "Santa Rosa", "Sarasota", "Seminole", "St. Johns", "St. Lucie", "Sumter",
      "Suwannee", "Taylor", "Union", "Volusia", "Wakulla", "Walton", "Washington"
    ];

    // Standard Florida requirements based on county type
    const getFloridaRequirements = (countyName: string) => {
      // Coastal counties have additional requirements
      const coastalCounties = ["Bay", "Brevard", "Broward", "Charlotte", "Citrus", "Collier", "Duval", "Escambia", "Flagler", "Franklin", "Gulf", "Hernando", "Hillsborough", "Indian River", "Lee", "Levy", "Manatee", "Martin", "Miami-Dade", "Monroe", "Nassau", "Okaloosa", "Palm Beach", "Pasco", "Pinellas", "Santa Rosa", "Sarasota", "St. Johns", "St. Lucie", "Taylor", "Volusia", "Wakulla", "Walton"];
      
      // Major metro counties have additional urban requirements
      const metroCounties = ["Broward", "Hillsborough", "Miami-Dade", "Orange", "Palm Beach", "Pinellas", "Duval"];
      
      const baseRequirements = [
        "Building Plans (Architectural)",
        "Structural Engineering Report",
        "Site Plan with Survey",
        "Florida Building Code Compliance",
        "Energy Code Compliance"
      ];

      if (coastalCounties.includes(countyName)) {
        baseRequirements.push("Coastal Construction Control Line Permit", "FEMA Flood Zone Compliance");
      }

      if (metroCounties.includes(countyName)) {
        baseRequirements.push("Traffic Impact Analysis", "Environmental Impact Assessment", "Stormwater Management Plan");
      }

      // Special requirements for specific counties
      if (countyName === "Monroe") {
        baseRequirements.push("Rate of Growth Ordinance (ROGO) Allocation", "Building Permit Allocation System (BPAS)");
      }
      
      if (countyName === "Miami-Dade") {
        baseRequirements.push("Notice of Commencement (NOC)", "Hurricane Impact Resistance");
      }

      return baseRequirements;
    };

    floridaCounties.forEach((countyName, index) => {
      const county: County = {
        id: `fl-county-${index + 1}`,
        name: `${countyName} County`,
        state: "FL",
        requirements: getFloridaRequirements(countyName),
        createdAt: new Date(),
      };
      this.counties.set(county.id, county);
    });

    // Keep the original California counties for comparison
    const losAngeles: County = {
      id: "ca-county-1",
      name: "Los Angeles County",
      state: "CA",
      requirements: [
        "Building Plans (Architectural)",
        "Structural Engineering Report",
        "Environmental Impact Assessment",
        "Fire Department Approval",
        "Utility Connection Plans"
      ],
      createdAt: new Date(),
    };

    const orange: County = {
      id: "ca-county-2",
      name: "Orange County",
      state: "CA",
      requirements: [
        "Building Plans (Architectural)",
        "Structural Engineering Report",
        "Soils Report",
        "Traffic Impact Study"
      ],
      createdAt: new Date(),
    };

    const sanDiego: County = {
      id: "ca-county-3",
      name: "San Diego County",
      state: "CA",
      requirements: [
        "Building Plans (Architectural)",
        "Structural Engineering Report",
        "Environmental Impact Assessment",
        "Coastal Commission Approval"
      ],
      createdAt: new Date(),
    };

    this.counties.set(losAngeles.id, losAngeles);
    this.counties.set(orange.id, orange);
    this.counties.set(sanDiego.id, sanDiego);
  }

  private generatePermitNumber(): string {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
    return `PMT-${year}-${random}`;
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async getCounties(): Promise<County[]> {
    return Array.from(this.counties.values());
  }

  async getCounty(id: string): Promise<County | undefined> {
    return this.counties.get(id);
  }

  async createCounty(insertCounty: InsertCounty): Promise<County> {
    const id = randomUUID();
    const county: County = {
      ...insertCounty,
      id,
      requirements: insertCounty.requirements || [],
      createdAt: new Date()
    };
    this.counties.set(id, county);
    return county;
  }

  async getPermitPackages(userId?: string, filters?: {
    county?: string;
    status?: string[];
    dateFrom?: Date;
    dateTo?: Date;
    search?: string;
  }): Promise<PermitPackageWithDetails[]> {
    let permits = Array.from(this.permitPackages.values());

    if (userId) {
      permits = permits.filter(permit => permit.userId === userId);
    }

    if (filters?.county) {
      permits = permits.filter(permit => permit.countyId === filters.county);
    }

    if (filters?.status && filters.status.length > 0) {
      permits = permits.filter(permit => filters.status!.includes(permit.status));
    }

    if (filters?.dateFrom) {
      permits = permits.filter(permit => permit.createdAt >= filters.dateFrom!);
    }

    if (filters?.dateTo) {
      permits = permits.filter(permit => permit.createdAt <= filters.dateTo!);
    }

    if (filters?.search) {
      const search = filters.search.toLowerCase();
      permits = permits.filter(permit =>
        permit.projectName.toLowerCase().includes(search) ||
        permit.permitNumber.toLowerCase().includes(search) ||
        permit.contractor.toLowerCase().includes(search)
      );
    }

    // Convert to detailed view
    const detailedPermits: PermitPackageWithDetails[] = [];
    for (const permit of permits) {
      const county = this.counties.get(permit.countyId);
      const user = this.users.get(permit.userId);
      const checklistItems = Array.from(this.checklistItems.values())
        .filter(item => item.permitId === permit.id);
      const documents = Array.from(this.documents.values())
        .filter(doc => doc.permitId === permit.id);
      const statusHistory = Array.from(this.statusHistory.values())
        .filter(history => history.permitId === permit.id);

      if (county && user) {
        detailedPermits.push({
          ...permit,
          county,
          user: {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email
          },
          checklistItems,
          documents,
          statusHistory
        });
      }
    }

    return detailedPermits.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getPermitPackage(id: string): Promise<PermitPackageWithDetails | undefined> {
    const permit = this.permitPackages.get(id);
    if (!permit) return undefined;

    const county = this.counties.get(permit.countyId);
    const user = this.users.get(permit.userId);
    const checklistItems = Array.from(this.checklistItems.values())
      .filter(item => item.permitId === permit.id)
      .sort((a, b) => a.order - b.order);
    const documents = Array.from(this.documents.values())
      .filter(doc => doc.permitId === permit.id);
    const statusHistory = Array.from(this.statusHistory.values())
      .filter(history => history.permitId === permit.id)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    if (!county || !user) return undefined;

    return {
      ...permit,
      county,
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email
      },
      checklistItems,
      documents,
      statusHistory
    };
  }

  async createPermitPackage(insertPermitPackage: InsertPermitPackage): Promise<PermitPackage> {
    const id = randomUUID();
    const permitNumber = this.generatePermitNumber();
    const now = new Date();
    
    const permit: PermitPackage = {
      ...insertPermitPackage,
      id,
      permitNumber,
      status: insertPermitPackage.status || 'draft',
      projectDescription: insertPermitPackage.projectDescription || null,
      applicantEmail: insertPermitPackage.applicantEmail || null,
      applicantPhone: insertPermitPackage.applicantPhone || null,
      estimatedValue: insertPermitPackage.estimatedValue || null,
      dueDate: insertPermitPackage.dueDate || null,
      progress: insertPermitPackage.progress || 0,
      createdAt: now,
      updatedAt: now
    };
    
    this.permitPackages.set(id, permit);

    // Create default checklist items based on county requirements
    const county = this.counties.get(insertPermitPackage.countyId);
    if (county?.requirements) {
      for (let i = 0; i < county.requirements.length; i++) {
        const requirement = county.requirements[i];
        const checklistItem: ChecklistItem = {
          id: randomUUID(),
          permitId: id,
          title: requirement,
          description: `Required document: ${requirement}`,
          required: true,
          completed: false,
          completedAt: null,
          order: i,
          createdAt: now
        };
        this.checklistItems.set(checklistItem.id, checklistItem);
      }
    }

    // Create initial status history
    const statusHistory: StatusHistory = {
      id: randomUUID(),
      permitId: id,
      fromStatus: null,
      toStatus: permit.status,
      comment: "Permit package created",
      changedBy: insertPermitPackage.userId,
      createdAt: now
    };
    this.statusHistory.set(statusHistory.id, statusHistory);

    return permit;
  }

  async updatePermitPackage(id: string, updates: Partial<PermitPackage>): Promise<PermitPackage | undefined> {
    const permit = this.permitPackages.get(id);
    if (!permit) return undefined;

    const oldStatus = permit.status;
    const updatedPermit = {
      ...permit,
      ...updates,
      updatedAt: new Date()
    };
    
    this.permitPackages.set(id, updatedPermit);

    // If status changed, add to history
    if (updates.status && updates.status !== oldStatus) {
      const statusHistory: StatusHistory = {
        id: randomUUID(),
        permitId: id,
        fromStatus: oldStatus,
        toStatus: updates.status,
        comment: `Status changed from ${oldStatus} to ${updates.status}`,
        changedBy: permit.userId, // In real app, this would be current user
        createdAt: new Date()
      };
      this.statusHistory.set(statusHistory.id, statusHistory);
    }

    return updatedPermit;
  }

  async deletePermitPackage(id: string): Promise<boolean> {
    return this.permitPackages.delete(id);
  }

  async getChecklistItems(permitId: string): Promise<ChecklistItem[]> {
    return Array.from(this.checklistItems.values())
      .filter(item => item.permitId === permitId)
      .sort((a, b) => a.order - b.order);
  }

  async createChecklistItem(insertItem: InsertChecklistItem): Promise<ChecklistItem> {
    const id = randomUUID();
    const item: ChecklistItem = {
      ...insertItem,
      id,
      description: insertItem.description || null,
      required: insertItem.required ?? true,
      completed: insertItem.completed ?? false,
      completedAt: insertItem.completedAt || null,
      order: insertItem.order ?? 0,
      createdAt: new Date()
    };
    this.checklistItems.set(id, item);
    return item;
  }

  async updateChecklistItem(id: string, updates: Partial<ChecklistItem>): Promise<ChecklistItem | undefined> {
    const item = this.checklistItems.get(id);
    if (!item) return undefined;

    const updatedItem = {
      ...item,
      ...updates,
      completedAt: updates.completed ? new Date() : item.completedAt
    };
    
    this.checklistItems.set(id, updatedItem);

    // Update permit progress
    const allItems = await this.getChecklistItems(item.permitId);
    const completedItems = allItems.filter(i => i.completed);
    const progress = Math.round((completedItems.length / allItems.length) * 100);
    
    const permit = this.permitPackages.get(item.permitId);
    if (permit) {
      await this.updatePermitPackage(item.permitId, { progress });
    }

    return updatedItem;
  }

  async deleteChecklistItem(id: string): Promise<boolean> {
    return this.checklistItems.delete(id);
  }

  async getDocuments(permitId: string): Promise<Document[]> {
    return Array.from(this.documents.values())
      .filter(doc => doc.permitId === permitId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createDocument(insertDocument: InsertDocument): Promise<Document> {
    const id = randomUUID();
    const document: Document = {
      ...insertDocument,
      id,
      category: insertDocument.category || null,
      createdAt: new Date()
    };
    this.documents.set(id, document);
    return document;
  }

  async deleteDocument(id: string): Promise<boolean> {
    return this.documents.delete(id);
  }

  async getStatusHistory(permitId: string): Promise<StatusHistory[]> {
    return Array.from(this.statusHistory.values())
      .filter(history => history.permitId === permitId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createStatusHistory(insertHistory: InsertStatusHistory): Promise<StatusHistory> {
    const id = randomUUID();
    const history: StatusHistory = {
      ...insertHistory,
      id,
      fromStatus: insertHistory.fromStatus || null,
      comment: insertHistory.comment || null,
      createdAt: new Date()
    };
    this.statusHistory.set(id, history);
    return history;
  }

  async getDashboardStats(userId?: string): Promise<{
    total: number;
    inProgress: number;
    approved: number;
    issues: number;
    active: number;
    thisMonth: number;
    completed: number;
  }> {
    let permits = Array.from(this.permitPackages.values());
    
    if (userId) {
      permits = permits.filter(permit => permit.userId === userId);
    }

    const total = permits.length;
    const inProgress = permits.filter(p => p.status === 'under_review' || p.status === 'submitted').length;
    const approved = permits.filter(p => p.status === 'approved').length;
    const issues = permits.filter(p => p.status === 'revision_required' || p.status === 'rejected').length;
    const active = permits.filter(p => p.status !== 'approved' && p.status !== 'rejected').length;
    
    const thisMonthStart = new Date();
    thisMonthStart.setDate(1);
    thisMonthStart.setHours(0, 0, 0, 0);
    const thisMonth = permits.filter(p => p.createdAt >= thisMonthStart).length;
    
    const completed = approved;

    return {
      total,
      inProgress,
      approved,
      issues,
      active,
      thisMonth,
      completed
    };
  }
}

export const storage = new MemStorage();
