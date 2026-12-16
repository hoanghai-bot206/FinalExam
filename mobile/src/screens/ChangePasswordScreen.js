
import React, { useState } from "react";
import {
    View, Text, TextInput, TouchableOpacity,
    StyleSheet, Alert, ActivityIndicator, ScrollView
} from "react-native";
import api from "../api/api";
import { COLORS } from "../constants/theme";

export default function ChangePasswordScreen({ navigation }) {
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [saving, setSaving] = useState(false);

    const handleChangePassword = async () => {
        if (!currentPassword || !newPassword || !confirmPassword) {
            return Alert.alert("Thông báo", "Vui lòng nhập đầy đủ thông tin.");
        }

        if (newPassword.length < 8) {
            return Alert.alert("Thông báo", "Mật khẩu mới phải có ít nhất 8 ký tự.");
        }

        if (newPassword !== confirmPassword) {
            return Alert.alert("Thông báo", "Xác nhận mật khẩu không khớp.");
        }

        if (currentPassword === newPassword) {
            return Alert.alert("Thông báo", "Mật khẩu mới phải khác mật khẩu hiện tại.");
        }

        try {
            setSaving(true);

            const response = await api.put("/api/users/change-password", {
                currentPassword,
                newPassword,
                confirmPassword
            });

            Alert.alert(
                "Thành công",
                response.data.message || "Đổi mật khẩu thành công.",
                [{ text: "OK", onPress: () => navigation.goBack() }]
            );

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
        } catch (error) {
            Alert.alert(
                "Đổi mật khẩu thất bại",
                error.response?.data?.message || error.message
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Text style={styles.heading}>Đổi mật khẩu</Text>
            <Text style={styles.description}>
                Hãy sử dụng mật khẩu mạnh để bảo vệ tài khoản Auto Care.
            </Text>

            <Text style={styles.label}>Mật khẩu hiện tại</Text>
            <TextInput
                style={styles.input}
                value={currentPassword}
                onChangeText={setCurrentPassword}
                placeholder="Nhập mật khẩu hiện tại"
                secureTextEntry
            />

            <Text style={styles.label}>Mật khẩu mới</Text>
            <TextInput
                style={styles.input}
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="Ít nhất 8 ký tự"
                secureTextEntry
            />

            <Text style={styles.label}>Xác nhận mật khẩu mới</Text>
            <TextInput
                style={styles.input}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Nhập lại mật khẩu mới"
                secureTextEntry
            />

            <TouchableOpacity
                style={styles.button}
                onPress={handleChangePassword}
                disabled={saving}
            >
                {saving
                    ? <ActivityIndicator color={COLORS.white} />
                    : <Text style={styles.buttonText}>Xác nhận đổi mật khẩu</Text>}
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    content: { padding: 20 },
    heading: { fontSize: 23, fontWeight: "bold", color: COLORS.navy },
    description: { color: COLORS.muted, marginTop: 8, marginBottom: 20, lineHeight: 20 },
    label: { color: COLORS.text, fontWeight: "600", marginTop: 15, marginBottom: 8 },
    input: {
        backgroundColor: COLORS.white, borderWidth: 1,
        borderColor: COLORS.border, borderRadius: 10,
        padding: 14, fontSize: 15, color: COLORS.text
    },
    button: {
        backgroundColor: COLORS.orange, borderRadius: 10,
        padding: 15, alignItems: "center", marginTop: 28
    },
    buttonText: { color: COLORS.white, fontWeight: "bold" }
});