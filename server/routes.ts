import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, toPublicUser } from "./replitAuth";
import { insertPatientSchema, insertReportSchema } from "@shared/schema";
import { z } from "zod";
import multer from "multer";
import path from "path";
import fs from "fs";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { loadModules } from "./modules/loader";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);
  
  // Auto-load and register all module routes
  await loadModules(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      // req.user is already the full user object from deserializeUser
      res.json(toPublicUser(req.user));
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Password reset routes (user-facing - does NOT return reset link for security)
  app.post('/api/auth/forgot-password', async (req, res) => {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      const user = await storage.getUserByEmail(email);
      
      // Always return generic success message to prevent email enumeration
      // Never return the reset token to unauthenticated users
      if (!user) {
        return res.json({ 
          message: "If an account exists with this email, please contact your administrator for password reset assistance.",
          success: true 
        });
      }

      // Generate a secure random token
      const resetToken = crypto.randomBytes(32).toString('hex');
      
      // Token expires in 1 hour
      const expiresAt = new Date(Date.now() + 3600000);
      
      // Clean up expired tokens
      await storage.deleteExpiredTokens();
      
      // Create the reset token
      await storage.createPasswordResetToken({
        userId: user.id,
        token: resetToken,
        expiresAt
      });
      
      // Log for admin reference (do not return token to user)
      console.log(`Password reset requested for ${email}. Admin can retrieve link from user management panel.`);
      
      res.json({ 
        message: "Password reset requested. Please contact your administrator for the reset link.",
        success: true
      });
    } catch (error) {
      console.error("Error in forgot password:", error);
      res.status(500).json({ message: "Failed to process password reset request" });
    }
  });

  // Admin-only endpoint to get reset link for a user
  app.post('/api/users/:id/generate-reset-link', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      
      if (!user || user.role !== 'super_admin') {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const targetUser = await storage.getUser(req.params.id);
      if (!targetUser) {
        return res.status(404).json({ message: "User not found" });
      }

      // Generate a secure random token
      const resetToken = crypto.randomBytes(32).toString('hex');
      
      // Token expires in 1 hour
      const expiresAt = new Date(Date.now() + 3600000);
      
      // Clean up expired tokens for this user
      await storage.deleteExpiredTokens();
      
      // Create the reset token
      await storage.createPasswordResetToken({
        userId: targetUser.id,
        token: resetToken,
        expiresAt
      });
      
      // Generate reset link
      const resetLink = `${req.protocol}://${req.get('host')}/reset-password?token=${resetToken}`;
      
      res.json({ 
        message: "Reset link generated successfully",
        resetLink,
        success: true
      });
    } catch (error) {
      console.error("Error generating reset link:", error);
      res.status(500).json({ message: "Failed to generate reset link" });
    }
  });

  app.post('/api/auth/reset-password', async (req, res) => {
    try {
      const { token, newPassword } = req.body;
      
      if (!token || !newPassword) {
        return res.status(400).json({ message: "Token and new password are required" });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters long" });
      }

      // Get the reset token
      const resetToken = await storage.getPasswordResetToken(token);
      
      if (!resetToken) {
        return res.status(400).json({ message: "Invalid or expired reset token" });
      }

      // Check if token is expired
      if (new Date() > new Date(resetToken.expiresAt)) {
        await storage.deletePasswordResetToken(token);
        return res.status(400).json({ message: "Reset token has expired" });
      }

      // Hash the new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      
      // Update user password
      await storage.updateUserPassword(resetToken.userId, hashedPassword);
      
      // Delete the used token
      await storage.deletePasswordResetToken(token);
      
      res.json({ message: "Password reset successfully", success: true });
    } catch (error) {
      console.error("Error in reset password:", error);
      res.status(500).json({ message: "Failed to reset password" });
    }
  });

  // Patient routes
  app.post('/api/patients', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = req.user;
      
      if (!user) {
        return res.status(401).json({ message: "User not found" });
      }

      const validatedData = insertPatientSchema.parse({
        ...req.body,
        createdBy: userId,
        lastModifiedBy: userId
      });

      const patient = await storage.createPatient(validatedData);
      
      // Log activity
      await storage.createActivityLog({
        patientId: patient.id,
        userId: user.id,
        action: 'created',
        userName: `${user.firstName} ${user.lastName}`
      });
      
      res.json(patient);
    } catch (error) {
      console.error("Error creating patient:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create patient" });
    }
  });

  app.get('/api/patients', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = req.user;
      
      if (!user) {
        return res.status(401).json({ message: "User not found" });
      }

      const { 
        q = '', 
        status, 
        diagnosis, 
        dateFrom, 
        dateTo, 
        page = '1', 
        limit = '10' 
      } = req.query;

      const pageNum = parseInt(page as string);
      const limitNum = parseInt(limit as string);
      const offset = (pageNum - 1) * limitNum;

      const filters = {
        status: status as string,
        diagnosis: diagnosis as string,
        dateFrom: dateFrom as string,
        dateTo: dateTo as string
      };

      // Pass user ID and role for data isolation
      const result = await storage.searchPatients(
        q as string, 
        filters, 
        limitNum, 
        offset,
        userId,
        user.role
      );
      
      res.json({
        patients: result.patients,
        total: result.total,
        page: pageNum,
        totalPages: Math.ceil(result.total / limitNum)
      });
    } catch (error) {
      console.error("Error fetching patients:", error);
      res.status(500).json({ message: "Failed to fetch patients" });
    }
  });

  app.get('/api/patients/:id', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      const patient = await storage.getPatient(req.params.id);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }
      
      // Data isolation: doctors can only view their own patients
      if (user.role === 'doctor' && patient.createdBy !== user.id) {
        return res.status(403).json({ message: "You don't have permission to view this patient" });
      }
      
      // Log activity
      await storage.createActivityLog({
        patientId: patient.id,
        userId: user.id,
        action: 'viewed',
        userName: `${user.firstName} ${user.lastName}`
      });
      
      res.json(patient);
    } catch (error) {
      console.error("Error fetching patient:", error);
      res.status(500).json({ message: "Failed to fetch patient" });
    }
  });

  app.put('/api/patients/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = req.user;
      
      if (!user) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      // Check if patient exists
      const existingPatient = await storage.getPatient(req.params.id);
      if (!existingPatient) {
        return res.status(404).json({ message: "Patient not found" });
      }

      // Data isolation: doctors can only edit their own patients
      if (user.role === 'doctor' && existingPatient.createdBy !== userId) {
        return res.status(403).json({ message: "You don't have permission to edit this patient" });
      }

      const validatedData = insertPatientSchema.partial().parse({
        ...req.body,
        lastModifiedBy: userId
      });

      const patient = await storage.updatePatient(req.params.id, validatedData);
      
      // Log activity
      await storage.createActivityLog({
        patientId: patient.id,
        userId: user.id,
        action: 'updated',
        userName: `${user.firstName} ${user.lastName}`
      });
      
      res.json(patient);
    } catch (error) {
      console.error("Error updating patient:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update patient" });
    }
  });

  app.delete('/api/patients/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = req.user;
      
      if (!user || user.role === 'user') {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      // Check if patient exists
      const existingPatient = await storage.getPatient(req.params.id);
      if (!existingPatient) {
        return res.status(404).json({ message: "Patient not found" });
      }

      // Data isolation: doctors can only delete their own patients
      if (user.role === 'doctor' && existingPatient.createdBy !== userId) {
        return res.status(403).json({ message: "You don't have permission to delete this patient" });
      }

      await storage.deletePatient(req.params.id);
      res.json({ message: "Patient deleted successfully" });
    } catch (error) {
      console.error("Error deleting patient:", error);
      res.status(500).json({ message: "Failed to delete patient" });
    }
  });

  app.get('/api/patients/:id/activity-logs', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      
      // Check if patient exists and verify permissions
      const patient = await storage.getPatient(req.params.id);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }
      
      // Data isolation: doctors can only view activity logs for their own patients
      if (user.role === 'doctor' && patient.createdBy !== user.id) {
        return res.status(403).json({ message: "You don't have permission to view this patient's activity logs" });
      }
      
      const logs = await storage.getPatientActivityLogs(req.params.id);
      res.json(logs);
    } catch (error) {
      console.error("Error fetching activity logs:", error);
      res.status(500).json({ message: "Failed to fetch activity logs" });
    }
  });

  // Dashboard/Statistics routes
  app.get('/api/dashboard/stats', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      const stats = await storage.getDashboardStats(user.id, user.role);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  app.get('/api/dashboard/diagnosis-stats', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      const { from, to } = req.query;
      let dateRange;
      if (from && to) {
        dateRange = { from: new Date(from as string), to: new Date(to as string) };
      }
      
      const stats = await storage.getDiagnosisStats(dateRange, user.id, user.role);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching diagnosis stats:", error);
      res.status(500).json({ message: "Failed to fetch diagnosis stats" });
    }
  });

  // Report routes
  app.post('/api/reports', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = req.user;
      
      if (!user || user.role === 'user') {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const validatedData = insertReportSchema.parse({
        ...req.body,
        generatedBy: userId
      });

      const report = await storage.createReport(validatedData);
      res.json(report);
    } catch (error) {
      console.error("Error creating report:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create report" });
    }
  });

  app.get('/api/reports', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = req.user;
      
      if (!user) {
        return res.status(401).json({ message: "User not found" });
      }

      const { page = '1', limit = '10' } = req.query;
      const pageNum = parseInt(page as string);
      const limitNum = parseInt(limit as string);
      const offset = (pageNum - 1) * limitNum;

      const result = await storage.getReports(
        user.role === 'super_admin' ? undefined : userId,
        limitNum,
        offset
      );
      
      res.json({
        reports: result.reports,
        total: result.total,
        page: pageNum,
        totalPages: Math.ceil(result.total / limitNum)
      });
    } catch (error) {
      console.error("Error fetching reports:", error);
      res.status(500).json({ message: "Failed to fetch reports" });
    }
  });

  app.get('/api/reports/:id', isAuthenticated, async (req: any, res) => {
    try {
      const reportId = req.params.id;
      const userId = req.user.id;
      const user = req.user;
      
      if (!user) {
        return res.status(401).json({ message: "User not found" });
      }

      const report = await storage.getReportById(reportId);
      
      if (!report) {
        return res.status(404).json({ message: "Report not found" });
      }

      // Check permissions: super_admin can see all, others only their own
      if (user.role !== 'super_admin' && report.generatedBy !== userId) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      res.json(report);
    } catch (error) {
      console.error("Error fetching report:", error);
      res.status(500).json({ message: "Failed to fetch report" });
    }
  });

  // Configure multer for file uploads
  const uploadsDir = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const multerStorage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
  });

  const upload = multer({ 
    storage: multerStorage,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      const allowedMimeTypes = [
        'image/jpeg', 'image/jpg', 'image/png', 'image/gif',
        'application/pdf', 'application/msword', 
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ];
      
      if (allowedMimeTypes.includes(file.mimetype)) {
        return cb(null, true);
      } else {
        cb(new Error('Invalid file type. Only images (JPEG, PNG, GIF) and documents (PDF, DOC, DOCX) are allowed.'));
      }
    }
  });

  const sqlUpload = multer({
    storage: multerStorage,
    limits: { fileSize: 50 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      if (file.originalname.endsWith('.sql') || file.mimetype === 'application/sql' || file.mimetype === 'text/plain') {
        return cb(null, true);
      } else {
        cb(new Error('Invalid file type. Only SQL files are allowed.'));
      }
    }
  });

  // Multer error handling middleware
  app.use((error: any, req: any, res: any, next: any) => {
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ message: 'File size exceeds the 10MB limit' });
      }
      return res.status(400).json({ message: error.message });
    } else if (error) {
      return res.status(400).json({ message: error.message });
    }
    next();
  });

  // Serve uploaded files with authentication
  app.use('/uploads', isAuthenticated, express.static(uploadsDir));

  // File upload endpoint
  app.post('/api/upload', isAuthenticated, upload.single('file'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const fileUrl = `/uploads/${req.file.filename}`;
      res.json({ 
        success: true, 
        fileUrl,
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size
      });
    } catch (error) {
      console.error("Error uploading file:", error);
      res.status(500).json({ message: "Failed to upload file" });
    }
  });

  // Multiple files upload endpoint
  app.post('/api/upload-multiple', isAuthenticated, upload.array('files', 10), async (req: any, res) => {
    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ message: "No files uploaded" });
      }

      const files = (req.files as Express.Multer.File[]).map(file => ({
        fileUrl: `/uploads/${file.filename}`,
        filename: file.filename,
        originalName: file.originalname,
        size: file.size
      }));

      res.json({ 
        success: true, 
        files
      });
    } catch (error) {
      console.error("Error uploading files:", error);
      res.status(500).json({ message: "Failed to upload files" });
    }
  });

  // Bootstrap route to create first super admin (only works if no users exist)
  app.post('/api/bootstrap-admin', async (req, res) => {
    try {
      const { email, password, firstName, lastName } = req.body;

      const existingUsers = await storage.getAllUsers();
      if (existingUsers.length > 0) {
        return res.status(403).json({ message: "Admin already exists. This endpoint is disabled." });
      }

      if (!email || !password || !firstName || !lastName) {
        return res.status(400).json({ message: "All fields are required" });
      }

      const bcrypt = await import("bcryptjs");
      const hashedPassword = await bcrypt.hash(password, 10);

      const admin = await storage.createUser({
        email,
        password: hashedPassword,
        firstName,
        lastName,
        role: 'super_admin',
        isActive: true,
        isApproved: true,
      });

      res.json({
        message: "Super admin created successfully",
        user: toPublicUser(admin)
      });
    } catch (error) {
      console.error("Bootstrap admin error:", error);
      res.status(500).json({ message: "Failed to create admin" });
    }
  });

  // User management routes (admin only)
  app.get('/api/users', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      
      if (!user || user.role !== 'super_admin') {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const users = await storage.getAllUsers();
      res.json(users.map(toPublicUser));
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.patch('/api/users/:id/approve', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      
      if (!user || user.role !== 'super_admin') {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const updatedUser = await storage.approveUser(req.params.id);
      res.json(toPublicUser(updatedUser));
    } catch (error) {
      console.error("Error approving user:", error);
      res.status(500).json({ message: "Failed to approve user" });
    }
  });

  app.patch('/api/users/:id/toggle-active', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      
      if (!user || user.role !== 'super_admin') {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const { isActive } = req.body;
      const updatedUser = await storage.toggleUserActive(req.params.id, isActive);
      res.json(toPublicUser(updatedUser));
    } catch (error) {
      console.error("Error toggling user active status:", error);
      res.status(500).json({ message: "Failed to update user status" });
    }
  });

  app.post('/api/users/:id/reset-password', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      
      if (!user || user.role !== 'super_admin') {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const { newPassword } = req.body;
      
      if (!newPassword || newPassword.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters long" });
      }

      // Hash the new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      
      // Update user password
      const updatedUser = await storage.updateUserPassword(req.params.id, hashedPassword);
      
      res.json({ 
        message: "Password reset successfully",
        user: toPublicUser(updatedUser),
        success: true 
      });
    } catch (error) {
      console.error("Error resetting user password:", error);
      res.status(500).json({ message: "Failed to reset password" });
    }
  });

  // Database backup/restore endpoints (for private use only)
  const DB_SECRET = process.env.DB_BACKUP_SECRET || 'backup123';
  
  app.post('/api/db-backup', async (req, res) => {
    try {
      const { secret } = req.body;
      
      if (secret !== DB_SECRET) {
        return res.status(403).json({ message: "Invalid secret" });
      }

      const { exec } = await import('child_process');
      const { promisify } = await import('util');
      const execAsync = promisify(exec);
      
      const timestamp = Date.now();
      const filename = `database-backup_${timestamp}.sql`;
      const filepath = `/tmp/${filename}`;
      
      const dbUrl = process.env.DATABASE_URL;
      if (!dbUrl) {
        return res.status(500).json({ message: "Database URL not configured" });
      }

      await execAsync(`pg_dump "${dbUrl}" > ${filepath}`);
      
      res.setHeader('Content-Type', 'application/sql');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      
      const fileStream = fs.createReadStream(filepath);
      fileStream.pipe(res);
      
      fileStream.on('end', () => {
        fs.unlinkSync(filepath);
      });
      
      fileStream.on('error', (err) => {
        console.error("Error streaming backup:", err);
        fs.unlinkSync(filepath);
      });
    } catch (error) {
      console.error("Error creating backup:", error);
      res.status(500).json({ message: "Failed to create backup" });
    }
  });

  app.post('/api/db-restore', sqlUpload.single('file'), async (req: any, res) => {
    try {
      const { secret } = req.body;
      
      if (secret !== DB_SECRET) {
        return res.status(403).json({ message: "Invalid secret" });
      }

      if (!req.file) {
        return res.status(400).json({ message: "No SQL file uploaded" });
      }

      const { exec } = await import('child_process');
      const { promisify } = await import('util');
      const execAsync = promisify(exec);
      
      const dbUrl = process.env.DATABASE_URL;
      if (!dbUrl) {
        return res.status(500).json({ message: "Database URL not configured" });
      }

      await execAsync(`psql "${dbUrl}" < ${req.file.path}`);
      
      fs.unlinkSync(req.file.path);
      
      res.json({ 
        message: "Database restored successfully",
        success: true 
      });
    } catch (error) {
      console.error("Error restoring database:", error);
      res.status(500).json({ message: "Failed to restore database" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
