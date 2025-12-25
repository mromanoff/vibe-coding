# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Todoist clone - a full-stack todo application built with Next.js 15, React 19, TypeScript, and Neon Postgres. The application features user authentication, todo management with tags, and a modern UI built with shadcn/ui.

## Key Architecture Decisions

### Tech Stack

- **Next.js 15** with App Router and Server Actions for data mutations
- **Drizzle ORM** for database operations (DO NOT write migrations manually - use Drizzle Kit)
- **JWT** for session management with HTTP-only cookies
- **shadcn/ui** for consistent component styling
- **Neon Postgres** as the database (serverless)

### Project Structure

- `app/` - Next.js App Router pages and layouts
- `app/actions/` - Server actions for authentication, todos, and tags
- `components/` - React components (UI components in `components/ui/`)
- `lib/` - Utilities (database connection, schema, auth utilities)
- `test/` - Unit tests with Vitest
- `e2e/` - End-to-end tests with Playwright

### Important Patterns

1. **Database Migrations**
   - NEVER write or modify migrations manually
   - Use `npm run db:generate` to create migrations from schema changes
   - Use `npm run db:migrate` to apply migrations
   - Use `npm run db:push` for quick development (no migration files)

2. **Authentication**
   - JWT tokens stored in HTTP-only cookies
   - Session verification happens in middleware
   - Use `getCurrentUser()` to get the authenticated user in server actions
   - All database operations check user ownership

3. **Server Actions**
   - Located in `app/actions/`
   - Use form data for inputs
   - Always call `revalidatePath()` after mutations
   - Return type-safe responses with proper error handling

4. **Database Schema**
   - Defined in `lib/schema.ts`
   - Relations defined using Drizzle ORM relations API
   - All user-owned data has cascade deletes
   - Many-to-many relationship between todos and tags

## Common Development Commands

### Development

```bash
npm run dev              # Start dev server with Turbopack
npm run build            # Build for production
npm run start            # Start production server
```

### Database

```bash
npm run db:generate      # Generate migration from schema changes
npm run db:migrate       # Run pending migrations
npm run db:push          # Push schema changes directly (dev only)
npm run db:studio        # Open Drizzle Studio
```

### Testing

```bash
npm run test             # Run unit tests with Vitest
npm run test:e2e         # Run E2E tests with Playwright
```

### Code Quality

```bash
npm run lint             # Run ESLint
npm run format           # Format with Prettier
npm run format:check     # Check formatting
```

## Database Schema

### Core Tables

- **users**: User accounts with email/password authentication
- **todos**: User todos with title, description, completion status, and due date
- **tags**: User-defined tags with name and color
- **todo_tags**: Junction table for many-to-many relationship

### Key Relationships

- Todos belong to users (cascade delete)
- Tags belong to users (cascade delete)
- Todos can have multiple tags via todo_tags junction table

## Development Workflow

1. **Making Schema Changes**

   ```bash
   # Edit lib/schema.ts
   npm run db:generate    # Generate migration
   npm run db:migrate     # Apply to database
   ```

2. **Adding Features**
   - Create server actions in `app/actions/`
   - Build UI components using shadcn/ui patterns
   - Add authentication checks with `getCurrentUser()`
   - Write tests in `test/` and `e2e/`

3. **Using Neon Branching**
   - Create branches for testing migrations
   - Test migrations on branches before applying to production
   - Use different DATABASE_URL for different environments

## MCP Servers

The project has the following MCP servers enabled:

- **playwright**: Browser automation and testing
- **figma-remote-mcp**: Figma design integration
- **vercel**: Deployment and hosting
- **context7**: Library documentation retrieval
- **github**: GitHub integration
- **linear**: Issue tracking
- **neon**: Database management

## Important Notes

- DO NOT write or modify migrations yourself - always use Drizzle Kit
- Always use `getCurrentUser()` to verify authentication in server actions
- All mutations should call `revalidatePath()` to update the UI
- Use shadcn/ui components for consistency
- Follow the existing patterns for server actions and form handling
- Test both unit tests and E2E tests before deploying
