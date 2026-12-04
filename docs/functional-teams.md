# Functional Teams Management

## 1. Overview

The Functional Teams module (`/teams`) provides centralized management of all delivery groups involved in the software lifecycle.

## 2. Default Seed Teams

| Code | Team Name | Default Lead | Primary Responsibility |
|------|-----------|--------------|------------------------|
| **BE** | Backend Engineering | Abhishek Garg | APIs, Databases, Core Services |
| **FE** | Frontend & UX | Sarah Chen | Web Client, UI Components, Design System |
| **QA** | Quality Assurance & Testing | Rahul Verma | Test Scenarios, Regression, IT UAT |
| **BIZ** | Business & Product UAT | Neha Sharma | Requirements, Acceptance Sign-off |
| **OPS** | DevOps & Infrastructure | David Miller | CI/CD Pipelines, N2P Promotion, Cloud |
| **SEC** | InfoSec & Compliance | Elena Rostova | Vulnerability Scan, Secrets Audit |
| **REL** | Release Management | Marcus Vance | Production Patch, CAB Pack, Go Live |

## 3. Dynamic Dropdown Integration

Whenever a team is created or edited via the UI (`/teams` or Settings):
1. The update is persisted via `POST /api/teams` or `PATCH /api/teams/:id`.
2. All story creation forms (`/stories/new`), quick task dialogs, and stage assignment selectors dynamically populate from `GET /api/teams`.
3. Dropdown options automatically display the Team Name and Code (e.g. `Backend Engineering (BE)`).
