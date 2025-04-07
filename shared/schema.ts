import { pgTable, text, serial, integer, boolean, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  fullName: text("full_name"),
  bio: text("bio"),
  avatarUrl: text("avatar_url"),
  isCreator: boolean("is_creator").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  email: true,
  fullName: true,
});

// 3D Models table
export const models = pgTable("models", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description"),
  price: integer("price").notNull(), // Price in cents
  previewImageUrl: text("preview_image_url"),
  modelFileUrl: text("model_file_url"),
  fileFormat: text("file_format"),
  category: text("category"),
  tags: text("tags").array(),
  isFeatured: boolean("is_featured").default(false),
  downloadsCount: integer("downloads_count").default(0),
  likesCount: integer("likes_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertModelSchema = createInsertSchema(models).pick({
  userId: true,
  title: true,
  description: true,
  price: true,
  previewImageUrl: true,
  modelFileUrl: true,
  fileFormat: true,
  category: true,
  tags: true,
});

// Shops table
export const shops = pgTable("shops", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id).unique(),
  name: text("name").notNull(),
  description: text("description"),
  bannerImageUrl: text("banner_image_url"),
  subscriptionTiers: json("subscription_tiers"),
  followersCount: integer("followers_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertShopSchema = createInsertSchema(shops).pick({
  userId: true,
  name: true,
  description: true,
  bannerImageUrl: true,
  subscriptionTiers: true,
});

// Follows table (for user following shops)
export const follows = pgTable("follows", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  shopId: integer("shop_id").notNull().references(() => shops.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertFollowSchema = createInsertSchema(follows).pick({
  userId: true,
  shopId: true,
});

// Favorites table (for users liking models)
export const favorites = pgTable("favorites", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  modelId: integer("model_id").notNull().references(() => models.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertFavoriteSchema = createInsertSchema(favorites).pick({
  userId: true,
  modelId: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Model = typeof models.$inferSelect;
export type InsertModel = z.infer<typeof insertModelSchema>;

export type Shop = typeof shops.$inferSelect;
export type InsertShop = z.infer<typeof insertShopSchema>;

export type Follow = typeof follows.$inferSelect;
export type InsertFollow = z.infer<typeof insertFollowSchema>;

export type Favorite = typeof favorites.$inferSelect;
export type InsertFavorite = z.infer<typeof insertFavoriteSchema>;
