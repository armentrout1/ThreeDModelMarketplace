import { pgTable, text, serial, integer, boolean, timestamp, json, primaryKey, varchar, numeric, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";
import type { InferSelectModel } from "drizzle-orm";

// ================= TABLE DEFINITIONS =================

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
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  email: true,
  fullName: true,
  bio: true,
  avatarUrl: true,
});

// 3D Models table with enhanced features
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
  visibility: text("visibility").notNull().default("public"), // public, private, subscribers
  licenseType: text("license_type").default("personal"), // personal, commercial, exclusive, custom
  licenseText: text("license_text"), // custom license text or terms
  licenseFileUrl: text("license_file_url"), // URL to uploaded license document
  version: text("version").default("1.0.0"),
  isNft: boolean("is_nft").default(false), // Whether this model is tokenized as an NFT
  nftTokenId: text("nft_token_id"), // Token ID if this is an NFT
  nftContractAddress: text("nft_contract_address"), // The smart contract address
  nftBlockchain: text("nft_blockchain"), // ethereum, polygon, etc.
  nftMetadataUrl: text("nft_metadata_url"), // URL to NFT metadata (IPFS)
  nftOwnerWallet: text("nft_owner_wallet"), // Current NFT owner wallet address
  isFeatured: boolean("is_featured").default(false),
  downloadsCount: integer("downloads_count").default(0),
  likesCount: integer("likes_count").default(0),
  viewsCount: integer("views_count").default(0), // Number of times the model page was viewed
  totalRevenue: integer("total_revenue").default(0), // Total revenue in cents
  conversionRate: numeric("conversion_rate", { precision: 5, scale: 2 }), // Percentage of views that convert to downloads
  lastPurchasedAt: timestamp("last_purchased_at"), // Last time the model was purchased
  averageRating: numeric("average_rating", { precision: 3, scale: 1 }).default("0"), // Average rating out of 5
  isArchived: boolean("is_archived").default(false), 
  parentModelId: integer("parent_model_id").references(() => models.id), // For duplicate models
  shopId: integer("shop_id").references(() => shops.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const modelsRelations = relations(models, ({ one, many }) => ({
  user: one(users, {
    fields: [models.userId],
    references: [users.id],
  }),
  shop: one(shops, {
    fields: [models.shopId],
    references: [shops.id],
  }),
  parentModel: one(models, {
    fields: [models.parentModelId],
    references: [models.id],
  }),
  versions: many(modelVersions),
  favorites: many(favorites),
  comments: many(comments),
}));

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
  visibility: true,
  licenseType: true,
  licenseText: true,
  licenseFileUrl: true,
  version: true,
  isNft: true,
  nftTokenId: true,
  nftContractAddress: true,
  nftBlockchain: true,
  nftMetadataUrl: true,
  nftOwnerWallet: true,
  shopId: true,
});

// Model Versions table for versioning
export const modelVersions = pgTable("model_versions", {
  id: serial("id").primaryKey(),
  modelId: integer("model_id").notNull().references(() => models.id),
  version: text("version").notNull(),
  modelFileUrl: text("model_file_url").notNull(),
  previewImageUrl: text("preview_image_url"),
  changes: text("changes"), // Description of changes in this version
  createdAt: timestamp("created_at").defaultNow(),
});

export const modelVersionsRelations = relations(modelVersions, ({ one }) => ({
  model: one(models, {
    fields: [modelVersions.modelId],
    references: [models.id],
  }),
}));

export const insertModelVersionSchema = createInsertSchema(modelVersions).pick({
  modelId: true,
  version: true,
  modelFileUrl: true,
  previewImageUrl: true,
  changes: true,
});

// Shops table with enhanced features
export const shops = pgTable("shops", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id).unique(),
  name: text("name").notNull(),
  description: text("description"),
  bannerImageUrl: text("banner_image_url"),
  avatarUrl: text("avatar_url"),
  themeColor: text("theme_color"),
  socialLinks: json("social_links"), // JSON array of social links
  subscriptionTiers: json("subscription_tiers"), // JSON array of subscription tiers
  stripeAccountId: text("stripe_account_id"), // For payouts
  followersCount: integer("followers_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const shopsRelations = relations(shops, ({ one, many }) => ({
  user: one(users, {
    fields: [shops.userId],
    references: [users.id],
  }),
  models: many(models),
  followers: many(follows),
  posts: many(shopPosts),
  subscriptionPlans: many(subscriptionPlans),
}));

export const insertShopSchema = createInsertSchema(shops).pick({
  userId: true,
  name: true,
  description: true,
  bannerImageUrl: true,
  avatarUrl: true,
  themeColor: true,
  socialLinks: true,
  subscriptionTiers: true,
});

