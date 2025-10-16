import type { Express } from "express";
import { configManager, type Form } from "../config/configManager";
import { isAuthenticated } from "../replitAuth";
import { z } from "zod";

const formSectionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  order: z.number().int().positive(),
  fields: z.array(z.string())
});

const formSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  departmentId: z.string().min(1),
  enabled: z.boolean(),
  sections: z.array(formSectionSchema)
});

const updateFormSchema = formSchema.partial().omit({ id: true });

export function registerFormRoutes(app: Express) {
  /**
   * GET /api/forms
   * Get all forms, optionally filtered by department
   */
  app.get('/api/forms', async (req, res) => {
    try {
      const { departmentId, enabled } = req.query;
      
      let forms: Form[];
      
      if (departmentId) {
        forms = configManager.getFormsByDepartment(departmentId as string);
      } else {
        forms = configManager.getForms();
      }
      
      if (enabled === 'true') {
        forms = forms.filter(form => form.enabled);
      }
      
      res.json(forms);
    } catch (error) {
      console.error("Error fetching forms:", error);
      res.status(500).json({ message: "Failed to fetch forms" });
    }
  });

  /**
   * GET /api/forms/:id
   * Get a specific form by ID
   */
  app.get('/api/forms/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const form = configManager.getForm(id);
      
      if (!form) {
        return res.status(404).json({ message: "Form not found" });
      }
      
      res.json(form);
    } catch (error) {
      console.error("Error fetching form:", error);
      res.status(500).json({ message: "Failed to fetch form" });
    }
  });

  /**
   * POST /api/forms
   * Create a new form (admin only)
   */
  app.post('/api/forms', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      
      if (!user || user.role !== 'super_admin') {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const validated = formSchema.parse(req.body);
      
      // Check if form ID already exists
      const existing = configManager.getForm(validated.id);
      if (existing) {
        return res.status(400).json({ message: "Form ID already exists" });
      }
      
      // Verify department exists
      const department = configManager.getDepartment(validated.departmentId);
      if (!department) {
        return res.status(400).json({ message: "Department not found" });
      }
      
      configManager.addForm(validated);
      res.status(201).json({ message: "Form created successfully", form: validated });
    } catch (error) {
      console.error("Error creating form:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create form" });
    }
  });

  /**
   * PUT /api/forms/:id
   * Update a form (admin only)
   */
  app.put('/api/forms/:id', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      
      if (!user || user.role !== 'super_admin') {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const { id } = req.params;
      const validated = updateFormSchema.parse(req.body);
      
      // If departmentId is being updated, verify it exists
      if (validated.departmentId) {
        const department = configManager.getDepartment(validated.departmentId);
        if (!department) {
          return res.status(400).json({ message: "Department not found" });
        }
      }
      
      const updated = configManager.updateForm(id, validated);
      
      if (!updated) {
        return res.status(404).json({ message: "Form not found" });
      }
      
      res.json({ message: "Form updated successfully", form: updated });
    } catch (error) {
      console.error("Error updating form:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update form" });
    }
  });

  /**
   * DELETE /api/forms/:id
   * Delete a form (admin only)
   */
  app.delete('/api/forms/:id', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      
      if (!user || user.role !== 'super_admin') {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const { id } = req.params;
      const deleted = configManager.deleteForm(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Form not found" });
      }
      
      res.json({ message: "Form deleted successfully" });
    } catch (error) {
      console.error("Error deleting form:", error);
      res.status(500).json({ message: "Failed to delete form" });
    }
  });

  /**
   * GET /api/features
   * Get all features
   */
  app.get('/api/features', async (req, res) => {
    try {
      const { enabled } = req.query;
      
      let features = configManager.getFeatures();
      
      if (enabled === 'true') {
        features = configManager.getEnabledFeatures();
      }
      
      res.json(features);
    } catch (error) {
      console.error("Error fetching features:", error);
      res.status(500).json({ message: "Failed to fetch features" });
    }
  });

  /**
   * GET /api/features/:id
   * Get a specific feature by ID
   */
  app.get('/api/features/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const feature = configManager.getFeature(id);
      
      if (!feature) {
        return res.status(404).json({ message: "Feature not found" });
      }
      
      res.json(feature);
    } catch (error) {
      console.error("Error fetching feature:", error);
      res.status(500).json({ message: "Failed to fetch feature" });
    }
  });

  /**
   * PUT /api/features/:id
   * Update a feature (admin only)
   */
  app.put('/api/features/:id', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      
      if (!user || user.role !== 'super_admin') {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const { id } = req.params;
      const updated = configManager.updateFeature(id, req.body);
      
      if (!updated) {
        return res.status(404).json({ message: "Feature not found" });
      }
      
      res.json({ message: "Feature updated successfully", feature: updated });
    } catch (error) {
      console.error("Error updating feature:", error);
      res.status(500).json({ message: "Failed to update feature" });
    }
  });

  /**
   * GET /api/settings
   * Get system settings
   */
  app.get('/api/settings', isAuthenticated, async (req: any, res) => {
    try {
      const settings = configManager.getSettings();
      res.json(settings);
    } catch (error) {
      console.error("Error fetching settings:", error);
      res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  /**
   * PUT /api/settings
   * Update system settings (admin only)
   */
  app.put('/api/settings', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      
      if (!user || user.role !== 'super_admin') {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const updated = configManager.updateSettings(req.body);
      res.json({ message: "Settings updated successfully", settings: updated });
    } catch (error) {
      console.error("Error updating settings:", error);
      res.status(500).json({ message: "Failed to update settings" });
    }
  });
}
