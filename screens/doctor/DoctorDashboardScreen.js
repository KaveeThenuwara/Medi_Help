import React, { useState, useContext } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  FlatList, 
  Pressable, 
  ActivityIndicator,
  Linking,
  Platform
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppointmentContext } from '../../context/AppointmentContext';
import { AuthContext } from '../../context/AuthContext';
import { useTheme } from '../../hooks/useTheme';

export const DoctorDashboardScreen = () => {
  const { theme } = useTheme();
  const { userData } = useContext(AuthContext);
  const { appointments, updateAppointmentStatus, loading } = useContext(AppointmentContext);
  const [activeTab, setActiveTab] = useState('Scheduled');

  // Count helper functions
  const getCountByStatus = (status) => {
    return appointments.filter(app => app.status === status).length;
  };

  // Filtered appointments
  const filteredAppointments = appointments.filter(app => app.status === activeTab);

  const handleUpdateStatus = async (appointmentId, status) => {
    await updateAppointmentStatus(appointmentId, status);
  };

  const handleCallPatient = (phone) => {
    Linking.openURL(`tel:${phone}`).catch(() => {
      alert("Calling not supported on this device.");
    });
  };

  const renderAppointmentItem = ({ item }) => {
    // Determine status badge color
    let statusColor = theme.colors.primary;
    if (item.status === 'Confirmed') statusColor = '#2e7d32'; // green
    if (item.status === 'Cancelled') statusColor = theme.colors.danger;
    if (item.status === 'Completed') statusColor = '#616161'; // grey

    return (
      <View style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={[styles.patientName, { color: theme.colors.text }]}>{item.patientName || 'Patient'}</Text>
            <Text style={[styles.patientContact, { color: theme.colors.textSecondary }]}>
              {item.patientEmail || 'No Email'}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>{item.status}</Text>
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: theme.colors.border + '50' }]} />

        {/* Date and Time info */}
        <View style={styles.infoRow}>
          <View style={styles.infoCol}>
            <MaterialCommunityIcons name="calendar" size={16} color={theme.colors.primary} />
            <Text style={[styles.infoText, { color: theme.colors.text }]}>{item.appointmentDate}</Text>
          </View>
          <View style={styles.infoCol}>
            <MaterialCommunityIcons name="clock-outline" size={16} color={theme.colors.primary} />
            <Text style={[styles.infoText, { color: theme.colors.text }]}>{item.appointmentTime}</Text>
          </View>
        </View>

        {/* Action Controls */}
        <View style={styles.actionWrapper}>
          {item.patientPhone ? (
            <Pressable 
              style={[styles.callButton, { borderColor: theme.colors.primary }]}
              onPress={() => handleCallPatient(item.patientPhone)}
            >
              <MaterialCommunityIcons name="phone" size={16} color={theme.colors.primary} />
              <Text style={[styles.callButtonText, { color: theme.colors.primary }]}>Call Patient</Text>
            </Pressable>
          ) : null}

          <View style={styles.statusActions}>
            {item.status === 'Scheduled' && (
              <>
                <Pressable 
                  style={[styles.actionBtn, styles.cancelBtn, { borderColor: theme.colors.danger }]}
                  onPress={() => handleUpdateStatus(item.id, 'Cancelled')}
                >
                  <Text style={[styles.actionBtnText, { color: theme.colors.danger }]}>Cancel</Text>
                </Pressable>
                <Pressable 
                  style={[styles.actionBtn, styles.confirmBtn, { backgroundColor: theme.colors.primary }]}
                  onPress={() => handleUpdateStatus(item.id, 'Confirmed')}
                >
                  <Text style={[styles.actionBtnText, { color: '#ffffff' }]}>Confirm</Text>
                </Pressable>
              </>
            )}

            {item.status === 'Confirmed' && (
              <>
                <Pressable 
                  style={[styles.actionBtn, styles.cancelBtn, { borderColor: theme.colors.danger }]}
                  onPress={() => handleUpdateStatus(item.id, 'Cancelled')}
                >
                  <Text style={[styles.actionBtnText, { color: theme.colors.danger }]}>Cancel</Text>
                </Pressable>
                <Pressable 
                  style={[styles.actionBtn, styles.confirmBtn, { backgroundColor: '#2e7d32' }]}
                  onPress={() => handleUpdateStatus(item.id, 'Completed')}
                >
                  <Text style={[styles.actionBtnText, { color: '#ffffff' }]}>Complete</Text>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header Profile Section */}
      <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
        <View>
          <Text style={[styles.welcomeText, { color: theme.colors.textSecondary }]}>Welcome Back,</Text>
          <Text style={[styles.doctorName, { color: theme.colors.text }]}>Dr. {userData?.name || 'Doctor'}</Text>
          <Text style={[styles.subText, { color: theme.colors.primary }]}>
            {userData?.specialization || 'Specialist'} | {userData?.hospital || 'Hospital'}
          </Text>
        </View>
      </View>

      {/* Stats Summary Cards */}
      <View style={styles.statsContainer}>
        <View style={[styles.statsCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <MaterialCommunityIcons name="calendar-clock" size={24} color={theme.colors.primary} />
          <Text style={[styles.statsNumber, { color: theme.colors.text }]}>{getCountByStatus('Scheduled')}</Text>
          <Text style={[styles.statsLabel, { color: theme.colors.textSecondary }]}>Pending</Text>
        </View>
        <View style={[styles.statsCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <MaterialCommunityIcons name="calendar-check" size={24} color="#2e7d32" />
          <Text style={[styles.statsNumber, { color: theme.colors.text }]}>{getCountByStatus('Confirmed')}</Text>
          <Text style={[styles.statsLabel, { color: theme.colors.textSecondary }]}>Confirmed</Text>
        </View>
        <View style={[styles.statsCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <MaterialCommunityIcons name="check-all" size={24} color="#616161" />
          <Text style={[styles.statsNumber, { color: theme.colors.text }]}>{getCountByStatus('Completed')}</Text>
          <Text style={[styles.statsLabel, { color: theme.colors.textSecondary }]}>Completed</Text>
        </View>
      </View>

      {/* Navigation Filter Tabs */}
      <View style={styles.tabBar}>
        {['Scheduled', 'Confirmed', 'Completed', 'Cancelled'].map((tab) => (
          <Pressable
            key={tab}
            style={[
              styles.tabItem,
              activeTab === tab && { borderBottomColor: theme.colors.primary }
            ]}
            onPress={() => setActiveTab(tab)}
          >
            <Text 
              style={[
                styles.tabLabel, 
                { color: activeTab === tab ? theme.colors.primary : theme.colors.textSecondary }
              ]}
            >
              {tab}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Main List */}
      {loading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredAppointments}
          keyExtractor={(item) => item.id}
          renderItem={renderAppointmentItem}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="calendar-blank" size={64} color={theme.colors.textSecondary + '40'} />
              <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
                No {activeTab.toLowerCase()} appointments found.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 24,
    paddingTop: Platform.OS === 'ios' ? 56 : 24,
    borderBottomWidth: 1,
  },
  welcomeText: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  doctorName: {
    fontSize: 22,
    fontWeight: '800',
    marginTop: 2,
  },
  subText: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginTop: 16,
    gap: 10,
  },
  statsCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  statsNumber: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 6,
  },
  statsLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tabItem: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  listContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#0F52BA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  patientName: {
    fontSize: 16,
    fontWeight: '700',
  },
  patientContact: {
    fontSize: 12,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 14,
  },
  infoCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoText: {
    fontSize: 13,
    fontWeight: '600',
  },
  actionWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    flexWrap: 'wrap',
    gap: 8,
  },
  callButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 6,
  },
  callButtonText: {
    fontSize: 12,
    fontWeight: '700',
  },
  statusActions: {
    flexDirection: 'row',
    gap: 8,
    marginLeft: 'auto',
  },
  actionBtn: {
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  cancelBtn: {
    backgroundColor: 'transparent',
  },
  confirmBtn: {
    borderWidth: 0,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 12,
  }
});
export default DoctorDashboardScreen;
