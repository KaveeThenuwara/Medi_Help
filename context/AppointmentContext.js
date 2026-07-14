import React, { createContext, useState, useEffect, useContext } from 'react';
import { AuthContext } from './AuthContext';
import { dbService } from '../services/dbService';

export const AppointmentContext = createContext();

export const AppointmentProvider = ({ children }) => {
  const { user, userData } = useContext(AuthContext);
  const [appointments, setAppointments] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);

  // Automatically fetch appointments and favorites when user logs in
  useEffect(() => {
    if (user && user.uid) {
      if (userData) {
        loadUserData();
      }
    } else {
      setAppointments([]);
      setFavorites([]);
    }
  }, [user, userData]);

  const loadUserData = async () => {
    setLoading(true);
    try {
      if (userData?.role === 'doctor') {
        await fetchDoctorAppointments();
      } else {
        await Promise.all([
          fetchAppointments(),
          fetchFavorites()
        ]);
      }
    } catch (e) {
      console.error("Error loading appointment/favorites user data:", e);
    } finally {
      setLoading(false);
    }
  };

  const fetchAppointments = async () => {
    if (!user || !user.uid) return;
    try {
      const data = await dbService.getAppointments(user.uid);
      setAppointments(data);
    } catch (e) {
      console.error("Failed to fetch appointments:", e);
    }
  };

  const fetchDoctorAppointments = async () => {
    if (!user || !user.uid) return;
    try {
      const data = await dbService.getDoctorAppointments(user.uid);
      setAppointments(data);
    } catch (e) {
      console.error("Failed to fetch doctor appointments:", e);
    }
  };

  const fetchFavorites = async () => {
    if (!user || !user.uid) return;
    try {
      const data = await dbService.getFavoriteDoctors(user.uid);
      setFavorites(data);
    } catch (e) {
      console.error("Failed to fetch favorites:", e);
    }
  };

  const bookAppointment = async (doctorId, doctorName, doctorSpecialization, doctorImage, date, time) => {
    if (!user || !user.uid) return { success: false, error: "Authentication required" };
    setLoading(true);
    try {
      const newApp = await dbService.createAppointment(
        user.uid,
        userData?.name || 'Patient',
        userData?.phone || '',
        userData?.email || '',
        doctorId,
        doctorName,
        doctorSpecialization,
        doctorImage,
        date,
        time
      );
      setAppointments(prev => [newApp, ...prev]);
      return { success: true, appointment: newApp };
    } catch (e) {
      console.error("Failed to book appointment:", e);
      return { success: false, error: e.message };
    } finally {
      setLoading(false);
    }
  };

  const updateAppointment = async (appointmentId, date, time) => {
    if (!user || !user.uid) return { success: false, error: "Authentication required" };
    setLoading(true);
    try {
      const updated = await dbService.updateAppointment(appointmentId, date, time);
      setAppointments(prev => 
        prev.map(app => app.id === appointmentId ? updated : app)
      );
      return { success: true, appointment: updated };
    } catch (e) {
      console.error("Failed to update appointment:", e);
      return { success: false, error: e.message };
    } finally {
      setLoading(false);
    }
  };

  const cancelAppointment = async (appointmentId) => {
    if (!user || !user.uid) return { success: false, error: "Authentication required" };
    setLoading(true);
    try {
      const cancelled = await dbService.cancelAppointment(appointmentId);
      setAppointments(prev => 
        prev.map(app => app.id === appointmentId ? cancelled : app)
      );
      return { success: true, appointment: cancelled };
    } catch (e) {
      console.error("Failed to cancel appointment:", e);
      return { success: false, error: e.message };
    } finally {
      setLoading(false);
    }
  };

  const updateAppointmentStatus = async (appointmentId, status) => {
    if (!user || !user.uid) return { success: false, error: "Authentication required" };
    setLoading(true);
    try {
      const updated = await dbService.updateAppointmentStatus(appointmentId, status);
      setAppointments(prev => 
        prev.map(app => app.id === appointmentId ? updated : app)
      );
      return { success: true, appointment: updated };
    } catch (e) {
      console.error("Failed to update appointment status:", e);
      return { success: false, error: e.message };
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async (doctorId) => {
    if (!user || !user.uid) return;
    try {
      const updatedFavs = await dbService.toggleFavoriteDoctor(user.uid, doctorId);
      setFavorites(updatedFavs);
    } catch (e) {
      console.error("Failed to toggle favorite doctor:", e);
    }
  };

  const isFavorite = (doctorId) => {
    return favorites.includes(doctorId);
  };

  return (
    <AppointmentContext.Provider value={{
      appointments,
      favorites,
      loading,
      fetchAppointments,
      fetchDoctorAppointments,
      bookAppointment,
      updateAppointment,
      cancelAppointment,
      updateAppointmentStatus,
      toggleFavorite,
      isFavorite,
      refreshData: loadUserData
    }}>
      {children}
    </AppointmentContext.Provider>
  );
};
