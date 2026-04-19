# Enterprise Monitoring Dashboard

An Angular dashboard focused on live operations visibility, reactive state management, and a modular structure that is easy to extend.

## Features

- Responsive enterprise-style dashboard
- KPI cards for alerts, users, and system health
- Reusable line, bar, and pie chart component
- Reusable data table with filtering, sorting, and pagination
- Mock login flow with route protection
- HTTP interceptor-backed mock API
- Real-time refresh simulation with RxJS
- `OnPush` change detection throughout the UI

## Setup

1. Install dependencies:

```bash
npm install
```

2. Run the app:

```bash
npm start
```

3. Open the app in the browser shown by Angular CLI.

## Demo Login

- Email: `admin@acme.com`
- Password: `Admin123!`

## Architecture

### Core

Contains singleton concerns:

- Auth service
- Dashboard data service
- Real-time simulation service
- Auth guard
- HTTP interceptors
- Mock API response layer

### Shared

Reusable UI building blocks:

- KPI card
- Chart component
- Data table component

### Features

- `auth`: login flow and route entry
- `dashboard`: main monitoring experience

### RxJS Approach

The project leans on reactive streams instead of imperative state updates:

- `BehaviorSubject` for current filter and auth state
- `Subject` for manual refresh actions
- `combineLatest` to merge filter and refresh signals
- `switchMap` to cancel stale API requests
- `debounceTime` to smooth filter input

## Assumptions

- The project uses `sessionStorage` for the mock token because this is a demo dashboard and session persistence is sufficient.
- The API is simulated through an Angular HTTP interceptor instead of a real backend or `json-server`.
- Charts are rendered with lightweight SVG/CSS, keeping the app dependency-free.

## Notes

The project is structured to be realistic for a 2 to 3 day implementation and is ready to be expanded into a production dashboard.

