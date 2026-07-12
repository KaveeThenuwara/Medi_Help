import React from 'react';
import { View, Text, StyleSheet, Image, Pressable, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme';

export const AppointmentCard = ({ appointment, onReschedule, onCancel }) => {
  const { theme } = useTheme();

  const getStatusStyle = () => {
    switch (appointment.status) {
      case 'Scheduled':
        return {
          bg: theme.colors.primary + '15',
          text: theme.colors.primary,
          icon: 'calendar-check'
        };
      case 'Rescheduled':
        return {
          bg: theme.colors.warning + '15',
          text: theme.colors.warning,
          icon: 'calendar-sync'
        };
      case 'Cancelled':
        return {
          bg: theme.colors.danger + '15',
          text: theme.colors.danger,
          icon: 'calendar-remove'
        };
      default:
        return {
          bg: theme.colors.textSecondary + '15',
          text: theme.colors.textSecondary,
          icon: 'calendar-clock'
        };
    }
  };

  const statusStyle = getStatusStyle();
  const isActive = appointment.status !== 'Cancelled';

  const confirmCancel = () => {
    Alert.alert(
      "Cancel Appointment",
      "Are you sure you want to cancel this appointment?",
      [
        { text: "No", style: "cancel" },
        { 
          text: "Yes, Cancel", 
          style: "destructive",
          onPress: onCancel 
        }
      ]
    );
  };

  return (
    <View 
      style={[
        styles.card, 
        { 
          backgroundColor: theme.colors.card, 
          borderColor: theme.colors.border,
          shadowColor: theme.colors.shadow
        }
      ]}
    >
      {/* Top Section: Doctor Info & Status */}
      <View style={styles.topSection}>
        <Image 
          source={{ uri: appointment.doctorImage }} 
          style={styles.doctorImg} 
        />
        <View style={styles.infoContainer}>
          <Text style={[styles.doctorName, { color: theme.colors.text }]}>
            {appointment.doctorName}
          </Text>
          <Text style={[styles.specialization, { color: theme.colors.primary }]}>
            {appointment.doctorSpecialization}
          </Text>
          
          <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
            <MaterialCommunityIcons name={statusStyle.icon} size={14} color={statusStyle.text} />
            <Text style={[styles.statusText, { color: statusStyle.text }]}>
              {appointment.status}
            </Text>
          </View>
        </View>
      </View>

      <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />

      {/* Middle Section: Appointment Date/Time Details */}
      <View style={styles.dateTimeContainer}>
        <View style={styles.detailItem}>
          <MaterialCommunityIcons name="calendar" size={16} color={theme.colors.textSecondary} />
          <Text style={[styles.detailText, { color: theme.colors.text }]}>
            {appointment.appointmentDate}
          </Text>
        </View>
        <View style={styles.detailItem}>
          <MaterialCommunityIcons name="clock-outline" size={16} color={theme.colors.textSecondary} />
          <Text style={[styles.detailText, { color: theme.colors.text }]}>
            {appointment.appointmentTime}
          </Text>
        </View>
      </View>

      {/* Bottom Section: CTA Actions (if active) */}
      {isActive && (
        <View style={styles.actionsContainer}>
          <Pressable
            onPress={confirmCancel}
            style={[styles.actionBtn, styles.cancelBtn, { borderColor: theme.colors.danger }]}
          >
            <MaterialCommunityIcons name="calendar-remove" size={16} color={theme.colors.danger} />
            <Text style={[styles.btnText, { color: theme.colors.danger }]}>Cancel</Text>
          </Pressable>

          <Pressable
            onPress={onReschedule}
            style={[styles.actionBtn, styles.rescheduleBtn, { backgroundColor: theme.colors.primary }]}
          >
            <MaterialCommunityIcons name="calendar-edit" size={16} color={theme.colors.white} />
            <Text style={[styles.btnText, { color: theme.colors.white }]}>Reschedule</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 3,
  },
  topSection: {
    flexDirection: 'row',
  },
  doctorImg: {
    width: 60,
    height: 60,
    borderRadius: 12,
    marginRight: 14,
  },
  infoContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  doctorName: {
    fontSize: 16,
    fontWeight: '700',
  },
  specialization: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
    marginBottom: 6,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 4,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  dateTimeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    fontSize: 13,
    fontWeight: '500',
    marginLeft: 6,
  },
  actionsContainer: {
    flexDirection: 'row',
    marginTop: 14,
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  cancelBtn: {
    borderWidth: 1.5,
    backgroundColor: 'transparent',
  },
  rescheduleBtn: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 1,
  },
  btnText: {
    fontSize: 13,
    fontWeight: '600',
  }
});
export default AppointmentCard;
