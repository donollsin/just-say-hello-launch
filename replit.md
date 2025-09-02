# Earthsong Movement - Plant Connection Experience

## Overview

The Earthsong Movement's "Just Say Hello" application is a web-based, mobile-first mindfulness challenge. It guides users through a 3-day experience to foster connection with plants via daily greetings, photo capture, and reflective journaling. The project aims to develop a conscious relationship with nature, providing a platform for structured interaction, community building around plant communication, and educational content. It includes features for course enrollment, influencer-specific pathways, and member-to-member scheduling for plant attunement discussions.

## User Preferences

- Preferred communication style: Simple, everyday language.
- Creative problem-solving approach: Direct-to-Stripe checkout flow successfully implemented.
- Calendar design preference: Simple interface with only essential fields (date, time, timezone, location).
- Automation preference: Auto-generate meeting links and send reminders without manual intervention.

## System Architecture

The application uses a full-stack architecture:

**Frontend**: A React-based Single-Page Application (SPA) built with Vite and TypeScript, styled using Tailwind CSS and shadcn/ui for a mobile-first responsive design. It utilizes Wouter for client-side routing, React hooks with localStorage for state management, TanStack Query for server state, and the native MediaDevices API for camera integration.

**Backend**: An Express.js REST API server built with Node.js and TypeScript. It handles data operations, serves static assets, and integrates with payment processing (Stripe) and abstract storage patterns.

**Database**: PostgreSQL managed with Drizzle ORM, utilizing Neon serverless PostgreSQL for cloud hosting. The schema includes entities for Plant Greetings, Challenge Progress, Users (with Stripe subscription management), Comments, Plant Attunement Circles, Circle Connections, Plant Calendar Slots, and Plant Meeting Confirmations.

**UI/UX Decisions**: The design emphasizes a nature-themed color palette and a clean, intuitive interface. Key features like the interactive onboarding tutorial, course invitation pages, and the plant communication calendar are designed for user engagement and ease of access. Influencer-specific routes incorporate dynamic CSS variable theming for personalized brand experiences.

**Feature Specifications**:
- **Daily Greeting Flow**: Guided process for plant interaction, photo capture, and reflection.
- **Progress Tracking**: Persistent tracking of user progress through the 3-day challenge.
- **Membership & Payment**: Integration with Stripe for managing subscriptions and course enrollments (including discount codes and payment plans).
- **Community Features**: Plant Attunement Circles for scheduling sessions and a Plant Communication Calendar for member-to-member meeting confirmations (similar to Focusmate).
- **Course System**: A structured course platform with lessons, video playback, and a demo access system for previews.
- **Influencer Doorway System**: Scalable system for creating personalized routes and content for influencers with dynamic theming.

## External Dependencies

- **Stripe**: Payment processing for membership subscriptions and course enrollments.
- **Neon Database**: Cloud hosting for PostgreSQL database.
- **React**: Frontend framework.
- **Express**: Backend server framework.
- **Drizzle ORM**: Database toolkit and ORM.
- **TypeScript**: Language used across the stack for type safety.
- **Tailwind CSS**: Utility-first CSS framework for styling.
- **shadcn/ui & Radix UI**: React component libraries for UI elements.
- **TanStack Query**: For server state management in the frontend.
- **Browser Camera API**: For native photo capture functionality.
- **Vite**: Build tool and dev server.
- **Jitsi Meet**: Automatically generates meeting links for plant communication sessions.