# MediTrack — Guide to New Features & Code Changes

This document explains every feature, optimization, test, and configuration change added to **MediTrack**, what each piece of code does, and why it was implemented.

---

## Summary of What Was Added

| Area | Files Modified / Created | Purpose |
| --- | --- | --- |
| **Testing Setup** | `package.json`, `vite.config.js` | Installed Vitest + React Testing Library + jsdom and added `npm test` scripts |
| **Lazy Route Loading** | `src/App.jsx` | Split all 18 page bundles with `React.lazy` and a `Suspense` loading fallback |
| **Search, Sort & Memoization** | `src/pages/PrescriptionsListPage.jsx`, `src/pages/PatientsPage.jsx` | Added sorting dropdowns plus `useMemo` and `useCallback` to avoid unnecessary re-computations |
| **Automated Tests** | `src/_tests_/dashboard.test.jsx`, `src/_tests_/searchFilter.test.jsx`, `src/_tests_/formValidation.test.jsx` | Added 13 unit & component tests covering dashboard queue, search/sort, and form validation |
| **Project Documentation** | `README.md` | Added project overview, tech stack, setup guide, repository/live link section, and team roles |

---

## 1. Testing Tools & Scripts (`package.json` & `vite.config.js`)

### What Was Added
- **Dev Dependencies** in `package.json`:
  - `vitest`: Fast Vite-native test runner.
  - `@testing-library/react`: Renders React components in tests and queries DOM elements like a user would.
  - `jsdom`: Simulates a browser DOM inside Node.js so React components can render during tests.
  - `@testing-library/jest-dom`: Adds readable DOM assertions such as `toBeInTheDocument()`, `toHaveAttribute()`, and `toHaveTextContent()`.
- **NPM Scripts** in `package.json`:
  - `"test": "vitest run"` — runs all tests once and exits (ideal for CI or quick checks).
  - `"test:watch": "vitest"` — runs Vitest in interactive watch mode during development.
- **Vitest Configuration** in `vite.config.js`:
  ```js
  test: {
    environment: 'jsdom',
    globals: true,
  }
  ```
  - `environment: 'jsdom'` tells Vitest to provide `window`, `document`, and `localStorage` for React Testing Library.
  - `globals: true` enables global test environment hooks alongside explicit imports from `vitest`.

---

## 2. Code Splitting with `React.lazy` and `Suspense` (`src/App.jsx`)

### Why It Was Added
Previously, `src/App.jsx` imported all 18 pages eagerly at startup, meaning a user visiting `/` downloaded the JavaScript for every page upfront. Converting them to `React.lazy` splits each page into its own JavaScript chunk (`dist/assets/<PageName>-*.js`) that loads on demand when the user visits that route.

### How the Code Works
1. **`lazyPage` Helper Function**:
   All pages in `src/pages/` use **named exports** (for example, `export function DashboardPage()`), while `React.lazy` expects a **default export**. The `lazyPage` helper bridges that without modifying every page file:
   ```jsx
   const lazyPage = (importer, exportName) =>
     lazy(() => importer().then((module) => ({ default: module[exportName] })));
   ```
   Each page keeps an explicit arrow function `() => import('./pages/...')` so Vite can statically analyze and split each file into its own bundle chunk.

2. **`PageFallback` Component & `<Suspense>`**:
   ```jsx
   function PageFallback() {
     return (
       <div
         role="status"
         aria-live="polite"
         className="flex flex-col items-center justify-center py-20 text-slate-500"
       >
         <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-3" />
         <p className="text-sm font-medium">Loading page...</p>
       </div>
     );
   }
   ```
   `<Suspense fallback={<PageFallback />}>` wraps `<Routes>` inside `<BrowserRouter>`, showing the accessible spinner while a lazy page chunk is being fetched.

---

## 3. Memoized Filtering & Sorting (`PrescriptionsListPage.jsx` & `PatientsPage.jsx`)

### Why It Was Added
- **Sorting Feature**: Users can now sort both lists instead of viewing them in static insertion order.
- **Performance Optimization**: Filtering and sorting inside `useMemo`, paired with `useCallback` for event handlers and helper functions, ensures the list is only re-filtered and re-sorted when the underlying data, search query, or sort option actually changes.

### How `src/pages/PrescriptionsListPage.jsx` Works
- **State**:
  - `search`: current search text.
  - `sortBy` (defaults to `'date-desc'`): `'date-desc'`, `'date-asc'`, `'patient-asc'`, `'patient-desc'`, or `'doctor-asc'`.
- **Memoized Callbacks (`useCallback`)**:
  - `handleSearchChange` and `handleSortChange`: stable event handlers for the search input and sort `<select>`.
  - `matchesSearch(rx, query)`: checks `patientName`, `doctorName`, and `diagnosis` case-insensitively.
  - `comparePrescriptions(a, b)`: compares two prescriptions using `localeCompare` according to `sortBy`.
