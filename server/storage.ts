import {
  users,
  patients,
  reports,
  activityLogs,
  passwordResetTokens,
  type User,
  type UpsertUser,
  type Patient,
  type InsertPatient,
  type Report,
  type InsertReport,
  type ActivityLog,
  type InsertActivityLog,
  type PasswordResetToken,
  type InsertPasswordResetToken,
} from "@shared/schema";
import { db } from "./db";
import { eq, like, and, desc, sql, count } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: Omit<UpsertUser, 'id'>): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  approveUser(id: string): Promise<User>;
  toggleUserActive(id: string, isActive: boolean): Promise<User>;
  updateUserPassword(userId: string, newPassword: string): Promise<User>;
  
  // Password reset operations
  createPasswordResetToken(tokenData: InsertPasswordResetToken): Promise<PasswordResetToken>;
  getPasswordResetToken(token: string): Promise<PasswordResetToken | undefined>;
  deletePasswordResetToken(token: string): Promise<void>;
  deleteExpiredTokens(): Promise<void>;
  
  // Patient operations
  createPatient(patient: InsertPatient): Promise<Patient>;
  getPatient(id: string): Promise<Patient | undefined>;
  getPatientByRegistrationNo(regNo: string): Promise<Patient | undefined>;
  updatePatient(id: string, patient: Partial<InsertPatient>): Promise<Patient>;
  deletePatient(id: string): Promise<void>;
  searchPatients(query: string, filters?: any, limit?: number, offset?: number, userId?: string, userRole?: string): Promise<{ patients: Patient[], total: number }>;
  
  // Report operations
  createReport(report: InsertReport): Promise<Report>;
  getReports(userId?: string, limit?: number, offset?: number): Promise<{ reports: Report[], total: number }>;
  getReportById(id: string): Promise<Report | undefined>;
  deleteReport(id: string): Promise<void>;
  
  // Activity log operations
  createActivityLog(log: InsertActivityLog): Promise<ActivityLog>;
  getPatientActivityLogs(patientId: string): Promise<ActivityLog[]>;
  
  // Statistics
  getDashboardStats(userId?: string, userRole?: string): Promise<any>;
  getDiagnosisStats(dateRange?: { from: Date, to: Date }, userId?: string, userRole?: string): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: Omit<UpsertUser, 'id'>): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .returning();
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async approveUser(id: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ isApproved: true, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async toggleUserActive(id: string, isActive: boolean): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ isActive, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async updateUserPassword(userId: string, newPassword: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ password: newPassword, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  // Password reset operations
  async createPasswordResetToken(tokenData: InsertPasswordResetToken): Promise<PasswordResetToken> {
    const [token] = await db
      .insert(passwordResetTokens)
      .values(tokenData)
      .returning();
    return token;
  }

  async getPasswordResetToken(token: string): Promise<PasswordResetToken | undefined> {
    const [resetToken] = await db
      .select()
      .from(passwordResetTokens)
      .where(eq(passwordResetTokens.token, token));
    return resetToken;
  }

  async deletePasswordResetToken(token: string): Promise<void> {
    await db
      .delete(passwordResetTokens)
      .where(eq(passwordResetTokens.token, token));
  }

  async deleteExpiredTokens(): Promise<void> {
    await db
      .delete(passwordResetTokens)
      .where(sql`${passwordResetTokens.expiresAt} < NOW()`);
  }

  // Patient operations
  async createPatient(patient: InsertPatient): Promise<Patient> {
    // Generate registration number if not provided
    if (!patient.registrationNo) {
      const year = new Date().getFullYear();
      const [{ count: patientCount }] = await db
        .select({ count: count() })
        .from(patients)
        .where(like(patients.registrationNo, `DMC-${year}-%`));
      
      patient.registrationNo = `DMC-${year}-${String(patientCount + 1).padStart(4, '0')}`;
    }

    const [newPatient] = await db
      .insert(patients)
      .values(patient)
      .returning();
    return newPatient;
  }

  async getPatient(id: string): Promise<Patient | undefined> {
    const [patient] = await db.select().from(patients).where(eq(patients.id, id));
    return patient;
  }

  async getPatientByRegistrationNo(regNo: string): Promise<Patient | undefined> {
    const [patient] = await db.select().from(patients).where(eq(patients.registrationNo, regNo));
    return patient;
  }

  async updatePatient(id: string, patientData: Partial<InsertPatient>): Promise<Patient> {
    const [patient] = await db
      .update(patients)
      .set({ ...patientData, updatedAt: new Date() })
      .where(eq(patients.id, id))
      .returning();
    return patient;
  }

  async deletePatient(id: string): Promise<void> {
    await db.delete(patients).where(eq(patients.id, id));
  }

  async searchPatients(
    query: string, 
    filters: any = {}, 
    limit: number = 10, 
    offset: number = 0,
    userId?: string,
    userRole?: string
  ): Promise<{ patients: Patient[], total: number }> {
    let whereConditions = [];

    // Data isolation: doctors can only see their own patients
    if (userRole === 'doctor' && userId) {
      whereConditions.push(eq(patients.createdBy, userId));
    }
    // Super admin and executives see all patients (no additional filter)

    if (query) {
      whereConditions.push(
        sql`(${patients.name} ILIKE ${`%${query}%`} OR 
            ${patients.registrationNo} ILIKE ${`%${query}%`} OR 
            ${patients.phone} ILIKE ${`%${query}%`})`
      );
    }

    if (filters.status) {
      whereConditions.push(eq(patients.status, filters.status));
    }

    if (filters.diagnosis) {
      whereConditions.push(like(patients.diagnosis, `%${filters.diagnosis}%`));
    }

    if (filters.dateFrom && filters.dateTo) {
      whereConditions.push(
        and(
          sql`${patients.visitDate} >= ${filters.dateFrom}`,
          sql`${patients.visitDate} <= ${filters.dateTo}`
        )
      );
    }

    const whereClause = whereConditions.length > 0 ? and(...whereConditions) : undefined;

    const [totalResult] = await db
      .select({ count: count() })
      .from(patients)
      .where(whereClause);

    const patientResults = await db
      .select()
      .from(patients)
      .where(whereClause)
      .orderBy(desc(patients.createdAt))
      .limit(limit)
      .offset(offset);

    return {
      patients: patientResults,
      total: totalResult.count
    };
  }

  // Report operations
  async createReport(report: InsertReport): Promise<Report> {
    const [newReport] = await db
      .insert(reports)
      .values(report)
      .returning();
    return newReport;
  }

  async getReports(
    userId?: string, 
    limit: number = 10, 
    offset: number = 0
  ): Promise<{ reports: Report[], total: number }> {
    let whereClause = undefined;
    if (userId) {
      whereClause = eq(reports.generatedBy, userId);
    }

    const [totalResult] = await db
      .select({ count: count() })
      .from(reports)
      .where(whereClause);

    const reportResults = await db
      .select()
      .from(reports)
      .where(whereClause)
      .orderBy(desc(reports.createdAt))
      .limit(limit)
      .offset(offset);

    return {
      reports: reportResults,
      total: totalResult.count
    };
  }

  async getReportById(id: string): Promise<Report | undefined> {
    const [report] = await db
      .select()
      .from(reports)
      .where(eq(reports.id, id));
    return report;
  }

  async deleteReport(id: string): Promise<void> {
    await db.delete(reports).where(eq(reports.id, id));
  }

  // Statistics
  async getDashboardStats(userId?: string, userRole?: string): Promise<any> {
    // Build where clause for data isolation
    let userFilter = undefined;
    let reportFilter = undefined;
    
    if (userRole === 'doctor' && userId) {
      userFilter = eq(patients.createdBy, userId);
      reportFilter = eq(reports.generatedBy, userId);
    }

    const [totalPatients] = await db
      .select({ count: count() })
      .from(patients)
      .where(userFilter);

    const [todayAppointments] = await db
      .select({ count: count() })
      .from(patients)
      .where(
        userFilter 
          ? and(userFilter, sql`DATE(${patients.visitDate}) = CURRENT_DATE`)
          : sql`DATE(${patients.visitDate}) = CURRENT_DATE`
      );

    const [criticalCases] = await db
      .select({ count: count() })
      .from(patients)
      .where(
        userFilter
          ? and(userFilter, eq(patients.status, 'critical'))
          : eq(patients.status, 'critical')
      );

    const [totalReports] = await db
      .select({ count: count() })
      .from(reports)
      .where(reportFilter);

    return {
      totalPatients: totalPatients.count,
      todayAppointments: todayAppointments.count,
      criticalCases: criticalCases.count,
      reportsGenerated: totalReports.count
    };
  }

  async getDiagnosisStats(dateRange?: { from: Date, to: Date }, userId?: string, userRole?: string): Promise<any> {
    let whereConditions = [];

    // Data isolation: doctors can only see their own patients' stats
    if (userRole === 'doctor' && userId) {
      whereConditions.push(eq(patients.createdBy, userId));
    }

    if (dateRange) {
      whereConditions.push(
        and(
          sql`${patients.visitDate} >= ${dateRange.from}`,
          sql`${patients.visitDate} <= ${dateRange.to}`
        )
      );
    }

    const whereClause = whereConditions.length > 0 ? and(...whereConditions) : undefined;

    // Get most common diagnoses
    const diagnosisStats = await db
      .select({
        diagnosis: patients.diagnosis,
        count: count()
      })
      .from(patients)
      .where(whereClause)
      .groupBy(patients.diagnosis)
      .orderBy(desc(count()))
      .limit(10);

    return diagnosisStats;
  }

  // Activity log operations
  async createActivityLog(log: InsertActivityLog): Promise<ActivityLog> {
    const [activityLog] = await db
      .insert(activityLogs)
      .values(log)
      .returning();
    return activityLog;
  }

  async getPatientActivityLogs(patientId: string): Promise<ActivityLog[]> {
    return await db
      .select()
      .from(activityLogs)
      .where(eq(activityLogs.patientId, patientId))
      .orderBy(desc(activityLogs.createdAt));
  }
}

export const storage = new DatabaseStorage();
