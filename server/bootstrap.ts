import bcrypt from "bcryptjs";
import { storage } from "./storage";

const ADMIN_EMAIL = "admin@hospital.com";
const ADMIN_PASSWORD = "admin123";

export async function ensureDefaultAdmin() {
  try {
    console.log("Checking for default admin account...");
    
    const existingAdmin = await storage.getUserByEmail(ADMIN_EMAIL);
    
    if (existingAdmin) {
      console.log("Default admin account exists, ensuring password is correct...");
      const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);
      
      await storage.updateUserPassword(existingAdmin.id, hashedPassword);
      
      if (!existingAdmin.isActive || !existingAdmin.isApproved) {
        await storage.approveUser(existingAdmin.id);
        console.log("Default admin account activated and approved");
      }
      
      console.log("Default admin account password updated and verified");
    } else {
      console.log("Creating default admin account...");
      const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);
      
      await storage.createUser({
        email: ADMIN_EMAIL,
        password: hashedPassword,
        firstName: "Admin",
        lastName: "User",
        role: "super_admin",
        isActive: true,
        isApproved: true,
        mobileNumber: null,
        mobileVerified: false,
        bmdcRegistrationNumber: null,
      });
      
      console.log(`Default admin account created successfully`);
      console.log(`Email: ${ADMIN_EMAIL}`);
      console.log(`Password: ${ADMIN_PASSWORD}`);
    }
  } catch (error) {
    console.error("Error ensuring default admin account:", error);
  }
}
