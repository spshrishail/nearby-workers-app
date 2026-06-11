import { pgTable, serial, text, numeric, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  phone: text("phone").notNull().unique(),
  name: text("name").notNull().default(""),
  type: text("type").notNull().default("seeker"),
  category: text("category"),
  bio: text("bio"),
  avatarUrl: text("avatar_url"),
  latitude: numeric("latitude"),
  longitude: numeric("longitude"),
  address: text("address"),
  isVerified: boolean("is_verified").default(false),
  rating: numeric("rating", { precision: 3, scale: 1 }),
  ratingCount: integer("rating_count").default(0),
  experienceYears: integer("experience_years"),
  startingPrice: integer("starting_price"),
  responseTimeMinutes: integer("response_time_minutes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;
