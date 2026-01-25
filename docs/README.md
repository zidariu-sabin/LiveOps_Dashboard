[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/_ylES8h-)
# Live Ops Dashboard — Fullstack Assignment (Angular 21 + Node.js, TypeScript)

## IMPORTANT – Identificare candidat

Te rugăm să completezi următoarele informații în acest repository:

1. Creează un fișier numit CANDIDATE.md în root-ul proiectului
2. Include următoarele informații:

- Nume complet:
- Email (acela folosit la aplicare):
- Link profil GitHub:
- Data începerii taskului:

Acest pas este obligatoriu pentru ca noi să putem corela soluția cu aplicația ta.

## Overview

You are asked to build a fullstack **Live Ops Dashboard** used by internal teams to manage **Incidents** and **Runbooks** (knowledge base), with **real-time updates**, **authentication**, and **role-based access control**.

This assignment is intentionally challenging and reflects real-world requirements.
We are interested in **architecture, code quality, and correctness**, not pixel-perfect UI.

---

## Tech Constraints (Mandatory)

- Frontend: Angular v21, TypeScript
- Backend: Node.js, TypeScript
- Node version: >= 22.12.0 (recommended) or >= 20.19.0
- API style: REST
- Real-time: WebSocket or Server-Sent Events (SSE)
- Database: SQLite or PostgreSQL (your choice)
- Authentication: JWT (access + refresh OR short-lived access token)
- Repository: Nx monorepo (apps + shared packages) or npm workspaces

Allowed tools:
- Backend frameworks: Express
- ORM / DB: TypeORM
- UI libraries: Tailwind CSS/Angular Material

---

## Domain Model

### Incident
- id: string
- title: string
- description: string
- status: new | triaged | investigating | mitigated | closed
- severity: low | medium | high | critical
- version: number
- createdAt: string
- updatedAt: string

### Runbook
- id: string
- title: string
- content: string
- tags: string[]
- createdAt: string
- updatedAt: string

### Roles
- admin
- agent
- viewer

---

## Functional Requirements

### Authentication & Authorization
- Implement authentication using JWT
- Role-based access control must be enforced server-side
- Frontend must protect routes using guards
- Role permissions:
    - admin: full access
    - agent: manage incidents and runbooks
    - viewer: read-only access

### Incidents
- Create, read, update, and close incidents
- Enforce valid status transitions:
  new -> triaged -> investigating -> mitigated -> closed
- Prevent invalid transitions server-side
- Server-side pagination, filtering, and sorting
- Do not load all incidents client-side
- Implement optimistic concurrency control using version or ETag
- Reject conflicting updates gracefully
- Emit real-time events on incident changes

### Runbooks
- CRUD operations
- Search functionality (simple LIKE or equivalent acceptable)
- Many-to-many relationship with incidents
- Attach and detach runbooks to incidents

### Real-time Updates
- Use WebSockets or Server-Sent Events
- Incident list auto-updates
- Incident details auto-update
- Multiple clients supported

### Audit Log
- Persist audit records for incident changes
- Minimum fields:
    - entityId
    - action
    - actor
    - timestamp
- Display audit history in incident details view

---

## Frontend Requirements (Angular 21)

- Standalone components allowed
- Pages:
    - Login
    - Incidents list
    - Incident details + edit
    - Runbooks list
- Filters and pagination reflected in URL query parameters
- Reactive Forms with validation
- Unsaved-changes guard on edit forms
- Proper loading and error states
- Meaningful use of RxJS

---

## Backend Requirements

- Input validation (DTO or schema-based)
- Basic rate limiting
- Clear separation of concerns
- At least one unit test for a service or critical flow
- Consistent API error responses

---

## Project Structure

/apps
/api        Node.js TypeScript backend
/web        Angular 21 frontend
/packages
/shared     Shared types and DTOs

---

## Evaluation Criteria

- Architecture and boundaries
- Business rule correctness
- Data handling (pagination, concurrency)
- Real-time implementation quality
- Code readability and maintainability
- Error handling and UX clarity
- Tests and CI readiness

---

## Time Expectation

Estimated effort: 6–8 hours.

This is not about finishing everything perfectly.
Make reasonable trade-offs and document them.

---

## Submission Rules

- Commit directly to this repository
- Do not use private external repositories
- Do not add collaborators
- Code must run locally

---

## Optional (Bonus)
- Dockerized setup
- E2E tests
- State management abstraction
- Clean architectural patterns
- README notes explaining decisions

Good luck — we are more interested in how you think than how fast you code.
