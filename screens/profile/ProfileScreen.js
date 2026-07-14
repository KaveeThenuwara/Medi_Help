import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  Switch, 
  Pressable, 
  SafeAreaView, 
  Alert,
  Image,
  Platform
} from 'react-native';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { useAppointments } from '../../hooks/useAppointments';
import { dbService } from '../../services/dbService';
import CustomInput from '../../components/CustomInput';
import CustomButton from '../../components/CustomButton';
import Loader from '../../components/Loader';

const ProfileSchema = Yup.object().shape({
  name: Yup.string()
    .min(2, 'Name is too short')
    .required('Name is required'),
  phone: Yup.string()
    .matches(/^\+?[0-9]{8,15}$/, 'Phone number is invalid')
    .required('Phone number is required'),
});

export const ProfileScreen = ({ navigation }) => {
  const { userData, updateProfile, logout } = useAuth();
  const { theme, isDarkMode, toggleTheme } = useTheme();
  const { favorites } = useAppointments();
  
  const [favoriteDocs, setFavoriteDocs] = useState([]);
  const [loadingFavs, setLoadingFavs] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (favorites.length > 0) {
      loadFavoriteDoctors();
    } else {
      setFavoriteDocs([]);
    }
  }, [favorites]);

  const loadFavoriteDoctors = async () => {
    setLoadingFavs(true);
    try {
      const doctors = await dbService.getDoctors();
      const favorited = doctors.filter(doc => favorites.includes(doc.id));
      setFavoriteDocs(favorited);
    } catch (e) {
      console.error("Failed to load favorited doctors:", e);
    } finally {
      setLoadingFavs(false);
    }
  };

  const handleUpdate = async (values, { setSubmitting }) => {
    const res = await updateProfile(values.name, values.phone);
    setSubmitting(false);
    if (res.success) {
      if (Platform.OS === 'web') {
        window.alert("Profile updated successfully!");
      } else {
        Alert.alert("Success", "Profile updated successfully!");
      }
      setIsEditing(false);
    } else {
      if (Platform.OS === 'web') {
        window.alert(res.error || "Failed to update profile.");
      } else {
        Alert.alert("Error", res.error || "Failed to update profile.");
      }
    }
  };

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
        
        {/* User Card */}
        <View style={[styles.profileCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <View style={[styles.avatarBg, { backgroundColor: theme.colors.primary + '15' }]}>
            <MaterialCommunityIcons name="account" size={54} color={theme.colors.primary} />
          </View>
          <Text style={[styles.userName, { color: theme.colors.text }]}>{userData.name}</Text>
          <Text style={[styles.userEmail, { color: theme.colors.textSecondary }]}>{userData.email}</Text>
        </View>

        {/* Action Toggle to Edit */}
        <View style={[styles.sectionHeader, { marginTop: 12 }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Personal Information</Text>
          <Pressable 
            onPress={() => setIsEditing(!isEditing)}
            style={styles.editBtn}
          >
            <MaterialCommunityIcons 
              name={isEditing ? "close-circle-outline" : "account-edit-outline"} 
              size={22} 
              color={isEditing ? theme.colors.danger : theme.colors.primary} 
            />
            <Text style={[styles.editBtnText, { color: isEditing ? theme.colors.danger : theme.colors.primary }]}>
              {isEditing ? "Cancel" : "Edit Profile"}
            </Text>
          </Pressable>
        </View>

        {/* Information Form */}
        <View style={[styles.formCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Formik
            initialValues={{ name: userData.name, phone: userData.phone || '' }}
            validationSchema={ProfileSchema}
            enableReinitialize
            onSubmit={handleUpdate}
          >
            {({ handleChange, handleBlur, handleSubmit, values, errors, touched, isSubmitting }) => (
              <View>
                <CustomInput
                  label="Full Name"
                  icon="account-outline"
                  editable={isEditing}
                  value={values.name}
                  onChangeText={handleChange('name')}
                  onBlur={handleBlur('name')}
                  error={errors.name}
                  touched={touched.name}
                />

                <CustomInput
                  label="Phone Number"
                  icon="phone-outline"
                  keyboardType="phone-pad"
                  editable={isEditing}
                  value={values.phone}
                  onChangeText={handleChange('phone')}
                  onBlur={handleBlur('phone')}
                  error={errors.phone}
                  touched={touched.phone}
                />

                {isEditing && (
                  <CustomButton
                    title="Save Changes"
                    onPress={handleSubmit}
                    loading={isSubmitting}
                    style={styles.saveBtn}
                  />
                )}
              </View>
            )}
          </Formik>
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

        {/* Favorite Doctors Section */}
        {favoriteDocs.length > 0 && (
          <View>
            <Text style={[styles.sectionTitle, { color: theme.colors.text, marginTop: 24, marginBottom: 12 }]}>
              Favorite Doctors ({favoriteDocs.length})
            </Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.favoritesScroll}
            >
              {favoriteDocs.map((doc) => (
                <Pressable
                  key={doc.id}
                  onPress={() => navigation.navigate('DoctorDetails', { doctor: doc })}
                  style={[styles.favCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
                >
                  <Image source={{ uri: doc.image }} style={styles.favImg} />
                  <Text style={[styles.favName, { color: theme.colors.text }]} numberOfLines={1}>
                    {doc.name.split(' ').slice(0, 2).join(' ')}
                  </Text>
                  <Text style={[styles.favSpec, { color: theme.colors.primary }]} numberOfLines={1}>
                    {doc.specialization}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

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
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  editBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  formCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    marginBottom: 8,
  },
  saveBtn: {
    marginTop: 8,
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
  favoritesScroll: {
    gap: 12,
    paddingBottom: 4,
  },
  favCard: {
    width: 120,
    borderRadius: 16,
    borderWidth: 1,
    padding: 10,
    alignItems: 'center',
  },
  favImg: {
    width: 60,
    height: 60,
    borderRadius: 14,
    marginBottom: 8,
  },
  favName: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  favSpec: {
    fontSize: 10,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 2,
  },
  logoutBtn: {
    marginTop: 32,
    height: 48,
  },
  logoutText: {
    fontWeight: '700',
  }
});
export default ProfileScreen;
