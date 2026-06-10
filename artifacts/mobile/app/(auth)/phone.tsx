import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useSendOtp } from "@workspace/api-client-react";
import { useColors } from "@/hooks/useColors";

export default function PhoneScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [phone, setPhone] = useState("");

  const sendOtp = useSendOtp();

  const isValid = phone.replace(/\D/g, "").length === 10;

  async function handleContinue() {
    if (!isValid) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const result = await sendOtp.mutateAsync({
        data: { phone: `+91${phone}` },
      });
      router.push({
        pathname: "/(auth)/otp",
        params: { phone: `+91${phone}`, demoCode: result.demoCode ?? "" },
      });
    } catch {
      Alert.alert("Error", "Could not send OTP. Please check your connection.");
    }
  }

  const s = styles(colors);

  return (
    <KeyboardAvoidingView
      style={s.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          s.container,
          {
            paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0),
            paddingBottom: insets.bottom + 32,
          },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={s.logoArea}>
          <View style={s.logoCircle}>
            <Text style={s.logoText}>I</Text>
          </View>
          <Text style={s.appName}>Index</Text>
          <Text style={s.tagline}>Find trusted local workers near you</Text>
        </View>

        <View style={s.form}>
          <Text style={s.label}>Enter your mobile number</Text>
          <View style={s.inputRow}>
            <View style={s.countryCode}>
              <Text style={s.countryText}>🇮🇳 +91</Text>
            </View>
            <TextInput
              style={s.input}
              placeholder="10-digit mobile number"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="phone-pad"
              maxLength={10}
              value={phone}
              onChangeText={(t) => setPhone(t.replace(/\D/g, ""))}
              autoFocus
            />
          </View>
          <Text style={s.hint}>
            We'll send a one-time OTP to verify your number
          </Text>
        </View>

        <TouchableOpacity
          style={[s.btn, !isValid && s.btnDisabled]}
          onPress={handleContinue}
          disabled={!isValid || sendOtp.isPending}
          activeOpacity={0.85}
        >
          {sendOtp.isPending ? (
            <Text style={s.btnText}>Sending OTP...</Text>
          ) : (
            <View style={s.btnContent}>
              <Text style={s.btnText}>Send OTP</Text>
              <Feather name="arrow-right" size={18} color="#fff" />
            </View>
          )}
        </TouchableOpacity>

        <Text style={s.terms}>
          By continuing, you agree to Index's Terms of Service and Privacy
          Policy
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.background },
    container: {
      flexGrow: 1,
      paddingHorizontal: 24,
      gap: 32,
    },
    logoArea: {
      alignItems: "center",
      gap: 10,
      marginTop: 40,
    },
    logoCircle: {
      width: 72,
      height: 72,
      borderRadius: 20,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    logoText: {
      fontSize: 40,
      fontWeight: "800",
      color: "#fff",
    },
    appName: {
      fontSize: 32,
      fontWeight: "800",
      color: colors.foreground,
      letterSpacing: -0.5,
    },
    tagline: {
      fontSize: 15,
      color: colors.mutedForeground,
      textAlign: "center",
    },
    form: {
      gap: 12,
    },
    label: {
      fontSize: 17,
      fontWeight: "700",
      color: colors.foreground,
    },
    inputRow: {
      flexDirection: "row",
      gap: 10,
    },
    countryCode: {
      backgroundColor: colors.secondary,
      borderRadius: colors.radius,
      paddingHorizontal: 14,
      paddingVertical: 16,
      alignItems: "center",
      justifyContent: "center",
    },
    countryText: {
      fontSize: 15,
      fontWeight: "600",
      color: colors.foreground,
    },
    input: {
      flex: 1,
      backgroundColor: colors.secondary,
      borderRadius: colors.radius,
      paddingHorizontal: 16,
      paddingVertical: 16,
      fontSize: 18,
      color: colors.foreground,
      letterSpacing: 1,
    },
    hint: {
      fontSize: 13,
      color: colors.mutedForeground,
    },
    btn: {
      backgroundColor: colors.primary,
      borderRadius: colors.radius,
      paddingVertical: 16,
      alignItems: "center",
      justifyContent: "center",
    },
    btnDisabled: {
      opacity: 0.4,
    },
    btnContent: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    btnText: {
      fontSize: 17,
      fontWeight: "700",
      color: "#fff",
    },
    terms: {
      fontSize: 12,
      color: colors.mutedForeground,
      textAlign: "center",
      lineHeight: 18,
    },
  });
}
