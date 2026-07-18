import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { db, studentsTable, companiesTable, adminsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  LoginBody,
  RegisterStudentBody,
  RegisterCompanyBody,
} from "@workspace/api-zod";
import type { Request } from "express";

const router: IRouter = Router();

declare module "express-session" {
  interface SessionData {
    userId: number;
    role: "student" | "company" | "admin";
    name: string;
    email: string | null;
    username: string | null;
  }
}

router.post("/auth/login", async (req: Request, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { email, password, role } = parsed.data;

  if (role === "admin") {
    // Admin logs in with email (we use email field for admin login)
    const [admin] = await db
      .select()
      .from(adminsTable)
      .where(eq(adminsTable.email, email));
    if (!admin || !(await bcrypt.compare(password, admin.password))) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }
    req.session.userId = admin.id;
    req.session.role = "admin";
    req.session.name = admin.username;
    req.session.email = admin.email;
    req.session.username = admin.username;
    res.json({ id: admin.id, role: "admin", name: admin.username, email: admin.email, username: admin.username });
    return;
  }

  if (role === "student") {
    const [student] = await db
      .select()
      .from(studentsTable)
      .where(eq(studentsTable.email, email));
    if (!student || !(await bcrypt.compare(password, student.password))) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }
    req.session.userId = student.id;
    req.session.role = "student";
    req.session.name = student.name;
    req.session.email = student.email;
    req.session.username = null;
    res.json({ id: student.id, role: "student", name: student.name, email: student.email, username: null });
    return;
  }

  if (role === "company") {
    const [company] = await db
      .select()
      .from(companiesTable)
      .where(eq(companiesTable.email, email));
    if (!company || !(await bcrypt.compare(password, company.password))) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }
    req.session.userId = company.id;
    req.session.role = "company";
    req.session.name = company.companyName;
    req.session.email = company.email;
    req.session.username = null;
    res.json({ id: company.id, role: "company", name: company.companyName, email: company.email, username: null });
    return;
  }

  res.status(400).json({ error: "Invalid role" });
});

router.post("/auth/logout", (req: Request, res): void => {
  req.session.destroy(() => {
    res.json({ ok: true });
  });
});

router.get("/auth/me", (req: Request, res): void => {
  if (!req.session.userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  res.json({
    id: req.session.userId,
    role: req.session.role,
    name: req.session.name,
    email: req.session.email ?? null,
    username: req.session.username ?? null,
  });
});

router.post("/auth/register/student", async (req: Request, res): Promise<void> => {
  const parsed = RegisterStudentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { name, email, password } = parsed.data;

  const existing = await db
    .select()
    .from(studentsTable)
    .where(eq(studentsTable.email, email));
  if (existing.length > 0) {
    res.status(400).json({ error: "Email already registered" });
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const [student] = await db
    .insert(studentsTable)
    .values({ name, email, password: hashedPassword })
    .returning();

  req.session.userId = student.id;
  req.session.role = "student";
  req.session.name = student.name;
  req.session.email = student.email;
  req.session.username = null;

  res.status(201).json({ id: student.id, role: "student", name: student.name, email: student.email, username: null });
});

router.post("/auth/register/company", async (req: Request, res): Promise<void> => {
  const parsed = RegisterCompanyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { companyName, email, password } = parsed.data;

  const existing = await db
    .select()
    .from(companiesTable)
    .where(eq(companiesTable.email, email));
  if (existing.length > 0) {
    res.status(400).json({ error: "Email already registered" });
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const [company] = await db
    .insert(companiesTable)
    .values({ companyName, email, password: hashedPassword })
    .returning();

  req.session.userId = company.id;
  req.session.role = "company";
  req.session.name = company.companyName;
  req.session.email = company.email;
  req.session.username = null;

  res.status(201).json({ id: company.id, role: "company", name: company.companyName, email: company.email, username: null });
});

export default router;
