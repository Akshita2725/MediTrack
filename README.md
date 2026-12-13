# MediTrack

A React-based clinical healthcare operations and appointment management web application designed to streamline front-desk patient intake, appointment scheduling, physician duty rosters, digital prescriptions, follow-ups, teleconsultations, and pharmacy store workflows.

---

## Project Overview & Purpose

**MediTrack** simulates an integrated clinic operating system with role-tailored views for **Receptionists (Front Desk)**, **Doctors (Physicians)**, and **Patients**. Data is initialized from a curated clinical dataset (`src/data/`), persisted locally in the browser via `localStorage`, and synchronized with an external REST metadata endpoint (`src/services/api.js`).

The application focuses on fast clinical navigation, responsive UI components, client-side state management (React Context + Redux Toolkit), optimized code splitting, and automated unit/UI test coverage.

---

## Main Features

- **Role-Tailored Workspace (`RoleSwitcher`)**: Switch dynamically between *Receptionist*, *Doctor*, and *Patient* roles with contextual navigation links and active doctor/patient profiles.
- **Clinic Dashboard (`DashboardPage`)**: Displays live counts for doctors, patients, bookings, and the active waiting queue with quick actions to complete or cancel queue tokens.
- **Patient Registration & Directory (`RegistrationPage`, `PatientsPage`, `PatientProfilePage`)**: Register new patients with demographics, blood group, allergies, and medical history; search with 400ms debounce; filter by blood group and gender; sort by name, age, or recent visit; and inspect individual patient histories.
- **Appointments & Consultation Booking (`AppointmentsPage`, `BookingPage`, `BookingSuccessPage`)**: Book in-clinic or video consultations with automatic queue token generation and printable confirmation slips; filter by status and consultation type; search with debounce; sort by queue number, date, patient, or status; and update statuses inline.
- **Doctors On Duty & Credentials (`DoctorsPage`, `DoctorProfilePage`, `DoctorPortfolioPage`)**: View physician availability, room assignments, queue load, and duty status (*On Duty*, *In Consultation*, *Off Duty*); filter by duty status and specialty; search with debounce; sort by name, consultation fee, or experience; and explore detailed credentials and biographies.
- **Digital Prescriptions & Follow-Ups (`PrescriptionsListPage`, `PrescriptionFormPage`, `PrescriptionDetailsPage`, `FollowUpsPage`)**: Issue multi-medicine prescriptions, view printable prescription slips, automatically create follow-up reminders, and search/filter/sort prescription records.
- **Teleconsultation & Direct Messaging (`TeleconsultationPage`, `MessagesPage`)**: Simulated HD audio/video consultation interface with mic/camera toggles and clinical session notes, plus role-aware doctor–patient messaging.
- **Pharmacy & Health Store (`PharmacyStorePage`, `CartContext`)**: Browse medications and diagnostic supplies, filter by category and prescription requirement (OTC vs. Rx), sort by price or name, search with debounce, manage cart quantities, apply promo codes (`HEALTH10`, `CLINIC20` in `CartContext`), and place orders.
- **Emergency Triage Telemetry (`ReduxTriageLivePanel`, `triageSlice`)**: Redux-powered live triage alerts, priority filtering, ER bay allocation, and action logs.
- **Data Backup & Restore (`BackupPage`)**: Export clinic records as JSON, restore from a JSON backup file, or reset to the initial demo dataset.

---

## Technologies & Tools Used

| Category | Technologies |
| --- | --- |
| **Frontend Framework** | React `^19.0.1`, React DOM `^19.0.1` |
| **Routing** | React Router DOM `^7.18.2` |
| **State Management** | React Context API (`AppContext`, `CartContext`, `ToastContext`), Redux Toolkit `^2.13.0`, React Redux `^9.3.0` |
| **Styling & Icons** | Tailwind CSS `^4.1.14` (`@tailwindcss/vite`), Lucide React `^0.546.0` |
| **Build Tool** | Vite `^6.2.3` |
| **Testing & Quality** | Jest `^30.5.2`, React Testing Library (`@testing-library/react` `^16.3.3`), `@testing-library/jest-dom` `^8.0.0`, `@testing-library/user-event` `^14.6.15`, `babel-jest`, `jest-environment-jsdom`, `identity-obj-proxy` |

