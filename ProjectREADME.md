# Self-Evaluation of Project

The project is structured as a Monorepo using npm workspaces, consisting of:
- **Backend**: Node.js/Express with Clean Architecture.
- **Frontend**: Angular 21 (Signals, Standalone Components) with Tailwind CSS and Angular Material.
- **Shared**: Common DTOs, interfaces, and enums.

## Architecture Analysis
### Backend (`apps/api`)
- **Pattern**: Adopts **Clean Architecture** (Onion Architecture).
  - **Domain Layer**: Contains core interfaces, repositories definitions, and entities. Completely decoupled from HTTP or Database specifics.
  - **Application Layer**: Contains business logic (Services). Orchestrates data flow between Domain and Infrastructure.
  - **Infrastructure Layer**: Implements repositories (TypeORM), Real-time service (WebSocket), and Database connections.
  - **Interface Layer**: HTTP Controllers, Routes, Middlewares, and DTOs.
- **Pros**: High separation of concerns. Easy to test business logic (`incident.service.spec.ts` mocks dependencies easily). Easy to swap DB implementations.
- **Cons**: Slightly higher boilerplate for simple CRUD operations compared to a direct MVC approach.

### Frontend (`apps/web`)
- **Pattern**: Feature-based architecture.
  - **Core**: Singleton services, Guards, Interceptors, Global configuration.
  - **Features**: Isolated modules for Auth, Incidents, and Runbooks.
  - **Shared**: Reusable UI components.
- **State Management**: Utilizes Angular **Signals** for reactive state management (e.g., in `AuthService` and component-level state). This avoids the complexity of NgRx while providing fine-grained reactivity.
- **UI/UX**: Combines Angular Material for accessible, complex interactive components (Dialogs, Selects, Paginators) with Tailwind CSS for layout and styling customization.

## 3. Functional Requirements Verification

| Requirement | Implementation Details |
| :--- |:--- |
| **Authentication** | JWT-based. `AuthService` manages tokens. `AuthGuard` protects routes. |
| **RBAC** |`authorizeRole` middleware enforces permissions server-side. |
| **Incidents CRUD** | Full Create, Read, Update, Close flow implemented. |
| **Status Transitions** | Validated in `IncidentService` (e.g., New -> Triaged). |
| **Pagination/Filter** |Server-side implementation using TypeORM `findAndCount`. |
| **Optimistic Locking** | Implemented using `version` column. API returns 409 Conflict; FE prompts user to reload. |
| **Runbooks** | CRUD + Search. Many-to-Many relationship with Incidents. |
| **Real-time Updates** | Native `WebSocket` implementation. Events emitted on Create/Update/Delete. |
| **Audit Log** | Captures actor, action, and changes JSON. Displayed in Incident Details. |
| **Unit Tests** | `incident.service.spec.ts` covers critical business logic. |

## Key Decisions and Trade-offs

### 1. Real-time Implementation: Native WebSockets
**Decision**: Used native `ws` library and `WebSocket` API instead of `Socket.io` because of limited complexity requirements.
**Reasoning**: To keep the bundle size small and dependencies minimal. The requirement for real-time updates was relatively simple (unidirectional notifications from server to client mostly), so the overhead of Socket.io was unnecessary.
**Trade-off**: Requires manual reconnection logic (implemented in `RealTimeService`) and raw JSON parsing, which Socket.io handles automatically.

### 2. Optimistic Concurrency Control
**Decision**: Implemented using a `version` number on the `Incident` entity.
**Reasoning**: Prevents the "Lost Update" problem where two agents modify an incident simultaneously.
**Implementation**: The Update API expects the current `version`. If the DB version > payload version, a 409 Conflict is thrown.
**UX Handling**: The frontend catches the 409 error and displays a SnackBar with a "Reload" action, allowing the user to fetch the latest data before reapplying changes.

### 3. Database: TypeORM with PostgreSQL
**Decision**: Used TypeORM with active record/repository pattern.
**Reasoning**: Strong TypeScript support, easy handling of relations (Many-to-Many between Incidents and Runbooks), and automatic migration/sync capabilities for development.


### 4. Validation Strategy
**Decision**: `class-validator` DTOs on Backend + Reactive Forms Validators on Frontend.
**Reasoning**: Ensures data integrity at the API boundary while providing immediate visual feedback to the user in the UI.


**Areas for Improvement:**
1.  **Rate Limiting**: This mandatory requirement was missed in the final state of the project. It should be added using a middleware like `express-rate-limit`.
2.  **E2E Tests**: While unit tests exist, E2E tests (Cypress/Playwright) would better validate the critical real-time workflows.
3.  **Docker**: Only the Database is dockerized. A full `Dockerfile` for the API and Web apps would complete the "Dockerized setup" bonus.

# Running the Project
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

## Testing

The project includes a Jest-based unit testing suite for the backend, ensuring reliability of core business logic.

### Running Tests
```bash
# Run backend unit tests
npm test -w @liveops/api
```

### Coverage
The suite focuses on `IncidentService` and verifies:
- **Business Rules:** Status transitions and version-based concurrency control.
- **Data Integrity:** Transaction atomicity (Incident + Audit Log).
- **Filtering:** Search and filter logic application.
- **Side Effects:** Real-time notifications and audit logging.
