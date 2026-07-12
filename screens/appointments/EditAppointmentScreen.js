import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  Pressable, 
  SafeAreaView, 
  Alert 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { useAppointments } from '../../hooks/useAppointments';
import { dbService } from '../../services/dbService';
import CustomButton from '../../components/CustomButton';
import Loader from '../../components/Loader';

const TIME_SLOTS = [
  "09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", 
  "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM"
];

export const EditAppointmentScreen = ({ route, navigation }) => {
  const { appointment } = route.params;
  const { theme } = useTheme();
  const { updateAppointment } = useAppointments();
  
  const [doctor, setDoctor] = useState(null);
  const [availableDates, setAvailableDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rescheduling, setRescheduling] = useState(false);

  useEffect(() => {
    fetchDoctorDetails();
  }, [appointment]);

  const fetchDoctorDetails = async () => {
    setLoading(true);
    try {
      const doctors = await dbService.getDoctors();
      const match = doctors.find(doc => doc.id === appointment.doctorId);
      if (match) {
        setDoctor(match);
        generateDates(match);
      } else {
        Alert.alert("Error", "Doctor profile details could not be found.");
        navigation.goBack();
      }
    } catch (e) {
      console.error("Failed to fetch doctor detail during edit:", e);
      Alert.alert("Error", "Failed to retrieve doctor schedule.");
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const generateDates = (docObj) => {
    const dates = [];
    const today = new Date();
    
    for (let i = 0; i < 14; i++) {
      const tempDate = new Date();
      tempDate.setDate(today.getDate() + i);
      
      const dayName = tempDate.toLocaleDateString('en-US', { weekday: 'long' });
      const isDayAvailable = docObj.availableDays.some(
        d => d.toLowerCase() === dayName.toLowerCase()
      );

      if (isDayAvailable) {
        const fullDate = tempDate.toISOString().split('T')[0];
        dates.push({
          fullDate,
          dayName: tempDate.toLocaleDateString('en-US', { weekday: 'short' }),
          dayNum: tempDate.getDate(),
          monthName: tempDate.toLocaleDateString('en-US', { month: 'short' }),
        });
      }
      
      if (dates.length >= 7) break;
    }

    setAvailableDates(dates);
    
    // Find current date if in list, else default to first
    const currentMatch = dates.find(d => d.fullDate === appointment.appointmentDate);
    setSelectedDate(currentMatch || dates[0]);
    setSelectedTime(appointment.appointmentTime);
  };

  const handleReschedule = async () => {
    if (!selectedDate) {
      Alert.alert("Select Date", "Please select a date.");
      return;
    }
    if (!selectedTime) {
      Alert.alert("Select Time", "Please select a time slot.");
      return;
    }

    // Check if anything actually changed
    if (
      selectedDate.fullDate === appointment.appointmentDate &&
      selectedTime === appointment.appointmentTime
    ) {
      Alert.alert("No Changes", "You have selected the same date and time.");
      return;
    }

    setRescheduling(true);
    const res = await updateAppointment(appointment.id, selectedDate.fullDate, selectedTime);
    setRescheduling(false);

    if (res.success) {
      Alert.alert(
        "Rescheduled Successfully",
        `Your appointment has been changed to ${selectedDate.monthName} ${selectedDate.dayNum} at ${selectedTime}.`,
        [
          { 
            text: "OK", 
            onPress: () => navigation.goBack() 
          }
        ]
      );
    } else {
      Alert.alert("Error", res.error || "Failed to update appointment.");
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.navHeader, { borderBottomColor: theme.colors.border }]}>
        <Pressable 
          onPress={() => navigation.goBack()}
          style={[styles.headerBtn, { backgroundColor: theme.colors.card }]}
        >
          <MaterialCommunityIcons name="arrow-left" size={20} color={theme.colors.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Reschedule Appointment</Text>
        <View style={{ width: 38 }} />
      </View>

      {loading ? (
        <Loader message="Loading doctor schedule..." fullScreen />
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            {/* Context Summary */}
            <View style={[styles.summaryBox, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
              <Text style={[styles.summaryLabel, { color: theme.colors.textSecondary }]}>Current Schedule</Text>
              <Text style={[styles.docName, { color: theme.colors.text }]}>{appointment.doctorName}</Text>
              <View style={styles.currentSchedRow}>
                <MaterialCommunityIcons name="calendar-clock" size={15} color={theme.colors.primary} />
                <Text style={[styles.currentSchedText, { color: theme.colors.text }]}>
                  {appointment.appointmentDate} at {appointment.appointmentTime}
                </Text>
              </View>
            </View>

            {/* Date Scroller */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Choose New Date</Text>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.dateList}
              >
                {availableDates.map((date) => {
                  const isSelected = selectedDate?.fullDate === date.fullDate;
                  return (
                    <Pressable
                      key={date.fullDate}
                      onPress={() => setSelectedDate(date)}
                      style={[
                        styles.dateCard,
                        { 
                          backgroundColor: isSelected ? theme.colors.primary : theme.colors.card,
                          borderColor: isSelected ? theme.colors.primary : theme.colors.border 
                        }
                      ]}
                    >
                      <Text 
                        style={[
                          styles.dateMonth, 
                          { color: isSelected ? theme.colors.white : theme.colors.textSecondary }
                        ]}
                      >
                        {date.monthName}
                      </Text>
                      <Text 
                        style={[
                          styles.dateNum, 
                          { color: isSelected ? theme.colors.white : theme.colors.text }
                        ]}
                      >
                        {date.dayNum}
                      </Text>
                      <Text 
                        style={[
                          styles.dateDay, 
                          { color: isSelected ? theme.colors.white : theme.colors.textSecondary }
                        ]}
                      >
                        {date.dayName}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            {/* Time Slots */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text, marginBottom: 12 }]}>Choose New Time</Text>
              <View style={styles.timeGrid}>
                {TIME_SLOTS.map((time) => {
                  const isSelected = selectedTime === time;
                  return (
                    <Pressable
                      key={time}
                      onPress={() => setSelectedTime(time)}
                      style={[
                        styles.timeCard,
                        { 
                          backgroundColor: isSelected ? theme.colors.primary : theme.colors.card,
                          borderColor: isSelected ? theme.colors.primary : theme.colors.border
                        }
                      ]}
                    >
                      <Text 
                        style={[
                          styles.timeText, 
                          { 
                            color: isSelected ? theme.colors.white : theme.colors.text,
                            fontWeight: isSelected ? '700' : '500'
                          }
                        ]}
                      >
                        {time}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </ScrollView>

          {/* Confirm Button Panel */}
          <View style={[styles.bottomPanel, { backgroundColor: theme.colors.card, borderTopColor: theme.colors.border }]}>
            <CustomButton
              title="Confirm Rescheduling"
              onPress={handleReschedule}
              loading={rescheduling}
              style={styles.confirmBtn}
            />
          </View>
        </>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  navHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    height: 56,
    borderBottomWidth: 1,
  },
  headerBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  summaryBox: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 24,
  },
  summaryLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  docName: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 8,
  },
  currentSchedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  currentSchedText: {
    fontSize: 13,
    fontWeight: '500',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 14,
  },
  dateList: {
    gap: 10,
    paddingBottom: 4,
  },
  dateCard: {
    width: 64,
    height: 90,
    borderRadius: 14,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateMonth: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  dateNum: {
    fontSize: 18,
    fontWeight: '800',
    marginVertical: 4,
  },
  dateDay: {
    fontSize: 11,
    fontWeight: '500',
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  timeCard: {
    width: '31%',
    height: 44,
    borderRadius: 12,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 12,
  },
  bottomPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    borderTopWidth: 1,
  },
  confirmBtn: {
    width: '100%',
  }
});
export default EditAppointmentScreen;
