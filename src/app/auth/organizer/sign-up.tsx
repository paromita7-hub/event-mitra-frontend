import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity, Modal, FlatList, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeInRight, FadeInLeft } from 'react-native-reanimated';
import { Colors } from '../../../constants/colors';
import { Logo } from '../../../components/Logo';
import { AuthInput } from '../../../components/auth/AuthInput';
import { AuthButton } from '../../../components/auth/AuthButton';
import { PasswordStrength } from '../../../components/auth/PasswordStrength';
import { StepIndicator } from '../../../components/auth/StepIndicator';
import { registerUser } from '../../../services/authApi';
import { getPasswordValidationMessage, isValidEmail } from '../../../utils/authValidation';

const CITIES = ['Mumbai', 'Delhi', 'Kolkata', 'Bangalore', 'Hyderabad', 'Chennai', 'Pune', 'Jaipur', 'Ahmedabad', 'Surat', 'Lucknow', 'Goa', 'Udaipur', 'Chandigarh', 'Indore'];
const EXPERIENCE_OPTIONS = ['<1 yr', '1–3 yrs', '3–5 yrs', '5–10 yrs', '10+ yrs'];
const SPECIALTIES = ['Wedding', 'Corporate', 'Birthday', 'Destination Wedding', 'Concert', 'Conference', 'Anniversary', 'Buffet/Gala', 'Other'];

