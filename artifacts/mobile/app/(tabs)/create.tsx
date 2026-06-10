import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useQueryClient } from "@tanstack/react-query";

import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";
import { useCreatePost, getListPostsQueryKey } from "@workspace/api-client-react";

const WORK_CATEGORIES = [
  "Plumbing",
  "Electrical",
  "Carpentry",
  "Painting",
  "AC Repair",
  "Cleaning",
  "Gardening",
  "Driving",
  "Masonry",
  "Sports",
  "Other",
];

export default function CreateScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [category, setCategory] = useState("");
  const [posted, setPosted] = useState(false);

  const createPost = useCreatePost();

  const s = styles(colors);
  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);

  if (user?.type === "seeker") {
    return (
      <View
        style={[
          s.container,
          s.center,
          { paddingTop: topPad },
        ]}
      >
        <View style={s.lockCard}>
          <Feather name="briefcase" size={40} color={colors.primary} />
          <Text style={s.lockTitle}>Workers Only</Text>
          <Text style={s.lockSub}>
            Only registered workers can post their work. Update your profile to
            become a worker.
          </Text>
        </View>
      </View>
    );
  }

  async function pickImage() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Allow photo access to add work images.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
      base64: true,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      if (asset.base64) {
        setImageUri(`data:image/jpeg;base64,${asset.base64}`);
      } else {
        setImageUri(asset.uri);
      }
    }
  }

  async function handlePost() {
    if (!caption.trim() || !category) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    try {
      await createPost.mutateAsync({
        data: {
          imageUrl: imageUri || `https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600`,
          caption: caption.trim(),
          category,
          location: user?.address || "Mumbai",
        },
      });
      await queryClient.invalidateQueries({ queryKey: getListPostsQueryKey() });
      setPosted(true);
      setTimeout(() => {
        setPosted(false);
        setImageUri(null);
        setCaption("");
        setCategory("");
      }, 2500);
    } catch {
      Alert.alert("Error", "Could not post. Please try again.");
    }
  }

  if (posted) {
    return (
      <View style={[s.container, s.center, { paddingTop: topPad }]}>
        <View style={s.successCard}>
          <View style={s.successIcon}>
            <Feather name="check" size={36} color="#fff" />
          </View>
          <Text style={s.successTitle}>Posted!</Text>
          <Text style={s.successSub}>Your work post is now live</Text>
        </View>
      </View>
    );
  }

  const canPost = caption.trim().length > 0 && category !== "";

  return (
    <KeyboardAwareScrollView
      style={s.flex}
      contentContainerStyle={[
        s.scrollContent,
        {
          paddingTop: topPad + 10,
          paddingBottom: insets.bottom + 80,
        },
      ]}
      keyboardShouldPersistTaps="handled"
      bottomOffset={20}
    >
      <Text style={s.title}>Share Your Work</Text>

      <TouchableOpacity style={s.imagePicker} onPress={pickImage} activeOpacity={0.8}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={s.pickedImage} contentFit="cover" />
        ) : (
          <View style={s.imagePickerEmpty}>
            <Feather name="camera" size={32} color={colors.mutedForeground} />
            <Text style={s.imagePickerText}>Tap to add photo</Text>
            <Text style={s.imagePickerHint}>Show your latest work</Text>
          </View>
        )}
        {imageUri && (
          <TouchableOpacity style={s.changePhoto} onPress={pickImage}>
            <Feather name="camera" size={14} color="#fff" />
            <Text style={s.changePhotoText}>Change</Text>
          </TouchableOpacity>
        )}
      </TouchableOpacity>

      <View style={s.section}>
        <Text style={s.label}>Caption</Text>
        <TextInput
          style={s.captionInput}
          placeholder="Describe your work, skills used, location..."
          placeholderTextColor={colors.mutedForeground}
          value={caption}
          onChangeText={setCaption}
          multiline
          maxLength={300}
          textAlignVertical="top"
        />
        <Text style={s.charCount}>{caption.length}/300</Text>
      </View>

      <View style={s.section}>
        <Text style={s.label}>Category</Text>
        <View style={s.catGrid}>
          {WORK_CATEGORIES.map((cat) => (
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

      <TouchableOpacity
        style={[s.postBtn, !canPost && s.postBtnDisabled]}
        onPress={handlePost}
        disabled={!canPost || createPost.isPending}
        activeOpacity={0.85}
      >
        {createPost.isPending ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <View style={s.postBtnContent}>
            <Feather name="upload" size={18} color="#fff" />
            <Text style={s.postBtnText}>Post Work</Text>
          </View>
        )}
      </TouchableOpacity>
    </KeyboardAwareScrollView>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.background },
    container: { flex: 1, backgroundColor: colors.background },
    center: { alignItems: "center", justifyContent: "center" },
    scrollContent: { paddingHorizontal: 20, gap: 24 },
    title: {
      fontSize: 24,
      fontWeight: "800",
      color: colors.foreground,
      letterSpacing: -0.5,
    },
    imagePicker: {
      height: 220,
      borderRadius: colors.radius,
      overflow: "hidden",
      backgroundColor: colors.secondary,
    },
    imagePickerEmpty: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      borderWidth: 2,
      borderColor: colors.border,
      borderStyle: "dashed",
      borderRadius: colors.radius,
    },
    imagePickerText: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.mutedForeground,
    },
    imagePickerHint: { fontSize: 13, color: colors.mutedForeground },
    pickedImage: { flex: 1 },
    changePhoto: {
      position: "absolute",
      bottom: 10,
      right: 10,
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      backgroundColor: "rgba(0,0,0,0.6)",
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 20,
    },
    changePhotoText: { color: "#fff", fontSize: 12, fontWeight: "600" },
    section: { gap: 10 },
    label: {
      fontSize: 15,
      fontWeight: "700",
      color: colors.foreground,
    },
    captionInput: {
      backgroundColor: colors.secondary,
      borderRadius: colors.radius,
      padding: 14,
      fontSize: 15,
      color: colors.foreground,
      minHeight: 100,
    },
    charCount: { fontSize: 12, color: colors.mutedForeground, textAlign: "right" },
    catGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    catChip: {
      backgroundColor: colors.secondary,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
      borderWidth: 1.5,
      borderColor: "transparent",
    },
    catChipActive: { borderColor: colors.primary, backgroundColor: colors.accent },
    catChipText: {
      fontSize: 13,
      color: colors.mutedForeground,
      fontWeight: "500",
    },
    catChipTextActive: { color: colors.primary, fontWeight: "700" },
    postBtn: {
      backgroundColor: colors.primary,
      borderRadius: colors.radius,
      paddingVertical: 16,
      alignItems: "center",
    },
    postBtnDisabled: { opacity: 0.4 },
    postBtnContent: { flexDirection: "row", alignItems: "center", gap: 8 },
    postBtnText: { fontSize: 17, fontWeight: "700", color: "#fff" },
    lockCard: {
      alignItems: "center",
      gap: 12,
      padding: 32,
      backgroundColor: colors.card,
      borderRadius: 20,
      marginHorizontal: 24,
    },
    lockTitle: { fontSize: 20, fontWeight: "700", color: colors.foreground },
    lockSub: {
      fontSize: 14,
      color: colors.mutedForeground,
      textAlign: "center",
      lineHeight: 20,
    },
    successCard: {
      alignItems: "center",
      gap: 14,
      padding: 40,
    },
    successIcon: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    successTitle: { fontSize: 26, fontWeight: "800", color: colors.foreground },
    successSub: { fontSize: 15, color: colors.mutedForeground },
  });
}
