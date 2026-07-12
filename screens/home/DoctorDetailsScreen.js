import React from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  Image, 
  Pressable, 
  SafeAreaView 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { useAppointments } from '../../hooks/useAppointments';
import CustomButton from '../../components/CustomButton';

export const DoctorDetailsScreen = ({ route, navigation }) => {
  const { doctor } = route.params;
  const { theme } = useTheme();
  const { toggleFavorite, isFavorite } = useAppointments();

  const isFav = isFavorite(doctor.id);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header bar */}
      <View style={[styles.navHeader, { borderBottomColor: theme.colors.border }]}>
        <Pressable 
          onPress={() => navigation.goBack()}
          style={[styles.headerBtn, { backgroundColor: theme.colors.card }]}
        >
          <MaterialCommunityIcons name="arrow-left" size={20} color={theme.colors.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Doctor Profile</Text>
        <Pressable 
          onPress={() => toggleFavorite(doctor.id)}
          style={[styles.headerBtn, { backgroundColor: theme.colors.card }]}
        >
          <MaterialCommunityIcons 
            name={isFav ? "heart" : "heart-outline"} 
            size={20} 
            color={isFav ? theme.colors.danger : theme.colors.text} 
          />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Profile Card */}
        <View style={[styles.profileCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Image source={{ uri: doctor.image }} style={styles.image} />
          
          <View style={styles.profileMeta}>
            <Text style={[styles.name, { color: theme.colors.text }]}>{doctor.name}</Text>
            <Text style={[styles.specialization, { color: theme.colors.primary }]}>{doctor.specialization}</Text>
            
            <View style={styles.hospitalContainer}>
              <MaterialCommunityIcons name="hospital-building" size={16} color={theme.colors.textSecondary} />
              <Text style={[styles.hospitalText, { color: theme.colors.textSecondary }]}>{doctor.hospital}</Text>
            </View>
          </View>
        </View>

        {/* Stats Section */}
        <View style={styles.statsRow}>
          <View style={[styles.statBox, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
            <View style={[styles.statIconBg, { backgroundColor: '#3B82F620' }]}>
              <MaterialCommunityIcons name="briefcase-outline" size={22} color="#3B82F6" />
            </View>
            <Text style={[styles.statValue, { color: theme.colors.text }]}>{doctor.experience}</Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Experience</Text>
          </View>

          <View style={[styles.statBox, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
            <View style={[styles.statIconBg, { backgroundColor: '#FBBF2420' }]}>
              <MaterialCommunityIcons name="star" size={22} color="#FBBF24" />
            </View>
            <Text style={[styles.statValue, { color: theme.colors.text }]}>{doctor.rating || '4.8'}</Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Rating</Text>
          </View>

          <View style={[styles.statBox, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
            <View style={[styles.statIconBg, { backgroundColor: '#10B98120' }]}>
              <MaterialCommunityIcons name="cash" size={22} color="#10B981" />
            </View>
            <Text style={[styles.statValue, { color: theme.colors.text }]}>LKR {doctor.fee}</Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Consultation</Text>
          </View>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>About Doctor</Text>
          <Text style={[styles.aboutText, { color: theme.colors.textSecondary }]}>
            {doctor.name} is a highly accomplished {doctor.specialization} at {doctor.hospital}. With over {doctor.experience} of dedicated experience in the healthcare sector, they are committed to providing personalized, patient-centric treatment plans with the highest standards of safety and care.
          </Text>
        </View>

        {/* Schedule Section */}
        <View style={[styles.section, styles.scheduleSection, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text, marginBottom: 12 }]}>Availability Details</Text>
          
          <View style={styles.scheduleItem}>
            <View style={[styles.scheduleIcon, { backgroundColor: theme.colors.primary + '15' }]}>
              <MaterialCommunityIcons name="calendar-clock" size={20} color={theme.colors.primary} />
            </View>
            <View style={styles.scheduleMeta}>
              <Text style={[styles.scheduleLabel, { color: theme.colors.text }]}>Available Days</Text>
              <Text style={[styles.scheduleValue, { color: theme.colors.textSecondary }]}>
                {doctor.availableDays.join(', ')}
              </Text>
            </View>
          </View>

          <View style={[styles.scheduleItem, { marginTop: 14 }]}>
            <View style={[styles.scheduleIcon, { backgroundColor: theme.colors.primary + '15' }]}>
              <MaterialCommunityIcons name="clock-outline" size={20} color={theme.colors.primary} />
            </View>
            <View style={styles.scheduleMeta}>
              <Text style={[styles.scheduleLabel, { color: theme.colors.text }]}>Consultation Hours</Text>
              <Text style={[styles.scheduleValue, { color: theme.colors.textSecondary }]}>
                {doctor.availableTime}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Sticky Book Appointment CTA */}
      <View style={[styles.bottomCta, { backgroundColor: theme.colors.card, borderTopColor: theme.colors.border }]}>
        {doctor.available ? (
          <CustomButton
            title="Book Appointment"
            onPress={() => navigation.navigate('BookAppointment', { doctor })}
            style={styles.bookBtn}
          />
        ) : (
          <View style={[styles.unavailableBanner, { backgroundColor: theme.colors.danger + '15' }]}>
            <MaterialCommunityIcons name="calendar-remove" size={20} color={theme.colors.danger} />
            <Text style={[styles.unavailableText, { color: theme.colors.danger }]}>
              Currently Unavailable for Booking
            </Text>
          </View>
        )}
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
    paddingBottom: 100,
  },
  profileCard: {
    flexDirection: 'row',
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    marginBottom: 20,
    alignItems: 'center',
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 18,
    marginRight: 16,
  },
  profileMeta: {
    flex: 1,
    justifyContent: 'center',
  },
  name: {
    fontSize: 18,
    fontWeight: '800',
  },
  specialization: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
    marginBottom: 6,
  },
  hospitalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hospitalText: {
    fontSize: 12,
    marginLeft: 4,
    fontWeight: '500',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 24,
  },
  statBox: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 14,
    alignItems: 'center',
  },
  statIconBg: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  aboutText: {
    fontSize: 14,
    lineHeight: 22,
  },
  scheduleSection: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
  },
  scheduleItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scheduleIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  scheduleMeta: {
    flex: 1,
  },
  scheduleLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  scheduleValue: {
    fontSize: 12,
    marginTop: 2,
  },
  bottomCta: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    borderTopWidth: 1,
  },
  bookBtn: {
    width: '100%',
  },
  unavailableBanner: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: 52,
    borderRadius: 14,
    gap: 8,
  },
  unavailableText: {
    fontSize: 14,
    fontWeight: '700',
  }
});
export default DoctorDetailsScreen;
