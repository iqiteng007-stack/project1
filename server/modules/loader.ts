import type { Express } from "express";
import fs from "fs";
import path from "path";

export interface Module {
  name: string;
  registerRoutes?: (app: Express) => void;
  [key: string]: any;
}

/**
 * Dynamically loads all modules from the /server/modules directory
 * and registers their routes
 */
export async function loadModules(app: Express): Promise<void> {
  const modulesDir = path.join(process.cwd(), 'server', 'modules');
  
  try {
    // Get all .ts and .js files in the modules directory
    const files = fs.readdirSync(modulesDir)
      .filter(file => {
        const ext = path.extname(file);
        return (ext === '.ts' || ext === '.js') && file !== 'loader.ts';
      });

    console.log(`Loading ${files.length} module(s)...`);

    for (const file of files) {
      const moduleName = path.basename(file, path.extname(file));
      const modulePath = path.join(modulesDir, file);
      
      try {
        // Dynamic import for ES modules
        const module = await import(modulePath);
        
        // Check if module has a route registration function
        if (typeof module.registerRoutes === 'function') {
          console.log(`Registering routes from module: ${moduleName}`);
          module.registerRoutes(app);
        } else if (typeof module[`register${capitalize(moduleName)}Routes`] === 'function') {
          // Support for named exports like registerDepartmentRoutes
          const registerFn = module[`register${capitalize(moduleName)}Routes`];
          console.log(`Registering routes from module: ${moduleName}`);
          registerFn(app);
        } else {
          console.warn(`Module ${moduleName} does not export a route registration function`);
        }
      } catch (error) {
        console.error(`Error loading module ${moduleName}:`, error);
      }
    }

    console.log('All modules loaded successfully');
  } catch (error) {
    console.error('Error loading modules:', error);
    throw error;
  }
}

/**
 * Helper function to capitalize first letter
 */
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
