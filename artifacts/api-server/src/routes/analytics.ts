import { Router, type IRouter, type Request } from "express";
import { db, studentsTable, companiesTable, jobsTable, applicationsTable } from "@workspace/db";
import { eq, count, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/analytics", async (req: Request, res): Promise<void> => {
  if (req.session.role !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return;
  }

  const [{ totalStudents }] = await db.select({ totalStudents: count() }).from(studentsTable);
  const [{ totalCompanies }] = await db.select({ totalCompanies: count() }).from(companiesTable);
  const [{ totalJobs }] = await db.select({ totalJobs: count() }).from(jobsTable);
  const [{ totalApplications }] = await db.select({ totalApplications: count() }).from(applicationsTable);

  const jobStatusRows = await db
    .select({ status: jobsTable.status, cnt: count() })
    .from(jobsTable)
    .groupBy(jobsTable.status);

  const approvedJobs = Number(jobStatusRows.find(r => r.status === "APPROVED")?.cnt ?? 0);
  const pendingJobs = Number(jobStatusRows.find(r => r.status === "PENDING")?.cnt ?? 0);
  const rejectedJobs = Number(jobStatusRows.find(r => r.status === "REJECTED")?.cnt ?? 0);

  const jobStatusBreakdown = [
    { status: "PENDING", count: pendingJobs },
    { status: "APPROVED", count: approvedJobs },
    { status: "REJECTED", count: rejectedJobs },
  ];

  // Applications per company
  const appsByCompanyRows = await db
    .select({
      companyName: companiesTable.companyName,
      applications: count(applicationsTable.id),
    })
    .from(companiesTable)
    .leftJoin(jobsTable, eq(jobsTable.companyId, companiesTable.id))
    .leftJoin(applicationsTable, eq(applicationsTable.jobId, jobsTable.id))
    .groupBy(companiesTable.companyName);

  const applicationsByCompany = appsByCompanyRows.map(r => ({
    companyName: r.companyName,
    applications: Number(r.applications),
  }));

  res.json({
    totalStudents: Number(totalStudents),
    totalCompanies: Number(totalCompanies),
    totalJobs: Number(totalJobs),
    approvedJobs,
    pendingJobs,
    rejectedJobs,
    totalApplications: Number(totalApplications),
    applicationsByCompany,
    jobStatusBreakdown,
  });
});

export default router;
