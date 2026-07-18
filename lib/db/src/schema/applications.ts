import { pgEnum, pgTable, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { studentsTable } from "./users";
import { jobsTable } from "./jobs";

export const applicationStatusEnum = pgEnum("application_status", ["APPLIED", "SELECTED", "REJECTED"]);

export const applicationsTable = pgTable("applications", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").references(() => studentsTable.id).notNull(),
  jobId: integer("job_id").references(() => jobsTable.id).notNull(),
  appliedDate: timestamp("applied_date").defaultNow().notNull(),
  status: applicationStatusEnum("status").default("APPLIED").notNull(),
});

export const insertApplicationSchema = createInsertSchema(applicationsTable).omit({ id: true, appliedDate: true, status: true });
export type InsertApplication = z.infer<typeof insertApplicationSchema>;
export type Application = typeof applicationsTable.$inferSelect;
