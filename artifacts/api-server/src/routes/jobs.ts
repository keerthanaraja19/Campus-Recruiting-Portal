import { Router, type IRouter, type Request } from "express";
import { db, jobsTable, companiesTable, applicationsTable } from "@workspace/db";
import { eq, and, ilike, or, sql, count } from "drizzle-orm";
import {
  CreateJobBody,
  UpdateJobBody,
  GetJobParams,
  UpdateJobParams,
  DeleteJobParams,
  ApproveJobParams,
  RejectJobParams,
  ListJobsQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

// List jobs — approved for students, all for admin, own for company
router.get("/jobs", async (req: Request, res): Promise<void> => {
  const queryParsed = ListJobsQueryParams.safeParse(req.query);
  if (!queryParsed.success) {
    res.status(400).json({ error: queryParsed.error.message });
    return;
  }
  const {
    status,
    search,
    location,
    jobType,
    companyName: companyNameFilter,
    page = 1,
    limit = 10,
  } = queryParsed.data;

  const role = req.session.role;
  const userId = req.session.userId;

  // Build WHERE conditions
  const conditions = [];

  // Role-based visibility
  if (!role || role === "student") {
    conditions.push(eq(jobsTable.status, "APPROVED"));
  } else if (role === "company") {
    conditions.push(eq(jobsTable.companyId, userId!));
    if (status) conditions.push(eq(jobsTable.status, status as "PENDING" | "APPROVED" | "REJECTED"));
  } else if (role === "admin") {
    if (status) conditions.push(eq(jobsTable.status, status as "PENDING" | "APPROVED" | "REJECTED"));
  }

  if (search) {
    conditions.push(
      or(
        ilike(jobsTable.title, `%${search}%`),
        ilike(jobsTable.description, `%${search}%`),
      )!
    );
  }
  if (location) conditions.push(ilike(jobsTable.location, `%${location}%`));
  if (jobType) conditions.push(ilike(jobsTable.jobType, `%${jobType}%`));

  const offset = (page - 1) * limit;

  // Join with companies to get company name
  const baseQuery = db
    .select({
      id: jobsTable.id,
      title: jobsTable.title,
      description: jobsTable.description,
      eligibility: jobsTable.eligibility,
      skills: jobsTable.skills,
      salary: jobsTable.salary,
      location: jobsTable.location,
      jobType: jobsTable.jobType,
      deadline: jobsTable.deadline,
      status: jobsTable.status,
      companyId: jobsTable.companyId,
      companyName: companiesTable.companyName,
      createdAt: jobsTable.createdAt,
    })
    .from(jobsTable)
    .innerJoin(companiesTable, eq(jobsTable.companyId, companiesTable.id));

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const jobs = await baseQuery
    .where(whereClause)
    .orderBy(jobsTable.createdAt)
    .limit(limit)
    .offset(offset);

  // Apply companyName filter post-join
  const filteredJobs = companyNameFilter
    ? jobs.filter(j => j.companyName.toLowerCase().includes(companyNameFilter.toLowerCase()))
    : jobs;

  // Get total count for pagination
  const [{ total }] = await db
    .select({ total: count() })
    .from(jobsTable)
    .innerJoin(companiesTable, eq(jobsTable.companyId, companiesTable.id))
    .where(whereClause);

  // Get application counts for company view
  const jobIds = filteredJobs.map(j => j.id);
  const appCounts: Record<number, number> = {};
  if (jobIds.length > 0) {
    const counts = await db
      .select({ jobId: applicationsTable.jobId, cnt: count() })
      .from(applicationsTable)
      .where(sql`${applicationsTable.jobId} = ANY(${sql.raw(`ARRAY[${jobIds.join(",")}]`)})`)
      .groupBy(applicationsTable.jobId);
    counts.forEach(c => { appCounts[c.jobId] = c.cnt; });
  }

  const jobsWithCounts = filteredJobs.map(j => ({
    ...j,
    createdAt: j.createdAt.toISOString(),
    applicationCount: appCounts[j.id] ?? 0,
  }));

  res.json({
    jobs: jobsWithCounts,
    total: Number(total),
    page,
    limit,
    totalPages: Math.ceil(Number(total) / limit),
  });
});

// Create job
router.post("/jobs", async (req: Request, res): Promise<void> => {
  if (req.session.role !== "company") {
    res.status(403).json({ error: "Company access required" });
    return;
  }
  const parsed = CreateJobBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [company] = await db.select().from(companiesTable).where(eq(companiesTable.id, req.session.userId!));
  const [job] = await db
    .insert(jobsTable)
    .values({ ...parsed.data, companyId: req.session.userId!, status: "PENDING" })
    .returning();

  res.status(201).json({
    ...job,
    companyName: company?.companyName ?? "",
    createdAt: job.createdAt.toISOString(),
    applicationCount: 0,
  });
});

// Get single job
router.get("/jobs/:jobId", async (req: Request, res): Promise<void> => {
  const params = GetJobParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [job] = await db
    .select({
      id: jobsTable.id,
      title: jobsTable.title,
      description: jobsTable.description,
      eligibility: jobsTable.eligibility,
      skills: jobsTable.skills,
      salary: jobsTable.salary,
      location: jobsTable.location,
      jobType: jobsTable.jobType,
      deadline: jobsTable.deadline,
      status: jobsTable.status,
      companyId: jobsTable.companyId,
      companyName: companiesTable.companyName,
      createdAt: jobsTable.createdAt,
    })
    .from(jobsTable)
    .innerJoin(companiesTable, eq(jobsTable.companyId, companiesTable.id))
    .where(eq(jobsTable.id, params.data.jobId));

  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }

  const [{ cnt }] = await db
    .select({ cnt: count() })
    .from(applicationsTable)
    .where(eq(applicationsTable.jobId, job.id));

  res.json({ ...job, createdAt: job.createdAt.toISOString(), applicationCount: Number(cnt) });
});

