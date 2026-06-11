import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Location from "expo-location";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useSetupProfile } from "@workspace/api-client-react";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";

const WORKER_CATEGORIES = [
  "Plumber",
  "Electrician",
  "Carpenter",
  "Painter",
  "AC Repair",
  "Cleaning",
  "Gardener",
  "Driver",
  "Mason",
  "Sports Coach",
  "Home Worker",
  "Other",
];

export default function SetupScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login, token } = useAuth();

  const [name, setName] = useState("");
  const [type, setType] = useState<"seeker" | "worker" | null>(null);
  const [category, setCategory] = useState("");
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationAddr, setLocationAddr] = useState("");
  const [locationCoords, setLocationCoords] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  const setupProfile = useSetupProfile();

  const canContinue =
    name.trim().length > 1 &&
    type !== null &&
    (type === "seeker" || category !== "");

  async function fetchLocation() {
    setLocationLoading(true);
    try {
      if (Platform.OS !== "web") {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === "granted") {
          const pos = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          const [addr] = await Location.reverseGeocodeAsync({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
          const addrStr = [addr.name, addr.district, addr.city]
            .filter(Boolean)
            .join(", ");
          setLocationAddr(addrStr || "Location fetched");
          setLocationCoords({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
        } else {
          setLocationAddr("Mumbai, Maharashtra");
          setLocationCoords({ latitude: 19.076, longitude: 72.8777 });
        }
      } else {
        await new Promise((r) => setTimeout(r, 800));
        setLocationAddr("Mumbai, Maharashtra");
        setLocationCoords({ latitude: 19.076, longitude: 72.8777 });
      }
    } catch {
      setLocationAddr("Mumbai, Maharashtra");
      setLocationCoords({ latitude: 19.076, longitude: 72.8777 });
    } finally {
      setLocationLoading(false);
    }
  }

  async function handleFinish() {
    if (!canContinue) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    try {
      const result = await setupProfile.mutateAsync({
        data: {
          name: name.trim(),
          type: type!,
          ...(type === "worker" ? { category } : {}),
          ...(locationCoords
            ? {
                latitude: locationCoords.latitude,
                longitude: locationCoords.longitude,
                address: locationAddr,
              }
            : {}),
        },
      });
      await login(token ?? "", {
        id: result.id,
        phone: result.phone,
        name: result.name,
        type: result.type as "seeker" | "worker",
        category: result.category,
        bio: result.bio,
        avatarUrl: result.avatarUrl,
        latitude: result.latitude,
        longitude: result.longitude,
        address: result.address,
      });
      router.replace("/(tabs)");
    } catch {
      Alert.alert("Error", "Could not save profile. Please try again.");
    }
  }

  const s = styles(colors);

  return (
    <ScrollView
      contentContainerStyle={[
        s.container,
        {
          paddingTop: insets.top + (Platform.OS === "web" ? 67 : 24),
          paddingBottom: insets.bottom + 40,
        },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={s.title}>Set up your profile</Text>
      <Text style={s.subtitle}>Almost there! Tell us a bit about yourself</Text>

      <View style={s.section}>
        <Text style={s.label}>Your name</Text>
        <TextInput
          style={s.input}
          placeholder="Enter your full name"
          placeholderTextColor={colors.mutedForeground}
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />
      </View>

      <View style={s.section}>
        <Text style={s.label}>I am a...</Text>
        <View style={s.typeRow}>
          <TouchableOpacity
            style={[s.typeBtn, type === "seeker" && s.typeBtnActive]}
            onPress={() => setType("seeker")}
            activeOpacity={0.8}
          >
            <Feather
              name="search"
              size={20}
              color={type === "seeker" ? "#fff" : colors.mutedForeground}
            />
            <Text
              style={[s.typeBtnText, type === "seeker" && s.typeBtnTextActive]}
            >
              Work Seeker
            </Text>
            <Text
              style={[s.typeBtnSub, type === "seeker" && s.typeBtnSubActive]}
            >
              Looking to hire local workers
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[s.typeBtn, type === "worker" && s.typeBtnActive]}
            onPress={() => setType("worker")}
            activeOpacity={0.8}
          >
            <Feather
              name="briefcase"
              size={20}
              color={type === "worker" ? "#fff" : colors.mutedForeground}
            />
            <Text
              style={[s.typeBtnText, type === "worker" && s.typeBtnTextActive]}
            >
              Local Worker
            </Text>
            <Text
              style={[s.typeBtnSub, type === "worker" && s.typeBtnSubActive]}
            >
              Offer my skills & services
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {type === "worker" && (
        <View style={s.section}>
          <Text style={s.label}>My profession</Text>
          <View style={s.catGrid}>
            {WORKER_CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[s.catChip, category === cat && s.catChipActive]}
                onPress={() => setCategory(cat)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    s.catChipText,
                    category === cat && s.catChipTextActive,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      <View style={s.section}>
        <Text style={s.label}>Your location</Text>
        {locationAddr ? (
          <View style={s.locationResult}>
            <Feather name="map-pin" size={16} color={colors.primary} />
            <Text style={s.locationText} numberOfLines={2}>
              {locationAddr}
            </Text>
          </View>
        ) : (
          <TouchableOpacity
            style={s.locationBtn}
            onPress={fetchLocation}
            disabled={locationLoading}
            activeOpacity={0.8}
          >
            {locationLoading ? (
              <ActivityIndicator color={colors.primary} size="small" />
            ) : (
              <Feather name="map-pin" size={18} color={colors.primary} />
            )}
            <Text style={s.locationBtnText}>
              {locationLoading ? "Fetching location..." : "Auto-detect location"}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity
        style={[s.btn, !canContinue && s.btnDisabled]}
        onPress={handleFinish}
        disabled={!canContinue || setupProfile.isPending}
        activeOpacity={0.85}
      >
        <Text style={s.btnText}>
          {setupProfile.isPending ? "Setting up..." : "Get Started"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    container: {
      flexGrow: 1,
      backgroundColor: colors.background,
      paddingHorizontal: 24,
      gap: 28,
    },
    title: {
      fontSize: 28,
      fontWeight: "800",
      color: colors.foreground,
      letterSpacing: -0.5,
      marginTop: 8,
    },
    subtitle: {
      fontSize: 15,
      color: colors.mutedForeground,
      marginTop: -18,
    },
    section: { gap: 10 },
    label: {
      fontSize: 15,
      fontWeight: "700",
      color: colors.foreground,
    },
    input: {
      backgroundColor: colors.secondary,
      borderRadius: colors.radius,
      paddingHorizontal: 16,
      paddingVertical: 14,
      fontSize: 16,
      color: colors.foreground,
    },
    typeRow: {
      flexDirection: "row",
      gap: 12,
    },
    typeBtn: {
      flex: 1,
      backgroundColor: colors.secondary,
      borderRadius: colors.radius,
      padding: 16,
      gap: 6,
      borderWidth: 2,
      borderColor: "transparent",
    },
    typeBtnActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    typeBtnText: {
      fontSize: 14,
      fontWeight: "700",
      color: colors.foreground,
    },
    typeBtnTextActive: {
      color: "#fff",
    },
    typeBtnSub: {
      fontSize: 11,
      color: colors.mutedForeground,
      lineHeight: 15,
    },
    typeBtnSubActive: {
      color: "rgba(255,255,255,0.8)",
    },
    catGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    catChip: {
      backgroundColor: colors.secondary,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
      borderWidth: 1.5,
      borderColor: "transparent",
    },
    catChipActive: {
      borderColor: colors.primary,
      backgroundColor: colors.accent,
    },
    catChipText: {
      fontSize: 13,
      color: colors.mutedForeground,
      fontWeight: "500",
    },
    catChipTextActive: {
      color: colors.primary,
      fontWeight: "700",
    },
    locationBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      backgroundColor: colors.accent,
      borderRadius: colors.radius,
      paddingHorizontal: 16,
      paddingVertical: 14,
      borderWidth: 1.5,
      borderColor: colors.primary,
    },
    locationBtnText: {
      fontSize: 14,
      color: colors.primary,
      fontWeight: "600",
    },
    locationResult: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      backgroundColor: colors.accent,
      borderRadius: colors.radius,
      paddingHorizontal: 16,
      paddingVertical: 14,
    },
    locationText: {
      flex: 1,
      fontSize: 14,
      color: colors.foreground,
      fontWeight: "500",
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
  });
}
