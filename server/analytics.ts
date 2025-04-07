import { Request, Response } from "express";
import { storage } from "./storage";
import { db } from "./db";
import { insertModelViewSchema, insertAnalyticsEventSchema, models, modelViews, analyticsEvents } from "@shared/schema";
import { eq, and, count, sum, avg, sql, desc, between, lte, gte } from "drizzle-orm";
import { UAParser } from "ua-parser-js";
import { log } from "./vite";

interface AnalyticsRouteHandlers {
  recordModelView(req: Request, res: Response): Promise<void>;
  recordAnalyticsEvent(req: Request, res: Response): Promise<void>;
  getCreatorAnalytics(req: Request, res: Response): Promise<void>;
  recordModelDownload(req: Request, res: Response): Promise<void>;
  getModelAnalytics(req: Request, res: Response): Promise<void>;
}

function parseUserAgent(userAgent: string | undefined): { deviceType: string; browser: string; os: string } {
  if (!userAgent) {
    return { deviceType: "unknown", browser: "unknown", os: "unknown" };
  }

  const parser = new UAParser(userAgent);
  const result = parser.getResult();
  
  let deviceType = "desktop";
  if (result.device.type) {
    deviceType = result.device.type;
  } else if (result.os.name?.toLowerCase().includes("android") || result.os.name?.toLowerCase().includes("ios")) {
    deviceType = "mobile";
  }

  return {
    deviceType,
    browser: result.browser.name || "unknown",
    os: result.os.name || "unknown",
  };
}

// Helper to generate date ranges for analytics
function generateDateRanges(timeRange: "daily" | "monthly" | "yearly", startDate?: Date, endDate?: Date) {
  const now = new Date();
  const end = endDate || now;
  let start: Date;

  switch (timeRange) {
    case "daily":
      // Last 30 days
      start = startDate || new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30);
      break;
    case "monthly":
      // Last 12 months
      start = startDate || new Date(now.getFullYear() - 1, now.getMonth(), 1);
      break;
    case "yearly":
      // Last 5 years
      start = startDate || new Date(now.getFullYear() - 5, 0, 1);
      break;
  }

  return { start, end };
}

export class AnalyticsController implements AnalyticsRouteHandlers {
  // Record a model view
  async recordModelView(req: Request, res: Response): Promise<void> {
    try {
      if (!req.isAuthenticated() && !req.body.modelId) {
        res.status(401).json({ message: "Unauthorized or missing model ID" });
        return;
      }

      const modelId = parseInt(req.body.modelId);
      const userId = req.user?.id;
      
      // Parse user agent for device info
      const { deviceType, browser, os } = parseUserAgent(req.headers["user-agent"]);
      
      // Get country from IP (simplified - in production use a GeoIP service)
      const ip = req.ip || req.headers["x-forwarded-for"] || "unknown";
      const countryCode = "US"; // Placeholder - would determine from IP
      
      // Get referrer
      const referrer = req.headers.referer || "direct";
      
      // Validate the model view data
      const validatedData = insertModelViewSchema.parse({
        modelId,
        userId: userId || undefined,
        ipAddress: ip,
        userAgent: req.headers["user-agent"],
        deviceType,
        countryCode,
        referrer,
      });

      // Insert the view record
      await db.insert(modelViews).values(validatedData);
      
      // Increment the view count on the model
      await db.update(models)
        .set({ viewsCount: sql`${models.viewsCount} + 1` })
        .where(eq(models.id, modelId));

      res.status(200).json({ success: true });
    } catch (error) {
      log(`Error recording model view: ${error}`, "analytics");
      res.status(500).json({ message: "Error recording view" });
    }
  }

