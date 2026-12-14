# Todoist Clone

A modern, full-stack todo application built with Next.js 16, React 19, TypeScript, and Neon Postgres. This project demonstrates best practices for building production-ready web applications with authentication, database management, and comprehensive testing.

![Todo dashboard with tags](docs/screenshot-dashboard.png)

<details>
<summary>Sign-in page</summary>

![Sign-in page](docs/screenshot-signin.png)

</details>

## Features

- ✅ **User Authentication** - Secure sign up, sign in, and sign out with JWT-based sessions
- ✅ **Todo Management** - Create, read, update, delete, and mark todos as complete
- ✅ **Tag System** - Organize todos with custom tags and colors
- ✅ **Tag Filtering** - Filter todos by tags for better organization
- ✅ **Modern UI** - Beautiful, responsive interface built with shadcn/ui
- ✅ **Type Safety** - Full TypeScript support across the entire stack
- ✅ **Database Migrations** - Managed with Drizzle ORM
- ✅ **Comprehensive Testing** - Unit tests with Vitest and E2E tests with Playwright

## Tech Stack

### Core

- **Framework**: [Next.js 16](https://nextjs.org/) with App Router
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **React**: [React 19](https://react.dev/)

### Database & ORM

- **Database**: [Neon Postgres](https://neon.tech/) (Serverless Postgres)
- **ORM**: [Drizzle ORM](https://orm.drizzle.team/)

### UI & Styling

- **Component Library**: [shadcn/ui](https://ui.shadcn.com/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)

### Authentication

- **Password Hashing**: bcryptjs
- **Session Management**: JWT with jose library

### Testing

- **Unit Testing**: [Vitest](https://vitest.dev/)
- **E2E Testing**: [Playwright](https://playwright.dev/)
- **Testing Library**: @testing-library/react

### Code Quality

- **Linting**: ESLint
- **Formatting**: Prettier with Tailwind plugin
- **Editor Config**: EditorConfig

### Deployment

- **Hosting**: [Vercel](https://vercel.com/)
- **CI/CD**: GitHub Actions (ready)

## Getting Started

### Prerequisites

- Node.js 18.17 or later
- npm, yarn, pnpm, or bun
- A Neon Postgres database (free tier available at [neon.tech](https://neon.tech))

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/mromanoff/nextjs-todoist-clone.git
   cd nextjs-todoist-clone
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   Create a `.env.local` file in the root directory:

   ```env
   # Neon Database
   DATABASE_URL="postgresql://user:password@host/database?sslmode=require"

   # JWT Secret (generate a secure random string)
   JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
   ```

4. **Set up the database**

   Generate and run migrations:

   ```bash
   npm run db:generate
   npm run db:migrate
   ```

   Or use push for development (faster, no migration files):

   ```bash
   npm run db:push
   ```

5. **Run the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

### Development

- `npm run dev` - Start the development server with Turbopack
- `npm run build` - Build for production
- `npm run start` - Start the production server

### Database

- `npm run db:generate` - Generate Drizzle migration files
- `npm run db:migrate` - Run pending migrations
- `npm run db:push` - Push schema changes directly (development only)
- `npm run db:studio` - Open Drizzle Studio for database management

### Testing

- `npm run test` - Run unit tests with Vitest
- `npm run test:e2e` - Run E2E tests with Playwright

### Code Quality

- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting

## Project Structure

```
├── app/                      # Next.js App Router
│   ├── (auth)/              # Auth route group
│   │   ├── signin/          # Sign in page
│   │   └── signup/          # Sign up page
│   ├── actions/             # Server actions
│   │   ├── auth.ts          # Authentication actions
│   │   ├── todos.ts         # Todo CRUD actions
│   │   └── tags.ts          # Tag CRUD actions
│   ├── dashboard/           # Dashboard page
│   ├── globals.css          # Global styles
│   └── layout.tsx           # Root layout
├── components/              # React components
│   ├── ui/                  # shadcn/ui components
│   ├── todo-item.tsx        # Todo item component
│   ├── todo-dialog.tsx      # Todo create/edit dialog
│   └── tag-dialog.tsx       # Tag create/edit dialog
├── lib/                     # Utility libraries
│   ├── db.ts               # Database connection
│   ├── schema.ts           # Drizzle schema
│   ├── auth.ts             # Authentication utilities
│   └── utils.ts            # Helper functions
├── test/                    # Unit tests
├── e2e/                     # E2E tests
├── drizzle/                 # Generated migrations (git-ignored)
└── public/                  # Static assets
```

## Database Schema

### Users

- `id`: Serial primary key
- `email`: Unique email address
- `passwordHash`: Hashed password
- `name`: User's display name
- `createdAt`, `updatedAt`: Timestamps

### Todos

- `id`: Serial primary key
- `userId`: Foreign key to users
- `title`: Todo title
- `description`: Optional description
- `completed`: Boolean completion status
- `dueDate`: Optional due date
- `createdAt`, `updatedAt`: Timestamps

### Tags

- `id`: Serial primary key
- `userId`: Foreign key to users
- `name`: Tag name
- `color`: Hex color code
- `createdAt`, `updatedAt`: Timestamps

### TodoTags (Junction Table)

- `todoId`: Foreign key to todos
- `tagId`: Foreign key to tags
- Composite primary key on (todoId, tagId)

## Testing

### Unit Tests

Run unit tests with Vitest:

```bash
npm run test
```

Tests are located in the `test/` directory and cover:

- Authentication utilities
- Helper functions
- Business logic

### E2E Tests

Run E2E tests with Playwright:

```bash
npm run test:e2e
```

E2E tests are located in the `e2e/` directory and cover:

- Authentication flows
- Dashboard interactions
- Todo and tag management

## Deployment

### Deploy to Vercel

1. **Push to GitHub**

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Connect to Vercel**
   - Go to [vercel.com](https://vercel.com/)
   - Import your GitHub repository
   - Configure environment variables:
     - `DATABASE_URL`: Your Neon Postgres connection string
     - `JWT_SECRET`: A secure random string
   - Deploy!

3. **Using Neon Branching (Recommended)**
   - Create a Neon branch for each deployment environment
   - Use different `DATABASE_URL` for preview and production deployments

## Best Practices Implemented

### Security

- ✅ Password hashing with bcryptjs
- ✅ JWT-based session management
- ✅ HTTP-only cookies for session storage
- ✅ Server-side authentication checks
- ✅ CSRF protection with Next.js middleware

### Code Quality

- ✅ TypeScript for type safety
- ✅ ESLint for code linting
- ✅ Prettier for consistent formatting
- ✅ EditorConfig for editor consistency
- ✅ Strict TypeScript configuration

### Database

- ✅ Drizzle ORM for type-safe queries
- ✅ Migration-based schema management
- ✅ Proper foreign key relationships
- ✅ Cascade deletes for data integrity

### Testing

- ✅ Unit tests for utilities
- ✅ E2E tests for critical user flows
- ✅ Test coverage for authentication

### Performance

- ✅ Server components by default
- ✅ Server actions for mutations
- ✅ Optimistic UI updates (where applicable)
- ✅ Proper caching strategies

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the Apache License 2.0 - see the [LICENSE](LICENSE) file for details.

## MCP Server Configuration (Development)

This project uses Model Context Protocol (MCP) servers for enhanced development with Claude Code:

- **playwright**: Browser automation and testing
- **figma-remote-mcp**: Figma design integration
- **vercel**: Deployment management
- **context7**: Up-to-date library documentation
- **github**: GitHub integration
- **linear**: Issue tracking
- **neon**: Database management

See `.claude/settings.local.json` for configuration.
