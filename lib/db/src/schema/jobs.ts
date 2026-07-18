import { pgEnum, pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { companiesTable } from "./users";

export const jobStatusEnum = pgEnum("job_status", ["PENDING", "APPROVED", "REJECTED"]);

export const jobsTable = pgTable("jobs", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  eligibility: text("eligibility").notNull(),
  skills: text("skills").notNull(),
  salary: text("salary").notNull(),
  location: text("location").notNull(),
  jobType: text("job_type").notNull(),
  deadline: text("deadline").notNull(),
  status: jobStatusEnum("status").default("PENDING").notNull(),
  companyId: integer("company_id").references(() => companiesTable.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertJobSchema = createInsertSchema(jobsTable).omit({ id: true, status: true, createdAt: true });
export type InsertJob = z.infer<typeof insertJobSchema>;
export type Job = typeof jobsTable.$inferSelect;
