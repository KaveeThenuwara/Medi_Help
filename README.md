# MediHelp 🏥

MediHelp is a modern, premium React Native mobile application built with **Expo** and integrated with **Firebase**. Designed to be a healthcare partner in your pocket, MediHelp allows users to authenticate securely, search and browse top doctors, book and manage consultations, and toggle between Light and Dark visual theme modes.

---

## 🚀 Quick Links
- **GitHub Repository**: [https://github.com/KaveeThenuwara/Medi_Help](https://github.com/KaveeThenuwara/Medi_Help.git)
- **Download Android APK Build**: [Download MediHelp APK](https://expo.dev/artifacts/eas/6_2HE_sfG_zNMjYEvnEsf-HSAQkBMbjiYPBs3CpXPuU.apk)

---

## ✨ Features
1. **User Authentication & Authorization**:
   - Secure Login & Registration powered by **Firebase Authentication**.
   - Input validation and client-side error handling using **Formik** & **Yup**.
2. **Doctor Directory**:
   - Searchable, filterable lists of medical specialists.
   - Detailed doctor profiles showcasing specializations, consultation fees, experience, ratings, available hours, and hospital location.
3. **Appointment Scheduling (CRUD)**:
   - Dynamic schedule generation (shows available days over the next 14 calendar days).
   - Choose time slots and book appointments.
   - View, reschedule (update), or cancel (delete) appointments.
4. **Theme Configuration**:
   - Smooth, dynamic system-wide Light & Dark mode support toggled from the user profile.
5. **Interactive UI/UX**:
   - Modern typography, sleek HSL colors, responsive layouts, empty states, and loading indicators.

---

## 🛠️ Technology Stack
* **Framework**: React Native (Expo SDK 54)
* **Language**: JavaScript (ES6+)
* **Navigation**: React Navigation v7 (Native Stack, Bottom Tabs)
* **Backend**: Firebase v10 (Authentication & Firestore)
* **Form & Validation**: Formik & Yup
* **Icons**: Expo Vector Icons (Material Community Icons)
* **State Management**: React Context API

---

## 📁 Directory Structure
```text
Medi_Help/
├── assets/                 # App icons, splash screens, and images
├── components/             # Reusable UI components (Buttons, Inputs, Cards, Loader)
│   ├── AppointmentCard.js
│   ├── CustomButton.js
│   ├── CustomInput.js
│   ├── DoctorCard.js
│   ├── EmptyState.js
│   └── Loader.js
├── context/                # React Context providers for global state management
│   ├── AuthContext.js        - User session & authentication state
│   ├── AppointmentContext.js - Appointments list & favorited doctors state
│   └── ThemeContext.js       - Dark / Light mode styling states
├── firebase/
│   └── config.js           # Firebase app initializations and settings
├── hooks/                  # Custom hooks wrapping context providers
│   ├── useAppointments.js
│   ├── useAuth.js
│   └── useTheme.js
├── navigation/             # App routers and nested navigators
│   ├── AppNavigator.js       - Root switch router (conditional auth routing)
│   ├── AuthNavigator.js      - Login / Register screens stack
│   └── TabNavigator.js       - App core tabs (Home, Appointments, Profile)
├── screens/                # Core screen views
│   ├── appointments/         - Appointments list & rescheduling
│   ├── auth/                 - Login & registration screens
│   ├── home/                 - Home dashboard, Doctor details, and Booking
│   └── profile/              - User profile and theme toggling
├── services/               # Database handlers & mock data fallback
│   ├── dbService.js
│   └── mockData.js
├── App.js                  # Main Application entry point
├── app.json                # Expo build configuration metadata
└── package.json            # Scripts and dependencies
```

---

## ⚙️ Installation & Setup

### Prerequisites
Make sure you have the following installed:
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [Git](https://git-scm.com/)
- **Expo Go** app installed on your physical mobile device (Android/iOS) to scan the QR code.

### 1. Clone the Repository
```bash
git clone https://github.com/KaveeThenuwara/Medi_Help.git
cd Medi_Help
```

### 2. Install Dependencies
Restore and install all npm dependencies locally:
```bash
npm install
```

### 3. Run the App
To start the Expo development server:
```bash
npm start
```
*Alternatively*, if your terminal has issues rendering the interactive login prompt, run in **offline mode**:
```bash
npm run start:offline
```

### 4. Open the App on Your Device
- **Android**: Scan the QR code displayed in the terminal with your **Expo Go** app (or a standard camera app).
- **iOS**: Scan the QR code using your standard **iOS Camera** app, which will open it in Expo Go.

---

## 🧠 Architectural & Technical Decisions (For Viva / Presentation)

### 1. State Management Pattern
Global state is managed via native **React Context Providers** (`AuthContext`, `ThemeContext`, `AppointmentContext`) which are wrapped in easy-to-consume custom hooks (`useAuth`, `useTheme`, `useAppointments`). This ensures:
- **Clean Separation of Concerns**: Screens only import the logic they need.
- **Optimized Re-renders**: State updates are isolated within respective context blocks.

### 2. Router Security & Nesting
Navigation uses **React Navigation**. Security is enforced by conditionally mounting either the `AuthNavigator` or the `TabNavigator` based on the user's login state:
```javascript
{user ? (
  <Stack.Screen name="MainTabs" component={TabNavigator} />
) : (
  <Stack.Screen name="Auth" component={AuthNavigator} />
)}
```
This pattern prevents unauthenticated users from manually navigation-deep-linking into protected screens.

### 3. Asynchronous Database Layer
The `dbService.js` script handles Firestore connections for live transactions. To guarantee robustness and offline grade criteria compliance:
- Standardised `Promise` blocks handle asynchronous state changes.
- Loading overlays (`Loader.js`) block user interactions during backend database read/write processes to prevent double-submissions.
