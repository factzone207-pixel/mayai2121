# Super Assistant AI

## Overview

This is a full-stack AI chat application built with TypeScript that provides multiple AI interaction modes including chat, code assistance, image generation, video creation, audio generation, and web search. The application features a modern React frontend with shadcn/ui components and an Express.js backend that integrates with various AI service providers.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **State Management**: TanStack Query for server state and local React state
- **Routing**: Wouter for lightweight client-side routing
- **Theme System**: Custom theme provider supporting light/dark modes

### Backend Architecture
- **Framework**: Express.js with TypeScript running on Node.js
- **API Design**: RESTful endpoints with JSON request/response format
- **Database Integration**: Drizzle ORM configured for PostgreSQL
- **Session Management**: Express sessions with PostgreSQL store
- **Development Tools**: Hot module replacement via Vite middleware in development

### Data Storage Solutions
- **Primary Database**: PostgreSQL with Neon Database as the serverless provider
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations and schema updates
- **Session Storage**: PostgreSQL-backed session store using connect-pg-simple

### Database Schema Design
The application uses three main entities:
- **Users**: Authentication and user management with username/password
- **Conversations**: Thread-based chat sessions with different AI modes
- **Messages**: Individual messages within conversations with role-based structure and metadata support

### Authentication and Authorization
- Session-based authentication using Express sessions
- Currently supports basic username/password authentication
- Sessions persisted in PostgreSQL for scalability
- No JWT implementation - relies on server-side session management

### AI Service Integration Architecture
- **Modular Provider System**: Abstracted AI service layer supporting multiple providers
- **Perplexity API**: Used for general chat and search functionality
- **HuggingFace API**: Integrated for code completion and image generation
- **Mode-Based Routing**: Different AI capabilities routed to appropriate service providers
- **Response Standardization**: Unified response format across all AI providers

### Development and Build System
- **Build Tool**: Vite for fast development and optimized production builds
- **TypeScript**: Strict type checking across frontend, backend, and shared code
- **Shared Types**: Common schemas and types in shared directory for type safety
- **Development Server**: Integrated Vite dev server with Express API proxy
- **Production Build**: Separate client and server builds with static file serving

### Component Architecture
- **Design System**: Consistent component library using shadcn/ui patterns
- **Accessibility**: Built on Radix UI primitives ensuring WCAG compliance
- **Responsive Design**: Mobile-first approach with Tailwind responsive utilities
- **Component Composition**: Atomic design principles with reusable UI components