import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  query, 
  where, 
  orderBy, 
  addDoc,
  serverTimestamp 
} from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { db, isFirebaseConfigured } from '../firebase/config';
import { SAMPLE_DOCTORS } from './mockData';

// Storage keys for Mock Mode
const MOCK_USERS_KEY = '@medihelp_mock_users';
const MOCK_DOCTORS_KEY = '@medihelp_mock_doctors';
const MOCK_APPOINTMENTS_KEY = '@medihelp_mock_appointments';

// --- MOCK DATABASE IMPLEMENTATION (ASYNCHRONOUS ASYNCSTORAGE) ---

const getMockData = async (key, defaultValue = []) => {
  try {
    const val = await AsyncStorage.getItem(key);
    return val ? JSON.parse(val) : defaultValue;
  } catch (e) {
    console.error(`Mock read error for ${key}:`, e);
    return defaultValue;
  }
};

const saveMockData = async (key, data) => {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error(`Mock write error for ${key}:`, e);
  }
};

const mockDb = {
  registerUser: async (uid, name, email, phone, role = 'patient', specialization = '', hospital = '') => {
    const users = await getMockData(MOCK_USERS_KEY, {});
    users[uid] = { 
      uid, 
      name, 
      email, 
      phone, 
      role, 
      specialization: role === 'doctor' ? specialization : '',
      hospital: role === 'doctor' ? hospital : '',
      createdAt: new Date().toISOString() 
    };
    await saveMockData(MOCK_USERS_KEY, users);

    // If role is doctor, also add to mock doctors list so they are bookable!
    if (role === 'doctor') {
      const doctors = await getMockData(MOCK_DOCTORS_KEY, []);
      const newDoc = {
        id: uid,
        name: `Dr. ${name}`,
        specialization,
        hospital,
        experience: "1 Year",
        availableDays: ["Monday", "Wednesday", "Friday"],
        availableTime: "09:00 AM - 01:00 PM",
        fee: 2000,
        image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=300",
        available: true,
        rating: 5.0,
        reviews: 0
      };
      if (!doctors.some(d => d.id === uid)) {
        doctors.push(newDoc);
        await saveMockData(MOCK_DOCTORS_KEY, doctors);
      }
    }

    return users[uid];
  },

  getUser: async (uid) => {
    const users = await getMockData(MOCK_USERS_KEY, {});
    return users[uid] || null;
  },

  updateUser: async (uid, name, phone) => {
    const users = await getMockData(MOCK_USERS_KEY, {});
    if (users[uid]) {
      users[uid] = { ...users[uid], name, phone };
      await saveMockData(MOCK_USERS_KEY, users);
      return users[uid];
    }
    throw new Error("User not found in mock database.");
  },

  getDoctors: async () => {
    let doctors = await getMockData(MOCK_DOCTORS_KEY, null);
    if (!doctors || doctors.some(d => d.name === "Dr. Sarah Jenkins")) {
      // Add ids to sample doctors for easier handling
      doctors = SAMPLE_DOCTORS.map((d, index) => ({ id: `doc_${index + 1}`, ...d }));
      await saveMockData(MOCK_DOCTORS_KEY, doctors);
    }
    return doctors;
  },

  // Toggle favorite doctor in mock data
  toggleFavoriteDoctor: async (userId, doctorId) => {
    const key = `@medihelp_favs_${userId}`;
    let favs = await getMockData(key, []);
    if (favs.includes(doctorId)) {
      favs = favs.filter(id => id !== doctorId);
    } else {
      favs.push(doctorId);
    }
    await saveMockData(key, favs);
    return favs;
  },

  getFavoriteDoctors: async (userId) => {
    const key = `@medihelp_favs_${userId}`;
    return await getMockData(key, []);
  },

  getAppointments: async (userId) => {
    const appointments = await getMockData(MOCK_APPOINTMENTS_KEY, []);
    return appointments
      .filter(app => app.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  createAppointment: async (userId, patientName, patientPhone, patientEmail, doctorId, doctorName, doctorSpecialization, doctorImage, date, time) => {
    const appointments = await getMockData(MOCK_APPOINTMENTS_KEY, []);
    const newApp = {
      id: `app_${Date.now()}`,
      userId,
      patientName,
      patientPhone,
      patientEmail,
      doctorId,
      doctorName,
      doctorSpecialization,
      doctorImage,
      appointmentDate: date,
      appointmentTime: time,
      status: "Scheduled",
      createdAt: new Date().toISOString()
    };
    appointments.push(newApp);
    await saveMockData(MOCK_APPOINTMENTS_KEY, appointments);
    return newApp;
  },

  updateAppointment: async (appointmentId, date, time) => {
    const appointments = await getMockData(MOCK_APPOINTMENTS_KEY, []);
    const idx = appointments.findIndex(app => app.id === appointmentId);
    if (idx !== -1) {
      appointments[idx] = {
        ...appointments[idx],
        appointmentDate: date,
        appointmentTime: time,
        status: "Rescheduled"
      };
      await saveMockData(MOCK_APPOINTMENTS_KEY, appointments);
      return appointments[idx];
    }
    throw new Error("Appointment not found in mock database.");
  },

  cancelAppointment: async (appointmentId) => {
    const appointments = await getMockData(MOCK_APPOINTMENTS_KEY, []);
    const idx = appointments.findIndex(app => app.id === appointmentId);
    if (idx !== -1) {
      appointments[idx] = {
        ...appointments[idx],
        status: "Cancelled"
      };
      await saveMockData(MOCK_APPOINTMENTS_KEY, appointments);
      return appointments[idx];
    }
    throw new Error("Appointment not found in mock database.");
  },

  getDoctorAppointments: async (doctorId) => {
    const appointments = await getMockData(MOCK_APPOINTMENTS_KEY, []);
    return appointments
      .filter(app => app.doctorId === doctorId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  updateAppointmentStatus: async (appointmentId, status) => {
    const appointments = await getMockData(MOCK_APPOINTMENTS_KEY, []);
    const idx = appointments.findIndex(app => app.id === appointmentId);
    if (idx !== -1) {
      appointments[idx] = {
        ...appointments[idx],
        status: status
      };
      await saveMockData(MOCK_APPOINTMENTS_KEY, appointments);
      return appointments[idx];
    }
    throw new Error("Appointment not found in mock database.");
  }
};

// --- REAL FIRESTORE IMPLEMENTATION ---

const realDb = {
  registerUser: async (uid, name, email, phone, role = 'patient', specialization = '', hospital = '') => {
    const userRef = doc(db, 'users', uid);
    const userData = { 
      name, 
      email, 
      phone, 
      role, 
      specialization: role === 'doctor' ? specialization : '',
      hospital: role === 'doctor' ? hospital : '',
      createdAt: new Date().toISOString() 
    };
    await setDoc(userRef, userData);

    // If role is doctor, add them to the 'doctors' collection
    if (role === 'doctor') {
      const docRef = doc(db, 'doctors', uid);
      const doctorData = {
        name: `Dr. ${name}`,
        specialization,
        hospital,
        experience: "1 Year",
        availableDays: ["Monday", "Wednesday", "Friday"],
        availableTime: "09:00 AM - 01:00 PM",
        fee: 2000,
        image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=300",
        available: true,
        rating: 5.0,
        reviews: 0
      };
      await setDoc(docRef, doctorData);
    }

    return { uid, ...userData };
  },

  getUser: async (uid) => {
    const userRef = doc(db, 'users', uid);
    const docSnap = await getDoc(userRef);
    return docSnap.exists() ? docSnap.data() : null;
  },

  updateUser: async (uid, name, phone) => {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, { name, phone });
    // Fetch updated
    const docSnap = await getDoc(userRef);
    return docSnap.data();
  },

  getDoctors: async () => {
    const doctorsRef = collection(db, 'doctors');
    let snapshot = await getDocs(doctorsRef);
    
    // Seed doctors if Firestore collection is empty
    if (snapshot.empty) {
      console.log("Seeding doctors collection in Firestore...");
      for (const docData of SAMPLE_DOCTORS) {
        await addDoc(doctorsRef, docData);
      }
      snapshot = await getDocs(doctorsRef);
    }
    
    return snapshot.docs.map(docSnap => ({
      id: docSnap.id,
      ...docSnap.data()
    }));
  },

  toggleFavoriteDoctor: async (userId, doctorId) => {
    const key = `@medihelp_favs_${userId}`;
    let favs = await getMockData(key, []);
    if (favs.includes(doctorId)) {
      favs = favs.filter(id => id !== doctorId);
    } else {
      favs.push(doctorId);
    }
    await saveMockData(key, favs);
    return favs;
  },

  getFavoriteDoctors: async (userId) => {
    const key = `@medihelp_favs_${userId}`;
    return await getMockData(key, []);
  },

  getAppointments: async (userId) => {
    const appointmentsRef = collection(db, 'appointments');
    const q = query(
      appointmentsRef, 
      where('userId', '==', userId)
    );
    const snapshot = await getDocs(q);
    const list = snapshot.docs.map(docSnap => ({
      id: docSnap.id,
      ...docSnap.data()
    }));
    // Sort locally in case composite index is not set up yet
    return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  createAppointment: async (userId, patientName, patientPhone, patientEmail, doctorId, doctorName, doctorSpecialization, doctorImage, date, time) => {
    const appointmentsRef = collection(db, 'appointments');
    const newApp = {
      userId,
      patientName,
      patientPhone,
      patientEmail,
      doctorId,
      doctorName,
      doctorSpecialization,
      doctorImage,
      appointmentDate: date,
      appointmentTime: time,
      status: "Scheduled",
      createdAt: new Date().toISOString()
    };
    const docRef = await addDoc(appointmentsRef, newApp);
    return { id: docRef.id, ...newApp };
  },

  updateAppointment: async (appointmentId, date, time) => {
    const appRef = doc(db, 'appointments', appointmentId);
    await updateDoc(appRef, {
      appointmentDate: date,
      appointmentTime: time,
      status: "Rescheduled"
    });
    const docSnap = await getDoc(appRef);
    return { id: appointmentId, ...docSnap.data() };
  },

  cancelAppointment: async (appointmentId) => {
    const appRef = doc(db, 'appointments', appointmentId);
    await updateDoc(appRef, {
      status: "Cancelled"
    });
    const docSnap = await getDoc(appRef);
    return { id: appointmentId, ...docSnap.data() };
  },

  getDoctorAppointments: async (doctorId) => {
    const appointmentsRef = collection(db, 'appointments');
    const q = query(
      appointmentsRef, 
      where('doctorId', '==', doctorId)
    );
    const snapshot = await getDocs(q);
    const list = snapshot.docs.map(docSnap => ({
      id: docSnap.id,
      ...docSnap.data()
    }));
    return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  updateAppointmentStatus: async (appointmentId, status) => {
    const appRef = doc(db, 'appointments', appointmentId);
    await updateDoc(appRef, { status });
    const docSnap = await getDoc(appRef);
    return { id: appointmentId, ...docSnap.data() };
  }
};

// Select operations based on config
export const dbService = isFirebaseConfigured ? realDb : mockDb;
