# Overview

This is a Patient Management System for the Department of Cardiology at Dhaka Medical College and Hospital (DMCH). The application is designed to handle comprehensive patient data entry, management, and reporting for cardiovascular care. It's built as a full-stack web application with a React frontend and Express backend, featuring role-based access control for medical staff.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and CSS variables
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for client-side routing
- **Forms**: React Hook Form with Zod validation

## Backend Architecture
- **Runtime**: Node.js with Express framework
- **Language**: TypeScript with ES modules
- **Authentication**: Replit Auth with OpenID Connect (OIDC)
- **Session Management**: Express sessions with PostgreSQL storage
- **API Design**: RESTful endpoints with role-based access control

## Database Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Database**: PostgreSQL (configured for Neon Database)
- **Migrations**: Drizzle Kit for schema management
- **Schema**: Shared TypeScript schema definitions with Zod validation

## Authentication & Authorization
- **Provider**: Replit Auth integration with OIDC
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple
- **Role System**: Three-tier access control (super_admin, doctor, user)
- **Security**: HTTP-only cookies with secure flag for production

## Key Data Models
- **Users**: Role-based user management with profile information
- **Patients**: Comprehensive patient records with medical history, risk factors, and clinical data
- **Reports**: Generated reports and analytics
- **Sessions**: Secure session storage for authentication

## Development Environment
- **Development Server**: Vite dev server with HMR
- **Build Process**: Vite for frontend, esbuild for backend bundling
- **Development Tools**: Replit-specific plugins for enhanced development experience

# External Dependencies

## Core Framework Dependencies
- **@neondatabase/serverless**: PostgreSQL connection for serverless environments
- **drizzle-orm**: Type-safe ORM for database operations
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight client-side routing

## UI & Styling
- **@radix-ui/**: Collection of unstyled UI primitives for accessibility
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **lucide-react**: Icon library

## Authentication & Security
- **openid-client**: OpenID Connect client implementation
- **passport**: Authentication middleware
- **express-session**: Session management
- **connect-pg-simple**: PostgreSQL session store

## Forms & Validation
- **react-hook-form**: Form state management
- **@hookform/resolvers**: Form validation resolvers
- **zod**: Runtime type validation
- **drizzle-zod**: Integration between Drizzle and Zod

## Development Tools
- **@replit/vite-plugin-***: Replit-specific development enhancements
- **typescript**: Type safety and development experience
- **vite**: Fast build tool and development server