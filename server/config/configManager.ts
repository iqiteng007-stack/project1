import fs from 'fs';
import path from 'path';

export interface Department {
  id: string;
  name: string;
  hospitalName: string;
  shortName: string;
  enabled: boolean;
  logoPath?: string;
  bannerPath?: string;
  visitDays: string[];
  reportTypes: string[];
}

export interface FormField {
  id: string;
  name: string;
  order: number;
  fields: string[];
}

export interface Form {
  id: string;
  name: string;
  departmentId: string;
  enabled: boolean;
  sections: FormField[];
}

export interface Feature {
  id: string;
  name: string;
  enabled: boolean;
  description: string;
  [key: string]: any;
}

export interface Settings {
  sessionTimeout: number;
  passwordMinLength: number;
  requireBMDC: boolean;
  requireMobileVerification: boolean;
  autoLogoutEnabled: boolean;
  defaultPageSize: number;
}

export interface ConfigData {
  departments: Department[];
  forms: Form[];
  features: Feature[];
  settings: Settings;
}

class ConfigManager {
  private configPath: string;
  private config: ConfigData | null = null;

  constructor() {
    this.configPath = path.join(process.cwd(), 'server', 'config', 'data.json');
  }

  /**
   * Load configuration from file
   */
  public loadConfig(): ConfigData {
    try {
      const rawData = fs.readFileSync(this.configPath, 'utf-8');
      this.config = JSON.parse(rawData);
      return this.config as ConfigData;
    } catch (error) {
      console.error('Error loading config:', error);
      throw new Error('Failed to load configuration');
    }
  }

  /**
   * Save configuration to file
   */
  public saveConfig(config: ConfigData): void {
    try {
      const jsonData = JSON.stringify(config, null, 2);
      fs.writeFileSync(this.configPath, jsonData, 'utf-8');
      this.config = config;
    } catch (error) {
      console.error('Error saving config:', error);
      throw new Error('Failed to save configuration');
    }
  }

  /**
   * Get all departments
   */
  public getDepartments(): Department[] {
    if (!this.config) {
      this.loadConfig();
    }
    return this.config!.departments;
  }

  /**
   * Get department by ID
   */
  public getDepartment(id: string): Department | undefined {
    return this.getDepartments().find(dept => dept.id === id);
  }

  /**
   * Get enabled departments only
   */
  public getEnabledDepartments(): Department[] {
    return this.getDepartments().filter(dept => dept.enabled);
  }

  /**
   * Add a new department
   */
  public addDepartment(department: Department): void {
    if (!this.config) {
      this.loadConfig();
    }
    this.config!.departments.push(department);
    this.saveConfig(this.config!);
  }

  /**
   * Update a department
   */
  public updateDepartment(id: string, updates: Partial<Department>): Department | null {
    if (!this.config) {
      this.loadConfig();
    }
    const index = this.config!.departments.findIndex(dept => dept.id === id);
    if (index === -1) return null;

    this.config!.departments[index] = {
      ...this.config!.departments[index],
      ...updates
    };
    this.saveConfig(this.config!);
    return this.config!.departments[index];
  }

  /**
   * Delete a department
   */
  public deleteDepartment(id: string): boolean {
    if (!this.config) {
      this.loadConfig();
    }
    const initialLength = this.config!.departments.length;
    this.config!.departments = this.config!.departments.filter(dept => dept.id !== id);
    
    if (this.config!.departments.length < initialLength) {
      this.saveConfig(this.config!);
      return true;
    }
    return false;
  }

  /**
   * Get all forms
   */
  public getForms(): Form[] {
    if (!this.config) {
      this.loadConfig();
    }
    return this.config!.forms;
  }

  /**
   * Get form by ID
   */
  public getForm(id: string): Form | undefined {
    return this.getForms().find(form => form.id === id);
  }

  /**
   * Get forms by department
   */
  public getFormsByDepartment(departmentId: string): Form[] {
    return this.getForms().filter(form => form.departmentId === departmentId && form.enabled);
  }

  /**
   * Add a new form
   */
  public addForm(form: Form): void {
    if (!this.config) {
      this.loadConfig();
    }
    this.config!.forms.push(form);
    this.saveConfig(this.config!);
  }

  /**
   * Update a form
   */
  public updateForm(id: string, updates: Partial<Form>): Form | null {
    if (!this.config) {
      this.loadConfig();
    }
    const index = this.config!.forms.findIndex(form => form.id === id);
    if (index === -1) return null;

    this.config!.forms[index] = {
      ...this.config!.forms[index],
      ...updates
    };
    this.saveConfig(this.config!);
    return this.config!.forms[index];
  }

  /**
   * Delete a form
   */
  public deleteForm(id: string): boolean {
    if (!this.config) {
      this.loadConfig();
    }
    const initialLength = this.config!.forms.length;
    this.config!.forms = this.config!.forms.filter(form => form.id !== id);
    
    if (this.config!.forms.length < initialLength) {
      this.saveConfig(this.config!);
      return true;
    }
    return false;
  }

  /**
   * Get all features
   */
  public getFeatures(): Feature[] {
    if (!this.config) {
      this.loadConfig();
    }
    return this.config!.features;
  }

  /**
   * Get feature by ID
   */
  public getFeature(id: string): Feature | undefined {
    return this.getFeatures().find(feature => feature.id === id);
  }

  /**
   * Get enabled features only
   */
  public getEnabledFeatures(): Feature[] {
    return this.getFeatures().filter(feature => feature.enabled);
  }

  /**
   * Check if a feature is enabled
   */
  public isFeatureEnabled(id: string): boolean {
    const feature = this.getFeature(id);
    return feature ? feature.enabled : false;
  }

  /**
   * Update a feature
   */
  public updateFeature(id: string, updates: Partial<Feature>): Feature | null {
    if (!this.config) {
      this.loadConfig();
    }
    const index = this.config!.features.findIndex(feature => feature.id === id);
    if (index === -1) return null;

    this.config!.features[index] = {
      ...this.config!.features[index],
      ...updates
    };
    this.saveConfig(this.config!);
    return this.config!.features[index];
  }

  /**
   * Get settings
   */
  public getSettings(): Settings {
    if (!this.config) {
      this.loadConfig();
    }
    return this.config!.settings;
  }

  /**
   * Update settings
   */
  public updateSettings(updates: Partial<Settings>): Settings {
    if (!this.config) {
      this.loadConfig();
    }
    this.config!.settings = {
      ...this.config!.settings,
      ...updates
    };
    this.saveConfig(this.config!);
    return this.config!.settings;
  }

  /**
   * Get entire configuration
   */
  public getConfig(): ConfigData {
    if (!this.config) {
      this.loadConfig();
    }
    return this.config!;
  }
}

// Export singleton instance
export const configManager = new ConfigManager();

// Load config on startup
configManager.loadConfig();
