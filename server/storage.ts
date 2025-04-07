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
  modelVersions, ModelVersion, InsertModelVersion,
  purchases, Purchase, InsertPurchase
} from "@shared/schema";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { db } from "./db";
import { eq, and, like, desc, sql, or, ilike } from "drizzle-orm";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

// Define model filter types
export type ModelFilters = {
  category?: string,
  priceRange?: [number, number],
  priceType?: 'free' | 'paid' | 'subscriber',
  fileType?: string,
  printerType?: string,
  page?: number,
  limit?: number
};

export type SearchResult = {
  models: Model[],
  total: number
};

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
  getTrendingModels(limit?: number): Promise<Model[]>;
  getRecentModels(limit?: number): Promise<Model[]>;
  getStaffPickModels(limit?: number): Promise<Model[]>;
  getRecommendedModels(userId: number, limit?: number): Promise<Model[]>;
  searchModels(searchTerm?: string, filters?: ModelFilters): Promise<SearchResult>;
  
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
  
  // Purchase methods
  createPurchase(purchase: InsertPurchase): Promise<Purchase>;
  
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
  
  async getTrendingModels(limit = 8): Promise<Model[]> {
    return await db.select().from(models)
      .where(eq(models.isArchived, false))
      .orderBy(desc(models.downloadsCount))
      .limit(limit);
  }
  
  async getRecentModels(limit = 8): Promise<Model[]> {
    return await db.select().from(models)
      .where(eq(models.isArchived, false))
      .orderBy(desc(models.createdAt))
      .limit(limit);
  }
  
  async getStaffPickModels(limit = 8): Promise<Model[]> {
    // Implement staff picks as a special category
    return await db.select().from(models)
      .where(and(
        eq(models.category, 'staff-pick'),
        eq(models.isArchived, false)
      ))
      .orderBy(desc(models.createdAt))
      .limit(limit);
  }
  
  async getRecommendedModels(userId: number, limit = 8): Promise<Model[]> {
    // Get user's favorites to determine interests
    const userFavorites = await db.select().from(favorites)
      .where(eq(favorites.userId, userId));
    
    if (userFavorites.length === 0) {
      // If user has no favorites, return trending models
      return this.getTrendingModels(limit);
    }
    
    // Get the model IDs the user has favorited
    const favoriteModelIds = userFavorites.map(fav => fav.modelId);
    
    // Get categories and tags from user's favorite models
    const favModels = await db.select().from(models)
      .where(
        and(
          sql`${models.id} IN (${favoriteModelIds.join(',')})`,
          eq(models.isArchived, false)
        )
      );
    
    // Extract categories and tags
    const categories = [...new Set(favModels.map(m => m.category).filter(Boolean))];
    const allTags = favModels.flatMap(m => m.tags || []);
    const tags = [...new Set(allTags)];
    
    // Find similar models
    return await db.select().from(models)
      .where(
        and(
          sql`${models.id} NOT IN (${favoriteModelIds.join(',')})`,
          or(
            categories.length > 0 ? sql`${models.category} IN (${categories.join(',')})` : sql`1=1`,
            tags.length > 0 ? sql`${models.tags} && ARRAY[${tags.join(',')}]::text[]` : sql`1=1`
          ),
          eq(models.isArchived, false)
        )
      )
      .orderBy(desc(models.createdAt))
      .limit(limit);
  }
  
  async searchModels(
    searchTerm: string = '', 
    filters: ModelFilters = {}
  ): Promise<SearchResult> {
    const {
      category,
      priceRange,
      priceType,
      fileType,
      printerType,
      page = 1,
      limit = 12
    } = filters;
    
    const offset = (page - 1) * limit;
    
    // Start building the where conditions
    let conditions = [eq(models.isArchived, false)];
    
    // Search term
    if (searchTerm && searchTerm.trim() !== '') {
      conditions.push(
        or(
          ilike(models.title, `%${searchTerm}%`),
          ilike(models.description || '', `%${searchTerm}%`),
          sql`${models.tags} && ARRAY[${searchTerm}]::text[]`
        )
      );
    }
    
    // Category filter
    if (category) {
      conditions.push(eq(models.category, category));
    }
    
    // Price range filter
    if (priceRange) {
      const [min, max] = priceRange;
      if (min !== undefined) {
        conditions.push(sql`${models.price} >= ${min}`);
      }
      if (max !== undefined && max > 0) {
        conditions.push(sql`${models.price} <= ${max}`);
      }
    }
    
    // Price type filter
    if (priceType) {
      if (priceType === 'free') {
        conditions.push(eq(models.price, 0));
      } else if (priceType === 'paid') {
        conditions.push(sql`${models.price} > 0`);
      } else if (priceType === 'subscriber') {
        conditions.push(eq(models.visibility, 'subscribers'));
      }
    }
    
    // File type filter
    if (fileType) {
      conditions.push(eq(models.fileFormat, fileType));
    }
    
    // Printer type filter (using tags)
    if (printerType) {
      conditions.push(sql`${models.tags} && ARRAY[${printerType}]::text[]`);
    }
    
    // Build the where clause with all conditions
    const whereClause = and(...conditions);
    
    // Get the total count for pagination
    const countResult = await db.select({ count: sql<number>`count(*)` })
      .from(models)
      .where(whereClause);
    
    const total = countResult[0]?.count || 0;
    
    // Fetch the models with pagination
    const result = await db.select().from(models)
      .where(whereClause)
      .orderBy(desc(models.createdAt))
      .limit(limit)
      .offset(offset);
    
    return {
      models: result,
      total
    };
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
  
  // Purchase methods
  async createPurchase(purchaseData: InsertPurchase): Promise<Purchase> {
    // Create the purchase record
    const result = await db.insert(purchases).values({
      ...purchaseData,
      // These fields are handled by defaultNow() in the schema
    }).returning();
    
    // Update the model's download count
    await db.update(models)
      .set({ 
        downloadsCount: sql`${models.downloadsCount} + 1` 
      })
      .where(eq(models.id, purchaseData.modelId));
    
    return result[0];
  }
}

export const storage = new DatabaseStorage();
