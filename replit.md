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
- **Responsive Design**: 
  - Mobile-first approach with Tailwind breakpoints (sm, md, lg)
  - Sidebar hidden on mobile (<768px) with hamburger menu using Sheet component
  - Responsive padding, button layouts, and text sizing across all pages
  - All action buttons remain accessible on mobile devices

## Backend Architecture
- **Runtime**: Node.js with Express framework
- **Language**: TypeScript with ES modules
- **Authentication**: Custom passport-local authentication with email/password
- **Session Management**: Express sessions with PostgreSQL storage
- **API Design**: RESTful endpoints with role-based access control

## Database Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Database**: PostgreSQL (configured for Neon Database)
- **Migrations**: Drizzle Kit for schema management
- **Schema**: Shared TypeScript schema definitions with Zod validation

## Authentication & Authorization
- **Provider**: Custom passport-local strategy with bcrypt password hashing
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple
- **Role System**: Three-tier access control (super_admin, doctor, user)
- **Security Features**:
  - HTTP-only cookies with secure flag for production
  - Session fixation protection via session regeneration on login
  - Password sanitization (toPublicUser helper prevents password leaks)
  - CSRF protection via sameSite cookie policy
  - Server-side role authorization checks on admin endpoints
- **Approval Workflow**: New users default to isApproved=false and require administrator approval before login access

## Data Isolation & Multi-Tenancy
- **Doctor Data Isolation**: Each doctor can only view, edit, and delete patients they created
  - Patients filtered by `created_by` field matching the doctor's user ID
  - Dashboard statistics (patient count, critical cases, appointments) show only the doctor's patients
  - Report counts filtered by `generated_by` field
  - Activity logs access restricted to the doctor's own patients
  - Diagnosis statistics scoped to the doctor's patient data only
- **Super Admin Access**: Full visibility across all patients and data regardless of creator
- **Executive (User) Access**: Full visibility across all patients and data
- **Implementation**:
  - Filtering enforced at storage layer in `searchPatients`, `getDashboardStats`, `getDiagnosisStats`
  - Permission checks at route layer for individual patient operations (view, edit, delete, activity logs)
  - Cannot be bypassed through API manipulation - server-side validation on all endpoints

## Key Data Models
- **Users**: Role-based user management with profile information, mobile number verification for doctors, and BMDC registration number tracking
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
- **passport**: Authentication middleware with passport-local strategy
- **bcryptjs**: Password hashing and verification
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

# Key Features

## Voice Recognition for Patient Forms
- **Status**: Fully implemented using Web Speech API
- **Browser Support**: Chrome, Edge, Safari (requires browser with Web Speech API support)
- **Comprehensive Field Support**:
  - **Text Fields**: Name, address/residence, phone/mobile, occupation, registration number, diagnosis, complaints, symptom duration, ECG findings, lung findings, precordium findings
  - **Numeric Fields**: Age, pulse, SPO2, hemoglobin, hematocrit, platelet count
  - **Decimal Fields**: BMI, hemoglobin, hematocrit
  - **Blood Pressure**: Special "120/80" format parsing for systolic/diastolic
  - **Yes/No Radio Buttons**: Hypertension, diabetes mellitus, dyslipidemia, family history CAD, rheumatic fever, physical inactivity, consanguinity, recurrent RTI, failure to thrive
  - **Single Checkboxes**: Previous MI, PCI, CABG
  - **Checkbox Arrays**: Chief complaints (Chest Pain, Dyspnoea, Palpitations, Syncope)
  - **Comorbidity Arrays**: CKD, COPD, Stroke, PVD, Thyroid disorder, Rheumatologic Diseases
  - **Present/Absent Dropdowns**: Anemia, cyanosis, clubbing, edema
  - **Multi-option Dropdowns**: 
    - Gender (Male/Female/Other)
    - Referred from (Doctor/Hospital/Others)
    - Smoking status (Current/Former/Never)
    - Visit day (Sunday/Monday/Tuesday/Wednesday)
    - Birth history (Term/Preterm/NICU)
    - Pulse rhythm (Regular/Irregular)
- **Voice Command Examples**:
  - "Name: John Doe" → fills name field
  - "Age: 45" → fills age field
  - "Gender: Male" → sets gender to M
  - "Blood pressure: 120/80" → fills both BP fields
  - "Hypertension: Yes" → sets hypertension radio to Yes
  - "Diabetes: No" → sets diabetes radio to No
  - "Chief complaint: Chest Pain" → adds to complaints array
  - "CKD: Yes" → adds CKD to comorbidities array
  - "Comorbidity: CKD COPD Stroke" → adds multiple comorbidities
  - "Anemia: Present" → sets anemia to present
  - "Smoking: Never" → sets smoking status dropdown
- **Smart Features**:
  - Case-insensitive command recognition
  - Original text casing preserved in form fields
  - Duplicate prevention for array fields
  - Multiple formats: "Field: Value" or "Field is Value"
  - Automatic number extraction from voice input
  - Toast notifications confirm each field update
- **Privacy**: Processes locally in browser, no external API calls
- **UI/UX**: 
  - Microphone button with visual status indicators (red pulsing when listening)
  - Live transcript display showing recognized speech
  - Toast notifications for field updates
  - Comprehensive help instructions with examples
  - Only available during patient creation or editing
- **Implementation**:
  - Custom hook: `useVoiceRecognition` wraps Web Speech API
  - Component: `VoiceInput` with 50+ field mappings
  - Type-safe field handlers for all data types
  - Integrated into patient form with conditional rendering

# Pending Integrations

## Doctor Registration Requirements
- **Mobile Number Verification**:
  - Status: Schema implemented, verification pending
  - Format: E.164 format (+880 + 10 digits)
  - Validation: Server-side normalization and validation
  - Storage: Stored with mobileVerified flag
  - SMS Provider: Twilio (not configured - awaiting credentials)
  
- **BMDC Registration Number**:
  - Status: Fully implemented
  - Purpose: Track Bangladesh Medical & Dental Council registration for doctors
  - Validation: 
    - Required field for doctor signups
    - Server-side: Trims whitespace, validates alphanumeric with dashes pattern
    - Client-side: Real-time trimming, HTML pattern validation
    - Format: Alphanumeric with optional dashes (e.g., A-12345)
  - Security: Cannot be bypassed with whitespace or invalid characters
  - Storage: Stored in users.bmdc_registration_number column