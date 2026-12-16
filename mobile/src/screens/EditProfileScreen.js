
import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ActivityIndicator,
    ScrollView,
    Image
} from "react-native";

import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { useAuth } from "../context/AuthContext";
import { COLORS } from "../constants/theme";

export default function EditProfileScreen({ navigation }) {
    const { user, updateProfile } = useAuth();

    const [name, setName] = useState(user?.name || "");
    const [phone, setPhone] = useState(user?.phone || "");
    const [avatarUri, setAvatarUri] = useState(null);
    const [saving, setSaving] = useState(false);
    const [loadingAvatar, setLoadingAvatar] = useState(true);

    // Lấy avatar đã lưu trên điện thoại
    useEffect(() => {
        const loadAvatar = async () => {
            try {
                const savedAvatar = await AsyncStorage.getItem("avatarUri");
                setAvatarUri(savedAvatar);
            } catch (error) {
                console.log("LOAD AVATAR:", error);
            } finally {
                setLoadingAvatar(false);
            }
        };

        loadAvatar();
    }, []);

    // Chọn ảnh đại diện
    const handleChooseAvatar = async () => {
        try {
            const permission =
                await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (!permission.granted) {
                Alert.alert(
                    "Thông báo",
                    "Vui lòng cấp quyền truy cập thư viện ảnh để chọn avatar."
                );
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ["images"],
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8
            });

            if (!result.canceled && result.assets?.length > 0) {
                setAvatarUri(result.assets[0].uri);
            }
        } catch (error) {
            console.log("CHOOSE AVATAR:", error);
            Alert.alert("Lỗi", "Không thể chọn ảnh đại diện.");
        }
    };

    // Xóa avatar
    const handleRemoveAvatar = () => {
        Alert.alert(
            "Xóa ảnh đại diện",
            "Bạn có chắc muốn xóa ảnh đại diện hiện tại?",
            [
                {
                    text: "Hủy",
                    style: "cancel"
                },
                {
                    text: "Xóa",
                    style: "destructive",
                    onPress: () => setAvatarUri(null)
                }
            ]
        );
    };

    // Lưu thông tin
    const handleSave = async () => {
        if (!name.trim()) {
            return Alert.alert("Thông báo", "Vui lòng nhập họ tên.");
        }

        if (!/^\d{10,11}$/.test(phone.trim())) {
            return Alert.alert(
                "Thông báo",
                "Số điện thoại phải gồm 10–11 chữ số."
            );
        }

        try {
            setSaving(true);

            // Lưu avatar cục bộ, không gửi lên Backend
            if (avatarUri) {
                await AsyncStorage.setItem("avatarUri", avatarUri);
            } else {
                await AsyncStorage.removeItem("avatarUri");
            }

            // Chỉ cập nhật thông tin cá nhân lên Backend
            await updateProfile({
                name: name.trim(),
                phone: phone.trim()
            });

            Alert.alert(
                "Thành công",
                "Thông tin cá nhân và ảnh đại diện đã được cập nhật.",
                [
                    {
                        text: "OK",
                        onPress: () => navigation.goBack()
                    }
                ]
            );
        } catch (error) {
            console.log("UPDATE PROFILE:", error);
            Alert.alert(
                "Cập nhật thất bại",
                error.response?.data?.message || error.message
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
        >
            <Text style={styles.heading}>
                Chỉnh sửa thông tin
            </Text>

            {/* AVATAR */}
            <View style={styles.avatarSection}>
                <TouchableOpacity
                    style={styles.avatar}
                    activeOpacity={0.85}
                    onPress={handleChooseAvatar}
                    disabled={loadingAvatar}
                >
                    {loadingAvatar ? (
                        <ActivityIndicator color={COLORS.white} />
                    ) : avatarUri ? (
                        <Image
                            source={{ uri: avatarUri }}
                            style={styles.avatarImage}
                        />
                    ) : (
                        <Text style={styles.avatarText}>
                            {user?.name?.charAt(0)?.toUpperCase() || "U"}
                        </Text>
                    )}

                    <View style={styles.cameraBadge}>
                        <Text style={styles.cameraText}>📷</Text>
                    </View>
                </TouchableOpacity>

                <Text style={styles.avatarTitle}>
                    Ảnh đại diện
                </Text>

                <Text style={styles.avatarDescription}>
                    Chọn ảnh từ thư viện điện thoại
                </Text>

                <View style={styles.avatarActions}>
                    <TouchableOpacity
                        style={styles.chooseButton}
                        onPress={handleChooseAvatar}
                    >
                        <Text style={styles.chooseButtonText}>
                            Chọn ảnh
                        </Text>
                    </TouchableOpacity>

                    {avatarUri && (
                        <TouchableOpacity
                            style={styles.removeButton}
                            onPress={handleRemoveAvatar}
                        >
                            <Text style={styles.removeButtonText}>
                                Xóa ảnh
                            </Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* HỌ TÊN */}
            <Text style={styles.label}>Họ và tên</Text>

            <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Nhập họ và tên"
                placeholderTextColor={COLORS.muted}
            />

            {/* EMAIL */}
            <Text style={styles.label}>Email</Text>

            <TextInput
                style={[styles.input, styles.disabled]}
                value={user?.email || ""}
                editable={false}
            />

            <Text style={styles.note}>
                Email không thể chỉnh sửa tại đây.
            </Text>

            {/* SỐ ĐIỆN THOẠI */}
            <Text style={styles.label}>Số điện thoại</Text>

            <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                placeholder="Nhập số điện thoại"
                placeholderTextColor={COLORS.muted}
                keyboardType="phone-pad"
                maxLength={11}
            />

            {/* NÚT LƯU */}
            <TouchableOpacity
                style={[
                    styles.button,
                    saving && styles.buttonDisabled
                ]}
                onPress={handleSave}
                disabled={saving}
                activeOpacity={0.85}
            >
                {saving ? (
                    <ActivityIndicator color={COLORS.white} />
                ) : (
                    <Text style={styles.buttonText}>
                        Lưu thay đổi
                    </Text>
                )}
            </TouchableOpacity>

            <Text style={styles.footer}>
                AUTO CARE • Chăm sóc xe chuyên nghiệp
            </Text>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background
    },

    content: {
        padding: 20,
        paddingBottom: 35
    },

    heading: {
        fontSize: 22,
        fontWeight: "bold",
        color: COLORS.navy,
        marginBottom: 24
    },

    avatarSection: {
        backgroundColor: COLORS.white,
        borderRadius: 16,
        padding: 22,
        alignItems: "center",
        marginBottom: 15,
        elevation: 2
    },

    avatar: {
        width: 115,
        height: 115,
        borderRadius: 60,
        backgroundColor: COLORS.orange,
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
        borderWidth: 3,
        borderColor: "#FFF1E6"
    },

    avatarImage: {
        width: "100%",
        height: "100%",
        borderRadius: 60
    },

    avatarText: {
        color: COLORS.white,
        fontSize: 42,
        fontWeight: "bold"
    },

    cameraBadge: {
        position: "absolute",
        right: 0,
        bottom: 0,
        width: 34,
        height: 34,
        borderRadius: 18,
        backgroundColor: COLORS.navy,
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 2,
        borderColor: COLORS.white
    },

    cameraText: {
        fontSize: 16
    },

    avatarTitle: {
        color: COLORS.navy,
        fontSize: 16,
        fontWeight: "bold",
        marginTop: 14
    },

    avatarDescription: {
        color: COLORS.muted,
        fontSize: 12,
        marginTop: 5
    },

    avatarActions: {
        flexDirection: "row",
        gap: 10,
        marginTop: 15
    },

    chooseButton: {
        backgroundColor: COLORS.orange,
        paddingHorizontal: 22,
        paddingVertical: 10,
        borderRadius: 9
    },

    chooseButtonText: {
        color: COLORS.white,
        fontWeight: "bold"
    },

    removeButton: {
        backgroundColor: "#FEE2E2",
        paddingHorizontal: 22,
        paddingVertical: 10,
        borderRadius: 9
    },

    removeButtonText: {
        color: COLORS.danger,
        fontWeight: "bold"
    },

    label: {
        color: COLORS.text,
        fontWeight: "600",
        marginBottom: 8,
        marginTop: 14
    },

    input: {
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 13,
        color: COLORS.text,
        fontSize: 15
    },

    disabled: {
        backgroundColor: "#E9EDF2",
        color: COLORS.muted
    },

    note: {
        color: COLORS.muted,
        fontSize: 12,
        marginTop: 6
    },

    button: {
        backgroundColor: COLORS.orange,
        borderRadius: 10,
        padding: 15,
        alignItems: "center",
        marginTop: 28
    },

    buttonDisabled: {
        opacity: 0.7
    },

    buttonText: {
        color: COLORS.white,
        fontWeight: "bold",
        fontSize: 15
    },

    footer: {
        textAlign: "center",
        color: COLORS.muted,
        fontSize: 11,
        marginTop: 25
    }
});