// Update job
router.patch("/jobs/:jobId", async (req: Request, res): Promise<void> => {
  if (req.session.role !== "company") {
    res.status(403).json({ error: "Company access required" });
    return;
  }
  const params = UpdateJobParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateJobBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db.select().from(jobsTable).where(eq(jobsTable.id, params.data.jobId));
  if (!existing || existing.companyId !== req.session.userId) {
    res.status(404).json({ error: "Job not found" });
    return;
  }

  const [job] = await db
    .update(jobsTable)
    .set(parsed.data)
    .where(eq(jobsTable.id, params.data.jobId))
    .returning();

  const [company] = await db.select().from(companiesTable).where(eq(companiesTable.id, job.companyId));
  res.json({ ...job, companyName: company?.companyName ?? "", createdAt: job.createdAt.toISOString(), applicationCount: null });
});

// Delete job
router.delete("/jobs/:jobId", async (req: Request, res): Promise<void> => {
  const role = req.session.role;
  if (role !== "company" && role !== "admin") {
    res.status(403).json({ error: "Access denied" });
    return;
  }
  const raw = Array.isArray(req.params.jobId) ? req.params.jobId[0] : req.params.jobId;
  const jobId = parseInt(raw, 10);
  if (isNaN(jobId)) {
    res.status(400).json({ error: "Invalid jobId" });
    return;
  }

  const [existing] = await db.select().from(jobsTable).where(eq(jobsTable.id, jobId));
  if (!existing) {
    res.status(404).json({ error: "Job not found" });
    return;
  }
  if (role === "company" && existing.companyId !== req.session.userId) {
    res.status(403).json({ error: "Access denied" });
    return;
  }

  // Delete applications first
  await db.delete(applicationsTable).where(eq(applicationsTable.jobId, jobId));
  await db.delete(jobsTable).where(eq(jobsTable.id, jobId));
  res.json({ ok: true });
});

// Approve job (admin)
router.patch("/jobs/:jobId/approve", async (req: Request, res): Promise<void> => {
  if (req.session.role !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return;
  }
  const params = ApproveJobParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [job] = await db
    .update(jobsTable)
    .set({ status: "APPROVED" })
    .where(eq(jobsTable.id, params.data.jobId))
    .returning();

  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }
  const [company] = await db.select().from(companiesTable).where(eq(companiesTable.id, job.companyId));
  res.json({ ...job, companyName: company?.companyName ?? "", createdAt: job.createdAt.toISOString(), applicationCount: null });
});

// Reject job (admin)
router.patch("/jobs/:jobId/reject", async (req: Request, res): Promise<void> => {
  if (req.session.role !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return;
  }
  const params = RejectJobParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [job] = await db
    .update(jobsTable)
    .set({ status: "REJECTED" })
    .where(eq(jobsTable.id, params.data.jobId))
    .returning();

  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }
  const [company] = await db.select().from(companiesTable).where(eq(companiesTable.id, job.companyId));
  res.json({ ...job, companyName: company?.companyName ?? "", createdAt: job.createdAt.toISOString(), applicationCount: null });
});

export default router;
