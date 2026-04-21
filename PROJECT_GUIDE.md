# Project Guide

This file explains the project in simple words so you can understand the full flow, what was used, and how the pieces fit together.

## 1. What This Project Is

This is an Angular dashboard app for monitoring alerts.

The main idea is:
- user logs in with mock credentials
- dashboard loads alert data
- user can filter, sort, paginate, and refresh alerts
- charts and KPI cards show a quick summary
- theme can be switched between light and dark mode

The app is built to look like an enterprise dashboard, but the data is mocked so it can run without a real backend.

## 2. What We Used

### Frontend
- Angular 20
- RxJS
- Reactive Forms
- OnPush change detection
- Angular routing
- Standalone components for the pages and shared widgets

### Styling
- Plain SCSS for simple layout and reusable classes
- Tailwind support exists in the workspace root, but this app is now mostly written with simple CSS classes
- Global CSS variables for theme colors

### Data and State
- `BehaviorSubject` for current user and dashboard filters
- `Subject` for manual refresh
- `combineLatest` to merge filter and refresh streams
- `switchMap` to cancel old dashboard requests when filters change
- `debounceTime` to avoid firing requests on every keystroke
- `signal` and `computed` for the theme toggle and user initials badge
- `Chart.js` for line, bar, and pie visualizations

### Mock API
- Angular HTTP interceptors
- No real backend needed for the dashboard screen
- Login and dashboard endpoints are simulated

### Authentication
- Mock login
- Token stored in `sessionStorage`
- Auth guard protects the dashboard route
- HTTP interceptor adds the token to API requests

### Optional Advanced Feature
- Dark/light theme switch built with signals

## 3. Main User Flow

Here is the full app flow:

1. User opens the app.
2. If not logged in, the app sends them to the login page.
3. User enters the demo email and password.
4. Login service sends the request through the mock interceptor.
5. If credentials are correct, a mock session is stored in `sessionStorage`.
6. The app navigates to the dashboard.
7. Dashboard service loads alert data from the mock API interceptor.
8. User can search, filter by severity, choose time period, sort the table, and move through pages.
9. User can click refresh to reload the dashboard data.
10. User can switch between light and dark theme.
11. Logout clears the session and returns to login.

## 4. Folder Structure

### `src/app/core`
This contains the shared application logic:
- services
- guards
- interceptors
- models

### `src/app/shared`
This contains reusable UI pieces:
- KPI card
- chart component
- data table component

### `src/app/features`
This contains page-level screens:
- auth pages
- dashboard page

### `src/styles.scss`
This contains:
- theme variables
- global shared classes
- base app styles

## 5. Architecture Flow

### Login Flow

The login page uses:
- `LoginComponent`
- `AuthService`
- `MockApiInterceptor`

How it works:
- form submits email and password
- `AuthService.login()` sends a POST request to `/api/auth/login`
- `MockApiInterceptor` catches that request
- interceptor checks the mock credentials
- if valid, it returns a fake session with token and user info
- `AuthService` stores that session in `sessionStorage`
- route guard allows dashboard access after login

### Dashboard Flow

The dashboard uses:
- `DashboardPageComponent`
- `DashboardService`
- `MockApiInterceptor`

How it works:
- filters are stored in a reactive form
- form value changes are pushed into the dashboard service
- `debounceTime` waits before sending the request
- `combineLatest` merges filters and refresh ticks
- `switchMap` requests the latest dashboard data
- interceptor returns mock dashboard JSON
- UI updates KPI cards, charts, and table

## 6. RxJS Usage

This project uses RxJS in the right places instead of manual state updates.

### `BehaviorSubject`
Used for:
- current authenticated user
- dashboard filters
- table sort and pagination

Why:
- it always holds the latest value
- easy to read the current state
- easy to push new values

### `Subject`
Used for:
- manual refresh button

Why:
- refresh is an event, not a stored state

### `combineLatest`
Used in:
- dashboard service
- data table component

Why:
- combines multiple stream values into one view model

### `switchMap`
Used in:
- dashboard service

