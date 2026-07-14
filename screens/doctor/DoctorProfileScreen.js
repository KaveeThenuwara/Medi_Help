import React, { useContext } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  Switch, 
  SafeAreaView, 
  Alert,
  Platform
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import CustomButton from '../../components/CustomButton';
import Loader from '../../components/Loader';

export const DoctorProfileScreen = () => {
  const { userData, logout } = useAuth();
  const { theme, isDarkMode, toggleTheme } = useTheme();

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      const confirmLogout = window.confirm("Are you sure you want to logout?");
      if (confirmLogout) {
        logout().catch(e => window.alert(e.message));
      }
    } else {
      Alert.alert(
        "Logout",
        "Are you sure you want to logout?",
        [
          { text: "Cancel", style: "cancel" },
          { 
            text: "Logout", 
            style: "destructive", 
            onPress: async () => {
              const res = await logout();
              if (!res.success) {
                Alert.alert("Error", res.error || "Failed to logout.");
              }
            } 
          }
        ]
      );
    }
  };

  if (!userData) return <Loader message="Loading profile..." fullScreen />;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        
        {/* Doctor Identity Card */}
        <View style={[styles.profileCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <View style={[styles.avatarBg, { backgroundColor: theme.colors.primary + '15' }]}>
            <MaterialCommunityIcons name="doctor" size={54} color={theme.colors.primary} />
          </View>
          <Text style={[styles.userName, { color: theme.colors.text }]}>Dr. {userData.name}</Text>
          <Text style={[styles.userEmail, { color: theme.colors.textSecondary }]}>{userData.email}</Text>
          
          <View style={[styles.badge, { backgroundColor: theme.colors.primary + '10', borderColor: theme.colors.primary }]}>
            <Text style={[styles.badgeText, { color: theme.colors.primary }]}>Registered Professional</Text>
          </View>
        </View>

        {/* Doctor Details Section */}
        <Text style={[styles.sectionTitle, { color: theme.colors.text, marginTop: 12, marginBottom: 12 }]}>
          Professional Details
        </Text>
        <View style={[styles.detailsCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <View style={styles.detailRow}>
            <MaterialCommunityIcons name="tag-outline" size={20} color={theme.colors.primary} />
            <View>
              <Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>Specialization</Text>
              <Text style={[styles.detailValue, { color: theme.colors.text }]}>{userData.specialization || 'General Practitioner'}</Text>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.colors.border + '50' }]} />

          <View style={styles.detailRow}>
            <MaterialCommunityIcons name="hospital-building" size={20} color={theme.colors.primary} />
            <View>
              <Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>Affiliation</Text>
              <Text style={[styles.detailValue, { color: theme.colors.text }]}>{userData.hospital || 'Private Clinic'}</Text>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.colors.border + '50' }]} />

          <View style={styles.detailRow}>
            <MaterialCommunityIcons name="phone-outline" size={20} color={theme.colors.primary} />
            <View>
              <Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>Contact Number</Text>
              <Text style={[styles.detailValue, { color: theme.colors.text }]}>{userData.phone || 'No phone number'}</Text>
            </View>
          </View>
        </View>

        {/* Preferences Section */}
        <Text style={[styles.sectionTitle, { color: theme.colors.text, marginTop: 24, marginBottom: 12 }]}>
          Preferences
        </Text>
        <View style={[styles.preferenceCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <View style={styles.preferenceRow}>
            <View style={styles.preferenceLabelGroup}>
              <MaterialCommunityIcons name="weather-night" size={22} color={theme.colors.text} />
              <Text style={[styles.preferenceLabel, { color: theme.colors.text }]}>Dark Mode</Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={toggleTheme}
              trackColor={{ false: '#767577', true: theme.colors.primary }}
              thumbColor={isDarkMode ? theme.colors.white : '#f4f3f4'}
            />
          </View>
        </View>

        {/* Logout Button */}
        <CustomButton
          title="Logout"
          onPress={handleLogout}
          variant="outline-danger"
          style={styles.logoutBtn}
          textStyle={styles.logoutText}
        />
        
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  profileCard: {
    alignItems: 'center',
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    marginBottom: 20,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 3,
  },
  avatarBg: {
    width: 90,
    height: 90,
    borderRadius: 45,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  userName: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 12,
  },
  badge: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  detailsCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    marginBottom: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  detailLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginVertical: 14,
  },
  preferenceCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  preferenceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  preferenceLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  preferenceLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  logoutBtn: {
    marginTop: 32,
    height: 48,
  },
  logoutText: {
    fontWeight: '700',
  }
});
export default DoctorProfileScreen;
