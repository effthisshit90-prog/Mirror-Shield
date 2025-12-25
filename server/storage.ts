
import { db } from "./db";
import {
  scans,
  type Scan,
  type InsertScan,
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  createScan(scan: InsertScan): Promise<Scan>;
  getScan(id: number): Promise<Scan | undefined>;
  getLatestScan(): Promise<Scan | undefined>;
  updateScan(id: number, updates: Partial<Scan>): Promise<Scan>;
}

export class DatabaseStorage implements IStorage {
  async createScan(insertScan: InsertScan): Promise<Scan> {
    const [scan] = await db.insert(scans).values(insertScan).returning();
    return scan;
  }

  async getScan(id: number): Promise<Scan | undefined> {
    const [scan] = await db.select().from(scans).where(eq(scans.id, id));
    return scan;
  }

  async getLatestScan(): Promise<Scan | undefined> {
    const [scan] = await db.select().from(scans).orderBy(desc(scans.id)).limit(1);
    return scan;
  }

  async updateScan(id: number, updates: Partial<Scan>): Promise<Scan> {
    const [updated] = await db
      .update(scans)
      .set(updates)
      .where(eq(scans.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
