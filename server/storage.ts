import { 
  users, User, InsertUser, 
  models, Model, InsertModel,
  shops, Shop, InsertShop,
  follows, Follow, InsertFollow,
  favorites, Favorite, InsertFavorite,
  comments, Comment, InsertComment,
  messages, Message, InsertMessage,
  notifications, Notification, InsertNotification,
  tips, Tip, InsertTip,
  subscriptions, Subscription, InsertSubscription,
  subscriptionPlans, SubscriptionPlan, InsertSubscriptionPlan,
  shopPosts, ShopPost, InsertShopPost,
  modelVersions, ModelVersion, InsertModelVersion
} from "@shared/schema";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { db } from "./db";
import { eq, and, like, desc, sql, or, ilike } from "drizzle-orm";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

// Define the storage interface
export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, userData: Partial<User>): Promise<User | undefined>;
  
  // Model methods
  createModel(model: InsertModel): Promise<Model>;
  getModel(id: number): Promise<Model | undefined>;
  getModelsByUserId(userId: number): Promise<Model[]>;
  getFeaturedModels(limit?: number): Promise<Model[]>;
  searchModels(searchTerm: string): Promise<Model[]>;
  
  // Shop methods
  createShop(shop: InsertShop): Promise<Shop>;
  getShop(id: number): Promise<Shop | undefined>;
  getShopByUserId(userId: number): Promise<Shop | undefined>;
  getAllShops(): Promise<Shop[]>;
  
  // Follow methods
  createFollow(follow: InsertFollow): Promise<Follow>;
  removeFollow(userId: number, shopId: number): Promise<boolean>;
  isFollowing(userId: number, shopId: number): Promise<boolean>;
  
  // Favorite methods
  createFavorite(favorite: InsertFavorite): Promise<Favorite>;
  removeFavorite(userId: number, modelId: number): Promise<boolean>;
  isFavorite(userId: number, modelId: number): Promise<boolean>;
  
  // Stripe methods
  updateStripeCustomerId(userId: number, customerId: string): Promise<User>;
  updateUserStripeInfo(userId: number, stripeInfo: { customerId: string, subscriptionId: string }): Promise<User>;
  
  // Session store
  sessionStore: any;
}

