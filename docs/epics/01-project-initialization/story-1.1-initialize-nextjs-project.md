# Story 1.1: Initialize Next.js Project with TypeScript and Tailwind

**Epic:** Epic 1 - Project Initialization & Foundation

**User Story:**

As a **developer**,
I want **a Next.js project initialized with TypeScript, Tailwind CSS, and App Router**,
So that **I have a modern, type-safe foundation for building the platform**.

## Acceptance Criteria

**Given** I am starting a new project
**When** I run `npx create-next-app@latest` with appropriate flags
**Then** A Next.js project is created with:
- TypeScript configuration enabled
- Tailwind CSS installed and configured
- App Router enabled (not Pages Router)
- `src/` directory structure
- ESLint configured
**And** The project runs successfully with `npm run dev`
**And** The default page renders at `http://localhost:3000`

## Requirements Covered

- AR1: Framework - Next.js App Router
- AR2: Starter Template - create-next-app
- AR6: Styling - Tailwind CSS

## Implementation Notes

- Use `npx create-next-app@latest ai-made-for-all`
- Select options: TypeScript (Yes), ESLint (Yes), Tailwind CSS (Yes), `src/` directory (Yes), App Router (Yes)
- Verify installation with `npm run dev`