  // Record an analytics event
  async recordAnalyticsEvent(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      const { modelId, eventType, eventData } = req.body;
      
      if (!modelId || !eventType) {
        res.status(400).json({ message: "Missing required fields" });
        return;
      }

      // Parse user agent for device info
      const { deviceType } = parseUserAgent(req.headers["user-agent"]);
      
      // Get country from IP (simplified - in production use a GeoIP service)
      const ip = req.ip || req.headers["x-forwarded-for"] || "unknown";
      const countryCode = "US"; // Placeholder
      
      // Validate the event data
      const validatedData = insertAnalyticsEventSchema.parse({
        modelId,
        userId: userId || undefined,
        eventType,
        eventData: eventData || {},
        ipAddress: ip,
        userAgent: req.headers["user-agent"],
        deviceType,
        countryCode,
      });

      // Insert the event record
      await db.insert(analyticsEvents).values(validatedData);

      res.status(200).json({ success: true });
    } catch (error) {
      log(`Error recording analytics event: ${error}`, "analytics");
      res.status(500).json({ message: "Error recording event" });
    }
  }

  // Record a model download event
  async recordModelDownload(req: Request, res: Response): Promise<void> {
    try {
      if (!req.isAuthenticated()) {
        res.status(401).json({ message: "Unauthorized" });
        return;
      }

      const userId = req.user.id;
      const { modelId } = req.body;
      
      if (!modelId) {
        res.status(400).json({ message: "Missing model ID" });
        return;
      }

      // Record the download event
      await this.recordAnalyticsEvent({
        ...req,
        body: {
          modelId,
          eventType: "download",
          eventData: { userId }
        }
      } as Request, res);
      
      // Increment the download count on the model
      await db.update(models)
        .set({ downloadsCount: sql`${models.downloadsCount} + 1` })
        .where(eq(models.id, modelId));

      // Update conversion rate
      const model = await storage.getModel(modelId);
      if (model && model.viewsCount && model.viewsCount > 0) {
        const conversionRate = (model.downloadsCount / model.viewsCount) * 100;
        await db.update(models)
          .set({ conversionRate })
          .where(eq(models.id, modelId));
      }

      res.status(200).json({ success: true });
    } catch (error) {
      log(`Error recording model download: ${error}`, "analytics");
      res.status(500).json({ message: "Error recording download" });
    }
  }

  // Get analytics for a specific model
  async getModelAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const modelId = parseInt(req.params.modelId);
      const { timeRange = "monthly" } = req.query;
      
      if (!modelId) {
        res.status(400).json({ message: "Missing model ID" });
        return;
      }

      // First, check if the user is authorized to view this model's analytics
      const model = await storage.getModel(modelId);
      if (!model) {
        res.status(404).json({ message: "Model not found" });
        return;
      }

      // Only the creator can view their model analytics
      if (!req.isAuthenticated() || req.user.id !== model.userId) {
        res.status(403).json({ message: "Not authorized to view this model's analytics" });
        return;
      }

      // Get date ranges for the query
      const { start, end } = generateDateRanges(timeRange as any);

      // Get the model's analytics data
      const analyticsData = await this.getAnalyticsForModel(modelId, timeRange as any, start, end);

      res.status(200).json(analyticsData);
    } catch (error) {
      log(`Error getting model analytics: ${error}`, "analytics");
      res.status(500).json({ message: "Error retrieving analytics" });
    }
  }

  // Get analytics for a creator
  async getCreatorAnalytics(req: Request, res: Response): Promise<void> {
    try {
      if (!req.isAuthenticated()) {
        res.status(401).json({ message: "Unauthorized" });
        return;
      }

      const userId = req.user.id;
      const { timeRange = "monthly" } = req.query;

      // Get all models by this creator
      const creatorModels = await storage.getModelsByUserId(userId);
      
      if (!creatorModels.length) {
        res.status(200).json({
          revenue: { daily: [], monthly: [], yearly: [] },
          downloads: { daily: [], monthly: [], yearly: [] },
          views: { daily: [], monthly: [], yearly: [] },
          demographics: {
            ageGroups: [],
            countries: [],
            devices: []
          },
          populiarModels: {
            byDownloads: [],
            byRevenue: [],
            byViews: []
          },
          totalStats: {
            totalRevenue: 0,
            totalDownloads: 0,
            totalViews: 0,
            totalModels: 0,
            averageRating: 0
          }
        });
        return;
      }

      // Get date ranges for the query
      const { start, end } = generateDateRanges(timeRange as any);

      // Get the total stats for top level metrics
      const modelIds = creatorModels.map(model => model.id);
      const totalStats = await this.getTotalStats(modelIds);

      // Get top models by different metrics
      const topModels = await this.getTopModels(modelIds);

      // Get time-series data for charts
      const timeSeriesData = await this.getTimeSeriesData(modelIds, timeRange as any, start, end);

      // Get demographic data
      const demographics = await this.getDemographicData(modelIds);

      // Combine all the analytics data
      const analyticsData = {
        revenue: timeSeriesData.revenue,
        downloads: timeSeriesData.downloads,
        views: timeSeriesData.views,
        demographics,
        populiarModels: topModels,
        totalStats: {
          ...totalStats,
          totalModels: creatorModels.length
        }
      };

      res.status(200).json(analyticsData);
    } catch (error) {
      log(`Error getting creator analytics: ${error}`, "analytics");
      res.status(500).json({ message: "Error retrieving analytics" });
    }
  }

  // Helper method to get analytics for a specific model
  private async getAnalyticsForModel(modelId: number, timeRange: "daily" | "monthly" | "yearly", startDate: Date, endDate: Date) {
    // Get model details
    const model = await storage.getModel(modelId);
    
    if (!model) {
      throw new Error("Model not found");
    }

    // Get time-series data for charts
    const timeSeriesData = await this.getTimeSeriesData([modelId], timeRange, startDate, endDate);

    // Get demographic data
    const demographics = await this.getDemographicData([modelId]);

    // Get total stats for this model
    const totalStats = {
      totalRevenue: model.totalRevenue || 0,
      totalDownloads: model.downloadsCount || 0,
      totalViews: model.viewsCount || 0,
      averageRating: model.averageRating || 0,
      totalModels: 1
    };

    return {
      model,
      revenue: timeSeriesData.revenue,
      downloads: timeSeriesData.downloads,
      views: timeSeriesData.views,
      demographics,
      totalStats
    };
  }

  // Helper method to get total stats across models
  private async getTotalStats(modelIds: number[]) {
    const result = await db
      .select({
        totalRevenue: sum(models.totalRevenue),
        totalDownloads: sum(models.downloadsCount),
        totalViews: sum(models.viewsCount),
        averageRating: avg(models.averageRating),
      })
      .from(models)
      .where(
        sql`${models.id} IN (${modelIds.join(',')})`
      );

    // Extract values or use defaults
    const stats = result[0] || {};
    
    return {
      totalRevenue: Number(stats.totalRevenue || 0),
      totalDownloads: Number(stats.totalDownloads || 0),
      totalViews: Number(stats.totalViews || 0),
      averageRating: Number(stats.averageRating || 0)
    };
  }

  // Helper method to get top models by different metrics
  private async getTopModels(modelIds: number[]) {
    // By downloads
    const byDownloads = await db
      .select()
      .from(models)
      .where(
        sql`${models.id} IN (${modelIds.join(',')})`
      )
      .orderBy(desc(models.downloadsCount))
      .limit(5);
    
    // By revenue
    const byRevenue = await db
      .select()
      .from(models)
      .where(
        sql`${models.id} IN (${modelIds.join(',')})`
      )
      .orderBy(desc(models.totalRevenue))
      .limit(5);
    
    // By views
    const byViews = await db
      .select()
      .from(models)
      .where(
        sql`${models.id} IN (${modelIds.join(',')})`
      )
      .orderBy(desc(models.viewsCount))
      .limit(5);
    
    return {
      byDownloads,
      byRevenue,
      byViews
    };
  }

  // Helper method to get time-series data for charts
  private async getTimeSeriesData(
    modelIds: number[],
    timeRange: "daily" | "monthly" | "yearly",
    startDate: Date,
    endDate: Date
  ) {
    // Format SQL date parts based on time range
    let dateFormat: string;
    let groupBy: string;
    
    switch (timeRange) {
      case "daily":
        dateFormat = "YYYY-MM-DD";
        groupBy = "day";
        break;
      case "monthly":
        dateFormat = "YYYY-MM";
        groupBy = "month";
        break;
      case "yearly":
        dateFormat = "YYYY";
        groupBy = "year";
        break;
    }

    // For demonstration purposes, we'll generate dummy data
    // In a real implementation, this would query the database for real data
    const generateDummyTimeSeries = (
      timeRange: "daily" | "monthly" | "yearly", 
      startDate: Date, 
      endDate: Date
    ) => {
      const result = {
        daily: [] as { date: string; count: number; amount: number }[],
        monthly: [] as { month: string; count: number; amount: number }[],
        yearly: [] as { year: string; count: number; amount: number }[]
      };
      
      const currentDate = new Date(startDate);
      
      while (currentDate <= endDate) {
        let key: string;
        let entry: { [key: string]: string | number };
        
        switch (timeRange) {
          case "daily":
            key = currentDate.toISOString().split('T')[0]; // YYYY-MM-DD
            entry = { 
              date: key, 
              count: Math.floor(Math.random() * 100),
              amount: Math.floor(Math.random() * 5000) / 100
            };
            result.daily.push(entry as any);
            currentDate.setDate(currentDate.getDate() + 1);
            break;
            
          case "monthly":
            key = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
            entry = { 
              month: key, 
              count: Math.floor(Math.random() * 500),
              amount: Math.floor(Math.random() * 20000) / 100
            };
            result.monthly.push(entry as any);
            currentDate.setMonth(currentDate.getMonth() + 1);
            break;
            
          case "yearly":
            key = `${currentDate.getFullYear()}`;
            entry = { 
              year: key, 
              count: Math.floor(Math.random() * 2000),
              amount: Math.floor(Math.random() * 100000) / 100
            };
            result.yearly.push(entry as any);
            currentDate.setFullYear(currentDate.getFullYear() + 1);
            break;
        }
      }
      
      return result;
    };

    // Generate dummy data for each metric
    const dummyData = generateDummyTimeSeries(timeRange, startDate, endDate);
    
    return {
      // Revenue data
      revenue: {
        daily: dummyData.daily.map(d => ({ date: d.date, amount: d.amount })),
        monthly: dummyData.monthly.map(d => ({ month: d.month, amount: d.amount })),
        yearly: dummyData.yearly.map(d => ({ year: d.year, amount: d.amount }))
      },
      
      // Downloads data
      downloads: {
        daily: dummyData.daily.map(d => ({ date: d.date, count: d.count })),
        monthly: dummyData.monthly.map(d => ({ month: d.month, count: d.count })),
        yearly: dummyData.yearly.map(d => ({ year: d.year, count: d.count }))
      },
      
      // Views data (slightly higher than downloads)
      views: {
        daily: dummyData.daily.map(d => ({ 
          date: d.date, 
          count: Math.floor(d.count * (1.5 + Math.random()))
        })),
        monthly: dummyData.monthly.map(d => ({ 
          month: d.month, 
          count: Math.floor(d.count * (1.5 + Math.random()))
        })),
        yearly: dummyData.yearly.map(d => ({ 
          year: d.year, 
          count: Math.floor(d.count * (1.5 + Math.random()))
        }))
      }
    };
  }

  // Helper method to get demographic data
  private async getDemographicData(modelIds: number[]) {
    // In a real implementation, this would query the database for actual geographic and demographic data
    // For now, we'll return dummy data
    
    return {
      ageGroups: [
        { name: "18-24", value: 30 },
        { name: "25-34", value: 40 },
        { name: "35-44", value: 15 },
        { name: "45-54", value: 10 },
        { name: "55+", value: 5 }
      ],
      countries: [
        { name: "United States", value: 35 },
        { name: "Germany", value: 18 },
        { name: "United Kingdom", value: 15 },
        { name: "Canada", value: 12 },
        { name: "Australia", value: 8 },
        { name: "Other", value: 12 }
      ],
      devices: [
        { name: "Desktop", value: 65 },
        { name: "Mobile", value: 25 },
        { name: "Tablet", value: 10 }
      ]
    };
  }
}

// Create analytics controller instance
export const analyticsController = new AnalyticsController();