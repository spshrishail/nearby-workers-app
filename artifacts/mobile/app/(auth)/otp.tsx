import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useVerifyOtp } from "@workspace/api-client-react";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";

export default function OtpScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { phone, demoCode } = useLocalSearchParams<{ phone: string; demoCode: string }>();
  const { login } = useAuth();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [resendTimer, setResendTimer] = useState(30);
  const refs = Array.from({ length: 6 }, () => useRef<TextInput>(null));

  const verifyOtp = useVerifyOtp();

  useEffect(() => {
    if (demoCode && demoCode.length === 6) {
      const digits = demoCode.split("");
      setOtp(digits);
    }
  }, [demoCode]);

  useEffect(() => {
    const id = setInterval(() => {
      setResendTimer((t) => {
        if (t <= 1) { clearInterval(id); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  function handleChange(text: string, idx: number) {
    const clean = text.replace(/\D/g, "").slice(-1);
    const next = [...otp];
    next[idx] = clean;
    setOtp(next);
    if (clean && idx < 5) {
      refs[idx + 1].current?.focus();
    }
  }

  function handleKeyPress(key: string, idx: number) {
    if (key === "Backspace" && !otp[idx] && idx > 0) {
      refs[idx - 1].current?.focus();
    }
  }

  async function handleVerify() {
    const code = otp.join("");
    if (code.length < 6) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    try {
      const result = await verifyOtp.mutateAsync({
        data: { phone: phone ?? "", code },
      });
      await login(result.token, {
        id: result.user.id,
        phone: result.user.phone,
        name: result.user.name,
        type: result.user.type as "seeker" | "worker",
        category: result.user.category,
        bio: result.user.bio,
        avatarUrl: result.user.avatarUrl,
        latitude: result.user.latitude,
        longitude: result.user.longitude,
        address: result.user.address,
      });

      if (!result.user.name) {
        router.replace({ pathname: "/(auth)/setup", params: { phone: phone ?? "" } });
      } else {
        router.replace("/(tabs)");
      }
    } catch {
      Alert.alert("Invalid OTP", "Please check the code and try again.");
      setOtp(["", "", "", "", "", ""]);
      refs[0].current?.focus();
    }
  }

  function handleResend() {
    setResendTimer(30);
    setOtp(["", "", "", "", "", ""]);
    refs[0].current?.focus();
  }

  const isFull = otp.every((d) => d !== "");
  const s = styles(colors);

  return (
    <View
      style={[
        s.container,
        {
          paddingTop: insets.top + (Platform.OS === "web" ? 67 : 24),
          paddingBottom: insets.bottom + 32,
        },
      ]}
    >
      <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
        <Text style={s.backText}>← Back</Text>
      </TouchableOpacity>

      <View style={s.content}>
        <Text style={s.title}>Verify your number</Text>
        <Text style={s.subtitle}>
          We sent a 6-digit OTP to{"\n"}
          <Text style={s.phone}>{phone}</Text>
        </Text>

        {demoCode ? (
          <View style={s.demoBox}>
            <Text style={s.demoLabel}>🧪 Demo OTP: </Text>
            <Text style={s.demoCode}>{demoCode}</Text>
            <Text style={s.demoLabel}> (auto-filled)</Text>
          </View>
        ) : null}

        <View style={s.otpRow}>
          {otp.map((digit, idx) => (
            <TextInput
              key={idx}
              ref={refs[idx]}
              style={[s.otpBox, digit && s.otpBoxFilled]}
              value={digit}
              onChangeText={(t) => handleChange(t, idx)}
              onKeyPress={({ nativeEvent }) =>
                handleKeyPress(nativeEvent.key, idx)
              }
              keyboardType="number-pad"
              maxLength={1}
              textAlign="center"
              autoFocus={idx === 0}
              selectTextOnFocus
            />
          ))}
        </View>

        <Text style={s.hint}>Enter any 6 digits to continue (demo)</Text>

        <TouchableOpacity
          style={[s.btn, !isFull && s.btnDisabled]}
          onPress={handleVerify}
          disabled={!isFull || verifyOtp.isPending}
          activeOpacity={0.85}
        >
          <Text style={s.btnText}>
            {verifyOtp.isPending ? "Verifying..." : "Verify OTP"}
          </Text>
        </TouchableOpacity>

        <View style={s.resendRow}>
          <Text style={s.resendText}>Didn't receive OTP? </Text>
          {resendTimer > 0 ? (
            <Text style={s.resendTimer}>Resend in {resendTimer}s</Text>
          ) : (
            <TouchableOpacity onPress={handleResend}>
              <Text style={s.resendLink}>Resend</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      paddingHorizontal: 24,
    },
    backBtn: {
      alignSelf: "flex-start",
      marginBottom: 32,
    },
    backText: {
      fontSize: 16,
      color: colors.primary,
      fontWeight: "600",
    },
    content: {
      gap: 20,
    },
    title: {
      fontSize: 28,
      fontWeight: "800",
      color: colors.foreground,
      letterSpacing: -0.5,
    },
    subtitle: {
      fontSize: 15,
      color: colors.mutedForeground,
      lineHeight: 22,
    },
    phone: {
      color: colors.foreground,
      fontWeight: "600",
    },
    demoBox: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.accent,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderWidth: 1,
      borderColor: colors.primary,
    },
    demoLabel: {
      fontSize: 13,
      color: colors.mutedForeground,
    },
    demoCode: {
      fontSize: 15,
      fontWeight: "800",
      color: colors.primary,
      letterSpacing: 2,
    },
    otpRow: {
      flexDirection: "row",
      gap: 10,
      marginTop: 8,
    },
    otpBox: {
      flex: 1,
      height: 56,
      backgroundColor: colors.secondary,
      borderRadius: colors.radius,
      fontSize: 24,
      fontWeight: "700",
      color: colors.foreground,
      borderWidth: 2,
      borderColor: "transparent",
    },
    otpBoxFilled: {
      borderColor: colors.primary,
      backgroundColor: colors.accent,
    },
    hint: {
      fontSize: 12,
      color: colors.mutedForeground,
      textAlign: "center",
    },
    btn: {
      backgroundColor: colors.primary,
      borderRadius: colors.radius,
      paddingVertical: 16,
      alignItems: "center",
    },
    btnDisabled: { opacity: 0.4 },
    btnText: {
      fontSize: 17,
      fontWeight: "700",
      color: "#fff",
    },
    resendRow: {
      flexDirection: "row",
      justifyContent: "center",
    },
    resendText: {
      fontSize: 14,
      color: colors.mutedForeground,
    },
    resendTimer: {
      fontSize: 14,
      color: colors.mutedForeground,
    },
    resendLink: {
      fontSize: 14,
      color: colors.primary,
      fontWeight: "600",
    },
  });
}
