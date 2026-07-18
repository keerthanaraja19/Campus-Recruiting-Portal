import { Router, type IRouter, type Request } from "express";
import { db, applicationsTable, jobsTable, studentsTable, companiesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  ApplyToJobParams,
  UpdateApplicationStatusParams,
  UpdateApplicationStatusBody,
  ListJobApplicationsParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

// Apply to a job (student)
router.post("/jobs/:jobId/apply", async (req: Request, res): Promise<void> => {
  if (req.session.role !== "student") {
    res.status(403).json({ error: "Student access required" });
    return;
  }
  const params = ApplyToJobParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [job] = await db.select().from(jobsTable).where(eq(jobsTable.id, params.data.jobId));
  if (!job || job.status !== "APPROVED") {
    res.status(404).json({ error: "Job not found or not approved" });
    return;
  }

  const existing = await db
    .select()
    .from(applicationsTable)
    .where(and(eq(applicationsTable.studentId, req.session.userId!), eq(applicationsTable.jobId, params.data.jobId)));
  if (existing.length > 0) {
    res.status(400).json({ error: "Already applied to this job" });
    return;
  }

  const [application] = await db
    .insert(applicationsTable)
    .values({ studentId: req.session.userId!, jobId: params.data.jobId })
    .returning();

  res.status(201).json({
    ...application,
    appliedDate: application.appliedDate.toISOString(),
  });
});

// List applicants for a job (company)
router.get("/jobs/:jobId/applications", async (req: Request, res): Promise<void> => {
  if (req.session.role !== "company") {
    res.status(403).json({ error: "Company access required" });
    return;
  }
  const params = ListJobApplicationsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [job] = await db.select().from(jobsTable).where(eq(jobsTable.id, params.data.jobId));
  if (!job || job.companyId !== req.session.userId) {
    res.status(403).json({ error: "Access denied" });
    return;
  }

  const apps = await db
    .select({
      id: applicationsTable.id,
      jobId: applicationsTable.jobId,
      appliedDate: applicationsTable.appliedDate,
      status: applicationsTable.status,
      studentId: studentsTable.id,
      studentName: studentsTable.name,
      studentEmail: studentsTable.email,
    })
    .from(applicationsTable)
    .innerJoin(studentsTable, eq(applicationsTable.studentId, studentsTable.id))
    .where(eq(applicationsTable.jobId, params.data.jobId));

  const result = apps.map(a => ({
    id: a.id,
    jobId: a.jobId,
    appliedDate: a.appliedDate.toISOString(),
    status: a.status,
    student: { id: a.studentId, name: a.studentName, email: a.studentEmail },
  }));

  res.json(result);
});

// List student's own applications
router.get("/applications", async (req: Request, res): Promise<void> => {
  if (req.session.role !== "student") {
    res.status(403).json({ error: "Student access required" });
    return;
  }

  const apps = await db
    .select({
      id: applicationsTable.id,
      jobId: applicationsTable.jobId,
      appliedDate: applicationsTable.appliedDate,
      status: applicationsTable.status,
      jobTitle: jobsTable.title,
      jobDescription: jobsTable.description,
      jobEligibility: jobsTable.eligibility,
      jobSkills: jobsTable.skills,
      jobSalary: jobsTable.salary,
      jobLocation: jobsTable.location,
      jobType: jobsTable.jobType,
      jobDeadline: jobsTable.deadline,
      jobStatus: jobsTable.status,
      jobCompanyId: jobsTable.companyId,
      jobCompanyName: companiesTable.companyName,
      jobCreatedAt: jobsTable.createdAt,
    })
    .from(applicationsTable)
    .innerJoin(jobsTable, eq(applicationsTable.jobId, jobsTable.id))
    .innerJoin(companiesTable, eq(jobsTable.companyId, companiesTable.id))
    .where(eq(applicationsTable.studentId, req.session.userId!));

  const result = apps.map(a => ({
    id: a.id,
    jobId: a.jobId,
    appliedDate: a.appliedDate.toISOString(),
    status: a.status,
    job: {
      id: a.jobId,
      title: a.jobTitle,
      description: a.jobDescription,
      eligibility: a.jobEligibility,
      skills: a.jobSkills,
      salary: a.jobSalary,
      location: a.jobLocation,
      jobType: a.jobType,
      deadline: a.jobDeadline,
      status: a.jobStatus,
      companyId: a.jobCompanyId,
      companyName: a.jobCompanyName,
      createdAt: a.jobCreatedAt.toISOString(),
      applicationCount: null,
    },
  }));

  res.json(result);
});

// Update application status (company: select/reject)
router.patch("/applications/:applicationId/status", async (req: Request, res): Promise<void> => {
  if (req.session.role !== "company") {
    res.status(403).json({ error: "Company access required" });
    return;
  }
  const params = UpdateApplicationStatusParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateApplicationStatusBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // Verify this application belongs to a job owned by this company
  const [app] = await db
    .select()
    .from(applicationsTable)
    .innerJoin(jobsTable, eq(applicationsTable.jobId, jobsTable.id))
    .where(eq(applicationsTable.id, params.data.applicationId));

  if (!app || app.jobs.companyId !== req.session.userId) {
    res.status(404).json({ error: "Application not found" });
    return;
  }

  const [updated] = await db
    .update(applicationsTable)
    .set({ status: parsed.data.status })
    .where(eq(applicationsTable.id, params.data.applicationId))
    .returning();

  res.json({ ...updated, appliedDate: updated.appliedDate.toISOString() });
});

export default router;
