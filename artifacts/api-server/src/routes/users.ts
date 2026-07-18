import { Router, type IRouter, type Request } from "express";
import { db, studentsTable, companiesTable, jobsTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";

const router: IRouter = Router();

router.get("/students", async (req: Request, res): Promise<void> => {
  if (req.session.role !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return;
  }
  const students = await db
    .select({ id: studentsTable.id, name: studentsTable.name, email: studentsTable.email })
    .from(studentsTable);
  res.json(students);
});

router.get("/companies", async (req: Request, res): Promise<void> => {
  if (req.session.role !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return;
  }
  const companies = await db
    .select({
      id: companiesTable.id,
      companyName: companiesTable.companyName,
      email: companiesTable.email,
      jobCount: count(jobsTable.id),
    })
    .from(companiesTable)
    .leftJoin(jobsTable, eq(jobsTable.companyId, companiesTable.id))
    .groupBy(companiesTable.id, companiesTable.companyName, companiesTable.email);
  res.json(companies.map(c => ({ ...c, jobCount: Number(c.jobCount) })));
});

export default router;
