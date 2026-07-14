import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView, 
  Pressable 
} from 'react-native';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import CustomInput from '../../components/CustomInput';
import CustomButton from '../../components/CustomButton';
import { SPECIALIZATIONS } from '../../services/mockData';

const RegisterSchema = Yup.object().shape({
  name: Yup.string()
    .min(2, 'Name is too short')
    .required('Full Name is required'),
  email: Yup.string()
    .email('Invalid email address')
    .required('Email is required'),
  phone: Yup.string()
    .matches(/^\+?[0-9]{8,15}$/, 'Phone number is invalid')
    .required('Phone number is required'),
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password'), null], 'Passwords must match')
    .required('Confirm password is required'),
  role: Yup.string().required(),
  specialization: Yup.string(),
  hospital: Yup.string(),
});

export const RegisterScreen = ({ navigation }) => {
  const { register } = useAuth();
  const { theme } = useTheme();
  const [errorMsg, setErrorMsg] = useState('');
  const [showSpecDropdown, setShowSpecDropdown] = useState(false);

  const doctorSpecializations = SPECIALIZATIONS.filter(spec => spec !== 'All');

  const handleRegister = async (values, { setSubmitting }) => {
    setErrorMsg('');
    
    // Custom validation for doctor role
    if (values.role === 'doctor') {
      if (!values.hospital || !values.hospital.trim()) {
        setErrorMsg('Hospital name is required for doctors.');
        setSubmitting(false);
        return;
      }
    }

    const res = await register(
      values.email, 
      values.password, 
      values.name, 
      values.phone,
      values.role,
      values.role === 'doctor' ? values.specialization : '',
      values.role === 'doctor' ? values.hospital : ''
    );
    setSubmitting(false);
    if (!res.success) {
      setErrorMsg(res.error);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <View style={styles.headerContainer}>
          <Text style={[styles.title, { color: theme.colors.text }]}>Create Account</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Join MediHelp and stay connected with top doctors
          </Text>
        </View>

        <Formik
          initialValues={{ 
            name: '', 
            email: '', 
            phone: '', 
            password: '', 
            confirmPassword: '',
            role: 'patient',
            specialization: 'General Practitioner',
            hospital: ''
          }}
          validationSchema={RegisterSchema}
          onSubmit={handleRegister}
        >
          {({ handleChange, handleBlur, handleSubmit, setFieldValue, values, errors, touched, isSubmitting }) => (
            <View style={styles.formContainer}>
              {errorMsg ? (
                <View style={[styles.errorBox, { backgroundColor: theme.colors.danger + '15', borderColor: theme.colors.danger }]}>
                  <MaterialCommunityIcons name="alert-circle" size={20} color={theme.colors.danger} />
                  <Text style={[styles.errorText, { color: theme.colors.danger }]}>{errorMsg}</Text>
                </View>
              ) : null}

              {/* Role Selection Tabs */}
              <View style={styles.roleWrapper}>
                <Text style={[styles.roleLabel, { color: theme.colors.textSecondary }]}>Register As</Text>
                <View style={[styles.roleContainer, { backgroundColor: theme.colors.border + '30', borderColor: theme.colors.border }]}>
                  <Pressable 
                    style={[
                      styles.roleButton, 
                      values.role === 'patient' && { backgroundColor: theme.colors.primary }
                    ]}
                    onPress={() => setFieldValue('role', 'patient')}
                  >
                    <MaterialCommunityIcons 
                      name="account-outline" 
                      size={20} 
                      color={values.role === 'patient' ? '#ffffff' : theme.colors.textSecondary} 
                    />
                    <Text style={[styles.roleButtonText, { color: values.role === 'patient' ? '#ffffff' : theme.colors.text }]}>Patient</Text>
                  </Pressable>
                  <Pressable 
                    style={[
                      styles.roleButton, 
                      values.role === 'doctor' && { backgroundColor: theme.colors.primary }
                    ]}
                    onPress={() => setFieldValue('role', 'doctor')}
                  >
                    <MaterialCommunityIcons 
                      name="doctor" 
                      size={20} 
                      color={values.role === 'doctor' ? '#ffffff' : theme.colors.textSecondary} 
                    />
                    <Text style={[styles.roleButtonText, { color: values.role === 'doctor' ? '#ffffff' : theme.colors.text }]}>Doctor</Text>
                  </Pressable>
                </View>
              </View>

              <CustomInput
                label="Full Name"
                placeholder={values.role === 'doctor' ? "Enter your name (e.g. Priyantha Alwis)" : "Enter your full name"}
                icon="account-outline"
                value={values.name}
                onChangeText={handleChange('name')}
                onBlur={handleBlur('name')}
                error={errors.name}
                touched={touched.name}
              />

              <CustomInput
                label="Email Address"
                placeholder="Enter your email"
                icon="email-outline"
                keyboardType="email-address"
                autoCapitalize="none"
                value={values.email}
                onChangeText={handleChange('email')}
                onBlur={handleBlur('email')}
                error={errors.email}
                touched={touched.email}
              />

              <CustomInput
                label="Phone Number"
                placeholder="e.g. +123456789"
                icon="phone-outline"
                keyboardType="phone-pad"
                value={values.phone}
                onChangeText={handleChange('phone')}
                onBlur={handleBlur('phone')}
                error={errors.phone}
                touched={touched.phone}
              />

              {/* Doctor Specific Fields */}
              {values.role === 'doctor' && (
                <View style={styles.doctorFields}>
                  {/* Specialization Dropdown Selector */}
                  <View style={styles.dropdownWrapper}>
                    <Text style={[styles.dropdownLabel, { color: theme.colors.textSecondary }]}>Specialization</Text>
                    <Pressable 
                      style={[styles.dropdownButton, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}
                      onPress={() => setShowSpecDropdown(!showSpecDropdown)}
                    >
                      <Text style={{ color: theme.colors.text }}>{values.specialization}</Text>
                      <MaterialCommunityIcons 
                        name={showSpecDropdown ? "chevron-up" : "chevron-down"} 
                        size={20} 
                        color={theme.colors.textSecondary} 
                      />
                    </Pressable>

                    {showSpecDropdown && (
                      <View style={[styles.dropdownMenu, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}>
                        {doctorSpecializations.map((spec) => (
                          <Pressable
                            key={spec}
                            style={[
                              styles.dropdownItem,
                              values.specialization === spec && { backgroundColor: theme.colors.primary + '15' }
                            ]}
                            onPress={() => {
                              setFieldValue('specialization', spec);
                              setShowSpecDropdown(false);
                            }}
                          >
                            <Text style={[
                              styles.dropdownItemText, 
                              { color: values.specialization === spec ? theme.colors.primary : theme.colors.text }
                            ]}>
                              {spec}
                            </Text>
                          </Pressable>
                        ))}
                      </View>
                    )}
                  </View>

                  <CustomInput
                    label="Hospital Name"
                    placeholder="Enter your affiliated hospital"
                    icon="hospital-building"
                    value={values.hospital}
                    onChangeText={handleChange('hospital')}
                    onBlur={handleBlur('hospital')}
                    error={errors.hospital}
                    touched={touched.hospital}
                  />
                </View>
              )}

              <CustomInput
                label="Password"
                placeholder="Create password"
                icon="lock-outline"
                secureTextEntry
                autoCapitalize="none"
                value={values.password}
                onChangeText={handleChange('password')}
                onBlur={handleBlur('password')}
                error={errors.password}
                touched={touched.password}
              />

              <CustomInput
                label="Confirm Password"
                placeholder="Confirm password"
                icon="lock-check-outline"
                secureTextEntry
                autoCapitalize="none"
                value={values.confirmPassword}
                onChangeText={handleChange('confirmPassword')}
                onBlur={handleBlur('confirmPassword')}
                error={errors.confirmPassword}
                touched={touched.confirmPassword}
              />

              <CustomButton
                title="Register"
                onPress={handleSubmit}
                loading={isSubmitting}
                style={styles.button}
              />

              <View style={styles.footer}>
                <Text style={[styles.footerText, { color: theme.colors.textSecondary }]}>
                  Already have an account?{' '}
                </Text>
                <Pressable onPress={() => navigation.navigate('Login')}>
                  <Text style={[styles.linkText, { color: theme.colors.primary }]}>
                    Login
                  </Text>
                </Pressable>
              </View>
            </View>
          )}
        </Formik>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    paddingTop: 48,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 28,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 16,
  },
  formContainer: {
    width: '100%',
  },
  button: {
    marginTop: 8,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'red',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    gap: 8,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 20,
  },
  footerText: {
    fontSize: 14,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '700',
  },
  roleWrapper: {
    marginBottom: 18,
  },
  roleLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  roleContainer: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  roleButton: {
    flex: 1,
    flexDirection: 'row',
    height: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  roleButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  doctorFields: {
    marginTop: 4,
    marginBottom: 4,
  },
  dropdownWrapper: {
    marginBottom: 18,
  },
  dropdownLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  dropdownButton: {
    flexDirection: 'row',
    height: 48,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  dropdownMenu: {
    borderWidth: 1,
    borderRadius: 12,
    marginTop: 6,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  dropdownItem: {
    paddingHeight: 44,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e0e0e0',
  },
  dropdownItemText: {
    fontSize: 14,
    fontWeight: '500',
  }
});
export default RegisterScreen;
