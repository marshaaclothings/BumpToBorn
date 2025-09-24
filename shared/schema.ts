import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const contactSubmissions = pgTable("contact_submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  sessionType: text("session_type").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const portfolioImages = pgTable("portfolio_images", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  category: text("category").notNull(),
  imageUrl: text("image_url").notNull(),
  altText: text("alt_text").notNull(),
  isActive: varchar("is_active").notNull().default('true'),
  sortOrder: varchar("sort_order").notNull().default('0'),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientName: text("client_name").notNull(),
  clientEmail: text("client_email").notNull(),
  clientPhone: text("client_phone").notNull(),
  sessionType: text("session_type").notNull(),
  sessionDate: timestamp("session_date").notNull(),
  sessionTime: text("session_time").notNull(),
  duration: varchar("duration").notNull().default('2'),
  status: text("status").notNull().default('pending'),
  notes: text("notes"),
  location: text("location"),
  price: varchar("price"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const availability = pgTable("availability", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: timestamp("date").notNull(),
  timeSlot: text("time_slot").notNull(),
  isAvailable: varchar("is_available").notNull().default('true'),
  maxBookings: varchar("max_bookings").notNull().default('1'),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertContactSubmissionSchema = createInsertSchema(contactSubmissions).omit({
  id: true,
  createdAt: true,
});

export const insertPortfolioImageSchema = createInsertSchema(portfolioImages).omit({
  id: true,
  createdAt: true,
});

export const updatePortfolioImageSchema = insertPortfolioImageSchema.partial();

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  createdAt: true,
});

export const updateBookingSchema = insertBookingSchema.partial();

export const insertAvailabilitySchema = createInsertSchema(availability).omit({
  id: true,
  createdAt: true,
});

export const updateAvailabilitySchema = insertAvailabilitySchema.partial();

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertContactSubmission = z.infer<typeof insertContactSubmissionSchema>;
export type ContactSubmission = typeof contactSubmissions.$inferSelect;
export type InsertPortfolioImage = z.infer<typeof insertPortfolioImageSchema>;
export type UpdatePortfolioImage = z.infer<typeof updatePortfolioImageSchema>;
export type PortfolioImage = typeof portfolioImages.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type UpdateBooking = z.infer<typeof updateBookingSchema>;
export type Booking = typeof bookings.$inferSelect;
export type InsertAvailability = z.infer<typeof insertAvailabilitySchema>;
export type UpdateAvailability = z.infer<typeof updateAvailabilitySchema>;
export type Availability = typeof availability.$inferSelect;
