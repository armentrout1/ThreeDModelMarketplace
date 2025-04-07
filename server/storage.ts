import { 
  users, User, InsertUser, 
  models, Model, InsertModel,
  shops, Shop, InsertShop,
  follows, Follow, InsertFollow,
  favorites, Favorite, InsertFavorite
} from "@shared/schema";
import session from "express-session";
import createMemoryStore from "memorystore";

const MemoryStore = createMemoryStore(session);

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
  
  // Session store
  sessionStore: session.SessionStore;
}

// Implement the storage interface with in-memory storage
export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private models: Map<number, Model>;
  private shops: Map<number, Shop>;
  private follows: Map<number, Follow>;
  private favorites: Map<number, Favorite>;
  
  sessionStore: session.SessionStore;
  
  private currentUserId: number;
  private currentModelId: number;
  private currentShopId: number;
  private currentFollowId: number;
  private currentFavoriteId: number;
  
  constructor() {
    this.users = new Map();
    this.models = new Map();
    this.shops = new Map();
    this.follows = new Map();
    this.favorites = new Map();
    
    this.currentUserId = 1;
    this.currentModelId = 1;
    this.currentShopId = 1;
    this.currentFollowId = 1;
    this.currentFavoriteId = 1;
    
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000 // 24 hours
    });
    
    // Add some seed data
    this.seedData();
  }
  
  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }
  
  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username.toLowerCase() === username.toLowerCase(),
    );
  }
  
  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email.toLowerCase() === email.toLowerCase(),
    );
  }
  
  async createUser(userData: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const now = new Date();
    const user: User = { 
      ...userData, 
      id, 
      isCreator: false,
      avatarUrl: null,
      bio: null,
      createdAt: now
    };
    this.users.set(id, user);
    return user;
  }
  
  async updateUser(id: number, userData: Partial<User>): Promise<User | undefined> {
    const existingUser = this.users.get(id);
    if (!existingUser) return undefined;
    
    const updatedUser = { ...existingUser, ...userData };
    this.users.set(id, updatedUser);
    return updatedUser;
  }
  
  // Model methods
  async createModel(modelData: InsertModel): Promise<Model> {
    const id = this.currentModelId++;
    const now = new Date();
    const model: Model = {
      ...modelData,
      id,
      isFeatured: false,
      downloadsCount: 0,
      likesCount: 0,
      createdAt: now
    };
    this.models.set(id, model);
    return model;
  }
  
  async getModel(id: number): Promise<Model | undefined> {
    return this.models.get(id);
  }
  
  async getModelsByUserId(userId: number): Promise<Model[]> {
    return Array.from(this.models.values()).filter(
      (model) => model.userId === userId
    );
  }
  
  async getFeaturedModels(limit = 8): Promise<Model[]> {
    const featuredModels = Array.from(this.models.values())
      .filter(model => model.isFeatured)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    
    return featuredModels.slice(0, limit);
  }
  
  async searchModels(searchTerm: string): Promise<Model[]> {
    const term = searchTerm.toLowerCase();
    return Array.from(this.models.values()).filter(model => 
      model.title.toLowerCase().includes(term) || 
      (model.description && model.description.toLowerCase().includes(term)) ||
      (model.tags && model.tags.some(tag => tag.toLowerCase().includes(term)))
    );
  }
  
  // Shop methods
  async createShop(shopData: InsertShop): Promise<Shop> {
    const id = this.currentShopId++;
    const now = new Date();
    const shop: Shop = {
      ...shopData,
      id,
      followersCount: 0,
      createdAt: now
    };
    this.shops.set(id, shop);
    return shop;
  }
  
  async getShop(id: number): Promise<Shop | undefined> {
    return this.shops.get(id);
  }
  
  async getShopByUserId(userId: number): Promise<Shop | undefined> {
    return Array.from(this.shops.values()).find(
      (shop) => shop.userId === userId
    );
  }
  
  async getAllShops(): Promise<Shop[]> {
    return Array.from(this.shops.values());
  }
  
  // Follow methods
  async createFollow(followData: InsertFollow): Promise<Follow> {
    const id = this.currentFollowId++;
    const now = new Date();
    const follow: Follow = {
      ...followData,
      id,
      createdAt: now
    };
    this.follows.set(id, follow);
    
    // Update shop followers count
    const shop = await this.getShop(followData.shopId);
    if (shop) {
      shop.followersCount += 1;
      this.shops.set(shop.id, shop);
    }
    
    return follow;
  }
  
  async removeFollow(userId: number, shopId: number): Promise<boolean> {
    const follow = Array.from(this.follows.values()).find(
      (f) => f.userId === userId && f.shopId === shopId
    );
    
    if (!follow) return false;
    
    this.follows.delete(follow.id);
    
    // Update shop followers count
    const shop = await this.getShop(shopId);
    if (shop) {
      shop.followersCount = Math.max(0, shop.followersCount - 1);
      this.shops.set(shop.id, shop);
    }
    
    return true;
  }
  
  async isFollowing(userId: number, shopId: number): Promise<boolean> {
    return Array.from(this.follows.values()).some(
      (follow) => follow.userId === userId && follow.shopId === shopId
    );
  }
  
  // Favorite methods
  async createFavorite(favoriteData: InsertFavorite): Promise<Favorite> {
    const id = this.currentFavoriteId++;
    const now = new Date();
    const favorite: Favorite = {
      ...favoriteData,
      id,
      createdAt: now
    };
    this.favorites.set(id, favorite);
    
    // Update model likes count
    const model = await this.getModel(favoriteData.modelId);
    if (model) {
      model.likesCount += 1;
      this.models.set(model.id, model);
    }
    
    return favorite;
  }
  
  async removeFavorite(userId: number, modelId: number): Promise<boolean> {
    const favorite = Array.from(this.favorites.values()).find(
      (f) => f.userId === userId && f.modelId === modelId
    );
    
    if (!favorite) return false;
    
    this.favorites.delete(favorite.id);
    
    // Update model likes count
    const model = await this.getModel(modelId);
    if (model) {
      model.likesCount = Math.max(0, model.likesCount - 1);
      this.models.set(model.id, model);
    }
    
    return true;
  }
  
  async isFavorite(userId: number, modelId: number): Promise<boolean> {
    return Array.from(this.favorites.values()).some(
      (favorite) => favorite.userId === userId && favorite.modelId === modelId
    );
  }
  
  // Seed data for demo purposes
  private seedData() {
    // This is just for initial demo data to have something to show
    // In a real app, you'd populate this from a database
  }
}

export const storage = new MemStorage();
