import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { insertModelSchema, insertShopSchema, insertFollowSchema, insertFavoriteSchema, insertPurchaseSchema } from "@shared/schema";
import { z } from "zod";
import { analyticsController } from "./analytics";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication routes
  setupAuth(app);

  // Models routes
  app.get("/api/models/featured", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 8;
      const models = await storage.getFeaturedModels(limit);
      res.json(models);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch featured models" });
    }
  });

  app.get("/api/models/trending", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 8;
      const models = await storage.getTrendingModels(limit);
      res.json(models);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch trending models" });
    }
  });

  app.get("/api/models/recent", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 8;
      const models = await storage.getRecentModels(limit);
      res.json(models);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch recent models" });
    }
  });

  app.get("/api/models/staff-picks", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 8;
      const models = await storage.getStaffPickModels(limit);
      res.json(models);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch staff pick models" });
    }
  });

  app.get("/api/models/recommended", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Authentication required" });
      }
      
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 8;
      const models = await storage.getRecommendedModels(req.user.id, limit);
      res.json(models);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch recommended models" });
    }
  });

  app.get("/api/models/search", async (req, res) => {
    try {
      const {
        q,
        category,
        minPrice,
        maxPrice,
        priceType,
        fileType,
        printerType,
        page,
        limit
      } = req.query;
      
      // Build filters object
      const filters: any = {};
      
      if (category) filters.category = category as string;
      
      if (minPrice !== undefined || maxPrice !== undefined) {
        filters.priceRange = [
          minPrice ? parseInt(minPrice as string) : undefined,
          maxPrice ? parseInt(maxPrice as string) : undefined
        ];
      }
      
      if (priceType) {
        const type = priceType as string;
        if (['free', 'paid', 'subscriber'].includes(type)) {
          filters.priceType = type as 'free' | 'paid' | 'subscriber';
        }
      }
      
      if (fileType) filters.fileType = fileType as string;
      if (printerType) filters.printerType = printerType as string;
      if (page) filters.page = parseInt(page as string);
      if (limit) filters.limit = parseInt(limit as string);
      
      const result = await storage.searchModels(q as string || "", filters);
      res.json(result);
    } catch (error) {
      console.error("Search error:", error);
      res.status(500).json({ message: "Failed to search models" });
    }
  });

  app.get("/api/models/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const model = await storage.getModel(id);
      
      if (!model) {
        return res.status(404).json({ message: "Model not found" });
      }
      
      res.json(model);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch model" });
    }
  });

  app.post("/api/models", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      const validatedData = insertModelSchema.parse({
        ...req.body,
        userId: req.user.id
      });
      
      const model = await storage.createModel(validatedData);
      res.status(201).json(model);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid model data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create model" });
    }
  });

  // User's models
  app.get("/api/users/:userId/models", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const models = await storage.getModelsByUserId(userId);
      res.json(models);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user models" });
    }
  });

  // Shops routes
  app.get("/api/shops", async (req, res) => {
    try {
      const shops = await storage.getAllShops();
      res.json(shops);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch shops" });
    }
  });

  app.get("/api/shops/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const shop = await storage.getShop(id);
      
      if (!shop) {
        return res.status(404).json({ message: "Shop not found" });
      }
      
      res.json(shop);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch shop" });
    }
  });

  app.post("/api/shops", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      // Check if user already has a shop
      const existingShop = await storage.getShopByUserId(req.user.id);
      if (existingShop) {
        return res.status(400).json({ message: "User already has a shop" });
      }
      
      const validatedData = insertShopSchema.parse({
        ...req.body,
        userId: req.user.id
      });
      
      const shop = await storage.createShop(validatedData);
      
      // Update user to be a creator
      await storage.updateUser(req.user.id, { isCreator: true });
      
      res.status(201).json(shop);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid shop data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create shop" });
    }
  });

  // Follow routes
  app.post("/api/follows", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      const validatedData = insertFollowSchema.parse({
        ...req.body,
        userId: req.user.id
      });
      
      // Check if already following
      const isFollowing = await storage.isFollowing(req.user.id, validatedData.shopId);
      if (isFollowing) {
        return res.status(400).json({ message: "Already following this shop" });
      }
      
      const follow = await storage.createFollow(validatedData);
      res.status(201).json(follow);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid follow data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to follow shop" });
    }
  });

  app.delete("/api/follows/:shopId", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      const shopId = parseInt(req.params.shopId);
      const success = await storage.removeFollow(req.user.id, shopId);
      
      if (!success) {
        return res.status(404).json({ message: "Not following this shop" });
      }
      
      res.status(200).json({ message: "Successfully unfollowed" });
    } catch (error) {
      res.status(500).json({ message: "Failed to unfollow shop" });
    }
  });

  // Favorite routes
  app.post("/api/favorites", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      const validatedData = insertFavoriteSchema.parse({
        ...req.body,
        userId: req.user.id
      });
      
      // Check if already favorited
      const isFavorite = await storage.isFavorite(req.user.id, validatedData.modelId);
      if (isFavorite) {
        return res.status(400).json({ message: "Already favorited this model" });
      }
      
      const favorite = await storage.createFavorite(validatedData);
      res.status(201).json(favorite);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid favorite data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to favorite model" });
    }
  });

  app.delete("/api/favorites/:modelId", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      const modelId = parseInt(req.params.modelId);
      const success = await storage.removeFavorite(req.user.id, modelId);
      
      if (!success) {
        return res.status(404).json({ message: "Model not favorited" });
      }
      
      res.status(200).json({ message: "Successfully removed favorite" });
    } catch (error) {
      res.status(500).json({ message: "Failed to remove favorite" });
    }
  });

  // Purchase routes
  app.post("/api/purchases", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      const validatedData = insertPurchaseSchema.parse({
        ...req.body,
        userId: req.user.id,
        status: "completed" // Direct purchase without payment processor
      });
      
      // Get the model to check if it's free
      const model = await storage.getModel(validatedData.modelId);
      if (!model) {
        return res.status(404).json({ message: "Model not found" });
      }
      
      // For non-free models, normally we'd verify payment here,
      // but for simplicity we're allowing direct purchase for now
      
      // Create the purchase record
      const purchase = await storage.createPurchase(validatedData);
      
      res.status(201).json(purchase);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid purchase data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to process purchase" });
    }
  });

  // Checkout route for cart items
  app.post("/api/checkout", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      // Validate input format
      const schema = z.object({
        items: z.array(z.object({
          id: z.number(),
          quantity: z.number().min(1)
        }))
      });
      
      const { items } = schema.parse(req.body);
      
      // Handle empty cart
      if (items.length === 0) {
        return res.status(400).json({ 
          message: "Cart is empty",
          success: false
        });
      }
      
      // Get model details for all items
      const modelIds = items.map(item => item.id);
      const modelDetails = [];
      let totalAmount = 0;
      
      // In a real app, this would be a batch query
      for (const id of modelIds) {
        const model = await storage.getModel(id);
        if (!model) {
          return res.status(404).json({ 
            message: `Model with ID ${id} not found`,
            success: false
          });
        }
        
        // Find quantity for this model
        const item = items.find(item => item.id === id);
        const quantity = item ? item.quantity : 1;
        
        modelDetails.push({
          ...model,
          quantity
        });
        
        totalAmount += model.price * quantity;
      }
      
      // Check if all models are free
      const allFreeModels = modelDetails.every(model => model.price === 0);
      
      if (allFreeModels) {
        // Process free models directly
        const purchases = [];
        
        for (const model of modelDetails) {
          const purchase = await storage.createPurchase({
            userId: req.user.id,
            modelId: model.id,
            amount: 0,
            status: "completed",
            licenseType: model.licenseType || "personal",
            licenseAccepted: true
          });
          
          purchases.push(purchase);
        }
        
        return res.json({
          success: true,
          type: "direct",
          purchases
        });
      } else {
        // For paid models, in a real app we'd integrate with Stripe here
        // For now, we'll simulate a successful checkout with a mock checkout URL
        
        // Normally, we'd create a Stripe checkout session
        // const session = await stripe.checkout.sessions.create({...})
        
        return res.json({
          success: true,
          type: "stripe",
          checkoutUrl: '/checkout/confirm', // This would be a Stripe checkout URL in production
          totalAmount
        });
      }
    } catch (error) {
      console.error("Checkout error:", error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Invalid checkout data",
          errors: error.errors,
          success: false 
        });
      }
      
      res.status(500).json({ 
        message: "Failed to process checkout",
        success: false
      });
    }
  });

  // Analytics routes
  app.post("/api/analytics/view", (req, res) => analyticsController.recordModelView(req, res));
  app.post("/api/analytics/event", (req, res) => analyticsController.recordAnalyticsEvent(req, res));
  app.post("/api/analytics/download", (req, res) => analyticsController.recordModelDownload(req, res));
  app.get("/api/analytics/model/:modelId", (req, res) => analyticsController.getModelAnalytics(req, res));
  app.get("/api/analytics/creator", (req, res) => analyticsController.getCreatorAnalytics(req, res));

  const httpServer = createServer(app);
  return httpServer;
}
