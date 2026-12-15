# FlowTrack

> **Track every stage. Miss nothing. Ship on time.**

FlowTrack is a full-stack personal software development delivery command center. It bridges the critical operational gaps across the complete software delivery lifecycle:

**User Story → Stage → Ticket → Code → Environment → UAT → Production → Go Live**

---

## 🌟 Key Features

1. **Flagship Story Ladder (12 Sequential Stages)**
   - Partner Discussion
   - Development
   - Program Specification
   - Code Review
   - Test Scenario Delivery
   - IT UAT
   - Business UAT
   - N2P Patch Delivery
   - N2P Testing
   - InfoSec
   - Production Patch Delivery
   - Go Live
   - Real-time delay calculation (`+X days late`), stage expansion, and interactive checklist sign-offs.

2. **Personal Day Planner ("My Day" To-Do List)** *(User Highlight)*
   - Daily task list for engineers and delivery leads.
   - Structured time blocks (Morning Focus, Afternoon Execution, Evening Wrap-up).
   - "Today at a Glance" briefing with focus hours remaining and completion rate.
   - 1-click import from active User Stories' Next Actions.
   - Celebratory completion animation with confetti.

3. **Functional Teams Directory & Dropdown Integration** *(User Highlight)*
   - Dedicated management page at `/teams` (and in Settings).
   - CRUD management for functional teams (Name, Code, Lead, Description, Color).
   - Live dropdown integration: Any team added or updated instantly reflects in story creation, stage assignment, and filters.

4. **Multi-Theme Gallery** *(User Highlight)*
   - Live theme switcher supporting 6 curated engineering themes:
     - **Obsidian Slate** (Default high-density developer dark mode)
     - **Midnight Linear** (Deep space indigo)
     - **Cyber Emerald** (Matrix charcoal & mint)
     - **Carbon Amber** (Warm industrial bronze)
     - **Crimson Velocity** (High-urgency graphite & rose)
     - **Studio White** (Crisp day mode)
   - Real-time application across all surfaces with `localStorage` persistence.

5. **Environment Movement Matrix**
   - DEV → UAT → N2P → PROD cluster tracking.
   - Deployment records, branch tracking, commit hashes, and rollback versions.

6. **Next Action & Waiting For Engine**
   - Actionable sub-tasks on every active deliverable.
   - Identification of exact stakeholder blockers with "Since" and "Expected Response" dates.

7. **Reminder Message Generator**
   - 1-click generation of **Friendly**, **Professional**, or **Urgent** copy templates ready to paste into Slack, Microsoft Teams, or Email.

8. **Global Search (Cmd + K)**
   - Instant search across Stories, Stages, Tickets, Quick Tasks, People, and Functional Teams.

---

## 🛠 Technology Stack

- **Framework**: Next.js 15+ (App Router)
- **Language**: TypeScript (Strict)
- **Styling**: Tailwind CSS v4 with custom CSS variable themes
- **Icons**: Lucide React
- **Animations**: Tailwind CSS (`tw-animate-css`) & Canvas Confetti
- **Database Layer**:
  - Mongoose & MongoDB (local or MongoDB Atlas)
  - Direct MongoDB Data Access Layer (`lib/db/data-store.ts`) with optional CLI seeding (`npm run seed`)

---

## 🚀 Getting Started

### 1. Installation

```bash
npm install
```

### 2. Environment Configuration

Copy `.env.example` to `.env`:

```bash
MONGODB_URI="mongodb://localhost:27017"
MONGODB_DB_NAME="flowtrack"
```

### 3. Seed Sample Data (Optional)

Populate MongoDB with initial master stages, teams, environments, and sample stories:

```bash
npm run seed
# Or reset and re-seed all collections:
npm run seed:reset
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view FlowTrack.

### 5. Quality Checks & Production Build

```bash
npm run check
npm run build
npm run start
```

---

## 📂 Architecture Overview

```text
/app
  ├── page.tsx                      # Public landing page
  ├── about/                        # About page
  ├── features/                     # Features overview
  ├── how-it-works/                 # Delivery methodology
  ├── contact/                      # Contact engineering
  ├── welcome/                      # Welcome screen
  ├── login/                        # Single-user sign-in
  ├── (app)/                        # Authenticated app layout
  │   ├── dashboard/                # Command center dashboard
  │   ├── my-day/                   # Daily Task Planner (My Day)
  │   ├── my-work/                  # Execution queue
  │   ├── teams/                    # Functional Teams manager
  │   ├── stories/                  # User Stories catalog & new story form
  │   │   └── [id]/                 # Story detail & Story Ladder
  │   ├── quick-tasks/              # Ad-hoc engineering tasks
  │   ├── releases/                 # Release packages
  │   ├── environments/             # DEV -> UAT -> N2P -> PROD matrix
  │   ├── calendar/                 # Schedule milestones
  │   ├── timeline/                 # Interactive Gantt timeline
  │   ├── reminders/                # Reminders & copy generator
  │   ├── reports/                  # Velocity & delay metrics
  │   ├── templates/                # Stage delivery templates
  │   ├── people/                   # Team members directory
  │   └── settings/                 # Settings & Theme Gallery
  └── api/                          # REST API route handlers
/components
  ├── layout/                       # Sidebar & Topbar
  ├── theme/                        # ThemeContext & ThemeModal
  ├── daily-tasks/                  # DayPlanner module
  ├── teams/                        # TeamsManager module
  ├── stories/                      # StoryLadder, NextActionCard, WaitingForCard
  ├── environments/                 # EnvironmentBoard
  ├── reminders/                    # ReminderModal generator
  └── shared/                       # Badges, Skeletons, CommandPalette
/lib
  ├── db/                           # Mongoose connection, models, and MongoDB data-store DAL
  └── calculations.ts               # Delay, progress, health, and stage builder helpers
/scripts
  ├── seed.mjs                      # MongoDB seeding CLI (`npm run seed`)
  └── seed-data.mjs                 # Seed dataset for optional local/demo setup
/types                              # Shared TypeScript models
/docs                               # Implementation documentation
```

---

## 📜 Documentation

Complete system documentation is available in the `/docs` directory:
- [Product Overview](/docs/product-overview.md)
- [Functional Teams Guide](/docs/functional-teams.md)
- [Daily Task Planner Guide](/docs/daily-tasks.md)
- [Theme Engine](/docs/themes.md)

---

## 🔒 License

FlowTrack is licensed under the MIT License.
