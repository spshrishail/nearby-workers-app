import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Linking,
  Platform,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MOCK_WORKERS, MOCK_POSTS } from "@/constants/mockData";
import { useColors } from "@/hooks/useColors";

export default function WorkerProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [following, setFollowing] = useState(false);

  const worker = MOCK_WORKERS.find((w) => w.id === id);
  const workerPosts = MOCK_POSTS.filter((p) => p.workerId === id);

  if (!worker) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <Text style={{ color: colors.mutedForeground }}>Worker not found</Text>
      </View>
    );
  }

  function handleCall() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (Platform.OS !== "web") {
      Linking.openURL(`tel:${worker!.phone}`);
    } else {
      Alert.alert("Call", `${worker!.name}: ${worker!.phone}`);
    }
  }

  function handleWhatsApp() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const num = worker!.phone.replace(/\D/g, "");
    const url = `https://wa.me/${num}?text=Hi, I found you on Index app. Are you available?`;
    Linking.openURL(url);
  }

  function handleFollow() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setFollowing((f) => !f);
  }

  const s = styles(colors);

  return (
    <ScrollView
      style={s.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
    >
      <View style={s.heroContainer}>
        <LinearGradient
          colors={[colors.primary, "#FF9B35"]}
          style={s.heroBg}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />

        <TouchableOpacity
          style={[s.backBtn, { top: insets.top + (Platform.OS === "web" ? 67 : 12) }]}
          onPress={() => router.back()}
        >
          <Feather name="arrow-left" size={20} color="#fff" />
        </TouchableOpacity>

        <View style={s.heroContent}>
          <View style={s.avatarRing}>
            <Image
              source={{ uri: worker.avatar }}
              style={s.avatar}
              contentFit="cover"
            />
          </View>

          <View style={s.heroInfo}>
            <View style={s.nameRow}>
              <Text style={s.name}>{worker.name}</Text>
              {worker.isVerified && (
                <View style={s.verifiedBadge}>
                  <Feather name="check" size={12} color="#fff" />
                </View>
              )}
            </View>
            <Text style={s.category}>{worker.category}</Text>
            <View style={s.locationRow}>
              <Feather name="map-pin" size={13} color="rgba(255,255,255,0.8)" />
              <Text style={s.locationText}>{worker.location}</Text>
              <Text style={s.distanceText}> · {worker.distance}</Text>
            </View>
          </View>
        </View>

        <View style={s.statsRow}>
          <View style={s.stat}>
            <Text style={s.statNum}>{worker.postCount}</Text>
            <Text style={s.statLabel}>Posts</Text>
          </View>
          <View style={s.statDivider} />
          <View style={s.stat}>
            <Text style={s.statNum}>{worker.followers + (following ? 1 : 0)}</Text>
            <Text style={s.statLabel}>Followers</Text>
          </View>
          <View style={s.statDivider} />
          <View style={s.stat}>
            <View style={s.ratingRow}>
              <Feather name="star" size={14} color="#FFD700" />
              <Text style={s.statNum}>{worker.rating}</Text>
            </View>
            <Text style={s.statLabel}>{worker.reviewCount} reviews</Text>
          </View>
        </View>
      </View>

      <View style={s.actionBar}>
        <TouchableOpacity
          style={[s.primaryBtn, following && s.primaryBtnFollowed]}
          onPress={handleFollow}
          activeOpacity={0.85}
        >
          <Feather
            name={following ? "user-check" : "user-plus"}
            size={16}
            color={following ? colors.primary : "#fff"}
          />
          <Text style={[s.primaryBtnText, following && s.primaryBtnTextFollowed]}>
            {following ? "Following" : "Follow"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.iconActionBtn} onPress={handleCall}>
          <Feather name="phone" size={20} color={colors.primary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[s.iconActionBtn, s.whatsappBtn]}
          onPress={handleWhatsApp}
        >
          <Feather name="message-circle" size={20} color="#25D366" />
        </TouchableOpacity>
      </View>

      {worker.bio && (
        <View style={s.bioSection}>
          <Text style={s.bioLabel}>About</Text>
          <Text style={s.bioText}>{worker.bio}</Text>
        </View>
      )}

      <View style={s.workSection}>
        <Text style={s.sectionTitle}>Work Gallery</Text>
        {workerPosts.length > 0 ? (
          <View style={s.postGrid}>
            {workerPosts.map((post) => (
              <Image
                key={post.id}
                source={{ uri: post.imageUrl }}
                style={s.postThumb}
                contentFit="cover"
              />
            ))}
          </View>
        ) : (
          <View style={s.emptyGallery}>
            <Feather name="image" size={32} color={colors.mutedForeground} />
            <Text style={s.emptyGalleryText}>No posts yet</Text>
          </View>
        )}
      </View>

      <View style={s.contactCard}>
        <Text style={s.contactTitle}>Contact {worker.name.split(" ")[0]}</Text>
        <Text style={s.contactPhone}>{worker.phone}</Text>
        <TouchableOpacity style={s.callBtn} onPress={handleCall} activeOpacity={0.85}>
          <Feather name="phone" size={18} color="#fff" />
          <Text style={s.callBtnText}>Call Now</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.waBtn} onPress={handleWhatsApp} activeOpacity={0.85}>
          <Feather name="message-circle" size={18} color="#25D366" />
          <Text style={s.waBtnText}>WhatsApp</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    heroContainer: {
      paddingBottom: 0,
      position: "relative",
    },
    heroBg: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: 220,
    },
    backBtn: {
      position: "absolute",
      left: 16,
      zIndex: 10,
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: "rgba(0,0,0,0.25)",
      alignItems: "center",
      justifyContent: "center",
    },
    heroContent: {
      paddingTop: Platform.OS === "web" ? 120 : 70,
      paddingHorizontal: 20,
      flexDirection: "row",
      alignItems: "flex-end",
      gap: 14,
      paddingBottom: 16,
    },
    avatarRing: {
      width: 84,
      height: 84,
      borderRadius: 42,
      borderWidth: 3,
      borderColor: "#fff",
      overflow: "hidden",
      backgroundColor: colors.border,
    },
    avatar: { width: "100%", height: "100%" },
    heroInfo: { flex: 1, gap: 3, paddingBottom: 4 },
    nameRow: { flexDirection: "row", alignItems: "center", gap: 6 },
    name: { fontSize: 20, fontWeight: "800", color: "#fff" },
    verifiedBadge: {
      width: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: "rgba(255,255,255,0.3)",
      alignItems: "center",
      justifyContent: "center",
    },
    category: { fontSize: 14, color: "rgba(255,255,255,0.9)", fontWeight: "600" },
    locationRow: { flexDirection: "row", alignItems: "center", gap: 3 },
    locationText: { fontSize: 12, color: "rgba(255,255,255,0.8)" },
    distanceText: { fontSize: 12, color: "rgba(255,255,255,0.7)" },
    statsRow: {
      flexDirection: "row",
      backgroundColor: colors.card,
      marginHorizontal: 16,
      borderRadius: colors.radius,
      paddingVertical: 14,
      marginTop: 0,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 3,
      marginBottom: 4,
    },
    stat: { flex: 1, alignItems: "center", gap: 2 },
    statNum: { fontSize: 17, fontWeight: "800", color: colors.foreground },
    statLabel: { fontSize: 11, color: colors.mutedForeground },
    statDivider: { width: 1, height: 30, backgroundColor: colors.border },
    ratingRow: { flexDirection: "row", alignItems: "center", gap: 3 },
    actionBar: {
      flexDirection: "row",
      gap: 10,
      paddingHorizontal: 16,
      paddingVertical: 14,
    },
    primaryBtn: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      backgroundColor: colors.primary,
      borderRadius: colors.radius,
      paddingVertical: 11,
    },
    primaryBtnFollowed: {
      backgroundColor: colors.accent,
      borderWidth: 1.5,
      borderColor: colors.primary,
    },
    primaryBtnText: { fontSize: 15, fontWeight: "700", color: "#fff" },
    primaryBtnTextFollowed: { color: colors.primary },
    iconActionBtn: {
      width: 46,
      height: 46,
      borderRadius: colors.radius,
      backgroundColor: colors.secondary,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },
    whatsappBtn: { borderColor: "#25D36622" },
    bioSection: {
      paddingHorizontal: 16,
      paddingVertical: 12,
      gap: 6,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    bioLabel: { fontSize: 14, fontWeight: "700", color: colors.foreground },
    bioText: { fontSize: 14, color: colors.mutedForeground, lineHeight: 21 },
    workSection: {
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      gap: 10,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: "700",
      color: colors.foreground,
      paddingHorizontal: 16,
    },
    postGrid: { flexDirection: "row", flexWrap: "wrap" },
    postThumb: {
      width: "33.33%",
      aspectRatio: 1,
      backgroundColor: colors.border,
      borderWidth: 1,
      borderColor: "#fff",
    },
    emptyGallery: {
      alignItems: "center",
      paddingVertical: 32,
      gap: 8,
    },
    emptyGalleryText: { fontSize: 13, color: colors.mutedForeground },
    contactCard: {
      margin: 16,
      padding: 20,
      backgroundColor: colors.card,
      borderRadius: colors.radius * 1.5,
      gap: 12,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 3,
    },
    contactTitle: { fontSize: 16, fontWeight: "700", color: colors.foreground },
    contactPhone: { fontSize: 14, color: colors.mutedForeground },
    callBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      backgroundColor: colors.primary,
      borderRadius: colors.radius,
      paddingVertical: 13,
    },
    callBtnText: { fontSize: 16, fontWeight: "700", color: "#fff" },
    waBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      backgroundColor: "#E8FFF0",
      borderRadius: colors.radius,
      paddingVertical: 13,
      borderWidth: 1,
      borderColor: "#25D36633",
    },
    waBtnText: { fontSize: 16, fontWeight: "700", color: "#25D366" },
  });
}
