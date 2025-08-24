import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertPermitPackageSchema,
  insertChecklistItemSchema,
  insertCountySchema
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Counties
  app.get("/api/counties", async (req, res) => {
    try {
      const counties = await storage.getCounties();
      res.json(counties);
    } catch (error) {
      console.error("Error fetching counties:", error);
      res.status(500).json({ error: "Failed to fetch counties" });
    }
  });

  app.post("/api/counties", async (req, res) => {
    try {
      const countyData = insertCountySchema.parse(req.body);
      const county = await storage.createCounty(countyData);
      res.status(201).json(county);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid county data", details: error.errors });
      } else {
        console.error("Error creating county:", error);
        res.status(500).json({ error: "Failed to create county" });
      }
    }
  });

  // Permit Packages
  app.get("/api/permits", async (req, res) => {
    try {
      const {
        county,
        status,
        dateFrom,
        dateTo,
        search,
        userId
      } = req.query;

      const filters: any = {};
      
      if (county) filters.county = county as string;
      if (status) {
        filters.status = Array.isArray(status) ? status as string[] : [status as string];
      }
      if (dateFrom) filters.dateFrom = new Date(dateFrom as string);
      if (dateTo) filters.dateTo = new Date(dateTo as string);
      if (search) filters.search = search as string;

      const permits = await storage.getPermitPackages(userId as string, filters);
      res.json(permits);
    } catch (error) {
      console.error("Error fetching permits:", error);
      res.status(500).json({ error: "Failed to fetch permits" });
    }
  });

  app.get("/api/permits/:id", async (req, res) => {
    try {
      const permit = await storage.getPermitPackage(req.params.id);
      if (!permit) {
        res.status(404).json({ error: "Permit not found" });
        return;
      }
      res.json(permit);
    } catch (error) {
      console.error("Error fetching permit:", error);
      res.status(500).json({ error: "Failed to fetch permit" });
    }
  });

  app.post("/api/permits", async (req, res) => {
    try {
      const permitData = insertPermitPackageSchema.parse(req.body);
      
      // Add userId to the permit data
      const permitWithUserId = {
        ...permitData,
        userId: permitData.userId || "b42da322-2e74-405c-84c8-9ab5c6dd7aec", // Use provided userId or fallback to demo user
      };
      
      const permit = await storage.createPermitPackage(permitWithUserId);
      res.status(201).json(permit);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid permit data", details: error.errors });
      } else {
        console.error("Error creating permit:", error);
        res.status(500).json({ error: "Failed to create permit" });
      }
    }
  });

  app.put("/api/permits/:id", async (req, res) => {
    try {
      const permit = await storage.updatePermitPackage(req.params.id, req.body);
      if (!permit) {
        res.status(404).json({ error: "Permit not found" });
        return;
      }
      res.json(permit);
    } catch (error) {
      console.error("Error updating permit:", error);
      res.status(500).json({ error: "Failed to update permit" });
    }
  });

  app.delete("/api/permits/:id", async (req, res) => {
    try {
      const deleted = await storage.deletePermitPackage(req.params.id);
      if (!deleted) {
        res.status(404).json({ error: "Permit not found" });
        return;
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting permit:", error);
      res.status(500).json({ error: "Failed to delete permit" });
    }
  });

  // Checklist Items
  app.get("/api/permits/:permitId/checklist", async (req, res) => {
    try {
      const items = await storage.getChecklistItems(req.params.permitId);
      res.json(items);
    } catch (error) {
      console.error("Error fetching checklist items:", error);
      res.status(500).json({ error: "Failed to fetch checklist items" });
    }
  });

  app.post("/api/permits/:permitId/checklist", async (req, res) => {
    try {
      const itemData = insertChecklistItemSchema.parse({
        ...req.body,
        permitId: req.params.permitId
      });
      const item = await storage.createChecklistItem(itemData);
      res.status(201).json(item);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid checklist item data", details: error.errors });
      } else {
        console.error("Error creating checklist item:", error);
        res.status(500).json({ error: "Failed to create checklist item" });
      }
    }
  });

  app.put("/api/checklist/:id", async (req, res) => {
    try {
      const item = await storage.updateChecklistItem(req.params.id, req.body);
      if (!item) {
        res.status(404).json({ error: "Checklist item not found" });
        return;
      }
      res.json(item);
    } catch (error) {
      console.error("Error updating checklist item:", error);
      res.status(500).json({ error: "Failed to update checklist item" });
    }
  });

  app.delete("/api/checklist/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteChecklistItem(req.params.id);
      if (!deleted) {
        res.status(404).json({ error: "Checklist item not found" });
        return;
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting checklist item:", error);
      res.status(500).json({ error: "Failed to delete checklist item" });
    }
  });

  // Documents
  app.get("/api/permits/:permitId/documents", async (req, res) => {
    try {
      const documents = await storage.getDocuments(req.params.permitId);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ error: "Failed to fetch documents" });
    }
  });

  // Status History
  app.get("/api/permits/:permitId/history", async (req, res) => {
    try {
      const history = await storage.getStatusHistory(req.params.permitId);
      res.json(history);
    } catch (error) {
      console.error("Error fetching status history:", error);
      res.status(500).json({ error: "Failed to fetch status history" });
    }
  });

  // Dashboard Stats
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const { userId } = req.query;
      const stats = await storage.getDashboardStats(userId as string);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ error: "Failed to fetch dashboard stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