Why:
- cancels stale requests if filters change quickly

### `debounceTime`
Used in:
- dashboard filters
- table search input

Why:
- prevents too many requests or recalculations while typing

## 7. Performance Choices

These choices were made to keep the app efficient:
- lazy loading for auth and dashboard pages
- `OnPush` change detection on components
- `trackBy` in `ngFor`
- reactive streams instead of heavy manual state handling
- standalone components for page-level screens
- `Chart.js` for reusable, standard chart rendering

## 8. Reusable Components

### KPI Card
Shows:
- total alerts
- active users
- system health

### Chart Component
Supports:
- line chart
- bar chart
- pie chart

### Data Table
Supports:
- search
- sorting
- pagination
- row click event

## 9. Theme Flow

Theme is handled by `ThemeService`.

What it does:
- reads saved theme from `localStorage`
- falls back to system preference
- stores current theme
- applies `data-theme` on the root HTML element

The UI uses CSS variables like:
- `--surface`
- `--text`
- `--muted`
- `--primary`

That makes light and dark mode easy to maintain.

## 10. Mock API Flow

There is no real server needed for the dashboard demo.

Instead:
- request goes to `/api/...`
- Angular interceptor catches it
- interceptor returns mock data

This keeps the app easy to run in interview/demo settings.

## 11. Authentication Flow

### Mock login
- email and password are checked against mock values
- session is stored in `sessionStorage`

### Token storage
- token is read from the stored session

### Auth guard
- dashboard route is protected
- unauthenticated users go to login

### HTTP interceptor
- adds `Authorization` header to API calls
- login route is excluded

## 12. Data You Can Mention In An Interview

You can explain the dashboard like this:

- the login page is a simple mock auth flow
- dashboard data comes from a mocked API interceptor
- the service layer uses RxJS to merge filters and refresh actions
- the table is a reusable component with sorting and pagination
- charts are rendered through a reusable `Chart.js` wrapper component
- theme is controlled globally with CSS variables
- the whole app is split into core, shared, and feature modules

## 13. Assignment Checklist Coverage

### Covered
- responsive layout
- KPI cards
- line, bar, pie charts
- table pagination, sorting, filtering
- mock API
- loading, error, empty states
- RxJS streams
- mock login
- token storage
- HTTP interceptor
- AuthGuard
- reusable table component
- reusable chart component
- modular architecture
- lazy loading
- OnPush
- trackBy
- dark/light theme

### Not Included
- micro-frontend

That one is optional, so it was left out.

## 14. How To Run

From the `Company_project` folder:

```bash
npm install
npm start
```

Build:

```bash
npm run build
```

## 15. Demo Credentials

- Email: `admin@acme.com`
- Password: `Admin123!`

## 16. Simple Interview Explanation

If someone asks you to explain the project simply, you can say:

"This is a mock enterprise monitoring dashboard built with Angular. I used a modular architecture with core, shared, and feature modules. The login is mocked, the dashboard data is served through HTTP interceptors, and I used RxJS streams to handle filtering, refresh, and loading states. The UI has reusable KPI, chart, and table components, plus light and dark theme support."

## 17. Things You Can Point To In Code

- `src/app/core/services/dashboard.service.ts` for reactive dashboard data flow
- `src/app/core/services/auth.service.ts` for login and session storage
- `src/app/core/interceptors/mock-api.interceptor.ts` for mocked backend responses
- `src/app/core/interceptors/auth-token.interceptor.ts` for token attachment
- `src/app/core/guards/auth.guard.ts` for route protection
- `src/app/shared/components/data-table/data-table.component.ts` for sorting and pagination
- `src/app/shared/components/chart/chart.component.ts` for charts
- `src/app/core/services/theme.service.ts` for theme switching

## 18. Final Note

This file is meant to help you explain the app confidently in an interview.

The big story is:
- Angular 20 app
- standalone pages and reusable widgets
- mocked API and auth
- RxJS-driven state
- signal-based theme and initials
- reusable UI components
- responsive dashboard
- light/dark theme
