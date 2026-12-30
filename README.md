# Restaurant POS — Integrated Restaurant Management System

نظام إدارة مطعم متكامل بواجهة عربية RTL يجمع لوحة تحكم المدير، ونقطة بيع الكاشير، وشاشة عرض طلبات المطبخ في تطبيق واحد، مع أدوار مستخدمين منفصلة لكل واجهة.

An integrated Arabic (RTL) restaurant management and point-of-sale system that brings together a manager dashboard, a cashier POS, and a kitchen order display, with role-based views for each team.

## Screenshots

### Manager Dashboard

![Manager Dashboard](docs/screenshots/manager-dashboard.png)

### Cashier POS

![Cashier POS](docs/screenshots/cashier.png)

### Login

![Login](docs/screenshots/login.png)

## Features

### Manager

- Dashboard with sales, orders, customers, and satisfaction indicators, plus sales-analysis and revenue-distribution charts
- Menu management (قائمة الطعام)
- Menu categories (أقسام المنيو)
- Employees management (الموظفون)
- Invoices (الفواتير)
- Settings (الإعدادات)

### Cashier POS

- Menu items organized by category with prices
- Current-order cart with quantities and totals
- Table number and order type (dine-in / takeaway)
- Automatic 15% tax calculation
- Send the order to the kitchen

### Kitchen Display

- Order board with three states: new orders, preparing, and ready
- Clear status columns so the kitchen team can track every order

### Roles & Interface

- Role-based access: `admin`, `cashier`, and `kitchen` — each role opens its own view
- Change-password view
- Fully Arabic, right-to-left (RTL) interface

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS 4, Motion, Lucide icons, Recharts
- **Backend:** Express with `tsx` for development and `esbuild` for the production bundle (`server.ts`)
- **Database:** MySQL via `mysql2`
- **Tooling:** `dotenv` for environment variables, `@google/genai` integration

## Getting Started

### Prerequisites

- Node.js and npm
- A MySQL database (for the database-backed features)

### Installation

```bash
git clone https://github.com/Eng-AbdoAmer/restaurant-pos.git
cd restaurant-pos
npm install
```

### Environment Variables

Copy the example file and fill in your own values:

```bash
cp .env.example .env
```

Then set the variables in `.env` (never commit real secrets):

- `GEMINI_API_KEY` — API key for the Google GenAI integration
- `APP_URL` — the URL where the app is hosted
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` — MySQL connection settings

### Run

```bash
# Development (Express + Vite via tsx)
npm run dev

# Production build and start
npm run build
npm start

# Type check
npm run lint
```

## Project Structure

```text
restaurant-pos/
├── docs/
│   └── screenshots/        # README screenshots
├── src/
│   ├── App.tsx             # App shell, role routing, and state
│   ├── constants.ts        # Menu items and shared constants
│   ├── types.ts            # Shared TypeScript types
│   ├── index.css           # Global styles (Tailwind)
│   ├── lib/
│   │   └── utils.ts        # Utility helpers
│   └── views/
│       ├── LoginView.tsx
│       ├── ManagerView.tsx
│       ├── CashierView.tsx
│       ├── KitchenView.tsx
│       └── ChangePasswordView.tsx
├── server.ts               # Express server entry point
├── index.html
├── vite.config.ts
├── tsconfig.json
├── .env.example
└── package.json
```

## Security Note

Authentication in the current version is a **demo, in-memory implementation** intended for showcasing the interface and workflows. Before any production use, it must be replaced with real server-side authentication (hashed passwords, sessions or tokens, and server-enforced role checks), and all secrets must be provided through environment variables only.
