# Replit.md

## Overview

A cybersecurity threat scanner application with a dark, cyberpunk-themed UI. The app simulates device security scans, detects threats like screen mirroring attacks, and provides a "reverse hack" feature. It features a radar-style scanner animation, terminal-style logging, and real-time threat detection status updates.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state with 1-second polling for real-time scan updates
- **Styling**: Tailwind CSS with custom cyberpunk/terminal theme (dark green on black palette)
- **Animations**: Framer Motion for radar scanning effects and terminal typing animations
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Build Tool**: Vite with path aliases (@/, @shared/, @assets/)

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Pattern**: REST endpoints defined in shared/routes.ts with Zod validation schemas
- **Database ORM**: Drizzle ORM with PostgreSQL
- **Architecture**: Storage layer pattern with DatabaseStorage class implementing IStorage interface

### Data Flow
1. Frontend hooks (use-scans.ts) call REST API endpoints
2. Express routes validate input with Zod schemas from shared/routes.ts
3. Storage layer (storage.ts) performs database operations via Drizzle
4. Responses flow back with typed schemas ensuring type safety

### Shared Code Pattern
- `shared/schema.ts`: Database table definitions and Zod schemas for API contracts
- `shared/routes.ts`: API endpoint definitions with input/output schemas
- This enables full-stack type safety between frontend and backend

### Key Design Decisions
- **Polling over WebSockets**: Uses 1-second polling for scan status updates (simpler implementation for real-time feel)
- **Simulation Endpoint**: Backend includes `/api/scans/:id/simulate` to progress scan states for demo purposes
- **Stateless Frontend**: All scan state lives in the database; frontend just displays current state

## External Dependencies

### Database
- **PostgreSQL**: Primary data store accessed via DATABASE_URL environment variable
- **Drizzle Kit**: Database migrations stored in /migrations directory
- **connect-pg-simple**: PostgreSQL session store (available but may not be in use)

### Frontend Libraries
- **@tanstack/react-query**: Async state management and API caching
- **framer-motion**: Animation library for scanner effects
- **lucide-react**: Icon library
- **date-fns**: Date formatting utilities
- **wouter**: Lightweight routing

### UI Framework
- **shadcn/ui**: Pre-built accessible components
- **Radix UI**: Headless UI primitives (dialogs, tooltips, dropdowns, etc.)
- **class-variance-authority**: Component variant styling
- **tailwind-merge**: Tailwind class merging utility

### Build & Dev
- **Vite**: Frontend bundler with HMR
- **esbuild**: Server bundling for production
- **tsx**: TypeScript execution for development