export default function OrganizerSignUp() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    businessName: '',
    city: '',
    experience: '',
    specialties: [] as string[],
    description: '',
    venueName: '',
    venueAddress: '',
    capacity: 100,
    price: '',
  });

  const [cityModalVisible, setCityModalVisible] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const nextStep = () => {
    if (step === 1) {
      const nextErrors: Record<string, string> = {};
      if (!formData.firstName.trim()) nextErrors.firstName = 'Required';
      if (!formData.lastName.trim()) nextErrors.lastName = 'Required';
      if (!isValidEmail(formData.email)) nextErrors.email = 'Enter a valid email';
      if (formData.phone.trim().length < 10) nextErrors.phone = 'Invalid phone';

      const passwordError = getPasswordValidationMessage(formData.password);
      if (passwordError) nextErrors.password = passwordError;
      if (formData.password !== formData.confirmPassword) nextErrors.confirmPassword = 'Passwords dont match';

      setErrors(nextErrors);
      if (Object.keys(nextErrors).length > 0) {
        return;
      }
    }

    setStep(step + 1);
  };
  const prevStep = () => setStep(step - 1);

  const handleSubmit = async () => {
    try {
      setIsLoading(true);
      await registerUser({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        city: formData.city,
        role: 'organizer',
        businessName: formData.businessName,
        businessDescription: formData.description,
        specialties: formData.specialties,
        yearsOfExperience: formData.experience,
        address: formData.venueAddress,
      });

      setIsLoading(false);
      router.push({
        pathname: '/auth/organizer/otp-verify' as any,
        params: { email: formData.email, context: 'signup' }
      });
    } catch (error) {
      setIsLoading(false);
      Alert.alert('Sign up failed', error instanceof Error ? error.message : 'Unable to create organizer account.');
    }
  };

  const toggleSpecialty = (specialty: string) => {
    const current = formData.specialties;
    if (current.includes(specialty)) {
      setFormData({ ...formData, specialties: current.filter(s => s !== specialty) });
    } else {
      setFormData({ ...formData, specialties: [...current, specialty] });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <TouchableOpacity style={styles.backButton} onPress={() => step > 1 ? prevStep() : router.back()}>
            <Feather name="chevron-left" size={24} color="white" />
          </TouchableOpacity>

          <StepIndicator currentStep={step} totalSteps={3} />

          {step === 1 && (
            <Animated.View entering={FadeInRight.duration(500)} style={styles.stepContainer}>
              <Text style={styles.title}>Let's get started 🚀</Text>
              <Text style={styles.subtitle}>Create your organizer account</Text>
              
              <View style={styles.row}>
                <View style={styles.flex1}><AuthInput label="First Name" value={formData.firstName} onChangeText={t => setFormData({...formData, firstName: t})} error={errors.firstName} /></View>
                <View style={styles.flex1}><AuthInput label="Last Name" value={formData.lastName} onChangeText={t => setFormData({...formData, lastName: t})} error={errors.lastName} /></View>
              </View>

              <AuthInput label="Business Email" leftIcon="mail" value={formData.email} onChangeText={t => setFormData({...formData, email: t})} error={errors.email} />
              <AuthInput label="Phone Number" leftIcon="phone" value={formData.phone} onChangeText={t => setFormData({...formData, phone: t})} error={errors.phone} />
              <AuthInput label="Password" leftIcon="lock" secureTextEntry value={formData.password} onChangeText={t => setFormData({...formData, password: t})} error={errors.password} />
              <PasswordStrength password={formData.password} />
              <AuthInput label="Confirm Password" leftIcon="lock" secureTextEntry value={formData.confirmPassword} onChangeText={t => setFormData({...formData, confirmPassword: t})} error={errors.confirmPassword} />
              
              <AuthButton label="Next: Business Details →" onPress={nextStep} style={styles.nextBtn} />
            </Animated.View>
          )}

          {step === 2 && (
            <Animated.View entering={FadeInRight.duration(500)} style={styles.stepContainer}>
              <Text style={styles.title}>Tell us about your business</Text>
              <Text style={styles.subtitle}>This helps customers find and trust you</Text>

              <AuthInput label="Business Name" leftIcon="briefcase" value={formData.businessName} onChangeText={t => setFormData({...formData, businessName: t})} />

              <Text style={styles.sectionLabel}>City</Text>
              <TouchableOpacity style={styles.dropdown} onPress={() => setCityModalVisible(true)}>
                <Feather name="map-pin" size={18} color={Colors.textSecondary} />
                <Text style={[styles.dropdownText, !formData.city && {color: Colors.textMuted}]}>
                  {formData.city || 'Select your city'}
                </Text>
                <Feather name="chevron-down" size={18} color={Colors.textSecondary} />
              </TouchableOpacity>

              <Text style={styles.sectionLabel}>Years of Experience</Text>
              <View style={styles.experienceRow}>
                {EXPERIENCE_OPTIONS.map(opt => (
                  <TouchableOpacity 
                    key={opt} 
                    style={[styles.experiencePill, formData.experience === opt && styles.activePill]}
                    onPress={() => setFormData({...formData, experience: opt})}
                  >
                    <Text style={[styles.pillText, formData.experience === opt && styles.activePillText]}>{opt}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.sectionLabel}>Event Specialties</Text>
              <View style={styles.specialtiesGrid}>
                {SPECIALTIES.map(s => (
                  <TouchableOpacity 
                    key={s} 
                    style={[styles.specialtyPill, formData.specialties.includes(s) && styles.activePill]}
                    onPress={() => toggleSpecialty(s)}
                  >
                    <Text style={[styles.pillText, formData.specialties.includes(s) && styles.activePillText]}>{s}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <AuthInput 
                label="Business Description" 
                multiline 
                numberOfLines={3} 
                style={styles.textArea} 
                value={formData.description} 
                onChangeText={t => setFormData({...formData, description: t})}
              />

              <AuthButton label="Next: Venue Details →" onPress={nextStep} style={styles.nextBtn} />
              <AuthButton label="← Back" onPress={prevStep} variant="ghost" />
            </Animated.View>
          )}

          {step === 3 && (
            <Animated.View entering={FadeInRight.duration(500)} style={styles.stepContainer}>
              <Text style={styles.title}>Add your first venue</Text>
              <Text style={styles.subtitle}>You can add more venues after sign up</Text>

              <AuthInput label="Venue Name" leftIcon="home" value={formData.venueName} onChangeText={t => setFormData({...formData, venueName: t})} />
              <AuthInput label="Venue Address" leftIcon="map-pin" multiline value={formData.venueAddress} onChangeText={t => setFormData({...formData, venueAddress: t})} />

              <View style={styles.stepperSection}>
                <Text style={styles.sectionLabel}>Approximate Capacity</Text>
                <View style={styles.stepper}>
                  <TouchableOpacity 
                    style={styles.stepperBtn} 
                    onPress={() => setFormData({...formData, capacity: Math.max(10, formData.capacity - 10)})}
                  >
                    <Feather name="minus" size={20} color={Colors.accent} />
                  </TouchableOpacity>
                  <Text style={styles.capacityValue}>{formData.capacity}</Text>
                  <TouchableOpacity 
                    style={styles.stepperBtn} 
                    onPress={() => setFormData({...formData, capacity: formData.capacity + 10})}
                  >
                    <Feather name="plus" size={20} color={Colors.accent} />
                  </TouchableOpacity>
                </View>
              </View>

              <AuthInput 
                label="Starting Price" 
                placeholder="50000" 
                keyboardType="number-pad" 
                value={formData.price} 
                onChangeText={t => setFormData({...formData, price: t})}
                leftIcon="dollar-sign"
              />
              <Text style={styles.note}>per event (you can set exact pricing later)</Text>

              <View style={styles.kycCard}>
                <Feather name="alert-circle" size={18} color="#FFB800" />
                <View style={{flex: 1}}>
                  <Text style={styles.kycTitle}>Identity Verification Required</Text>
                  <Text style={styles.kycText}>
                    After submitting, our team will verify your business documents (GST, Aadhaar/PAN) within 24 hours.
                  </Text>
                </View>
              </View>

              <AuthButton label="Create Organizer Account" onPress={handleSubmit} loading={isLoading} style={styles.nextBtn} />
              <AuthButton label="← Back" onPress={prevStep} variant="ghost" />
            </Animated.View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal visible={cityModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select City</Text>
              <TouchableOpacity onPress={() => setCityModalVisible(false)}><Feather name="x" size={24} color="white" /></TouchableOpacity>
            </View>
            <FlatList
              data={CITIES}
              keyExtractor={item => item}
              renderItem={({item}) => (
                <TouchableOpacity 
                  style={styles.cityItem} 
                  onPress={() => {
                    setFormData({...formData, city: item});
                    setCityModalVisible(false);
                  }}
                >
                  <Text style={styles.cityText}>{item}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scrollContent: { paddingHorizontal: 24, paddingBottom: 40 },
  backButton: { marginTop: 10, width: 40, height: 40, justifyContent: 'center' },
  stepContainer: { marginTop: 20 },
  title: { fontFamily: 'Outfit_700Bold', fontSize: 28, color: 'white' },
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 15, color: Colors.textSecondary, marginTop: 4, marginBottom: 24 },
  row: { flexDirection: 'row', gap: 8 },
  flex1: { flex: 1 },
  nextBtn: { marginTop: 24, marginBottom: 12 },
  sectionLabel: { fontFamily: 'Inter_500Medium', fontSize: 13, color: Colors.textSecondary, marginBottom: 8, marginTop: 16 },
  dropdown: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: Colors.surface, 
    height: 52, 
    borderRadius: 14, 
    borderWidth: 1.5, 
    borderColor: Colors.border, 
    paddingHorizontal: 16 
  },
  dropdownText: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: 15, color: 'white', marginLeft: 12 },
  experienceRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  experiencePill: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 100, borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surface },
  activePill: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  pillText: { fontFamily: 'Inter_500Medium', fontSize: 13, color: Colors.textSecondary },
  activePillText: { color: Colors.bg },
  specialtiesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  specialtyPill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 100, borderWidth: 1.5, borderColor: Colors.border },
  textArea: { height: 80, textAlignVertical: 'top' },
  stepperSection: { marginTop: 16, marginBottom: 16 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  stepperBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.surface, borderWidth: 1.5, borderColor: Colors.accent, justifyContent: 'center', alignItems: 'center' },
  capacityValue: { fontFamily: 'Outfit_700Bold', fontSize: 20, color: 'white', minWidth: 40, textAlign: 'center' },
  note: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.textMuted, marginTop: -12, marginBottom: 20 },
  kycCard: { flexDirection: 'row', gap: 12, backgroundColor: Colors.surface, padding: 14, borderRadius: 12, borderLeftWidth: 4, borderLeftColor: '#FFB800', marginBottom: 24 },
  kycTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 14, color: '#FFB800', marginBottom: 4 },
  kycText: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.textSecondary, lineHeight: 18 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.surfaceHigh, height: '70%', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontFamily: 'Outfit_700Bold', fontSize: 20, color: 'white' },
  cityItem: { paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: Colors.border },
  cityText: { fontFamily: 'Inter_400Regular', fontSize: 16, color: 'white' },
});
