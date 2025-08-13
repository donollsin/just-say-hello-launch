# Earthsong Movement - Plant Connection Experience

## Overview

This is a web application for the Earthsong Movement's "Just Say Hello" plant connection experience. It's a 3-day mindfulness challenge where users connect with plants through daily greetings, photo capture, and reflective journaling. The application provides a guided, mobile-first experience designed to help users develop a conscious relationship with nature.

## System Architecture

The application follows a full-stack architecture with:

**Frontend**: React-based single-page application (SPA)
- Built with Vite for fast development and optimized builds
- Uses TypeScript for type safety
- Styled with Tailwind CSS and shadcn/ui components
- Mobile-first responsive design

**Backend**: Express.js REST API server
- Node.js with TypeScript
- RESTful API endpoints for data operations
- Serves static assets in production

**Database**: PostgreSQL with Drizzle ORM
- Uses Neon serverless PostgreSQL for cloud hosting
- Type-safe database operations with Drizzle
- Schema-first approach with migrations

**Deployment**: Replit-optimized configuration
- Auto-scaling deployment target
- Development and production environment support

## Key Components

### Frontend Architecture
- **Routing**: Client-side routing with Wouter (lightweight React router)
- **State Management**: React hooks with localStorage persistence via custom `useLocalStorage` hook
- **UI Framework**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom nature-themed color palette
- **Data Fetching**: TanStack Query for server state management
- **Camera Integration**: Native browser MediaDevices API for photo capture

### Backend Architecture
- **API Layer**: Express.js with TypeScript
- **Database Layer**: Drizzle ORM with connection pooling via Neon serverless
- **Storage Interface**: Abstract storage pattern allowing for different implementations
- **Payment Integration**: Stripe integration for donations
- **Middleware**: Request logging, JSON parsing, error handling

### Database Schema
Core entities:
1. **Plant Greetings**: Records of user interactions with plants (day, plant number, photo, reflection, location)
2. **Challenge Progress**: User's overall progress through the 3-day experience  
3. **Users**: Member accounts with Stripe subscription management
4. **Comments**: Member-only commenting on plant greetings
5. **Plant Attunement Circles**: Member-hosted plant communication sessions
6. **Circle Connections**: Connection requests between members for plant attunement sessions
7. **Plant Calendar Slots**: Member availability postings for plant communication discussions
8. **Plant Meeting Confirmations**: Direct member-to-member meeting confirmations (Focusmate-style)

### External Integrations
- **Stripe**: Payment processing for membership subscriptions ($20/month, $90/year)
- **Camera API**: Browser-native photo capture for plant greeting photos
- **Neon Database**: Serverless PostgreSQL hosting for user data and plant connections
- **Plant Attunement Circles**: Member-only feature for scheduling plant communication sessions

## Data Flow

1. **User Journey**: Welcome → Challenge Overview → Daily Greeting → Gallery → Settings
2. **Greeting Flow**: Select plant → Capture photo → Write reflection → Save to database
3. **Progress Tracking**: Local state synchronized with database for persistent progress
4. **Photo Handling**: Blob storage in browser with optional server-side photo paths

## External Dependencies

### Core Framework Dependencies
- **React 18**: Frontend framework
- **Express**: Backend server framework
- **Drizzle ORM**: Database toolkit and ORM
- **TypeScript**: Type safety across the stack

### Database & Storage
- **@neondatabase/serverless**: Serverless PostgreSQL driver
- **Neon Database**: Cloud PostgreSQL hosting

### UI & Styling
- **Tailwind CSS**: Utility-first CSS framework
- **shadcn/ui**: React component library
- **Radix UI**: Accessible UI primitives
- **Lucide React**: Icon library

### State Management
- **TanStack Query**: Server state management
- **React Hook Form**: Form state management
- **Zustand**: Not used (relies on React hooks + localStorage)

### Development Tools
- **Vite**: Build tool and dev server
- **tsx**: TypeScript execution for development
- **esbuild**: Production bundling

## Deployment Strategy

**Development Environment**:
- Vite dev server with HMR
- Express API server with hot reload via tsx
- Replit development integration with banner and error overlays

