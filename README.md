# MediTrack — Clinical Healthcare Operations System

MediTrack is a React-based clinical coordination and healthcare operations web application designed for **Receptionists (Front Desk)**, **Doctors**, and **Patients**. It provides a unified interface for managing live patient queues, appointment booking, digital prescriptions, follow-ups, teleconsultation, doctor credentials, an integrated pharmacy store, and JSON dataset backup/restore.

---

## Key Features

- **Role-Based Interface**: Switch between **Front Desk (Receptionist)**, **Physician (Doctor)**, and **Patient Portal** views with role-tailored navigation.
- **Clinical Dashboard & Active Queue**: Live clinic summary cards (doctors, patients, bookings, waiting queue) and quick appointment status updates (`Complete` / `Cancel`).
- **Patient Directory & Registration**: Searchable, sortable patient records (`useMemo` + `useCallback`) with profile details, allergies, blood group, medical conditions, and new patient intake.
- **Doctors & Credentials Portfolio**: Browse doctors on duty, specialties, availability slots, clinical interests, and detailed doctor bios/credentials.
- **Appointments & Booking Flow**: Schedule in-clinic or tele-consultation appointments with confirmation summaries and queue tracking.
- **Digital Prescriptions & Follow-Ups**: Issue multi-medicine prescriptions, filter and sort prescription records, view/print prescription details, and track scheduled follow-ups.
- **Teleconsultation & Patient Messaging**: Simulated telehealth room and patient-doctor chat messaging.
- **Pharmacy Store & Cart**: Browse medications, apply promo coupons (`HEALTH10`, `CLINIC20`), and manage cart totals with tax and discount calculations.
- **Data Persistence & Backup**: Persists clinic state in `localStorage` with JSON export/import and demo data reset.
- **Code-Split Routing**: All page routes are lazy-loaded via `React.lazy` and `Suspense` fallback.

---

## Tech Stack

| Category | Technology |
| --- | --- |
| **UI Library** | React 19 (`react`, `react-dom`) |
| **Routing** | React Router v7 (`react-router-dom`) |
| **State Management** | React Context API (`AppContext`, `CartContext`, `ToastContext`) & Redux Toolkit (`@reduxjs/toolkit`, `react-redux`) |
| **Styling & Icons** | Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react` |
| **Build Tool** | Vite 6 (`vite`, `@vitejs/plugin-react`) |
| **Testing** | Vitest (`vitest`), React Testing Library (`@testing-library/react`), `@testing-library/jest-dom`, `jsdom` |

---

## Setup Guide

### Prerequisites

- **Node.js** (v18+ recommended; verified on Node v24.19.0)
- **npm** (v9+ recommended)

### Installation & Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/Akshita2725/MediTrack.git
   cd MediTrack
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables (optional)**
   Copy `.env.example` to `.env` and adjust values if needed:
   ```bash
   cp .env.example .env
   ```
   Available variables in `.env.example`:
   - `VITE_API_URL=https://jsonplaceholder.typicode.com`
   - `VITE_APP_NAME=MediTrack`

4. **Start the development server**
   ```bash
   npm run dev
   ```
   The app runs on `http://localhost:3000`.

5. **Run the test suite**
   ```bash
   npm test
   ```
   To run tests in watch mode:
   ```bash
   npm run test:watch
   ```

6. **Build for production**
   ```bash
   npm run build
   npm run preview
   ```

---

## Live Link

- **Repository**: [https://github.com/Akshita2725/MediTrack](https://github.com/Akshita2725/MediTrack)
- **Live Deployment**: `[Add deployed live URL here — e.g., Vercel / Netlify link]`

---

## Team Roles

| Member | Role | Responsibilities |
| --- | --- | --- |
| **Akshita** | Project Lead & Core Architecture | Repository setup, `AppContext` & async REST API service, environment configuration, and routing structure |
| **Team Member 2** *(Update name)* | Patient & Appointment Workflows | Patient registration, directory filtering/sorting, appointment booking, and queue management |
| **Team Member 3** *(Update name)* | Prescriptions, Telehealth & Pharmacy | Prescription creation/list/print views, follow-ups, teleconsultation, and `CartContext` pharmacy store |
| **Team Member 4** *(Update name)* | UI/UX, Performance & QA Testing | `React.lazy` route splitting, `useMemo`/`useCallback` optimization, Vitest + React Testing Library test suite, and documentation |

---

## Project Structure

```text
MediTrack/
├── index.html
├── package.json
├── vite.config.js
├── .env.example
├── README.md
└── src/
    ├── App.jsx                   # Lazy-loaded routes with Suspense fallback
    ├── main.jsx                  # React root + Redux Provider
    ├── _tests_/                  # Vitest & React Testing Library test suites
    │   ├── dashboard.test.jsx
    │   ├── searchFilter.test.jsx
    │   └── formValidation.test.jsx
    ├── components/               # Reusable layout, form, and common UI components
    ├── context/                  # AppContext, CartContext, ToastContext
    ├── data/                     # Seed clinic, doctor credential, and pharmacy data
    ├── hooks/                    # useDebounce, useLiveDateTime, useLocalStorage
    ├── pages/                    # Route pages (Dashboard, Patients, Prescriptions, etc.)
    ├── services/                 # Async REST API helpers
    ├── store/                    # Redux store and triageSlice
    └── utils/                    # Date and form validation utilities
```
