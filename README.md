# AI Made For All

Making AI accessible for everyone through a comprehensive digital literacy platform.

## Project Description

AI Made For All is a Next.js-based web application designed to democratize AI education and accessibility. The platform provides resources, tutorials, and tools to help individuals from all backgrounds understand and utilize AI technology effectively.

### Key Features

- User authentication and authorization
- AI learning resources and tutorials
- Interactive AI tools and demonstrations
- Progress tracking and analytics
- Community features for collaboration

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn package manager
- Git

### Installation

1. Clone the repository:
```bash
git clone https://github.com/your-org/ai-made-for-all.git
cd ai-made-for-all
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables (see Environment Variables section below)

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Required Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anonymous key | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase service role key (server-side only) | Yes |
| `NEXT_PUBLIC_APP_URL` | The base URL of your application | Yes |

## Development Commands

### Start Development Server
```bash
npm run dev
```
Starts the Next.js development server on [http://localhost:3000](http://localhost:3000)

### Build for Production
```bash
npm run build
```
Creates an optimized production build

### Start Production Server
```bash
npm run start
```
Starts the production server (requires `npm run build` first)

### Lint Code
```bash
npm run lint
```
Runs ESLint to check code quality and style

### Run Tests
```bash
npm run test
```
Runs the Jest test suite

### Run Tests in Watch Mode
```bash
npm run test:watch
```
Runs tests in watch mode for development

## Project Structure

```
ai-made-for-all/
├── src/
│   ├── app/              # Next.js App Router pages and layouts
│   │   ├── layout.tsx    # Root layout component
│   │   ├── page.tsx      # Home page
│   │   └── globals.css   # Global styles
│   ├── components/       # Reusable React components
│   ├── lib/              # Utility functions and helpers
│   │   ├── db/           # Database utilities
│   │   └── supabase/     # Supabase client configuration
│   ├── types/            # TypeScript type definitions
│   └── hooks/            # Custom React hooks
├── public/               # Static assets
├── docs/                 # Project documentation
├── tests/                # Test files
├── .prettierrc           # Prettier configuration
├── .eslintrc.json        # ESLint configuration
├── tsconfig.json         # TypeScript configuration
├── next.config.js        # Next.js configuration
└── package.json          # Project dependencies and scripts
```

## Naming Conventions

This project follows specific naming conventions to maintain consistency:

### TypeScript/JavaScript (Frontend)
- **Variables and Functions**: `camelCase`
  - Example: `userName`, `getUserData()`
- **Components**: `PascalCase`
  - Example: `UserProfile`, `NavigationBar`
- **Constants**: `UPPER_SNAKE_CASE`
  - Example: `API_BASE_URL`, `MAX_RETRY_COUNT`
- **Interfaces and Types**: `PascalCase`
  - Example: `User`, `DatabaseConfig`

## Documentation

Comprehensive project documentation is available in the `docs/` directory.

### Key Documentation Files

- **[Architecture Overview](./docs/architecture.md)**: Technical architecture and ADRs.
- **[Deployment Runbook](./docs/deployment.md)**: Deployment procedure and strategy.
- **[Disaster Recovery Plan](./docs/disaster-recovery.md)**: Backup and recovery strategies.
- **[API Documentation](./docs/api.md)**: Detailed API specification and examples.
- **[Accessibility Statement](./docs/accessibility.md)**: WCAG 2.1 Level AA compliance.
- **[Browser Support](./docs/browser-support.md)**: Supported browsers and testing.
- **[Production Readiness Checklist](./docs/production/production-readiness-checklist.md)**: Final verification criteria.

### User Guides

- **[Parent Guide](./docs/guides/user-guide-parents.md)**: Using the platform as a parent.
- **[Student Guide](./docs/guides/user-guide-students.md)**: Using the platform as a student.
- **[Teacher Guide](./docs/guides/user-guide-teachers.md)**: Using the platform as a teacher.
- **[Admin Guide](./docs/guides/admin-guide.md)**: Managing the platform.

### Knowledge Items

- **[Story 6.7: Certificate Notification](./.gemini/antigravity/knowledge/certificate_notification_celebration/artifacts/overview.md)**: Detailed implementation guide.

### Database (Supabase/PostgreSQL)
- **Tables**: `snake_case`
  - Example: `user_profiles`, `learning_modules`
- **Columns**: `snake_case`
  - Example: `user_id`, `created_at`, `email_address`
- **Indexes**: `idx_tablename_columnname`
  - Example: `idx_users_email`, `idx_profiles_user_id`
- **Foreign Keys**: `fk_tablename_columnname`
  - Example: `fk_profiles_user_id`

### Files and Directories
- **Component Files**: `PascalCase.tsx`
  - Example: `UserProfile.tsx`, `Header.tsx`
- **Utility Files**: `camelCase.ts`
  - Example: `dateHelpers.ts`, `apiClient.ts`
- **Directories**: `kebab-case` or `camelCase`
  - Example: `user-profile/`, `lib/`

## Technology Stack

- **Framework**: Next.js 14.2.0 (App Router)
- **Language**: TypeScript 5.0+
- **UI Styling**: Tailwind CSS 4.1
- **Validation**: Zod 3.24+
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Testing**: Jest, React Testing Library
- **Code Quality**: ESLint, Prettier

## Architecture Decisions

This project follows specific architectural decisions documented in the [Architecture Decision Records (ADRs)](./docs/architecture/):

- **AR7**: Schema validation using Zod for type-safe data validation
- **AR21-AR23**: Naming conventions (snake_case for database, camelCase for TypeScript)
- **AR24**: Next.js App Router structure with domain separation

## Contributing

Please read our contributing guidelines before submitting pull requests.

## License

[License information to be added]
