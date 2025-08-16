# Permit Package Manager

## Overview

A comprehensive construction permit management system built as a full-stack web application. The system allows users to manage permit packages, track progress through county-specific checklists, upload and organize documents, and monitor status changes through various approval stages. The application serves construction professionals, contractors, and permit applicants who need to efficiently manage multiple permit applications across different counties.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React 18** with TypeScript for type safety and modern development experience
- **Vite** as the build tool for fast development and optimized production builds
- **TailwindCSS** with **shadcn/ui** component library for consistent, accessible UI components
- **Wouter** for lightweight client-side routing
- **TanStack Query** for server state management, caching, and data synchronization
- **React Hook Form** with **Zod** for form validation and type-safe data handling
- **date-fns** for date manipulation and formatting

### Backend Architecture
- **Express.js** server with TypeScript for type-safe API development
- **RESTful API** design with CRUD operations for permits, counties, checklists, and documents
- **Neon Serverless** PostgreSQL database with connection pooling
- **Drizzle ORM** for type-safe database queries and schema management
- Modular route handling with centralized error handling middleware
- Request/response logging for development and debugging

### Database Design
- **PostgreSQL** as primary database with the following core entities:
  - Users: Authentication and user management
  - Counties: Geographic regions with specific permit requirements
  - Permit Packages: Core permit applications with project details
  - Checklist Items: County-specific requirements that can be marked complete
  - Documents: File attachments linked to permits
  - Status History: Audit trail of permit status changes
- **Drizzle migrations** for version-controlled schema changes
- UUID primary keys for better scalability and security

### File Storage Strategy
- **Google Cloud Storage** integration for document uploads
- **Uppy** file upload library with drag-and-drop, progress tracking, and AWS S3 compatibility
- File metadata stored in database with cloud storage URLs
- Support for multiple file types (PDF, images, documents)

### State Management
- **TanStack Query** for server state with automatic caching and background updates
- Local component state for UI interactions
- Form state managed by React Hook Form with Zod validation schemas
- Toast notifications for user feedback on actions

### Development Environment
- **TypeScript** configuration with strict mode for type safety
- **ESBuild** for server bundling in production
- **Vite** development server with hot module replacement
- **PostCSS** with Autoprefixer for CSS processing
- Path aliases for clean imports (@/, @shared/, @assets/)

### Authentication & Security
- User authentication system with password-based login
- Session management for maintaining user state
- Role-based access patterns (though roles not fully implemented in current schema)
- Input validation using Zod schemas on both client and server

### API Architecture
- RESTful endpoints following conventional patterns:
  - GET /api/counties - List all counties
  - GET /api/permits - List permits with filtering
  - POST /api/permits - Create new permit
  - PUT /api/permits/:id - Update permit
  - DELETE /api/permits/:id - Remove permit
- Structured error responses with appropriate HTTP status codes
- Request/response logging for monitoring and debugging

### Build & Deployment
- **Vite** builds optimized production bundle for client
- **ESBuild** bundles server code for Node.js deployment
- Separate build outputs: client to dist/public, server to dist/
- Environment variables for database connection and external service configuration