---

## Project Folder Structure

```text
MediTrack-main/
├── .env.example                  # Sample environment variables template
├── .gitignore                    # Ignored files and directories
├── babel.config.cjs              # Babel configuration for Jest (ESM/JSX & import.meta.env)
├── index.html                    # Application HTML entry point
├── jest.config.cjs               # Jest configuration with jsdom environment
├── jest.setup.cjs                # Jest setup (@testing-library/jest-dom & polyfills)
├── package.json                  # Project dependencies and npm scripts
├── package-lock.json             # Locked dependency tree
├── vite.config.js                # Vite configuration with React & Tailwind plugins
├── README.md                     # Project documentation
└── src/
    ├── App.jsx                   # Route definitions with React.lazy & Suspense
    ├── index.css                 # Global Tailwind CSS styles
    ├── main.jsx                  # Application bootstrap with Redux Provider
    ├── components/
    │   ├── common/               # Reusable UI primitives (Badge, Button, Card, Modal, PageLoader, SearchBar, Tabs, etc.)
    │   │   ├── __tests__/        # Common UI component tests
    │   │   └── form/             # Reusable form controls (Checkbox, SelectDropdown, TextArea, TextInput)
    │   ├── features/             # Feature panels (ReduxTriageLivePanel)
    │   └── layout/               # Application shell (Layout, Navbar, RoleSwitcher)
    ├── context/                  # Global React Context providers (AppContext, CartContext, ToastContext)
    ├── data/                     # Seed datasets (initialData.js, doctorCredentials.js, pharmacyData.js)
    ├── hooks/                    # Custom hooks (useDebounce, useLiveDateTime, useLocalStorage)
    │   └── __tests__/            # Custom hook unit tests
    ├── pages/                    # Application route pages
    │   └── __tests__/            # Page & workflow UI integration tests
    ├── services/                 # REST API fetch utilities (api.js)
    ├── store/                    # Redux store & triageSlice
    │   └── __tests__/            # Redux slice unit tests
    └── utils/                    # Validation & date formatting helpers (dateUtils.js, formValidation.js)
        └── __tests__/            # Utility unit tests
```

---

## Installation Requirements

- **Node.js**: v18.x or higher (verified on Node v24.x)
- **npm**: v9.x or higher (verified on npm 11.x)

---

## Step-by-Step Setup Instructions

1. **Clone or extract the repository** and open a terminal in the project root directory:
   ```bash
   cd MediTrack-main
   ```

2. **Configure environment variables** (see `.env` section below).

3. **Install dependencies**:
   ```bash
   npm install
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```
   Open the local URL printed by Vite (default port `3000`, e.g., `http://localhost:3000`).

---

## How to Configure the `.env` File

MediTrack uses Vite environment variables prefixed with `VITE_`. Create a `.env` file in the project root by copying `.env.example`:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Supported variables in `.env.example`:

```env
VITE_API_URL=https://jsonplaceholder.typicode.com
VITE_APP_NAME=MediTrack
```

- `VITE_API_URL`: Base URL used by `src/services/api.js` to fetch clinic metadata (`${VITE_API_URL}/users?_limit=5`).
- `VITE_APP_NAME`: Application display identifier.

> **Security Note:** Never commit `.env` files containing sensitive credentials or API keys to version control. `.gitignore` excludes `.env*` while keeping `.env.example`.

---

## How to Install Dependencies

Install all runtime and development/testing dependencies via npm:

```bash
npm install
```

---

## How to Run the Project Locally

- **Development server** (port `3000`):
  ```bash
  npm run dev
  ```
- **Production build** (outputs to `dist/`):
  ```bash
  npm run build
  ```
- **Preview production build**:
  ```bash
  npm run preview
  ```

---

## How to Execute Tests

Run the full Jest + React Testing Library test suite:

```bash
npm test
```

Additional test commands:

- **Watch mode** (re-runs tests on file changes):
  ```bash
  npm run test:watch
  ```