// Shop Posts for activity feed
export const shopPosts = pgTable("shop_posts", {
  id: serial("id").primaryKey(),
  shopId: integer("shop_id").notNull().references(() => shops.id),
  title: text("title").notNull(),
  content: text("content").notNull(),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const shopPostsRelations = relations(shopPosts, ({ one }) => ({
  shop: one(shops, {
    fields: [shopPosts.shopId],
    references: [shops.id],
  }),
}));

export const insertShopPostSchema = createInsertSchema(shopPosts).pick({
  shopId: true,
  title: true,
  content: true,
  imageUrl: true,
});

// Subscription Plans for tiered access
export const subscriptionPlans = pgTable("subscription_plans", {
  id: serial("id").primaryKey(),
  shopId: integer("shop_id").notNull().references(() => shops.id),
  name: text("name").notNull(),
  description: text("description"),
  price: integer("price").notNull(), // Price in cents per month
  stripePriceId: text("stripe_price_id"),
  features: text("features").array(),
  isPopular: boolean("is_popular").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const subscriptionPlansRelations = relations(subscriptionPlans, ({ one, many }) => ({
  shop: one(shops, {
    fields: [subscriptionPlans.shopId],
    references: [shops.id],
  }),
  subscriptions: many(subscriptions),
}));

export const insertSubscriptionPlanSchema = createInsertSchema(subscriptionPlans).pick({
  shopId: true,
  name: true,
  description: true,
  price: true,
  stripePriceId: true,
  features: true,
  isPopular: true,
});

// User Subscriptions to shops
export const subscriptions = pgTable("subscriptions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  planId: integer("plan_id").notNull().references(() => subscriptionPlans.id),
  status: text("status").notNull().default("active"), // active, cancelled, expired
  stripeSubscriptionId: text("stripe_subscription_id"),
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  user: one(users, {
    fields: [subscriptions.userId],
    references: [users.id],
  }),
  plan: one(subscriptionPlans, {
    fields: [subscriptions.planId],
    references: [subscriptionPlans.id],
  }),
}));

export const insertSubscriptionSchema = createInsertSchema(subscriptions).pick({
  userId: true,
  planId: true,
  status: true,
  stripeSubscriptionId: true,
  currentPeriodStart: true,
  currentPeriodEnd: true,
});

// Comments on models
export const comments = pgTable("comments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  modelId: integer("model_id").notNull().references(() => models.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const commentsRelations = relations(comments, ({ one }) => ({
  user: one(users, {
    fields: [comments.userId],
    references: [users.id],
  }),
  model: one(models, {
    fields: [comments.modelId],
    references: [models.id],
  }),
}));

export const insertCommentSchema = createInsertSchema(comments).pick({
  userId: true,
  modelId: true,
  content: true,
});

// Messages between users
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  senderId: integer("sender_id").notNull().references(() => users.id),
  recipientId: integer("recipient_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const messagesRelations = relations(messages, ({ one }) => ({
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
    relationName: "sender",
  }),
  recipient: one(users, {
    fields: [messages.recipientId],
    references: [users.id],
    relationName: "recipient",
  }),
}));

export const insertMessageSchema = createInsertSchema(messages).pick({
  senderId: true,
  recipientId: true,
  content: true,
});

// Follows table (for user following shops)
export const follows = pgTable("follows", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  shopId: integer("shop_id").notNull().references(() => shops.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const followsRelations = relations(follows, ({ one }) => ({
  user: one(users, {
    fields: [follows.userId],
    references: [users.id],
  }),
  shop: one(shops, {
    fields: [follows.shopId],
    references: [shops.id],
  }),
}));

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

export const favoritesRelations = relations(favorites, ({ one }) => ({
  user: one(users, {
    fields: [favorites.userId],
    references: [users.id],
  }),
  model: one(models, {
    fields: [favorites.modelId],
    references: [models.id],
  }),
}));

export const insertFavoriteSchema = createInsertSchema(favorites).pick({
  userId: true,
  modelId: true,
});

// Tips (one-time payments to creators)
export const tips = pgTable("tips", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  shopId: integer("shop_id").notNull().references(() => shops.id),
  amount: integer("amount").notNull(), // Amount in cents
  message: text("message"),
  stripePaymentId: text("stripe_payment_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const tipsRelations = relations(tips, ({ one }) => ({
  user: one(users, {
    fields: [tips.userId],
    references: [users.id],
  }),
  shop: one(shops, {
    fields: [tips.shopId],
    references: [shops.id],
  }),
}));

export const insertTipSchema = createInsertSchema(tips).pick({
  userId: true,
  shopId: true,
  amount: true,
  message: true,
  stripePaymentId: true,
});

// Purchases/Orders
export const purchases = pgTable("purchases", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  modelId: integer("model_id").notNull().references(() => models.id),
  amount: integer("amount").notNull(), // Price in cents
  status: text("status").notNull().default("completed"), // pending, completed, failed, refunded
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  licenseType: text("license_type").notNull(),
  licenseAccepted: boolean("license_accepted").default(false),
  licenseAcceptedAt: timestamp("license_accepted_at"),
  downloadCount: integer("download_count").default(0),
  lastDownloadedAt: timestamp("last_downloaded_at"),
  receiptSent: boolean("receipt_sent").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const purchasesRelations = relations(purchases, ({ one }) => ({
  user: one(users, {
    fields: [purchases.userId],
    references: [users.id],
  }),
  model: one(models, {
    fields: [purchases.modelId],
    references: [models.id],
  }),
}));

export const insertPurchaseSchema = createInsertSchema(purchases).pick({
  userId: true,
  modelId: true,
  amount: true,
  status: true,
  stripePaymentIntentId: true,
  licenseType: true,
  licenseAccepted: true,
});

// Notifications
export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  type: text("type").notNull(), // new_follower, new_subscriber, new_tip, etc.
  content: text("content").notNull(),
  isRead: boolean("is_read").default(false),
  referenceId: integer("reference_id"), // ID of the related entity (if applicable)
  referenceType: text("reference_type"), // Type of the related entity
  createdAt: timestamp("created_at").defaultNow(),
});

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));

