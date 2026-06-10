import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQueryClient } from "@tanstack/react-query";

import { useColors } from "@/hooks/useColors";
import {
  useListNotifications,
  useMarkNotificationsRead,
  getListNotificationsQueryKey,
} from "@workspace/api-client-react";
import { Notification } from "@/types";

type FeatherName = React.ComponentProps<typeof Feather>["name"];

const NOTIF_CONFIG: Record<string, { icon: FeatherName; bg: string; iconColor: string }> = {
  like: { icon: "heart", bg: "#FFEBEE", iconColor: "#E53935" },
  comment: { icon: "message-square", bg: "#E3F2FD", iconColor: "#1E88E5" },
  follow: { icon: "user-plus", bg: "#E8F5E9", iconColor: "#43A047" },
  nearby: { icon: "map-pin", bg: "#FFF3E0", iconColor: "#FB8C00" },
};

export default function NotificationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);

  const { data: notifications = [], isLoading, refetch } = useListNotifications();
  const markRead = useMarkNotificationsRead();

  const unread = notifications.filter((n) => !n.isRead).length;

  async function handleMarkAllRead() {
    await markRead.mutateAsync();
    queryClient.invalidateQueries({ queryKey: getListNotificationsQueryKey() });
  }

  const s = styles(colors);

  return (
    <View style={s.container}>
      <LinearGradient
        colors={[colors.navy, colors.navyMid]}
        style={[s.header, { paddingTop: topPad + 14 }]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={s.headerRow}>
          <View>
            <Text style={s.title}>Notifications</Text>
            {unread > 0 && (
              <Text style={s.subtitle}>{unread} new alerts</Text>
            )}
          </View>
          {unread > 0 && (
            <TouchableOpacity
              style={s.markAllBtn}
              onPress={handleMarkAllRead}
            >
              <Text style={s.markAllText}>Mark all read</Text>
            </TouchableOpacity>
          )}
        </View>
      </LinearGradient>

      <FlatList
        data={notifications as Notification[]}
        keyExtractor={(n) => String(n.id)}
        renderItem={({ item }) => <NotifRow notif={item} colors={colors} />}
        contentContainerStyle={{ paddingTop: 8, paddingBottom: insets.bottom + 90 }}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={s.separator} />}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator color={colors.primary} style={{ marginTop: 48 }} />
          ) : (
            <View style={s.empty}>
              <View style={s.emptyIcon}>
                <Feather name="bell-off" size={30} color={colors.mutedForeground} />
              </View>
              <Text style={s.emptyTitle}>All caught up!</Text>
              <Text style={s.emptyHint}>No new notifications</Text>
            </View>
          )
        }
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={refetch}
            tintColor={colors.primary}
          />
        }
      />
    </View>
  );
}

function NotifRow({
  notif,
  colors,
}: {
  notif: Notification;
  colors: ReturnType<typeof useColors>;
}) {
  const cfg = NOTIF_CONFIG[notif.type] ?? NOTIF_CONFIG.nearby;
  const s = rowStyles(colors);

  return (
    <TouchableOpacity
      style={[s.row, !notif.isRead && s.rowUnread]}
      activeOpacity={0.75}
    >
      <View style={s.iconWrap}>
        <Image source={{ uri: notif.fromUserAvatarUrl }} style={s.avatar} contentFit="cover" />
        <View style={[s.iconBadge, { backgroundColor: cfg.bg }]}>
          <Feather name={cfg.icon} size={10} color={cfg.iconColor} />
        </View>
      </View>
      <View style={s.content}>
        <Text style={s.text} numberOfLines={2}>
          <Text style={s.bold}>{notif.fromUserName}</Text>
          {"  "}{notif.message}
        </Text>
        <View style={s.footer}>
          <Feather name="clock" size={11} color={colors.mutedForeground} />
          <Text style={s.time}>{notif.timeAgo}</Text>
        </View>
      </View>
      {!notif.isRead && <View style={s.unreadDot} />}
    </TouchableOpacity>
  );
}

function rowStyles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
      paddingVertical: 14,
      gap: 12,
      backgroundColor: colors.card,
    },
    rowUnread: {
      backgroundColor: "#FFFBF8",
    },
    iconWrap: { position: "relative" },
    avatar: {
      width: 46,
      height: 46,
      borderRadius: 12,
      backgroundColor: colors.border,
    },
    iconBadge: {
      position: "absolute",
      bottom: -3,
      right: -3,
      width: 20,
      height: 20,
      borderRadius: 7,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 2,
      borderColor: colors.card,
    },
    content: { flex: 1, gap: 4 },
    text: { fontSize: 13.5, color: colors.foreground, lineHeight: 19 },
    bold: { fontWeight: "700" },
    footer: { flexDirection: "row", alignItems: "center", gap: 4 },
    time: { fontSize: 11, color: colors.mutedForeground },
    unreadDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.primary,
    },
  });
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      paddingHorizontal: 20,
      paddingBottom: 18,
      gap: 4,
    },
    headerRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-end",
    },
    title: { fontSize: 22, fontWeight: "800", color: "#fff", letterSpacing: -0.4 },
    subtitle: { fontSize: 13, color: "rgba(255,255,255,0.6)", marginTop: 2 },
    markAllBtn: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      backgroundColor: "rgba(255,255,255,0.12)",
      borderRadius: 8,
    },
    markAllText: { fontSize: 12, fontWeight: "600", color: "#fff" },
    separator: { height: 1, backgroundColor: colors.border, marginLeft: 74 },
    empty: {
      alignItems: "center",
      paddingTop: 80,
      gap: 10,
    },
    emptyIcon: {
      width: 72,
      height: 72,
      borderRadius: 20,
      backgroundColor: colors.secondary,
      alignItems: "center",
      justifyContent: "center",
    },
    emptyTitle: { fontSize: 16, fontWeight: "700", color: colors.foreground },
    emptyHint: { fontSize: 13, color: colors.mutedForeground },
  });
}
