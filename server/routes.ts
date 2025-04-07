import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { insertModelSchema, insertShopSchema, insertFollowSchema, insertFavoriteSchema } from "@shared/schema";
import { z } from "zod";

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

  app.get("/api/models/search", async (req, res) => {
    try {
      const searchTerm = req.query.q as string || "";
      const models = await storage.searchModels(searchTerm);
      res.json(models);
    } catch (error) {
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

  const httpServer = createServer(app);
  return httpServer;
}
