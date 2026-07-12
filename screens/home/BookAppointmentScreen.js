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
import CustomButton from '../../components/CustomButton';

// Default time slots to choose from
const TIME_SLOTS = [
  "09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", 
  "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM"
];

export const BookAppointmentScreen = ({ route, navigation }) => {
  const { doctor } = route.params;
  const { theme } = useTheme();
  const { bookAppointment } = useAppointments();
  
  const [availableDates, setAvailableDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    generateDates();
  }, [doctor]);

  // Generates the next 7 dates and filters them according to the doctor's available weekdays
  const generateDates = () => {
    const dates = [];
    const today = new Date();
    
    // We search the next 14 calendar days to find at least 5 matching available days
    for (let i = 0; i < 14; i++) {
      const tempDate = new Date();
      tempDate.setDate(today.getDate() + i);
      
      const dayName = tempDate.toLocaleDateString('en-US', { weekday: 'long' });
      
      // Check if this weekday matches doctor's available days
      const isDayAvailable = doctor.availableDays.some(
        d => d.toLowerCase() === dayName.toLowerCase()
      );

      if (isDayAvailable) {
        dates.push({
          fullDate: tempDate.toISOString().split('T')[0], // YYYY-MM-DD
          dayName: tempDate.toLocaleDateString('en-US', { weekday: 'short' }), // e.g. Mon
          dayNum: tempDate.getDate(), // e.g. 12
          monthName: tempDate.toLocaleDateString('en-US', { month: 'short' }), // e.g. Jul
        });
      }
      
      // Stop when we have 7 slots
      if (dates.length >= 7) break;
    }

    setAvailableDates(dates);
    if (dates.length > 0) {
      setSelectedDate(dates[0]); // Default to first available date
    }
  };

  const handleBookingConfirm = async () => {
    if (!selectedDate) {
      Alert.alert("Select Date", "Please select an appointment date.");
      return;
    }
    if (!selectedTime) {
      Alert.alert("Select Time", "Please select a consultation time slot.");
      return;
    }

    setBooking(true);
    const res = await bookAppointment(
      doctor.id,
      doctor.name,
      doctor.specialization,
      doctor.image,
      selectedDate.fullDate,
      selectedTime
    );
    setBooking(false);

    if (res.success) {
      Alert.alert(
        "Booking Successful",
        `Your appointment with ${doctor.name} has been booked for ${selectedDate.monthName} ${selectedDate.dayNum} at ${selectedTime}.`,
        [
          { 
            text: "View Appointments", 
            onPress: () => {
              // Reset navigation stack and switch to Appointments tab
              navigation.navigate('MainTabs', { screen: 'AppointmentsTab' });
            } 
          },
          { 
            text: "OK", 
            onPress: () => navigation.navigate('MainTabs', { screen: 'HomeTab' }) 
          }
        ]
      );
    } else {
      Alert.alert("Booking Failed", res.error || "Something went wrong.");
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Navigation Header */}
      <View style={[styles.navHeader, { borderBottomColor: theme.colors.border }]}>
        <Pressable 
          onPress={() => navigation.goBack()}
          style={[styles.headerBtn, { backgroundColor: theme.colors.card }]}
        >
          <MaterialCommunityIcons name="arrow-left" size={20} color={theme.colors.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Book Appointment</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Doctor Card Snippet */}
        <View style={[styles.doctorSummary, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.summaryLabel, { color: theme.colors.textSecondary }]}>Appointment with</Text>
          <Text style={[styles.docName, { color: theme.colors.text }]}>{doctor.name}</Text>
          <Text style={[styles.docSpecialization, { color: theme.colors.primary }]}>{doctor.specialization}</Text>
          <Text style={[styles.docTime, { color: theme.colors.textSecondary }]}>
            <MaterialCommunityIcons name="clock-outline" size={13} color={theme.colors.textSecondary} /> {doctor.availableTime}
          </Text>
        </View>

        {/* Date Selector */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Select Date</Text>
          {availableDates.length === 0 ? (
            <Text style={[styles.errorText, { color: theme.colors.danger }]}>
              No available dates found in the next 14 days.
            </Text>
          ) : (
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
          )}
        </View>

        {/* Time Slots Grid */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text, marginBottom: 12 }]}>Select Time Slot</Text>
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

      {/* Confirmation CTA Panel */}
      <View style={[styles.bottomPanel, { backgroundColor: theme.colors.card, borderTopColor: theme.colors.border }]}>
        <View style={styles.summaryRow}>
          <Text style={[styles.totalLabel, { color: theme.colors.textSecondary }]}>Consultation Fee</Text>
          <Text style={[styles.totalVal, { color: theme.colors.text }]}>LKR {doctor.fee}</Text>
        </View>
        <CustomButton
          title="Confirm Booking"
          onPress={handleBookingConfirm}
          loading={booking}
          style={styles.confirmBtn}
        />
      </View>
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
    paddingBottom: 120,
  },
  doctorSummary: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 24,
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  docName: {
    fontSize: 18,
    fontWeight: '800',
  },
  docSpecialization: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
  docTime: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 8,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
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
    width: '31%', // Fits 3 columns nicely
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
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  totalVal: {
    fontSize: 20,
    fontWeight: '800',
  },
  confirmBtn: {
    width: '100%',
  },
  errorText: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    paddingVertical: 12,
  }
});
export default BookAppointmentScreen;
