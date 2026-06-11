import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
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
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQueryClient } from "@tanstack/react-query";

import { useColors } from "@/hooks/useColors";
import {
  useGetWorker,
  useToggleFollow,
  useListPosts,
  useToggleLike,
  getGetWorkerQueryKey,
  getListPostsQueryKey,
} from "@workspace/api-client-react";

export default function WorkerProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"work" | "reviews">("work");

  const workerId = Number(id);
  const { data: worker, isLoading } = useGetWorker(workerId);
  const { data: workerPosts = [] } = useListPosts({ workerId });
  const toggleFollow = useToggleFollow();
  const toggleLike = useToggleLike();

  function handleCall() {
    if (!worker) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (Platform.OS !== "web") {
      Linking.openURL(`tel:${worker.phone}`);
    } else {
      Alert.alert("Call", `${worker.name}\n${worker.phone}`);
    }
  }

  function handleWhatsApp() {
    if (!worker) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const num = worker.phone.replace(/\D/g, "");
    Linking.openURL(`https://wa.me/${num}?text=Hi, I found you on Index app. Are you available?`);
  }

  function handleFollow() {
    if (!worker) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleFollow.mutate(
      { userId: workerId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetWorkerQueryKey(workerId) });
        },
      },
    );
  }

  function handleLike(postId: number) {
    toggleLike.mutate(
      { id: postId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListPostsQueryKey({ workerId }) });
        },
      },
    );
  }

  const s = styles(colors);
  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);

  if (isLoading || !worker) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        {isLoading ? (
          <ActivityIndicator color={colors.primary} size="large" />
        ) : (
          <Text style={{ color: colors.mutedForeground }}>Worker not found</Text>
        )}
      </View>
    );
  }

  const priceLabel = worker.startingPrice ? `₹${worker.startingPrice}+` : "On request";
  const responseLabel = worker.responseTimeMinutes ? `~${worker.responseTimeMinutes} min` : "Quick";
  const experienceLabel = worker.experienceYears ? `${worker.experienceYears} yrs` : "Experienced";

  return (
    <View style={s.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 110 }}>
        <LinearGradient
          colors={[colors.navy, colors.navyMid]}
          style={[s.hero, { paddingTop: topPad + 14 }]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
            <Feather name="arrow-left" size={18} color="#fff" />
          </TouchableOpacity>

          <View style={s.heroBody}>
            <View style={s.avatarWrap}>
              <Image source={{ uri: worker.avatarUrl }} style={s.avatar} contentFit="cover" />
              <View style={[s.onlineRing, { borderColor: colors.navyMid }]}>
                <View style={[s.onlineDot, { backgroundColor: colors.success }]} />
              </View>
            </View>
            <View style={s.heroInfo}>
              <View style={s.nameRow}>
                <Text style={s.name}>{worker.name}</Text>
                {worker.isVerified && (
                  <View style={s.verifiedBadge}>
                    <Feather name="check" size={11} color="#fff" />
                  </View>
                )}
              </View>
              <Text style={s.category}>{worker.category}</Text>
              <View style={s.locationRow}>
                <Feather name="map-pin" size={12} color="rgba(255,255,255,0.6)" />
                <Text style={s.locationText}>{worker.location}</Text>
                <Text style={s.distanceChip}>{worker.distance}</Text>
              </View>
            </View>
          </View>

          <View style={s.statsRow}>
            <View style={s.statItem}>
              <Text style={s.statNum}>{worker.postCount}</Text>
              <Text style={s.statLabel}>Projects</Text>
            </View>
            <View style={s.statSep} />
            <View style={s.statItem}>
              <Text style={s.statNum}>{worker.followers}</Text>
              <Text style={s.statLabel}>Followers</Text>
            </View>
            <View style={s.statSep} />
            <View style={s.statItem}>
              <View style={s.ratingRow}>
                <Feather name="star" size={14} color="#F5A623" />
                <Text style={s.statNum}>{worker.rating.toFixed(1)}</Text>
              </View>
              <Text style={s.statLabel}>{worker.reviewCount} reviews</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={s.actionBar}>
          <TouchableOpacity
            style={[s.followBtn, worker.isFollowing && s.followBtnActive]}
            onPress={handleFollow}
            activeOpacity={0.85}
          >
            <Feather
              name={worker.isFollowing ? "user-check" : "user-plus"}
              size={16}
              color={worker.isFollowing ? colors.primary : "#fff"}
            />
            <Text style={[s.followBtnText, worker.isFollowing && s.followBtnTextActive]}>
              {worker.isFollowing ? "Following" : "Follow"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.iconBtn} onPress={handleCall} activeOpacity={0.85}>
            <LinearGradient colors={[colors.primary, "#FF9B35"]} style={s.iconBtnGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
              <Feather name="phone" size={18} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity style={s.iconBtn} onPress={handleWhatsApp} activeOpacity={0.85}>
            <View style={[s.iconBtnGrad, { backgroundColor: "#25D366" }]}>
              <Feather name="message-circle" size={18} color="#fff" />
            </View>
          </TouchableOpacity>
        </View>

        {worker.bio && (
          <View style={s.bioCard}>
            <Text style={s.bioLabel}>About</Text>
            <Text style={s.bio}>{worker.bio}</Text>
          </View>
        )}

        <View style={s.infoCards}>
          <View style={s.infoCard}>
            <View style={[s.infoCardIcon, { backgroundColor: colors.accent }]}>
              <Feather name="dollar-sign" size={16} color={colors.primary} />
            </View>
            <Text style={s.infoCardNum}>{priceLabel}</Text>
            <Text style={s.infoCardLabel}>Starting price</Text>
          </View>
          <View style={s.infoCard}>
            <View style={[s.infoCardIcon, { backgroundColor: "#E8F5E9" }]}>
              <Feather name="clock" size={16} color={colors.success} />
            </View>
            <Text style={s.infoCardNum}>{responseLabel}</Text>
            <Text style={s.infoCardLabel}>Response time</Text>
          </View>
          <View style={s.infoCard}>
            <View style={[s.infoCardIcon, { backgroundColor: "#FFF3E0" }]}>
              <Feather name="award" size={16} color="#FB8C00" />
            </View>
            <Text style={s.infoCardNum}>{experienceLabel}</Text>
            <Text style={s.infoCardLabel}>Experience</Text>
          </View>
        </View>

        <View style={s.portfolioSection}>
          <View style={s.sectionHeader}>
            <TouchableOpacity
              style={[s.tabPill, activeTab === "work" && s.tabPillActive]}
              onPress={() => setActiveTab("work")}
            >
              <Text style={[s.tabPillText, activeTab === "work" && s.tabPillTextActive]}>
                Work Portfolio ({workerPosts.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[s.tabPill, activeTab === "reviews" && s.tabPillActive]}
              onPress={() => setActiveTab("reviews")}
            >
              <Text style={[s.tabPillText, activeTab === "reviews" && s.tabPillTextActive]}>
                Reviews ({worker.reviewCount})
              </Text>
            </TouchableOpacity>
          </View>

          {activeTab === "work" ? (
            workerPosts.length > 0 ? (
              <View style={s.grid}>
                {workerPosts.map((p) => (
                  <TouchableOpacity
                    key={p.id}
                    style={s.gridItem}
                    activeOpacity={0.9}
                    onPress={() => handleLike(p.id)}
                  >
                    <Image source={{ uri: p.imageUrl }} style={s.gridImage} contentFit="cover" />
                    <View style={s.gridOverlay}>
                      <Text style={s.gridCaption} numberOfLines={2}>{p.caption}</Text>
                      <View style={s.gridLikes}>
                        <Feather name="heart" size={10} color="#fff" />
                        <Text style={s.gridLikesText}>{p.likes}</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <View style={s.emptyPortfolio}>
                <Feather name="image" size={28} color={colors.mutedForeground} />
                <Text style={s.emptyText}>No work photos yet</Text>
              </View>
            )
          ) : (
            <View style={s.reviewsEmpty}>
              <Feather name="star" size={32} color={colors.mutedForeground} />
              <Text style={s.emptyText}>No reviews yet</Text>
              <Text style={s.reviewsEmptySubtext}>
                This worker has {worker.reviewCount} ratings with a {worker.rating.toFixed(1)}★ average
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={[s.bottomBar, { paddingBottom: insets.bottom + 8 }]}>
        <View style={s.bottomPrice}>
          <Text style={s.bottomPriceLabel}>Starting from</Text>
          <Text style={s.bottomPriceValue}>{priceLabel}</Text>
        </View>
        <TouchableOpacity style={s.bookBtn} onPress={handleCall} activeOpacity={0.9}>
          <Feather name="phone" size={16} color="#fff" />
          <Text style={s.bookBtnText}>Contact Now</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    hero: {
      paddingHorizontal: 20,
      paddingBottom: 20,
      gap: 18,
    },
    backBtn: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: "rgba(255,255,255,0.12)",
      alignItems: "center",
      justifyContent: "center",
    },
    heroBody: {
      flexDirection: "row",
      alignItems: "center",
      gap: 16,
    },
    avatarWrap: { position: "relative" },
    avatar: {
      width: 76,
      height: 76,
      borderRadius: 20,
      borderWidth: 2.5,
      borderColor: "rgba(255,255,255,0.25)",
    },
    onlineRing: {
      position: "absolute",
      bottom: -2,
      right: -2,
      width: 18,
      height: 18,
      borderRadius: 9,
      borderWidth: 2.5,
      backgroundColor: "transparent",
      alignItems: "center",
      justifyContent: "center",
    },
    onlineDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },
    heroInfo: { flex: 1, gap: 5 },
    nameRow: { flexDirection: "row", alignItems: "center", gap: 7 },
    name: { fontSize: 20, fontWeight: "800", color: "#fff", flex: 1 },
    verifiedBadge: {
      width: 20,
      height: 20,
      borderRadius: 6,
      backgroundColor: "#2196F3",
      alignItems: "center",
      justifyContent: "center",
    },
    category: {
      fontSize: 14,
      fontWeight: "600",
      color: "rgba(255,255,255,0.75)",
    },
    locationRow: { flexDirection: "row", alignItems: "center", gap: 4 },
    locationText: { fontSize: 12, color: "rgba(255,255,255,0.6)", flex: 1 },
    distanceChip: {
      fontSize: 11,
      fontWeight: "700",
      color: colors.primary,
      backgroundColor: colors.accent,
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: 6,
    },
    statsRow: {
      flexDirection: "row",
      backgroundColor: "rgba(255,255,255,0.1)",
      borderRadius: 14,
      paddingVertical: 12,
    },
    statItem: { flex: 1, alignItems: "center", gap: 2 },
    statNum: { fontSize: 16, fontWeight: "800", color: "#fff" },
    statLabel: { fontSize: 10, color: "rgba(255,255,255,0.55)" },
    statSep: { width: 1, height: 28, backgroundColor: "rgba(255,255,255,0.12)", alignSelf: "center" },
    ratingRow: { flexDirection: "row", alignItems: "center", gap: 4 },
    actionBar: {
      flexDirection: "row",
      gap: 10,
      padding: 16,
      backgroundColor: colors.card,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    followBtn: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      backgroundColor: colors.navy,
      borderRadius: 12,
      paddingVertical: 12,
    },
    followBtnActive: {
      backgroundColor: colors.accent,
      borderWidth: 1.5,
      borderColor: colors.primary,
    },
    followBtnText: { fontSize: 14, fontWeight: "700", color: "#fff" },
    followBtnTextActive: { color: colors.primary },
    iconBtn: { width: 48, height: 48 },
    iconBtnGrad: {
      flex: 1,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    bioCard: {
      backgroundColor: colors.card,
      padding: 16,
      marginTop: 10,
      marginHorizontal: 16,
      borderRadius: colors.radius,
      gap: 6,
    },
    bioLabel: { fontSize: 12, fontWeight: "700", color: colors.mutedForeground, textTransform: "uppercase", letterSpacing: 0.6 },
    bio: { fontSize: 14, color: colors.foreground, lineHeight: 21 },
    infoCards: {
      flexDirection: "row",
      paddingHorizontal: 16,
      paddingTop: 12,
      gap: 10,
    },
    infoCard: {
      flex: 1,
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      padding: 12,
      alignItems: "center",
      gap: 5,
    },
    infoCardIcon: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
    },
    infoCardNum: { fontSize: 13, fontWeight: "800", color: colors.foreground },
    infoCardLabel: { fontSize: 10, color: colors.mutedForeground, textAlign: "center" },
    portfolioSection: {
      marginTop: 16,
      backgroundColor: colors.card,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingBottom: 8,
    },
    sectionHeader: {
      flexDirection: "row",
      gap: 8,
      padding: 14,
    },
    tabPill: {
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: 20,
      backgroundColor: colors.secondary,
    },
    tabPillActive: { backgroundColor: colors.navy },
    tabPillText: { fontSize: 12, fontWeight: "600", color: colors.mutedForeground },
    tabPillTextActive: { color: "#fff" },
    grid: { flexDirection: "row", flexWrap: "wrap", gap: 2, paddingHorizontal: 14 },
    gridItem: {
      width: "48.5%",
      aspectRatio: 1,
      borderRadius: 10,
      overflow: "hidden",
    },
    gridImage: { width: "100%", height: "100%", backgroundColor: colors.border },
    gridOverlay: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: "rgba(15,27,53,0.65)",
      padding: 8,
      gap: 4,
    },
    gridCaption: { fontSize: 10, color: "#fff", lineHeight: 14 },
    gridLikes: { flexDirection: "row", alignItems: "center", gap: 4 },
    gridLikesText: { fontSize: 10, color: "#fff", fontWeight: "700" },
    emptyPortfolio: {
      alignItems: "center",
      paddingVertical: 40,
      gap: 8,
    },
    emptyText: { fontSize: 13, color: colors.mutedForeground },
    reviewsEmpty: {
      alignItems: "center",
      paddingVertical: 36,
      paddingHorizontal: 24,
      gap: 8,
    },
    reviewsEmptySubtext: {
      fontSize: 12,
      color: colors.mutedForeground,
      textAlign: "center",
      lineHeight: 18,
    },
    bottomBar: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
      paddingTop: 12,
      backgroundColor: colors.card,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      gap: 14,
    },
    bottomPrice: { gap: 1 },
    bottomPriceLabel: { fontSize: 11, color: colors.mutedForeground },
    bottomPriceValue: { fontSize: 20, fontWeight: "800", color: colors.foreground },
    bookBtn: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      backgroundColor: colors.primary,
      borderRadius: 14,
      paddingVertical: 14,
    },
    bookBtnText: { fontSize: 16, fontWeight: "800", color: "#fff" },
  });
}