- **Coverage report**:
  ```bash
  npm run test:coverage
  ```

---

## Testing Tools & Optimization Techniques

### Testing Stack
- **Jest (`jest` + `jest-environment-jsdom` + `babel-jest`)**: Executes unit and UI test suites in a simulated browser DOM with Babel transformation for JSX, ES Modules, and `import.meta.env`.
- **React Testing Library (`@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`)**: Tests user-centric interactions including button clicks, form submissions, select/filter changes, modal keyboard events, debounced search updates, and lazy route rendering.
- **Test Coverage Areas**:
  - Form validation utilities (`src/utils/__tests__/formValidation.test.js`)
  - Clinical date utilities (`src/utils/__tests__/dateUtils.test.js`)
  - Debounce custom hook (`src/hooks/__tests__/useDebounce.test.js`)
  - Redux triage slice & selectors (`src/store/__tests__/triageSlice.test.js`)
  - Common UI components (`src/components/common/__tests__/CommonComponents.test.jsx`)
  - Core workflows & pages (`PatientsPage`, `AppointmentsPage`, `BookingPage`/`BookingSuccessPage`, `RegistrationPage`, `DoctorsPage`, `PharmacyStorePage`, `DashboardPage`, and lazy routing in `App.jsx`).

### Performance Optimization Techniques
- **Route-Level Code Splitting (`React.lazy`)**: Feature and secondary pages in `src/App.jsx` (`PatientsPage`, `AppointmentsPage`, `DoctorsPage`, `BookingPage`, `PharmacyStorePage`, `TeleconsultationPage`, `DoctorPortfolioPage`, etc.) are dynamically imported so the initial bundle only loads core shell and dashboard code.
- **Graceful Loading States (`Suspense` + `PageLoader`)**: Routes in `src/App.jsx` are wrapped in `<Suspense fallback={<PageLoader />}>` to display an accessible loading indicator (`src/components/common/PageLoader.jsx`) while chunks load.
- **Memoized Filtering, Sorting & Derived Counts (`useMemo`)**: Expensive list filtering, sorting, specialty/blood-group aggregations, and cart totals are memoized in `PatientsPage`, `AppointmentsPage`, `DoctorsPage`, `PrescriptionsListPage`, `PharmacyStorePage`, `DashboardPage`, `AppContext`, and `CartContext`.
- **Stable Event Callbacks (`useCallback`)**: Event handlers for search inputs, filter resets, status updates, and cart mutations are memoized with `useCallback` to minimize unnecessary function recreation.
- **Debounced Search (`useDebounce`)**: Search inputs in `PatientsPage`, `AppointmentsPage`, `DoctorsPage`, `PrescriptionsListPage`, and `PharmacyStorePage` use a 400ms debounce delay via `src/hooks/useDebounce.js` so filtering runs only after the user pauses typing.

---

## Team Members & Respective Roles

| Team Member | Role & Responsibilities |
| --- | --- |
| **Member 1** | Core UI architecture, navigation layout (`Navbar`, `Layout`, `RoleSwitcher`), shared design system components (`src/components/common/`), and clinical pages |
| **Member 2** | State management (`AppContext`, `CartContext`, `ToastContext`, Redux `triageSlice`), seed datasets, REST API service (`src/services/api.js`), and interactive clinical workflows |
| **Member 3** | Unit & UI testing (Jest & React Testing Library), React performance optimization (`React.lazy`, `Suspense`, `useMemo`, `useCallback`), debounced search/filter/sort enhancements, and project documentation (`README.md`) |

*(Note: Individual member names can be filled in by the project team prior to submission.)*

---

## Future Improvements

- Replace `localStorage` persistence and mock `jsonplaceholder` metadata sync with a dedicated backend REST/GraphQL API and database (e.g., PostgreSQL or MongoDB).
- Add role-based authentication and JWT/session authorization instead of client-side role switching.
- Integrate real WebRTC signaling for live video/audio in `TeleconsultationPage`.
- Expand accessibility auditing (ARIA attributes and keyboard navigation across all forms) and add end-to-end tests (e.g., Playwright or Cypress).
