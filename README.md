# Earthsong Movement - Just Say Hello

A web-based, mobile-first mindfulness challenge that guides users through a 3-day experience to foster connection with plants via daily greetings, photo capture, and reflective journaling.

## Development Workflow

### Git Workflow Rules

- **Commit early, commit often**: Every meaningful change = new commit with a short, descriptive message
- **Branch for experiments**: Create branches (feature-x, bugfix-y) for experimental/risky work, merge only when stable
- **Always stage before committing**: Stage only what you want tracked, avoid committing temp/config files unless intentional

### AI Collaboration Guidelines

- **Clarity first**: AI must explain its plan before making large changes
- **Keep changes small**: Prefer incremental fixes over big refactors
- **Document as you go**: AI should add inline comments for non-obvious changes
- **Don't trust blindly**: Run tests or previews after each significant change

### Code Style & Maintenance

- **Consistency over cleverness**: Keep code readable, even if longer
- **Leave TODOs, not mysteries**: Unfinished work must have a clear TODO note
- **Keep the repo clean**: Remove or archive unused files

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run check` - TypeScript compilation check
- `npm run db:push` - Push database schema changes

### Project Structure

- `client/` - React frontend with Vite and TypeScript
- `server/` - Express.js backend API
- `shared/` - Shared types and schemas
- `prisma/` - Database schema and migrations

## Getting Started

1. Install dependencies: `npm install`
2. Set up environment variables (copy `.env.example` to `.env`)
3. Start development server: `npm run dev`
4. Visit `http://localhost:5173` for frontend, `http://localhost:3000` for API
