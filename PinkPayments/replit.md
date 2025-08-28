# Overview

This is a payment processing web application built with React and Express that supports multiple payment methods including Stripe (credit cards), PayPal, and placeholders for CashApp and cryptocurrency payments. The application features a modern frontend using shadcn/ui components with Tailwind CSS styling, and a backend API that handles payment processing and data persistence.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend is built using **React with TypeScript** and follows a component-based architecture:

- **UI Framework**: Uses shadcn/ui components built on top of Radix UI primitives for accessible, reusable components
- **Styling**: Tailwind CSS for utility-first styling with custom CSS variables for theming
- **State Management**: React Query (@tanstack/react-query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Build Tool**: Vite for fast development and optimized production builds
- **Payment Integration**: Stripe Elements for secure payment form handling

The frontend follows a modular structure with components organized in the `/client/src` directory, including reusable UI components, custom hooks, and page components.

## Backend Architecture

The backend uses **Express.js with TypeScript** in an ESM module setup:

- **API Design**: RESTful API structure with route handlers organized in separate modules
- **Database Layer**: Drizzle ORM configured for PostgreSQL with schema definitions in a shared module
- **Storage Abstraction**: Implements an interface-based storage pattern with in-memory implementation for development
- **Payment Processing**: Integrated Stripe SDK for credit card payments and PayPal Server SDK for PayPal transactions
- **Error Handling**: Centralized error handling middleware with structured error responses

## Data Storage Solutions

- **Database**: PostgreSQL configured through Drizzle ORM
- **Connection**: Uses Neon Database serverless PostgreSQL connection
- **Schema Management**: Type-safe schema definitions using Drizzle with automatic TypeScript type generation
- **Development Storage**: In-memory storage implementation for rapid development and testing

The database schema includes tables for users and payments with proper relationships and constraints.

## Authentication and Authorization

Currently implements a basic user storage system with username/password fields in the database schema. The storage interface provides methods for user creation and retrieval, setting up the foundation for authentication implementation.

## Payment Processing Integration

**Multi-Provider Support**:
- **Stripe**: Full integration for credit card processing with Stripe Elements
- **PayPal**: Server-side integration using PayPal Server SDK with order creation and capture flow
- **Future Providers**: Architecture supports adding CashApp and cryptocurrency payment methods

**Security Considerations**:
- Payment processing uses official SDKs to ensure PCI compliance
- Environment-based configuration for production vs sandbox environments
- Client secrets handled securely without exposing sensitive data

# External Dependencies

## Payment Services
- **Stripe**: Credit card payment processing with Stripe Elements for frontend and Stripe API for backend
- **PayPal**: PayPal payments using PayPal Server SDK with sandbox/production environment switching

## Database
- **Neon Database**: Serverless PostgreSQL hosting
- **Drizzle ORM**: Type-safe database queries and schema management

## UI and Styling
- **Radix UI**: Accessible component primitives for form controls, dialogs, and interactive elements
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Lucide React**: Icon library for consistent iconography

## Development Tools
- **Vite**: Frontend build tool with hot module replacement
- **TypeScript**: Type safety across frontend and backend
- **React Query**: Server state management and caching