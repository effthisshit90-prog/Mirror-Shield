
import { pgTable, text, serial, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===
export const scans = pgTable("scans", {
  id: serial("id").primaryKey(),
  status: text("status", { enum: ["idle", "scanning", "detected", "secure", "countering"] }).notNull().default("idle"),
  threatLevel: text("threat_level", { enum: ["none", "low", "medium", "critical"] }).default("none"),
  detectedThreats: jsonb("detected_threats").$type<{
    type: string;
    source: string;
    timestamp: string;
    details: string;
  }[]>().default([]),
  deviceInfo: text("device_info"),
  hackerScreenData: jsonb("hacker_screen_data").$type<{
    activeWindow: string;
    filesVisible: string[];
    recentCommands: string[];
    screenshotUrl: string;
  }>(),
  createdAt: timestamp("created_at").defaultNow(),
});

// === BASE SCHEMAS ===
export const insertScanSchema = createInsertSchema(scans).omit({ 
  id: true, 
  createdAt: true,
  status: true,
  threatLevel: true,
  detectedThreats: true 
});

// === EXPLICIT API CONTRACT TYPES ===
export type Scan = typeof scans.$inferSelect;
export type InsertScan = z.infer<typeof insertScanSchema>;

// Request types
export type CreateScanRequest = InsertScan;
export type UpdateScanStatusRequest = {
  status: Scan["status"];
};

// Response types
export type ScanResponse = Scan;
export type ScansListResponse = Scan[];