// Implement the storage interface with PostgreSQL database
export class DatabaseStorage implements IStorage {
  sessionStore: any;
  
  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }
  
  // User methods
  async getUser(id: number): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }
  
  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username));
    return result[0];
  }
  
  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email));
    return result[0];
  }
  
  async createUser(userData: InsertUser): Promise<User> {
    const now = new Date();
    const result = await db.insert(users).values({
      ...userData,
      isCreator: false,
      createdAt: now,
      updatedAt: now
    }).returning();
    return result[0];
  }
  
  async updateUser(id: number, userData: Partial<User>): Promise<User | undefined> {
    const now = new Date();
    const result = await db.update(users)
      .set({
        ...userData,
        updatedAt: now
      })
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }
  
  async updateStripeCustomerId(userId: number, customerId: string): Promise<User> {
    const now = new Date();
    const result = await db.update(users)
      .set({
        stripeCustomerId: customerId,
        updatedAt: now
      })
      .where(eq(users.id, userId))
      .returning();
    return result[0];
  }
  
  async updateUserStripeInfo(userId: number, stripeInfo: { customerId: string, subscriptionId: string }): Promise<User> {
    const now = new Date();
    const result = await db.update(users)
      .set({
        stripeCustomerId: stripeInfo.customerId,
        stripeSubscriptionId: stripeInfo.subscriptionId,
        updatedAt: now
      })
      .where(eq(users.id, userId))
      .returning();
    return result[0];
  }
  
  // Model methods
  async createModel(modelData: InsertModel): Promise<Model> {
    const now = new Date();
    const result = await db.insert(models).values({
      ...modelData,
      isFeatured: false,
      downloadsCount: 0,
      likesCount: 0,
      isArchived: false,
      createdAt: now,
      updatedAt: now
    }).returning();
    return result[0];
  }
  
  async getModel(id: number): Promise<Model | undefined> {
    const result = await db.select().from(models).where(eq(models.id, id));
    return result[0];
  }
  
  async getModelsByUserId(userId: number): Promise<Model[]> {
    return await db.select().from(models)
      .where(and(
        eq(models.userId, userId),
        eq(models.isArchived, false)
      ))
      .orderBy(desc(models.createdAt));
  }
  
  async getFeaturedModels(limit = 8): Promise<Model[]> {
    return await db.select().from(models)
      .where(and(
        eq(models.isFeatured, true),
        eq(models.isArchived, false)
      ))
      .orderBy(desc(models.createdAt))
      .limit(limit);
  }
  
  async searchModels(searchTerm: string): Promise<Model[]> {
    return await db.select().from(models)
      .where(and(
        or(
          ilike(models.title, `%${searchTerm}%`),
          ilike(models.description || '', `%${searchTerm}%`),
          sql`${models.tags} && ARRAY[${searchTerm}]::text[]`
        ),
        eq(models.isArchived, false)
      ))
      .orderBy(desc(models.createdAt));
  }
  
  // Shop methods
  async createShop(shopData: InsertShop): Promise<Shop> {
    const now = new Date();
    const result = await db.insert(shops).values({
      ...shopData,
      followersCount: 0,
      createdAt: now,
      updatedAt: now
    }).returning();
    return result[0];
  }
  
  async getShop(id: number): Promise<Shop | undefined> {
    const result = await db.select().from(shops).where(eq(shops.id, id));
    return result[0];
  }
  
  async getShopByUserId(userId: number): Promise<Shop | undefined> {
    const result = await db.select().from(shops).where(eq(shops.userId, userId));
    return result[0];
  }
  
  async getAllShops(): Promise<Shop[]> {
    return await db.select().from(shops).orderBy(desc(shops.createdAt));
  }
  
  // Follow methods
  async createFollow(followData: InsertFollow): Promise<Follow> {
    // First create the follow record
    const now = new Date();
    const result = await db.insert(follows).values({
      ...followData,
      createdAt: now
    }).returning();
    
    // Then update the shop followers count
    await db.update(shops)
      .set({ 
        followersCount: sql`${shops.followersCount} + 1` 
      })
      .where(eq(shops.id, followData.shopId));
    
    return result[0];
  }
  
  async removeFollow(userId: number, shopId: number): Promise<boolean> {
    // Find the follow record first
    const existingFollow = await db.select().from(follows)
      .where(and(
        eq(follows.userId, userId),
        eq(follows.shopId, shopId)
      ));
    
    if (existingFollow.length === 0) return false;
    
    // Remove the follow record
    await db.delete(follows)
      .where(and(
        eq(follows.userId, userId),
        eq(follows.shopId, shopId)
      ));
    
    // Update the shop followers count
    await db.update(shops)
      .set({ 
        followersCount: sql`GREATEST(0, ${shops.followersCount} - 1)` 
      })
      .where(eq(shops.id, shopId));
    
    return true;
  }
  
  async isFollowing(userId: number, shopId: number): Promise<boolean> {
    const result = await db.select().from(follows)
      .where(and(
        eq(follows.userId, userId),
        eq(follows.shopId, shopId)
      ));
    return result.length > 0;
  }
  
  // Favorite methods
  async createFavorite(favoriteData: InsertFavorite): Promise<Favorite> {
    // First create the favorite record
    const now = new Date();
    const result = await db.insert(favorites).values({
      ...favoriteData,
      createdAt: now
    }).returning();
    
    // Then update the model likes count
    await db.update(models)
      .set({ 
        likesCount: sql`${models.likesCount} + 1` 
      })
      .where(eq(models.id, favoriteData.modelId));
    
    return result[0];
  }
  
  async removeFavorite(userId: number, modelId: number): Promise<boolean> {
    // Find the favorite record first
    const existingFavorite = await db.select().from(favorites)
      .where(and(
        eq(favorites.userId, userId),
        eq(favorites.modelId, modelId)
      ));
    
    if (existingFavorite.length === 0) return false;
    
    // Remove the favorite record
    await db.delete(favorites)
      .where(and(
        eq(favorites.userId, userId),
        eq(favorites.modelId, modelId)
      ));
    
    // Update the model likes count
    await db.update(models)
      .set({ 
        likesCount: sql`GREATEST(0, ${models.likesCount} - 1)` 
      })
      .where(eq(models.id, modelId));
    
    return true;
  }
  
  async isFavorite(userId: number, modelId: number): Promise<boolean> {
    const result = await db.select().from(favorites)
      .where(and(
        eq(favorites.userId, userId),
        eq(favorites.modelId, modelId)
      ));
    return result.length > 0;
  }
}

export const storage = new DatabaseStorage();