- **Memoized List (`useMemo`)**:
  - `filtered` trims and lowercases `search`, filters `prescriptions` with `matchesSearch`, and sorts using `comparePrescriptions`.

### How `src/pages/PatientsPage.jsx` Works
- **State**:
  - `search`: current search text.
  - `sortBy` (defaults to `'name-asc'`): `'name-asc'`, `'name-desc'`, `'age-asc'`, or `'age-desc'`.
- **Memoized Callbacks (`useCallback`)**:
  - `handleSearchChange` and `handleSortChange`: stable input/select handlers.
  - `matchesPatient(patient, query)`: matches across `name`, `contact`, `email`, `medicalHistory`, and `conditions` (the array field used in `INITIAL_PATIENTS`).
  - `comparePatients(a, b)`: sorts alphabetically by `name` or numerically by `age`.
- **Memoized List (`useMemo`)**:
  - `filteredPatients` recomputes only when `patients`, `search`, `matchesPatient`, or `comparePatients` changes.
- **Display Improvement**:
  - The Medical History table cell now falls back to `patient.conditions.join(', ')` when `patient.medicalHistory` is absent, so seeded patients in `INITIAL_PATIENTS` display their conditions instead of `None`.

---

## 4. Automated Test Suite (`src/_tests_/`)

All tests mock `fetchClinicMetadata` from `src/services/api.js` (so tests run offline without hitting external APIs), clear `localStorage` before each test, and run `cleanup()` after each test.

### A. Dashboard Tests — `src/_tests_/dashboard.test.jsx` (3 tests)
1. **Banner, Links & Stat Cards**: Verifies the `"MediTrack Clinic Dashboard"` heading, `+ Book Appointment` (`/book`) and `+ New Patient` (`/register`) links, and checks that `Total Doctors`, `Total Patients`, `Total Bookings`, and `Waiting in Queue` display counts matching `INITIAL_DOCTORS`, `INITIAL_PATIENTS`, and `INITIAL_APPOINTMENTS`.
2. **Active Queue Completion**: Verifies active queue patients (e.g., `Eleanor Vance`) render in `Today's Patient Queue`, clicks `Complete` on the first row, and verifies `Waiting in Queue` decreases by 1.
3. **Quick Navigation Cards**: Confirms `Write Prescription`, `Teleconsultation`, and `Pharmacy Store` links are rendered.

### B. Search Filter & Sort Tests — `src/_tests_/searchFilter.test.jsx` (3 tests)
1. **Patient Filtering**: Tests `PatientsPage` search by patient name (`"eleanor"`), phone number (`"889-3412"`), medical condition (`"Asthma"` matching `Lucas Campbell`), and an unmatched query showing `"No patients found matching your search."`.
2. **Patient Sorting**: Tests `PatientsPage` sort dropdown for `age-asc` (places `Lucas Campbell`, age 8, in the first data row) and `age-desc` (places `James Wilson`, age 62, in the first data row).
3. **Prescription Filtering & Sorting**: Tests `PrescriptionsListPage` search by diagnosis (`"Rosacea"`), doctor (`"Elena Rostova"`), unmatched query (`"No prescriptions found."`), and sorting by `patient-asc` (places `Eleanor Vance` first).

### C. Form Validation Tests — `src/_tests_/formValidation.test.jsx` (7 tests)
1. **Unit Tests for `src/utils/formValidation.js`** (6 tests):
   - `validateRequired`: rejects empty strings, whitespace-only strings, and `null`; accepts valid text.
   - `validateEmail`: rejects empty or malformed addresses; accepts valid emails.
   - `validatePhone`: rejects empty strings and numbers with fewer than 10 digits; accepts formatted 10+ digit numbers.
   - `validateMinLength`: checks trimmed string length against the minimum threshold.
   - `validateAge`: rejects empty input, negative numbers, values over `125`, and non-numeric strings; accepts valid ages (`42`).
   - `validateCheckbox`: rejects `false` and accepts `true`.
2. **Component Validation Test for `RegistrationPage`** (1 test):
   - Enters whitespace-only patient name (`"   "`) with a valid age (`"32"`), submits the form, and verifies `window.alert` is called with `'Please enter patient full name'`.

---

## 5. Project Documentation (`README.md`)

Created `README.md` at the repository root containing:
- Feature overview across reception, doctor, and patient workflows
- Full tech stack table matching `package.json`
- Local setup guide (clone, `npm install`, `.env.example`, `npm run dev`, `npm test`, `npm run build`)
- Repository link (`https://github.com/Akshita2725/MediTrack`) and live deployment URL placeholder
- Team roles breakdown table (with `Akshita` from git history and placeholders for remaining team member names)
- Directory structure map

---

## How to Verify Locally

```bash
# Run all 13 tests across 3 test files
npm test

# Build production bundle (verifies Vite + React.lazy chunk splitting)
npm run build
```
