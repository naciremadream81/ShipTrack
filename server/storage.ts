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
import { db } from "./db";
import { eq, and, gte, lte, like, inArray, or } from "drizzle-orm";
import { 
  users, 
  counties, 
  permitPackages, 
  checklistItems, 
  documents, 
  statusHistory 
} from "@shared/schema";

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

// Database Storage Implementation
export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const id = randomUUID();
    const newUser: User = {
      ...user,
      id,
      createdAt: new Date()
    };
    
    await db.insert(users).values(newUser);
    return newUser;
  }

  async getCounties(): Promise<County[]> {
    return await db.select().from(counties).orderBy(counties.name);
  }

  async getCounty(id: string): Promise<County | undefined> {
    const result = await db.select().from(counties).where(eq(counties.id, id)).limit(1);
    return result[0];
  }

  async createCounty(county: InsertCounty): Promise<County> {
    const id = randomUUID();
    const newCounty: County = {
      ...county,
      id,
      requirements: Array.isArray(county.requirements) ? county.requirements as string[] : [],
      createdAt: new Date()
    };
    
    await db.insert(counties).values(newCounty);
    return newCounty;
  }

  async getPermitPackages(userId?: string, filters?: {
    county?: string;
    status?: string[];
    dateFrom?: Date;
    dateTo?: Date;
    search?: string;
  }): Promise<PermitPackageWithDetails[]> {
    // Build the base query with all conditions
    let conditions = [];
    
    if (userId) {
      conditions.push(eq(permitPackages.userId, userId));
    }
    
    if (filters?.county) {
      conditions.push(eq(permitPackages.countyId, filters.county));
    }
    
    if (filters?.status && filters.status.length > 0) {
      conditions.push(inArray(permitPackages.status, filters.status));
    }
    
    if (filters?.dateFrom) {
      conditions.push(gte(permitPackages.createdAt, filters.dateFrom));
    }
    
    if (filters?.dateTo) {
      conditions.push(lte(permitPackages.createdAt, filters.dateTo));
    }
    
    if (filters?.search) {
      const search = filters.search.toLowerCase();
      conditions.push(
        or(
          like(permitPackages.projectName, `%${search}%`),
          like(permitPackages.permitNumber, `%${search}%`),
          like(permitPackages.contractor, `%${search}%`)
        )
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const results = await db
      .select({
        permit: permitPackages,
        county: counties,
        user: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email
        }
      })
      .from(permitPackages)
      .leftJoin(counties, eq(permitPackages.countyId, counties.id))
      .leftJoin(users, eq(permitPackages.userId, users.id))
      .where(whereClause)
      .orderBy(permitPackages.createdAt);

    // Get related data for each permit
    const detailedPermits: PermitPackageWithDetails[] = [];
    for (const result of results) {
      if (result.county && result.user) {
        const checklistItems = await this.getChecklistItems(result.permit.id);
        const documents = await this.getDocuments(result.permit.id);
        const statusHistory = await this.getStatusHistory(result.permit.id);

        detailedPermits.push({
          ...result.permit,
          county: result.county,
          user: result.user,
          checklistItems,
          documents,
          statusHistory
        });
      }
    }

    return detailedPermits;
  }

  async getPermitPackage(id: string): Promise<PermitPackageWithDetails | undefined> {
    const result = await db
      .select({
        permit: permitPackages,
        county: counties,
        user: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email
        }
      })
      .from(permitPackages)
      .leftJoin(counties, eq(permitPackages.countyId, counties.id))
      .leftJoin(users, eq(permitPackages.userId, users.id))
      .where(eq(permitPackages.id, id))
      .limit(1);

    if (!result[0] || !result[0].county || !result[0].user) return undefined;

    const checklistItems = await this.getChecklistItems(id);
    const documents = await this.getDocuments(id);
    const statusHistory = await this.getStatusHistory(id);

    return {
      ...result[0].permit,
      county: result[0].county,
      user: result[0].user,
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
      expectedStartDate: insertPermitPackage.expectedStartDate ? new Date(insertPermitPackage.expectedStartDate) : null,
      submittedAt: insertPermitPackage.submittedAt || null,
      approvedAt: insertPermitPackage.approvedAt || null,
      dueDate: insertPermitPackage.dueDate || null,
      progress: insertPermitPackage.progress || 0,
      createdAt: now,
      updatedAt: now
    };
    
    await db.insert(permitPackages).values(permit);

    // Create checklist items based on permit type (not county requirements)
    // For now, create a basic checklist that can be customized later
    const basicChecklistItems = [
      "Project Plans and Specifications",
      "Site Plan and Survey",
      "Zoning Compliance Verification",
      "Building Code Compliance",
      "Contractor License Verification"
    ];

    for (let i = 0; i < basicChecklistItems.length; i++) {
      const requirement = basicChecklistItems[i];
      const checklistItem: ChecklistItem = {
        id: randomUUID(),
        permitId: id,
        title: requirement,
        description: `Required for permit: ${requirement}`,
        required: true,
        completed: false,
        completedAt: null,
        order: i,
        createdAt: now
      };
      await db.insert(checklistItems).values(checklistItem);
    }

    // Create initial status history
    const statusHistoryItem: StatusHistory = {
      id: randomUUID(),
      permitId: id,
      fromStatus: null,
      toStatus: permit.status,
      comment: "Permit package created",
      changedBy: insertPermitPackage.userId,
      createdAt: now
    };
    await db.insert(statusHistory).values(statusHistoryItem);

    return permit;
  }

  async updatePermitPackage(id: string, updates: Partial<PermitPackage>): Promise<PermitPackage | undefined> {
    const permit = await this.getPermitPackage(id);
    if (!permit) return undefined;

    const oldStatus = permit.status;
    const updatedPermit = {
      ...permit,
      ...updates,
      updatedAt: new Date()
    };
    
    await db.update(permitPackages)
      .set(updatedPermit)
      .where(eq(permitPackages.id, id));

    // If status changed, add to history
    if (updates.status && updates.status !== oldStatus) {
      const statusHistoryItem: StatusHistory = {
        id: randomUUID(),
        permitId: id,
        fromStatus: oldStatus,
        toStatus: updates.status,
        comment: `Status changed from ${oldStatus} to ${updates.status}`,
        changedBy: permit.userId,
        createdAt: new Date()
      };
      await db.insert(statusHistory).values(statusHistoryItem);
    }

    return updatedPermit;
  }

  async deletePermitPackage(id: string): Promise<boolean> {
    const result = await db.delete(permitPackages).where(eq(permitPackages.id, id));
    return (result.rowCount || 0) > 0;
  }

  async getChecklistItems(permitId: string): Promise<ChecklistItem[]> {
    return await db
      .select()
      .from(checklistItems)
      .where(eq(checklistItems.permitId, permitId))
      .orderBy(checklistItems.order);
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
    
    await db.insert(checklistItems).values(item);
    return item;
  }

  async updateChecklistItem(id: string, updates: Partial<ChecklistItem>): Promise<ChecklistItem | undefined> {
    const item = await db.select().from(checklistItems).where(eq(checklistItems.id, id)).limit(1);
    if (!item[0]) return undefined;

    const updatedItem = {
      ...item[0],
      ...updates
    };
    
    await db.update(checklistItems)
      .set(updatedItem)
      .where(eq(checklistItems.id, id));

    // Update permit progress
    const allItems = await this.getChecklistItems(item[0].permitId);
    const completedItems = allItems.filter(i => i.completed);
    const progress = Math.round((completedItems.length / allItems.length) * 100);
    
    const permit = await this.getPermitPackage(item[0].permitId);
    if (permit) {
      await this.updatePermitPackage(item[0].permitId, { progress });
    }

    return updatedItem;
  }

  async deleteChecklistItem(id: string): Promise<boolean> {
    const result = await db.delete(checklistItems).where(eq(checklistItems.id, id));
    return (result.rowCount || 0) > 0;
  }

  async getDocuments(permitId: string): Promise<Document[]> {
    return await db
      .select()
      .from(documents)
      .where(eq(documents.permitId, permitId))
      .orderBy(documents.createdAt);
  }

  async createDocument(insertDocument: InsertDocument): Promise<Document> {
    const id = randomUUID();
    const document: Document = {
      ...insertDocument,
      id,
      category: insertDocument.category || null,
      createdAt: new Date()
    };
    
    await db.insert(documents).values(document);
    return document;
  }

  async deleteDocument(id: string): Promise<boolean> {
    const result = await db.delete(documents).where(eq(documents.id, id));
    return (result.rowCount || 0) > 0;
  }

  async getStatusHistory(permitId: string): Promise<StatusHistory[]> {
    return await db
      .select()
      .from(statusHistory)
      .where(eq(statusHistory.permitId, permitId))
      .orderBy(statusHistory.createdAt);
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
    
    await db.insert(statusHistory).values(history);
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
    let whereClause = undefined;
    
    if (userId) {
      whereClause = eq(permitPackages.userId, userId);
    }

    const permits = await db
      .select()
      .from(permitPackages)
      .where(whereClause);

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

  private generatePermitNumber(): string {
    const prefix = 'PER';
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 8);
    return `${prefix}-${timestamp}-${random}`.toUpperCase();
  }
}

// Use database storage instead of memory storage
export const storage = new DatabaseStorage();