export const insertNotificationSchema = createInsertSchema(notifications).pick({
  userId: true,
  type: true,
  content: true,
  referenceId: true,
  referenceType: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

// Model analytics tables
export const modelViews = pgTable("model_views", {
  id: serial("id").primaryKey(),
  modelId: integer("model_id").notNull().references(() => models.id),
  userId: integer("user_id").references(() => users.id),
  viewedAt: timestamp("viewed_at").defaultNow().notNull(),
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: varchar("user_agent", { length: 255 }),
  deviceType: varchar("device_type", { length: 50 }),
  countryCode: varchar("country_code", { length: 2 }),
  referrer: varchar("referrer", { length: 255 }),
});

export const modelViewsRelations = relations(modelViews, ({ one }) => ({
  model: one(models, {
    fields: [modelViews.modelId],
    references: [models.id],
  }),
  user: one(users, {
    fields: [modelViews.userId],
    references: [users.id],
  }),
}));

export const insertModelViewSchema = createInsertSchema(modelViews);
// Update the pick to include only the fields we need
const pickedModelViewSchema = insertModelViewSchema.pick({
  modelId: true,
  userId: true,
  ipAddress: true,
  userAgent: true,
  deviceType: true,
  countryCode: true,
  referrer: true,
});

export const analyticsEvents = pgTable("analytics_events", {
  id: serial("id").primaryKey(),
  modelId: integer("model_id").notNull().references(() => models.id),
  userId: integer("user_id").references(() => users.id),
  eventType: varchar("event_type", { length: 50 }).notNull(),
  eventData: jsonb("event_data"),
  occurredAt: timestamp("occurred_at").defaultNow().notNull(),
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: varchar("user_agent", { length: 255 }),
  deviceType: varchar("device_type", { length: 50 }),
  countryCode: varchar("country_code", { length: 2 }),
});

export const analyticsEventsRelations = relations(analyticsEvents, ({ one }) => ({
  model: one(models, {
    fields: [analyticsEvents.modelId],
    references: [models.id],
  }),
  user: one(users, {
    fields: [analyticsEvents.userId],
    references: [users.id],
  }),
}));

export const insertAnalyticsEventSchema = createInsertSchema(analyticsEvents);
// Update the pick to include only the fields we need
const pickedAnalyticsEventSchema = insertAnalyticsEventSchema.pick({
  modelId: true,
  userId: true,
  eventType: true,
  eventData: true,
  ipAddress: true,
  userAgent: true,
  deviceType: true,
  countryCode: true,
});

export type Model = typeof models.$inferSelect;
export type InsertModel = z.infer<typeof insertModelSchema>;

export type ModelVersion = typeof modelVersions.$inferSelect;
export type InsertModelVersion = z.infer<typeof insertModelVersionSchema>;

export type ModelView = typeof modelViews.$inferSelect;
export type InsertModelView = z.infer<typeof insertModelViewSchema>;

export type AnalyticsEvent = typeof analyticsEvents.$inferSelect;
export type InsertAnalyticsEvent = z.infer<typeof insertAnalyticsEventSchema>;

export type Shop = typeof shops.$inferSelect;
export type InsertShop = z.infer<typeof insertShopSchema>;

export type ShopPost = typeof shopPosts.$inferSelect;
export type InsertShopPost = z.infer<typeof insertShopPostSchema>;

export type SubscriptionPlan = typeof subscriptionPlans.$inferSelect;
export type InsertSubscriptionPlan = z.infer<typeof insertSubscriptionPlanSchema>;

export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = z.infer<typeof insertSubscriptionSchema>;

export type Comment = typeof comments.$inferSelect;
export type InsertComment = z.infer<typeof insertCommentSchema>;

export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

export type Follow = typeof follows.$inferSelect;
export type InsertFollow = z.infer<typeof insertFollowSchema>;

export type Favorite = typeof favorites.$inferSelect;
export type InsertFavorite = z.infer<typeof insertFavoriteSchema>;

export type Tip = typeof tips.$inferSelect;
export type InsertTip = z.infer<typeof insertTipSchema>;

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;

export type Purchase = typeof purchases.$inferSelect;
export type InsertPurchase = z.infer<typeof insertPurchaseSchema>;
