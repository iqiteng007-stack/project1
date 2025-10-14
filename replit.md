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

## Key Features
- **Voice Recognition for Patient Forms**: Fully implemented using Web Speech API for hands-free data entry across various field types (text, numeric, decimal, checkboxes, dropdowns). Features smart parsing, case-insensitivity, and local processing for privacy.
- **Voice-to-Text for Diagnosis Field** (Added October 14, 2025): Microphone button next to Diagnosis/Clinical Impression label allows voice dictation. Speech is automatically transcribed and appended to textarea. Multiple sessions supported with proper spacing. Red pulse animation when listening. Toast notifications for feedback. Local processing only.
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