**Production Build**:
- Vite builds the frontend to `dist/public`
- esbuild bundles the backend to `dist/index.js`
- Single server serves both API and static assets
- Auto-scaling deployment on Replit

**Environment Configuration**:
- `NODE_ENV` determines development vs production mode
- Database connection via `DATABASE_URL` environment variable
- Stripe integration via `STRIPE_SECRET_KEY` and `VITE_STRIPE_PUBLIC_KEY`

**Port Configuration**:
- Local development on port 5000
- Production external port 80
- Replit workflow automation for startup

## Changelog

```
Changelog:
- August 13, 2025. Implemented comprehensive security system to prevent bot access and secure financial transactions
  * Added rate limiting: 100 API requests/15min, 10 auth/15min, 5 payment/hour per IP
  * Implemented brute force protection with progressive lockouts (5-60min for auth, 10min-2hrs for payments)
  * Created bot detection system analyzing User-Agent patterns and missing browser headers
  * Added anomaly detection tracking 1000+ requests/hour from single IPs
  * Enhanced password security with strength validation and bcrypt 12-round hashing
  * Secured sessions with HttpOnly, Secure, SameSite=strict cookies and rolling expiration
  * Applied financial transaction security with HTTPS enforcement and origin validation
  * Implemented comprehensive input validation for all user data and payment amounts
  * Added security headers via Helmet (CSP, X-Frame-Options, etc.)
  * Created extensive security logging and monitoring for attack detection
  * All authentication and payment endpoints now protected with multiple security layers
- August 9, 2025. Created EarthSong Course Stripe enrollment system
  * Added complete course enrollment infrastructure with Stripe payment processing
  * Built two payment options: Full payment ($197) and 3-payment plan ($75 each)
  * Implemented "early adopters" discount code for 50% off both pricing options
  * Created dedicated course enrollment page with professional payment forms
  * Added Stripe Elements integration for secure payment processing
  * Updated course invitation page with pricing cards and registration buttons
  * Added backend API endpoints for course enrollment (/api/enroll-course-full and /api/enroll-course-plan)
  * Integrated discount code validation and automatic price calculation
  * Complete checkout flow redirects to /courses page upon successful payment
- August 1, 2025. Updated Week 3 lesson content with Arnold Mindell-inspired teaching
  * Replaced previous Week 3 lesson with "Just Say Hello to the Three Levels of Awareness"
  * Added comprehensive content on Consensual Reality, Dreaming, and Sentience levels
  * Included practical exercises for shifting awareness between different levels of perception
  * Added journal reflection questions for deeper integration of the three-level greeting practice
  * Content emphasizes fluid movement between everyday reality, symbolic dreaming, and pure sentience
- August 1, 2025. Fixed mobile button formatting issues on course invitation page
  * Improved responsive design for enrollment buttons on iPhone and mobile devices
  * Added proper text wrapping and sizing for "Enroll in The EarthSong Course" button
  * Enhanced mobile padding and layout for better touch interaction
- August 1, 2025. Successfully debugged and resolved lesson content display issues
  * Fixed critical React state management conflicts between competing useEffect hooks
  * Unified auto-selection logic to prevent state battles that prevented lesson content from displaying
  * Added auto-scroll functionality so clicking lessons automatically shows content below
  * Confirmed all core functionality working: lesson selection, content display, progress tracking, video playback
  * Issue was UX-related - users expected modal/popup but content displays below lesson list
  * Complete app functionality restored - courses, lessons, progress tracking, and member features all operational
- July 31, 2025. Added Living Praxis Teaching to Lesson 2
  * Inserted Francisco Varela-inspired Living Praxis section into "Opening Your Plant Perception" lesson
  * Added comprehensive content about attunement as relational gesture with three core practices:
    - Suspension (releasing cognitive habits), Redirection (toward subtle/emergent), Letting Go (allowing life to approach)
  * Enhanced lesson structure with practice instructions, reflection questions, and journal prompts
  * Positioned Living Praxis teaching after introductory content but before reflection exercises
  * Content emphasizes participation over performance and co-presence over observation
- July 30, 2025. Successfully debugged and fixed critical application issues
  * Fixed TypeScript errors in course-lessons.tsx component causing app crashes
  * Updated apiRequest function to handle both GET and POST/PUT/DELETE patterns properly
  * Resolved database connection issues that prevented server startup
  * Enhanced lesson content with complete meditation guidance and course introduction
  * Fixed variable declaration order issue preventing component rendering
  * Added clear demo access indicators for lesson 1 preview
  * Improved auto-selection logic for both demo and enrolled users
  * Verified complete app functionality - server running successfully on port 5000
- July 30, 2025. Implemented Demo Access System for The EarthSong Course
  * Built single course system - "The EarthSong Course" with 12 weekly lessons
  * Added guided plant meditation video to lesson 1 with full video playback functionality  
  * Created demo access system allowing users to preview lesson 1 without enrollment
  * Added "Try Demo Access" buttons on courses page for instant course preview
  * Demo access uses localStorage and URL parameters (/course-lessons?courseId=X&demo=true)
  * Demo users can watch the complete guided meditation video and read lesson content
  * Added clear demo access indicators and enrollment encouragement
  * Fixed all enrollment null checks to prevent errors in demo mode
- July 29, 2025. Built Course Invitation Infrastructure  
  * Created beautiful `/course-invitation` page with gradient design and compelling copy
  * Added prominent "Discover Plant Wisdom Courses" button on home page with graduation cap icon
  * Built responsive invitation page with benefits, features, testimonials, and call-to-action
  * Infrastructure ready for custom course details and information
  * Added smooth hover animations and professional styling
  * Direct navigation from home → course invitation → courses → enrollment
- July 26, 2025. Created Interactive Onboarding Tutorial System
  * Built comprehensive 7-step tutorial guiding new users through EarthSong features
  * Auto-shows for new users after 1 second delay, skippable at any time
  * Covers: Welcome, Plant Experience, Daily Greetings, Community, Calendar, Demo Access, Membership
  * Progress tracking with visual indicators and step completion
  * Tutorial can be manually triggered via "How EarthSong Works" button on home page
  * Persistent completion state - won't auto-show again after completion
  * Enhanced demo access placement on home page with prominent gradient styling
  * Fixed demo access button disappearing issue with proper conditional logic
- July 26, 2025. Created comprehensive Plant Communication Calendar system
  * Built simplified calendar where members post: date, time, timezone, location
  * Enabled direct member-to-member meeting confirmation without admin involvement
  * Modeled after Focusmate for seamless member connections
  * Auto-generates Jitsi Meet links upon meeting confirmation
  * System ready for automatic email confirmations and day-of-meeting reminders
  * Added database schema for calendar slots and meeting confirmations
  * Successfully tested complete meeting confirmation flow between two members
  * Focus on discussing plant communication experiences, successes, and failures
  * Goal: develop consensual reality acknowledging plant sentience and consciousness
- July 24, 2025. Completed Plant Attunement Circles feature transformation
  * Redesigned EarthSong Circles to focus specifically on plant communication and tree attunement
  * Updated database schema from generic bookings to plant connection requests
  * Created new Plant Attunement Circles page with member-only access and demo access option
  * Added sample plant attunement sessions (Tree Communication, Flower Essence, Herb Garden)
  * Updated home page navigation to reflect plant-focused community features
  * Simplified connection flow - members request connections and hosts contact via email
- July 23, 2025. Successfully implemented direct-to-Stripe checkout flow
  * Created `/quick-checkout` page combining registration + payment in one step
  * Built `/api/quick-checkout` endpoint for streamlined user creation and subscription setup
  * Fixed API response parsing issues - now properly reaches Stripe payment form
  * Added Stripe test card information for development testing
- June 13, 2025. Initial setup
```

## User Preferences

```
Preferred communication style: Simple, everyday language.
Creative problem-solving approach: Direct-to-Stripe checkout flow successfully implemented.
Calendar design preference: Simple interface with only essential fields (date, time, timezone, location).
Automation preference: Auto-generate meeting links and send reminders without manual intervention.
```

## Production Notes

The app successfully reaches Stripe checkout with live payment processing. The direct flow works:
1. Membership page → "Join & Pay Now" 
2. Quick checkout → Enter name/email
3. Stripe payment form → Complete with real credit card
4. Community access granted

Test cards only work with Stripe test keys. Live environment requires real payment methods.