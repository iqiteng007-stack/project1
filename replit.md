# Overview

This Patient Management System is a full-stack web application for the Department of Cardiology at Dhaka Medical College and Hospital (DMCH). It facilitates comprehensive patient data entry, management, and reporting for cardiovascular care, featuring role-based access control.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend
- **Framework**: React with TypeScript (Vite)
- **UI**: shadcn/ui, Radix UI, Tailwind CSS
- **State Management**: TanStack Query
- **Routing**: Wouter
- **Forms**: React Hook Form with Zod
- **Responsiveness**: Mobile-first design with Tailwind breakpoints.

## Backend
- **Runtime**: Node.js with Express (TypeScript, ES modules)
- **Authentication**: Custom Passport.js local strategy
- **Session Management**: Express sessions with PostgreSQL storage
- **API Design**: RESTful with role-based access control
- **Modular Architecture**: Auto-loading module system with dynamic configuration from JSON files

## Database
- **ORM**: Drizzle ORM (PostgreSQL dialect)
- **Database**: PostgreSQL (Neon Database)
- **Migrations**: Drizzle Kit
- **Schema**: Shared TypeScript definitions with Zod.

## Authentication & Authorization
- Custom passport-local strategy with bcrypt hashing.
- PostgreSQL-backed sessions (connect-pg-simple).
- Three-tier role system: `super_admin`, `doctor`, `user`.
- Security features: HTTP-only cookies, session fixation protection, CSRF protection, server-side role authorization.
- New users require administrator approval.

## Data Isolation & Multi-Tenancy
- **Doctor Data Isolation**: Doctors only access patients they created.
- **Super Admin/Executive Access**: Full data visibility.
- **Implementation**: Filtering at the storage layer and permission checks at the route layer ensure data segregation.

## Key Data Models
- **Users**: Role-based management, BMDC registration tracking, mobile number verification (pending).
- **Patients**: Comprehensive records including medical history, risk factors, comorbidities, and detailed laboratory tests. All medical decimal fields use precision 4, scale 2.
- **Reports**: Generated analytics.
- **Sessions**: Secure session storage.

## Dynamic Configuration System (Added October 16, 2025)
- **Config Manager**: Centralized configuration management via `server/config/configManager.ts` reading from `server/config/data.json`
- **Modular Routes**: Auto-loading module system (`server/modules/loader.ts`) that dynamically discovers and registers route modules
- **API Endpoints**:
  - `/api/departments` - CRUD operations for department management (admin only for mutations)
  - `/api/forms` - CRUD operations for form definitions (admin only for mutations)
  - `/api/features` - Feature flag management (admin only for updates)
  - `/api/settings` - System settings management (admin only)
- **Configuration Data**: Departments, forms, features, and system settings stored in JSON format for easy modification
- **Module Structure**: Each module in `/server/modules/` exports route registration functions that are automatically loaded on startup

## Admin Panel (Added October 16, 2025)
A comprehensive admin interface accessible at `/admin` for super administrators to manage system configuration:

**Dashboard** (`/admin`) - Navigation hub with cards for each configuration area
**Departments Editor** (`/admin/departments`) - Full CRUD for departments:
- Create/edit/delete departments
- Configure hospital name, visit days, report types
- Enable/disable departments
- Inline validation with Zod schemas

**Forms Editor** (`/admin/forms`) - Dynamic form schema builder (Updated October 16, 2025):
- Create/edit/delete form definitions with simple schema: `{ id, name, fields[] }`
- Each field supports: `{ label, type, required?, options? }`
- Supported field types: text, email, number, select, checkbox, textarea, date, tel
- Inline field editor with type selection and options for select fields
- React Hook Form with useFieldArray for dynamic field management
- Real-time validation with Zod schemas

**Feature Manager** (`/admin/features` & `/admin/settings`) - System configuration:
- Toggle feature flags (voice recognition, BMI calculation, file upload, etc.)
- Configure system settings (session timeout, password requirements, page size)
- View feature descriptions and metadata
- Real-time updates without server restart

All admin pages are protected with super_admin role checks and use shadcn/ui components with React Hook Form and TanStack Query.

## Key Features
- **Voice Recognition for Patient Forms**: Fully implemented using Web Speech API for hands-free data entry across various field types (text, numeric, decimal, checkboxes, dropdowns). Features smart parsing, case-insensitivity, and local processing for privacy.
- **BMI Auto-Calculation**: Real-time BMI calculation based on user-entered weight (kg) and height (m), stored in the database.
- **Password Reset System**: Admin-assisted, secure password reset flow with one-time-use tokens. No self-service reset.

# External Dependencies

## Core Framework
- **@neondatabase/serverless**: PostgreSQL connection.
- **drizzle-orm**: Type-safe ORM.
- **@tanstack/react-query**: Server state management.
- **wouter**: Client-side routing.

## UI & Styling
- **@radix-ui/**: UI primitives.
- **tailwindcss**: CSS framework.
- **class-variance-authority**: Component variant management.
- **lucide-react**: Icon library.

## Authentication & Security
- **passport**: Authentication middleware.
- **bcryptjs**: Password hashing.
- **express-session**: Session management.
- **connect-pg-simple**: PostgreSQL session store.

## Forms & Validation
- **react-hook-form**: Form state management.
- **@hookform/resolvers**: Validation resolvers.
- **zod**: Runtime type validation.
- **drizzle-zod**: Drizzle/Zod integration.

## Development Tools
- **@replit/vite-plugin-***: Replit-specific enhancements.
- **typescript**: Type safety.
- **vite**: Build tool and dev server.