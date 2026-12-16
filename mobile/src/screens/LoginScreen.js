import React, { useState } from "react";

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Image,
    ScrollView
} from "react-native";

import { useAuth } from "../context/AuthContext";
import { COLORS } from "../constants/theme";

export default function LoginScreen({ navigation }) {
    const { login } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleLogin = async () => {
        setError("");

        if (!email.trim() || !password) {
            setError("Vui lòng nhập email và mật khẩu.");
            return;
        }

        try {
            setLoading(true);

            await login(email, password);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Đăng nhập thất bại."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={
                Platform.OS === "ios"
                    ? "padding"
                    : undefined
            }
        >
            <ScrollView
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.logo}>
    <Image
        source={require("../../assets/logo.png")}
        style={styles.logoImage}
        resizeMode="contain"
    />
</View>

                <Text style={styles.brand}>
                    AUTO <Text style={styles.brandOrange}>CARE</Text>
                </Text>

                <Text style={styles.subtitle}>
                    CHĂM SÓC XE CỦA BẠN
                </Text>

                <View style={styles.card}>
                    <Text style={styles.title}>
                        Đăng nhập
                    </Text>

                    <Text style={styles.description}>
                        Chào mừng bạn quay trở lại AutoCare!
                    </Text>

                    <Text style={styles.label}>
                        Email
                    </Text>

                    <TextInput
                        style={styles.input}
                        placeholder="Nhập email của bạn"
                        placeholderTextColor={COLORS.secondary}
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    <Text style={styles.label}>
                        Mật khẩu
                    </Text>

                    <TextInput
                        style={styles.input}
                        placeholder="Nhập mật khẩu"
                        placeholderTextColor={COLORS.secondary}
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                    />

                    {error ? (
                        <Text style={styles.error}>
                            {error}
                        </Text>
                    ) : null}

                    <TouchableOpacity
                        style={[
                            styles.button,
                            loading && styles.disabled
                        ]}
                        onPress={handleLogin}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color={COLORS.white} />
                        ) : (
                            <Text style={styles.buttonText}>
                                ĐĂNG NHẬP
                            </Text>
                        )}
                    </TouchableOpacity>

                    <View style={styles.registerRow}>
                        <Text style={styles.normalText}>
                            Chưa có tài khoản?
                        </Text>

                        <TouchableOpacity
                            onPress={() =>
                                navigation.navigate("Register")
                            }
                        >
                            <Text style={styles.registerText}>
                                {" "}Đăng ký ngay
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <Text style={styles.footer}>
                    AUTO CARE - CUSTOMER PORTAL
                </Text>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background
    },

    content: {
        flexGrow: 1,
        justifyContent: "center",
        padding: 24
    },

    logo: {
    width: 90,
    height: 90,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden"
},

logoImage: {
    width: "100%",
    height: "100%"
},

    brand: {
        fontSize: 28,
        fontWeight: "bold",
        color: COLORS.navy,
        textAlign: "center"
    },

    brandOrange: {
        color: COLORS.orange
    },

    subtitle: {
        textAlign: "center",
        color: COLORS.secondary,
        fontSize: 11,
        letterSpacing: 3,
        marginTop: 7,
        marginBottom: 30
    },

    card: {
        backgroundColor: COLORS.white,
        padding: 23,
        borderRadius: 18,
        elevation: 3
    },

    title: {
        fontSize: 25,
        fontWeight: "bold",
        color: COLORS.navy
    },

    description: {
        color: COLORS.secondary,
        marginTop: 8,
        marginBottom: 24
    },

    label: {
        fontSize: 14,
        fontWeight: "600",
        color: COLORS.text,
        marginBottom: 8
    },

    input: {
        height: 50,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        paddingHorizontal: 14,
        marginBottom: 18,
        color: COLORS.text,
        backgroundColor: COLORS.white
    },

    error: {
        color: COLORS.danger,
        marginBottom: 14
    },

    button: {
        height: 52,
        backgroundColor: COLORS.orange,
        borderRadius: 10,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 5
    },

    disabled: {
        opacity: 0.6
    },

    buttonText: {
        color: COLORS.white,
        fontSize: 15,
        fontWeight: "bold"
    },

    registerRow: {
        flexDirection: "row",
        justifyContent: "center",
        marginTop: 22
    },

    normalText: {
        color: COLORS.secondary
    },

    registerText: {
        color: COLORS.orange,
        fontWeight: "bold"
    },

    footer: {
        textAlign: "center",
        color: COLORS.secondary,
        fontSize: 10,
        letterSpacing: 2,
        marginTop: 25
    }
});