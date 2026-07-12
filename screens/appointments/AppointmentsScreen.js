import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  FlatList, 
  Pressable, 
  RefreshControl,
  SafeAreaView 
} from 'react-native';
import { useAppointments } from '../../hooks/useAppointments';
import { useTheme } from '../../hooks/useTheme';
import AppointmentCard from '../../components/AppointmentCard';
import EmptyState from '../../components/EmptyState';
import Loader from '../../components/Loader';

export const AppointmentsScreen = ({ navigation }) => {
  const { theme } = useTheme();
  const { appointments, loading, cancelAppointment, refreshData } = useAppointments();
  
  const [activeTab, setActiveTab] = useState('upcoming'); // 'upcoming' or 'history'
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  // Filter appointments based on active tab
  const getFilteredAppointments = () => {
    if (activeTab === 'upcoming') {
      return appointments.filter(app => app.status !== 'Cancelled');
    }
    return appointments.filter(app => app.status === 'Cancelled');
  };

  const filteredData = getFilteredAppointments();

  const handleCancel = async (id) => {
    await cancelAppointment(id);
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={[styles.title, { color: theme.colors.text }]}>My Appointments</Text>
      
      {/* Custom Switch Tab */}
      <View style={[styles.tabBar, { backgroundColor: theme.colors.inputBg }]}>
        <Pressable
          onPress={() => setActiveTab('upcoming')}
          style={[
            styles.tabButton,
            activeTab === 'upcoming' && [styles.activeTabButton, { backgroundColor: theme.colors.card }]
          ]}
        >
          <Text 
            style={[
              styles.tabText, 
              { 
                color: activeTab === 'upcoming' ? theme.colors.primary : theme.colors.textSecondary,
                fontWeight: activeTab === 'upcoming' ? '700' : '500'
              }
            ]}
          >
            Upcoming
          </Text>
        </Pressable>
        
        <Pressable
          onPress={() => setActiveTab('history')}
          style={[
            styles.tabButton,
            activeTab === 'history' && [styles.activeTabButton, { backgroundColor: theme.colors.card }]
          ]}
        >
          <Text 
            style={[
              styles.tabText, 
              { 
                color: activeTab === 'history' ? theme.colors.primary : theme.colors.textSecondary,
                fontWeight: activeTab === 'history' ? '700' : '500'
              }
            ]}
          >
            History
          </Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {loading && appointments.length === 0 ? (
        <Loader message="Loading your appointments..." fullScreen />
      ) : (
        <FlatList
          data={filteredData}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <AppointmentCard
              appointment={item}
              onReschedule={() => navigation.navigate('EditAppointment', { appointment: item })}
              onCancel={() => handleCancel(item.id)}
            />
          )}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={
            <EmptyState
              icon={activeTab === 'upcoming' ? 'calendar-blank' : 'calendar-remove'}
              title={activeTab === 'upcoming' ? 'No Upcoming Appointments' : 'No Appointment History'}
              message={
                activeTab === 'upcoming' 
                  ? "You don't have any medical appointments scheduled at the moment."
                  : "You don't have any past or cancelled appointment records."
              }
              buttonTitle={activeTab === 'upcoming' ? 'Find a Doctor' : null}
              onButtonPress={() => navigation.navigate('HomeTab')}
            />
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={theme.colors.primary}
              colors={[theme.colors.primary]}
            />
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  header: {
    paddingTop: 16,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 16,
  },
  tabBar: {
    flexDirection: 'row',
    height: 48,
    borderRadius: 12,
    padding: 4,
  },
  tabButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 9,
  },
  activeTabButton: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: {
    fontSize: 13,
  }
});
export default AppointmentsScreen;
