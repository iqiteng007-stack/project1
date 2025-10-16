import type { Express } from "express";
import { configManager, type Department } from "../config/configManager";
import { isAuthenticated } from "../replitAuth";
import { z } from "zod";

const departmentSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  hospitalName: z.string().min(1),
  shortName: z.string().min(1),
  enabled: z.boolean(),
  logoPath: z.string().optional(),
  bannerPath: z.string().optional(),
  visitDays: z.array(z.string()),
  reportTypes: z.array(z.string())
});

const updateDepartmentSchema = departmentSchema.partial().omit({ id: true });

export function registerDepartmentRoutes(app: Express) {
  /**
   * GET /api/departments
   * Get all departments (public or authenticated based on requirements)
   */
  app.get('/api/departments', async (req, res) => {
    try {
      const { enabled } = req.query;
      
      let departments: Department[];
      if (enabled === 'true') {
        departments = configManager.getEnabledDepartments();
      } else {
        departments = configManager.getDepartments();
      }
      
      res.json(departments);
    } catch (error) {
      console.error("Error fetching departments:", error);
      res.status(500).json({ message: "Failed to fetch departments" });
    }
  });

  /**
   * GET /api/departments/:id
   * Get a specific department by ID
   */
  app.get('/api/departments/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const department = configManager.getDepartment(id);
      
      if (!department) {
        return res.status(404).json({ message: "Department not found" });
      }
      
      res.json(department);
    } catch (error) {
      console.error("Error fetching department:", error);
      res.status(500).json({ message: "Failed to fetch department" });
    }
  });

  /**
   * POST /api/departments
   * Create a new department (admin only)
   */
  app.post('/api/departments', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      
      if (!user || user.role !== 'super_admin') {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const validated = departmentSchema.parse(req.body);
      
      // Check if department ID already exists
      const existing = configManager.getDepartment(validated.id);
      if (existing) {
        return res.status(400).json({ message: "Department ID already exists" });
      }
      
      configManager.addDepartment(validated);
      res.status(201).json({ message: "Department created successfully", department: validated });
    } catch (error) {
      console.error("Error creating department:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create department" });
    }
  });

  /**
   * PUT /api/departments/:id
   * Update a department (admin only)
   */
  app.put('/api/departments/:id', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      
      if (!user || user.role !== 'super_admin') {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const { id } = req.params;
      const validated = updateDepartmentSchema.parse(req.body);
      
      const updated = configManager.updateDepartment(id, validated);
      
      if (!updated) {
        return res.status(404).json({ message: "Department not found" });
      }
      
      res.json({ message: "Department updated successfully", department: updated });
    } catch (error) {
      console.error("Error updating department:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update department" });
    }
  });

  /**
   * DELETE /api/departments/:id
   * Delete a department (admin only)
   */
  app.delete('/api/departments/:id', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      
      if (!user || user.role !== 'super_admin') {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const { id } = req.params;
      const deleted = configManager.deleteDepartment(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Department not found" });
      }
      
      res.json({ message: "Department deleted successfully" });
    } catch (error) {
      console.error("Error deleting department:", error);
      res.status(500).json({ message: "Failed to delete department" });
    }
  });
}
