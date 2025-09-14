# ConstructIQ - AI Construction Management Platform

## Overview

ConstructIQ is an AI-powered construction management platform designed to streamline project workflows, bidder evaluation, and team coordination. The application provides intelligent document analysis, automated bid assessment, construction scheduling, and team recommendations through advanced AI integration. It serves as a comprehensive solution for construction project owners to manage tenders, evaluate contractors, and optimize project execution.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side application is built using React with TypeScript, implementing a modern component-based architecture. The UI framework leverages shadcn/ui components with Radix UI primitives for accessibility and customization. Tailwind CSS provides utility-first styling with a custom design system featuring light/dark theme support and consistent color variables.

The application uses Wouter for lightweight client-side routing and React Query (TanStack Query) for server state management, providing optimistic updates and caching capabilities. The component structure follows a modular approach with reusable UI components, layout components, and feature-specific dashboard components.

### Backend Architecture
The server implementation uses Express.js with TypeScript, providing a RESTful API architecture. The application employs a service-oriented approach with dedicated modules for OpenAI integration, PDF processing, and data storage operations. Middleware handles request logging, error management, and file upload processing using Multer.

The API endpoints follow RESTful conventions for resource management including projects, bidders, bids, professionals, teams, schedules, and chat messages. The server implements comprehensive error handling and request validation using Zod schemas.

### Database Design
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations. The schema implements a relational model supporting:

- User management with role-based access (owner, contractor, professional, admin)
- Project lifecycle management with status tracking
- Bidder profiles with experience metrics and certifications
- Bid submission and evaluation workflows
- Professional networks and team formation
- Construction scheduling and task management
- Reputation scoring and performance tracking
- AI chat message history

The database design includes proper foreign key relationships, indexing strategies, and supports complex queries for analytics and reporting.

### AI Integration Architecture
The system integrates OpenAI's GPT models for multiple AI-powered features:

- **Document Analysis**: PDF tender document parsing and text extraction using pdf-parse library
- **Bidder Assessment**: Automated evaluation of contractor proposals against project requirements
- **Schedule Generation**: AI-driven construction timeline creation with critical path analysis
- **Chat Assistant**: Contextual AI support for project management queries
- **Audio Transcription**: Voice-to-text processing for hands-free interaction
- **Team Recommendations**: Intelligent matching of professionals based on project needs

### Build and Development Setup
The application uses Vite for fast development builds and hot module replacement. The build process includes TypeScript compilation, React JSX transformation, and asset optimization. Development features include runtime error overlays and debugging tools specific to the Replit environment.

The monorepo structure separates client, server, and shared code with path aliases for clean imports. ESBuild handles server-side bundling for production deployment.

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle ORM**: Type-safe database operations and migrations

### AI and ML Services
- **OpenAI API**: GPT models for text analysis, generation, and chat functionality
- **pdf-parse**: Server-side PDF text extraction and processing

### UI and Styling
- **shadcn/ui**: Component library built on Radix UI primitives
- **Radix UI**: Accessible, unstyled UI components
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library for consistent visual elements

### State Management and HTTP
- **TanStack React Query**: Server state management and caching
- **Wouter**: Lightweight client-side routing

### File Processing
- **Multer**: Multipart/form-data handling for file uploads
- **Express Session**: Session management with PostgreSQL storage

### Development Tools
- **Vite**: Build tool and development server
- **TypeScript**: Type safety across the entire stack
- **ESBuild**: Fast JavaScript bundling for production
- **Replit Plugins**: Development environment enhancements