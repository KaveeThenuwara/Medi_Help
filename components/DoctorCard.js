import React from 'react';
import { View, Text, StyleSheet, Image, Pressable } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme';
import { useAppointments } from '../hooks/useAppointments';

export const DoctorCard = ({ doctor, onPress }) => {
  const { theme } = useTheme();
  const { toggleFavorite, isFavorite } = useAppointments();

  const isFav = isFavorite(doctor.id);

  const getAvailabilityBadge = () => {
    if (doctor.available) {
      return (
        <View style={[styles.badge, { backgroundColor: theme.colors.success + '20' }]}>
          <View style={[styles.badgeDot, { backgroundColor: theme.colors.success }]} />
          <Text style={[styles.badgeText, { color: theme.colors.success }]}>Available</Text>
        </View>
      );
    }
    return (
      <View style={[styles.badge, { backgroundColor: theme.colors.danger + '20' }]}>
        <View style={[styles.badgeDot, { backgroundColor: theme.colors.danger }]} />
        <Text style={[styles.badgeText, { color: theme.colors.danger }]}>Unavailable</Text>
      </View>
    );
  };

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
          shadowColor: theme.colors.shadow,
          opacity: pressed ? 0.95 : 1
        }
      ]}
    >
      <View style={styles.cardContent}>
        {/* Profile Image & Favorite Toggle */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: doctor.image }} style={styles.image} />
          <Pressable 
            onPress={() => toggleFavorite(doctor.id)}
            style={[styles.favBtn, { backgroundColor: theme.colors.card }]}
          >
            <MaterialCommunityIcons 
              name={isFav ? 'heart' : 'heart-outline'} 
              size={18} 
              color={isFav ? theme.colors.danger : theme.colors.textSecondary} 
            />
          </Pressable>
        </View>

        {/* Doctor Details */}
        <View style={styles.detailsContainer}>
          <View style={styles.headerRow}>
            <Text style={[styles.name, { color: theme.colors.text }]} numberOfLines={1}>
              {doctor.name}
            </Text>
          </View>
          
          <Text style={[styles.specialization, { color: theme.colors.primary }]}>
            {doctor.specialization}
          </Text>

          <View style={styles.hospitalRow}>
            <MaterialCommunityIcons name="hospital-building" size={14} color={theme.colors.textSecondary} />
            <Text style={[styles.hospital, { color: theme.colors.textSecondary }]} numberOfLines={1}>
              {doctor.hospital}
            </Text>
          </View>

          {/* Rating */}
          <View style={styles.ratingRow}>
            <MaterialCommunityIcons name="star" size={14} color="#FBBF24" />
            <Text style={[styles.ratingVal, { color: theme.colors.text }]}>{doctor.rating || '4.8'}</Text>
            <Text style={[styles.ratingCount, { color: theme.colors.textSecondary }]}>
              ({doctor.reviews || '50'} reviews)
            </Text>
          </View>

          <View style={styles.divider} />

          {/* Schedule */}
          <View style={styles.scheduleRow}>
            <View style={styles.scheduleDetail}>
              <MaterialCommunityIcons name="calendar" size={14} color={theme.colors.primary} />
              <Text style={[styles.scheduleText, { color: theme.colors.textSecondary }]} numberOfLines={1}>
                {doctor.availableDays.join(', ')}
              </Text>
            </View>
            <View style={styles.scheduleDetail}>
              <MaterialCommunityIcons name="clock-outline" size={14} color={theme.colors.primary} />
              <Text style={[styles.scheduleText, { color: theme.colors.textSecondary }]} numberOfLines={1}>
                {doctor.availableTime}
              </Text>
            </View>
          </View>

          {/* Availability and Fee */}
          <View style={styles.footerRow}>
            {getAvailabilityBadge()}
            <Text style={[styles.fee, { color: theme.colors.text }]}>
              LKR {doctor.fee}
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 12,
    marginBottom: 16,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  cardContent: {
    flexDirection: 'row',
  },
  imageContainer: {
    position: 'relative',
    marginRight: 14,
  },
  image: {
    width: 100,
    height: 125,
    borderRadius: 16,
  },
  favBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  detailsContainer: {
    flex: 1,
    justifyContent: 'space-between',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  specialization: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  hospitalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  hospital: {
    fontSize: 12,
    marginLeft: 4,
    flex: 1,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  ratingVal: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 3,
  },
  ratingCount: {
    fontSize: 11,
    marginLeft: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 8,
    opacity: 0.5,
  },
  scheduleRow: {
    marginBottom: 8,
  },
  scheduleDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  scheduleText: {
    fontSize: 11,
    marginLeft: 4,
    flex: 1,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  fee: {
    fontSize: 15,
    fontWeight: '700',
  }
});
export default DoctorCard;
