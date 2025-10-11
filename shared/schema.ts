import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  decimal,
  date,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Medical report file schema
export const medicalReportFileSchema = z.object({
  fileUrl: z.string(),
  filename: z.string(),
  originalName: z.string(),
  size: z.number(),
});

export type MedicalReportFile = z.infer<typeof medicalReportFileSchema>;

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User management table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique().notNull(),
  password: varchar("password").notNull(),
  firstName: varchar("first_name").notNull(),
  lastName: varchar("last_name").notNull(),
  mobileNumber: varchar("mobile_number"),
  mobileVerified: boolean("mobile_verified").notNull().default(false),
  bmdcRegistrationNumber: varchar("bmdc_registration_number"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role", { enum: ["super_admin", "doctor", "user"] }).notNull().default("user"),
  isActive: boolean("is_active").notNull().default(true),
  isApproved: boolean("is_approved").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Password reset tokens table
export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  token: varchar("token").unique().notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Patient records table
export const patients = pgTable("patients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  registrationNo: varchar("registration_no").unique().notNull(),
  
  // Basic Information
  name: varchar("name").notNull(),
  age: integer("age").notNull(),
  gender: varchar("gender", { enum: ["M", "F", "O"] }).notNull(),
  address: text("address"),
  phone: varchar("phone"),
  occupation: varchar("occupation"),
  facilities: varchar("facilities"),
  referredFrom: varchar("referred_from"),
  
  // Visit Information
  visitDate: date("visit_date").notNull(),
  visitDay: varchar("visit_day", { enum: ["Sunday", "Monday", "Tuesday", "Wednesday"] }),
  
  // Risk Factors
  hypertension: boolean("hypertension"),
  diabetesMellitus: boolean("diabetes_mellitus"),
  dyslipidemia: boolean("dyslipidemia"),
  smokingStatus: varchar("smoking_status", { enum: ["current", "former", "never"] }),
  alcoholHistory: varchar("alcohol_history", { enum: ["non", "light", "moderate", "high", "heavy"] }),
  otherTobaccoProducts: jsonb("other_tobacco_products"),
  familyHistoryCAD: boolean("family_history_cad"),
  rheumaticFever: boolean("rheumatic_fever"),
  physicalInactivity: boolean("physical_inactivity"),
  consanguinity: boolean("consanguinity"),
  birthHistory: varchar("birth_history", { enum: ["term", "preterm", "nicu"] }),
  
  // Clinical Presentation
  chiefComplaint: varchar("chief_complaint", { enum: ["Asymptomatic", "Chest Pain", "Dyspnoea", "Palpitations", "Syncope", "TIA", "Others"] }),
  chiefComplaintOthers: text("chief_complaint_others"),
  symptomDuration: varchar("symptom_duration"),
  recurrentRTI: boolean("recurrent_rti"),
  failureToThrive: boolean("failure_to_thrive"),
  badl: varchar("badl", { enum: ["Independent", "Partially Dependent", "Totally Dependent"] }),
  
  // Past History
  previousMI: boolean("previous_mi"),
  previousPCI: boolean("previous_pci"),
  previousCABG: boolean("previous_cabg"),
  pastHospitalAdmission: boolean("past_hospital_admission"),
  pastHospitalAdmissionDetails: text("past_hospital_admission_details"),
  
  // Comorbidities
  comorbidities: jsonb("comorbidities"), // Array of conditions
  otherComorbidities: text("other_comorbidities"),
  
  // Clinical Examination
  pulse: integer("pulse"),
  pulseRhythm: varchar("pulse_rhythm", { enum: ["regular", "irregular"] }),
  systolicBP: integer("systolic_bp"),
  diastolicBP: integer("diastolic_bp"),
  bmi: decimal("bmi", { precision: 5, scale: 2 }),
  spo2WithO2: integer("spo2_with_o2"),
  spo2WithoutO2: integer("spo2_without_o2"),
  anemia: boolean("anemia"),
  cyanosis: boolean("cyanosis"),
  clubbing: boolean("clubbing"),
  edema: boolean("edema"),
  lungBaseFindings: text("lung_base_findings"),
  precordiumFindings: text("precordium_findings"),
  
  // Investigations - CBC
  hemoglobin: decimal("hemoglobin", { precision: 4, scale: 1 }),
  hematocrit: decimal("hematocrit", { precision: 4, scale: 1 }),
  mcv: integer("mcv"),
  totalCount: integer("total_count"),
  plateletCount: integer("platelet_count"),
  
  // Investigations - Cardiac
  ecgFindings: text("ecg_findings"),
  ivsd: integer("ivsd"),
  leftAtrium: integer("left_atrium"),
  lvidd: integer("lvidd"),
  lvef: integer("lvef"),
  valveStatus: text("valve_status"),
  shunts: text("shunts"),
  echoOthers: text("echo_others"),
  
  // Laboratory - Electrolytes
  sodium: decimal("sodium", { precision: 5, scale: 2 }),
  potassium: decimal("potassium", { precision: 4, scale: 2 }),
  chloride: decimal("chloride", { precision: 5, scale: 2 }),
  bicarbonate: decimal("bicarbonate", { precision: 4, scale: 2 }),
  
  // Laboratory - Lipids
  triglycerides: integer("triglycerides"),
  totalCholesterol: integer("total_cholesterol"),
  hdl: integer("hdl"),
  ldl: integer("ldl"),
  
  // Laboratory - Other
  creatinine: decimal("creatinine", { precision: 4, scale: 2 }),
  hba1c: decimal("hba1c", { precision: 4, scale: 1 }),
  glucose: integer("glucose"),
  ntProBNP: integer("nt_pro_bnp"),
  troponinI: decimal("troponin_i", { precision: 6, scale: 3 }),
  procalcitonin: decimal("procalcitonin", { precision: 5, scale: 3 }),
  
  // Additional Tests
  chestXray: text("chest_xray"),
  exerciseToleranceTest: varchar("exercise_tolerance_test", { enum: ["positive", "negative", "equivocal", "inconclusive"] }),
  coronaryAngiography: varchar("coronary_angiography", { enum: ["normal", "svd", "dvd", "tvd"] }),
  
  // Chronic Treatment
  chronicTreatment: jsonb("chronic_treatment"), // Array of chronic treatment medications
  chronicTreatmentOther: text("chronic_treatment_other"),
  
  // Diagnosis and Treatment
  diagnosis: text("diagnosis").notNull(),
  treatmentPlan: text("treatment_plan").notNull(),
  
  // Images and Documents
  patientPhoto: text("patient_photo"),
  medicalReports: jsonb("medical_reports"),
  
  // Status and Metadata
  status: varchar("status", { enum: ["stable", "monitor", "critical", "discharged"] }).default("stable"),
  createdBy: varchar("created_by").references(() => users.id),
  lastModifiedBy: varchar("last_modified_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Reports table
export const reports = pgTable("reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  type: varchar("type", { enum: ["weekly_summary", "patient_records", "diagnosis_stats", "treatment_outcomes", "financial_summary"] }).notNull(),
  dateRange: jsonb("date_range").notNull(), // { from: date, to: date }
  filters: jsonb("filters"), // Additional filters applied
  content: text("content"), // Report content or file path
  generatedBy: varchar("generated_by").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Activity logs table
export const activityLogs = pgTable("activity_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  patientId: varchar("patient_id").references(() => patients.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  action: varchar("action", { enum: ["created", "updated", "viewed"] }).notNull(),
  userName: varchar("user_name").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPatientSchema = createInsertSchema(patients, {
  // Coerce numbers to strings for decimal fields
  bmi: z.coerce.string().optional().or(z.literal("").transform(() => undefined)),
  hemoglobin: z.coerce.string().optional().or(z.literal("").transform(() => undefined)),
  hematocrit: z.coerce.string().optional().or(z.literal("").transform(() => undefined)),
  sodium: z.coerce.string().optional().or(z.literal("").transform(() => undefined)),
  potassium: z.coerce.string().optional().or(z.literal("").transform(() => undefined)),
  chloride: z.coerce.string().optional().or(z.literal("").transform(() => undefined)),
  bicarbonate: z.coerce.string().optional().or(z.literal("").transform(() => undefined)),
  creatinine: z.coerce.string().optional().or(z.literal("").transform(() => undefined)),
  hba1c: z.coerce.string().optional().or(z.literal("").transform(() => undefined)),
  troponinI: z.coerce.string().optional().or(z.literal("").transform(() => undefined)),
  procalcitonin: z.coerce.string().optional().or(z.literal("").transform(() => undefined)),
}).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertReportSchema = createInsertSchema(reports).omit({
  id: true,
  createdAt: true,
});

export const insertActivityLogSchema = createInsertSchema(activityLogs).omit({
  id: true,
  createdAt: true,
});

export const insertPasswordResetTokenSchema = createInsertSchema(passwordResetTokens).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertPatient = z.infer<typeof insertPatientSchema>;
export type Patient = typeof patients.$inferSelect;
export type InsertReport = z.infer<typeof insertReportSchema>;
export type Report = typeof reports.$inferSelect;
export type InsertActivityLog = z.infer<typeof insertActivityLogSchema>;
export type ActivityLog = typeof activityLogs.$inferSelect;
export type InsertPasswordResetToken = z.infer<typeof insertPasswordResetTokenSchema>;
export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;

// API Response types
export interface DashboardStats {
  totalPatients: number;
  todayAppointments: number;
  criticalCases: number;
  reportsGenerated: number;
}

export interface PatientsResponse {
  patients: Patient[];
  total: number;
  page: number;
  totalPages: number;
}

export interface ReportsResponse {
  reports: Report[];
  total: number;
  page: number;
  totalPages: number;
}
