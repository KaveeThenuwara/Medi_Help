import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import AuthNavigator from './AuthNavigator';
import TabNavigator from './TabNavigator';
import DoctorTabNavigator from './DoctorTabNavigator';
import DoctorDetailsScreen from '../screens/home/DoctorDetailsScreen';
import BookAppointmentScreen from '../screens/home/BookAppointmentScreen';
import EditAppointmentScreen from '../screens/appointments/EditAppointmentScreen';
import Loader from '../components/Loader';

const Stack = createNativeStackNavigator();

export const AppNavigator = () => {
  const { user, userData, loading } = useAuth();
  const { theme } = useTheme();

  if (loading) {
    return <Loader message="Loading MediHelp..." fullScreen />;
  }

  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          // Authenticated Application Stack
          <>
            {userData?.role === 'doctor' ? (
              <Stack.Screen name="DoctorTabs" component={DoctorTabNavigator} />
            ) : (
              <Stack.Screen name="MainTabs" component={TabNavigator} />
            )}
            <Stack.Screen 
              name="DoctorDetails" 
              component={DoctorDetailsScreen} 
              options={{ animation: 'slide_from_right' }}
            />
            <Stack.Screen 
              name="BookAppointment" 
              component={BookAppointmentScreen} 
              options={{ animation: 'slide_from_right' }}
            />
            <Stack.Screen 
              name="EditAppointment" 
              component={EditAppointmentScreen} 
              options={{ animation: 'slide_from_bottom' }}
            />
          </>
        ) : (
          // Unauthenticated Stack
          <Stack.Screen name="Auth" component={AuthNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
