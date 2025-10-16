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
        
        // Try different naming conventions for route registration functions
        const possibleFunctionNames = [
          'registerRoutes',
          `register${capitalize(moduleName)}Routes`,
          `register${capitalize(singularize(moduleName))}Routes`
        ];
        
        let registered = false;
        for (const fnName of possibleFunctionNames) {
          if (typeof module[fnName] === 'function') {
            console.log(`Registering routes from module: ${moduleName} (using ${fnName})`);
            module[fnName](app);
            registered = true;
            break;
          }
        }
        
        if (!registered) {
          console.warn(`Module ${moduleName} does not export a route registration function. Tried: ${possibleFunctionNames.join(', ')}`);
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

/**
 * Helper function to convert plural to singular (simple version)
 */
function singularize(str: string): string {
  if (str.endsWith('ies')) {
    return str.slice(0, -3) + 'y';
  }
  if (str.endsWith('s')) {
    return str.slice(0, -1);
  }
  return str;
}
