# StarCo LiveOps Dashboard

A professional real-time dashboard for managing incidents and runbooks, built with a clean architecture backend and an Angular 21 frontend.

## Prerequisites

- **Node.js**: v20+ (v25 recommended)
- **Docker & Docker Compose**: For PostgreSQL database
- **NPM**: v10+

## Getting Started

### 1. Database Setup
Start the PostgreSQL container:
```bash
docker-compose up -d
```

### 2. Backend Setup
1. Navigate to the API app:
   ```bash
   cd apps/api
   ```
2. Create and configure your `.env` file:
   ```bash
   cp .env.example .env
   ```
3. Install dependencies and start in development mode:
   ```bash
   npm install
   npm run dev
   ```

### 3. Frontend Setup
1. Navigate to the Web app:
   ```bash
   cd apps/web
   ```
2. Create and configure your `.env` file (used for runtime config generation):
   ```bash
   echo "API_URL=http://localhost:3000/api" > .env
   ```
3. Install dependencies and start:
   ```bash
   npm install
   npm run start
   ```

## Build Process (Monorepo)

From the root directory (`Implementation/`):

- **Build everything**: `npm run build`
- **Lint all apps**: `npm run lint`
- **Type-check everything**: `npm run validate:types`

## Project Structure

- `apps/api`: Express.js backend using Clean Architecture and TypeORM.
- `apps/web`: Angular 21 frontend using Tailwind CSS and Material Design.
- `packages/shared`: Shared TypeScript interfaces and DTOs used by both FE and BE.

## Environment Configuration

- **API**: Uses standard `dotenv` loading.
- **Web**: Uses a runtime configuration pattern. `.env` variables are converted to `public/config.json` via `npm run config` (automatically triggered by `npm start` and `npm build`).
