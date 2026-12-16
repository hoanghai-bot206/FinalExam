import React, { useState } from "react";
import {
    View, Text, TextInput, TouchableOpacity,
    StyleSheet, ActivityIndicator, KeyboardAvoidingView,
    Platform, ScrollView
} from "react-native";

import { useAuth } from "../context/AuthContext";
import { COLORS } from "../constants/theme";

export default function RegisterScreen({ navigation }) {
    const { register } = useAuth();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleRegister = async () => {
        setError("");

        if (!name.trim() || !email.trim() || !phone.trim() || !password) {
            setError("Vui lòng nhập đầy đủ thông tin.");
            return;
        }

        if (password.length < 6) {
            setError("Mật khẩu phải có ít nhất 6 ký tự.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Mật khẩu xác nhận không khớp.");
            return;
        }

        try {
            setLoading(true);
            await register({ name, email, phone, password });
            navigation.replace("Login");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Đăng ký thất bại."
            );
        } finally {
            setLoading(false);
        }
    };

    const field = (label, value, setter, options = {}) => (
        <>
            <Text style={styles.label}>{label}</Text>
            <TextInput
                style={styles.input}
                placeholder={options.placeholder || label}
                placeholderTextColor={COLORS.muted}
                value={value}
                onChangeText={setter}
                secureTextEntry={options.secure || false}
                keyboardType={options.keyboard || "default"}
                autoCapitalize={options.capitalize || "sentences"}
            />
        </>
    );

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
            <ScrollView contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled">

                <Text style={styles.title}>TẠO TÀI KHOẢN</Text>
                <Text style={styles.subtitle}>Tham gia Auto Care ngay hôm nay</Text>

                <View style={styles.card}>
                    {field("Họ và tên", name, setName)}
                    {field("Email", email, setEmail, {
                        keyboard: "email-address",
                        capitalize: "none"
                    })}
                    {field("Số điện thoại", phone, setPhone, {
                        keyboard: "phone-pad"
                    })}
                    {field("Mật khẩu", password, setPassword, {
                        secure: true
                    })}
                    {field("Xác nhận mật khẩu", confirmPassword, setConfirmPassword, {
                        secure: true
                    })}

                    {!!error && <Text style={styles.error}>{error}</Text>}

                    <TouchableOpacity
                        style={styles.button}
                        onPress={handleRegister}
                        disabled={loading}
                    >
                        {loading
                            ? <ActivityIndicator color={COLORS.white} />
                            : <Text style={styles.buttonText}>ĐĂNG KÝ</Text>
                        }
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        style={styles.back}
                    >
                        <Text style={styles.backText}>Đã có tài khoản? Đăng nhập</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    content: { flexGrow: 1, justifyContent: "center", padding: 22 },
    title: {
        color: COLORS.navy, fontSize: 25, fontWeight: "bold",
        textAlign: "center"
    },
    subtitle: {
        color: COLORS.muted, textAlign: "center",
        marginTop: 8, marginBottom: 25
    },
    card: { backgroundColor: COLORS.white, borderRadius: 18, padding: 20 },
    label: { color: COLORS.text, fontWeight: "600", marginBottom: 7 },
    input: {
        height: 48, borderWidth: 1, borderColor: COLORS.border,
        borderRadius: 9, paddingHorizontal: 13,
        marginBottom: 15, color: COLORS.text
    },
    error: { color: COLORS.danger, marginBottom: 12 },
    button: {
        height: 50, backgroundColor: COLORS.orange,
        borderRadius: 10, justifyContent: "center",
        alignItems: "center", marginTop: 5
    },
    buttonText: { color: COLORS.white, fontWeight: "bold" },
    back: { alignItems: "center", marginTop: 20 },
    backText: { color: COLORS.navy, fontWeight: "600" }
});
