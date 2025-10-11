import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import connectPg from "connect-pg-simple";
import bcrypt from "bcryptjs";
import { storage } from "./storage";
import type { User } from "@shared/schema";

export function toPublicUser(user: User) {
  const { password, ...publicUser } = user;
  return publicUser;
}

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  return session({
    secret: process.env.SESSION_SECRET || "your-secret-key-change-in-production",
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: sessionTtl,
    },
  });
}

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(
      {
        usernameField: "email",
        passwordField: "password",
      },
      async (email, password, done) => {
        try {
          const user = await storage.getUserByEmail(email);
          
          if (!user) {
            return done(null, false, { message: "Invalid email or password" });
          }

          const isValidPassword = await bcrypt.compare(password, user.password);
          
          if (!isValidPassword) {
            return done(null, false, { message: "Invalid email or password" });
          }

          if (!user.isApproved) {
            return done(null, false, { message: "Your account is pending administrator approval" });
          }

          if (!user.isActive) {
            return done(null, false, { message: "Your account has been deactivated" });
          }

          return done(null, user);
        } catch (error) {
          return done(error);
        }
      }
    )
  );

  passport.serializeUser((user: any, cb) => {
    cb(null, user.id);
  });

  passport.deserializeUser(async (id: string, cb) => {
    try {
      const user = await storage.getUser(id);
      cb(null, user);
    } catch (error) {
      cb(error);
    }
  });

  app.post("/api/login", (req, res, next) => {
    passport.authenticate("local", (err: any, user: User | false, info: any) => {
      if (err) {
        return res.status(500).json({ message: "Login failed" });
      }
      
      if (!user) {
        return res.status(401).json({ message: info?.message || "Invalid credentials" });
      }

      // Regenerate session before login to prevent fixation attacks
      req.session.regenerate((err) => {
        if (err) {
          return res.status(500).json({ message: "Login failed" });
        }

        req.login(user, (err) => {
          if (err) {
            return res.status(500).json({ message: "Login failed" });
          }

          req.session.save((err) => {
            if (err) {
              return res.status(500).json({ message: "Login failed" });
            }
            return res.json({ user: toPublicUser(user) });
          });
        });
      });
    })(req, res, next);
  });

  app.post("/api/signup", async (req, res) => {
    try {
      const { email, password, firstName, lastName, role = "user", mobileNumber, bmdcRegistrationNumber } = req.body;

      if (!email || !password || !firstName || !lastName) {
        return res.status(400).json({ message: "All fields are required" });
      }

      if (role && !["doctor", "user"].includes(role)) {
        return res.status(400).json({ message: "Invalid role. Must be 'doctor' or 'user'" });
      }

      // Validate and format mobile number for doctors
      let formattedMobileNumber = null;
      if (role === "doctor") {
        if (!mobileNumber) {
          return res.status(400).json({ message: "Mobile number is required for doctors" });
        }
        
        // Validate BMDC Registration Number
        const trimmedBmdcNumber = bmdcRegistrationNumber?.trim();
        if (!trimmedBmdcNumber) {
          return res.status(400).json({ message: "BMDC Registration Number is required for doctors" });
        }
        
        // Basic format validation (alphanumeric with optional dashes)
        if (!/^[A-Za-z0-9-]+$/.test(trimmedBmdcNumber)) {
          return res.status(400).json({ message: "Invalid BMDC Registration Number format" });
        }
        
        // Extract digits only and validate format
        const cleanNumber = mobileNumber.replace(/\D/g, '');
        
        // Handle if they included +880 or just the 10 digits
        let finalNumber = cleanNumber;
        if (cleanNumber.startsWith('880')) {
          finalNumber = cleanNumber.substring(3);
        }
        
        // Validate it's exactly 10 digits
        if (!/^\d{10}$/.test(finalNumber)) {
          return res.status(400).json({ 
            message: "Mobile number must be exactly 10 digits (Bangladesh format)" 
          });
        }
        
        // Format with +880 prefix
        formattedMobileNumber = `+880${finalNumber}`;
      }

      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "Email already registered" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const newUser = await storage.createUser({
        email,
        password: hashedPassword,
        firstName,
        lastName,
        mobileNumber: formattedMobileNumber,
        mobileVerified: false,
        bmdcRegistrationNumber: role === "doctor" ? bmdcRegistrationNumber?.trim() : null,
        role: role || "user",
        isActive: true,
        isApproved: false,
      });

      res.json({ 
        message: "Account created successfully. Please wait for administrator approval.",
        user: toPublicUser(newUser)
      });
    } catch (error) {
      console.error("Signup error:", error);
      res.status(500).json({ message: "Failed to create account" });
    }
  });

  app.post("/api/logout", (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      req.session.destroy((err) => {
        if (err) {
          return res.status(500).json({ message: "Logout failed" });
        }
        res.json({ message: "Logged out successfully" });
      });
    });
  });
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const user = req.user as User;
  
  if (!user.isApproved) {
    return res.status(403).json({ message: "Account pending approval" });
  }

  if (!user.isActive) {
    return res.status(403).json({ message: "Account deactivated" });
  }

  next();
};
