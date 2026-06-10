import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MOCK_NOTIFICATIONS } from "@/constants/mockData";
import { useColors } from "@/hooks/useColors";
import { Notification } from "@/types";

type FeatherName = React.ComponentProps<typeof Feather>["name"];

const NOTIF_ICON: Record<Notification["type"], { icon: FeatherName; color: string }> = {
  like: { icon: "heart", color: "#FF3B30" },
  comment: { icon: "message-circle", color: "#007AFF" },
  follow: { icon: "user-plus", color: "#34C759" },
  nearby: { icon: "map-pin", color: "#FF6B35" },
};

export default function NotificationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }

  const s = styles(colors);

  return (
    <View style={s.container}>
      <View style={[s.header, { paddingTop: topPad + 10 }]}>
        <Text style={s.title}>Notifications</Text>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={markAllRead}>
            <Text style={s.markRead}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <NotifItem notif={item} colors={colors} />}
        contentContainerStyle={{
          paddingTop: 8,
          paddingBottom: insets.bottom + 80,
        }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={s.empty}>
            <Feather name="bell-off" size={40} color={colors.mutedForeground} />
            <Text style={s.emptyText}>No notifications yet</Text>
          </View>
        }
      />
    </View>
  );
}

function NotifItem({
  notif,
  colors,
}: {
  notif: Notification;
  colors: ReturnType<typeof useColors>;
}) {
  const iconConfig = NOTIF_ICON[notif.type];
  const s = itemStyles(colors);
  return (
    <TouchableOpacity
      style={[s.item, !notif.isRead && s.itemUnread]}
      activeOpacity={0.75}
    >
      <View style={s.avatarContainer}>
        <Image
          source={{ uri: notif.userAvatar }}
          style={s.avatar}
          contentFit="cover"
        />
        <View style={[s.iconBadge, { backgroundColor: iconConfig.color }]}>
          <Feather name={iconConfig.icon} size={11} color="#fff" />
        </View>
      </View>
      <View style={s.content}>
        <Text style={s.text} numberOfLines={2}>
          <Text style={s.name}>{notif.userName}</Text>
          {" "}
          {notif.message}
        </Text>
        <Text style={s.time}>{notif.timeAgo} ago</Text>
      </View>
      {!notif.isRead && <View style={s.dot} />}
    </TouchableOpacity>
  );
}

function itemStyles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    item: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
      paddingVertical: 14,
      gap: 12,
    },
    itemUnread: {
      backgroundColor: colors.accent,
    },
    avatarContainer: { position: "relative" },
    avatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.border,
    },
    iconBadge: {
      position: "absolute",
      bottom: -2,
      right: -2,
      width: 20,
      height: 20,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 2,
      borderColor: colors.background,
    },
    content: { flex: 1, gap: 3 },
    text: { fontSize: 14, color: colors.foreground, lineHeight: 20 },
    name: { fontWeight: "700" },
    time: { fontSize: 12, color: colors.mutedForeground },
    dot: {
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
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 16,
      paddingBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    title: {
      fontSize: 24,
      fontWeight: "800",
      color: colors.foreground,
      letterSpacing: -0.5,
    },
    markRead: { fontSize: 14, color: colors.primary, fontWeight: "600" },
    empty: {
      alignItems: "center",
      justifyContent: "center",
      paddingTop: 80,
      gap: 12,
    },
    emptyText: { fontSize: 15, color: colors.mutedForeground },
  });
}
