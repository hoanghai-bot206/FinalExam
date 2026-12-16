
import React, { useCallback, useState } from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    RefreshControl,
    Alert,
    Image
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";
import { COLORS } from "../constants/theme";

export default function ProfileScreen({ navigation }) {
    const { user, logout, refreshProfile } = useAuth();

    const [vehicles, setVehicles] = useState([]);
    const [avatarUri, setAvatarUri] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const loadData = async () => {
        try {
            await refreshProfile();

            // Lấy avatar được lưu trên điện thoại
            const savedAvatar = await AsyncStorage.getItem("avatarUri");
            setAvatarUri(savedAvatar);

            const response = await api.get("/api/vehicles/my");
            setVehicles(response.data.vehicles || []);
        } catch (error) {
            console.log("PROFILE:", error.response?.data || error.message);
            Alert.alert("Lỗi", "Không thể tải dữ liệu hồ sơ hoặc phương tiện.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [])
    );

    const confirmLogout = () => {
        Alert.alert("Đăng xuất", "Bạn có chắc muốn đăng xuất?", [
            { text: "Hủy", style: "cancel" },
            { text: "Đăng xuất", style: "destructive", onPress: logout }
        ]);
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={COLORS.orange} />
                <Text style={styles.muted}>Đang tải thông tin...</Text>
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={{ padding: 16, paddingBottom: 35 }}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={() => {
                        setRefreshing(true);
                        loadData();
                    }}
                    colors={[COLORS.orange]}
                />
            }
        >
            <View style={styles.profileHeader}>

                {/* AVATAR */}
                <TouchableOpacity
                    style={styles.avatar}
                    activeOpacity={0.9}
                    onPress={() => navigation.navigate("EditProfile")}
                >
                    {avatarUri ? (
                        <Image
                            source={{ uri: avatarUri }}
                            style={styles.avatarImage}
                        />
                    ) : (
                        <Text style={styles.avatarText}>
                            {user?.name?.charAt(0)?.toUpperCase() || "U"}
                        </Text>
                    )}
                </TouchableOpacity>

                <Text style={styles.avatarHint}>
                    Nhấn vào ảnh để thay đổi
                </Text>

                <Text style={styles.name}>{user?.name}</Text>
                <Text style={styles.email}>{user?.email}</Text>

                <Text style={styles.role}>KHÁCH HÀNG AUTO CARE</Text>
            </View>

            <View style={styles.card}>
                <Text style={styles.heading}>Thông tin cá nhân</Text>

                <Info label="Họ và tên" value={user?.name} />
                <Info label="Email" value={user?.email} />
                <Info
                    label="Số điện thoại"
                    value={user?.phone || "Chưa cập nhật"}
                />

                <Action
                    title="Chỉnh sửa thông tin"
                    onPress={() => navigation.navigate("EditProfile")}
                />

                <Action
                    title="Đổi mật khẩu"
                    onPress={() => navigation.navigate("ChangePassword")}
                />
            </View>

            <View style={styles.card}>
                <View style={styles.vehicleHeading}>
                    <Text style={styles.heading}>Quản lý phương tiện</Text>
                    <Text style={styles.count}>{vehicles.length} xe</Text>
                </View>

                {vehicles.length === 0 ? (
                    <Text style={styles.empty}>
                        Bạn chưa đăng ký phương tiện nào.
                    </Text>
                ) : (
                    vehicles.map((vehicle) => (
                        <TouchableOpacity
                            key={vehicle._id}
                            style={styles.vehicle}
                            onPress={() =>
                                navigation.navigate("VehicleDetail", {
                                    vehicleId: vehicle._id
                                })
                            }
                        >
                            <Text style={styles.carIcon}>🚘</Text>

                            <View style={{ flex: 1 }}>
                                <Text style={styles.vehicleName}>
                                    {vehicle.brand} {vehicle.model}
                                </Text>

                                <Text style={styles.plate}>
                                    {vehicle.licensePlate}
                                </Text>
                            </View>

                            <Text style={styles.arrow}>›</Text>
                        </TouchableOpacity>
                    ))
                )}

                <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => navigation.navigate("AddVehicle")}
                >
                    <Text style={styles.addText}>+ Thêm phương tiện</Text>
                </TouchableOpacity>
            </View>

            <TouchableOpacity
                style={styles.logoutButton}
                onPress={confirmLogout}
            >
                <Text style={styles.logoutText}>Đăng xuất</Text>
            </TouchableOpacity>

            <Text style={styles.footer}>
                AUTO CARE • Chăm sóc xe chuyên nghiệp
            </Text>
        </ScrollView>
    );
}

function Info({ label, value }) {
    return (
        <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{label}</Text>
            <Text style={styles.infoValue}>
                {value || "Chưa cập nhật"}
            </Text>
        </View>
    );
}

function Action({ title, onPress }) {
    return (
        <TouchableOpacity style={styles.action} onPress={onPress}>
            <Text style={styles.actionText}>{title}</Text>
            <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background
    },
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center"
    },
    muted: {
        color: COLORS.muted,
        marginTop: 10
    },
    profileHeader: {
        backgroundColor: COLORS.navy,
        borderRadius: 18,
        padding: 24,
        alignItems: "center",
        marginBottom: 16
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: COLORS.orange,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 8,
        overflow: "hidden",
        borderWidth: 3,
        borderColor: COLORS.white
    },
    avatarImage: {
        width: "100%",
        height: "100%",
        borderRadius: 50
    },
    avatarText: {
        color: COLORS.white,
        fontSize: 38,
        fontWeight: "bold"
    },
    avatarHint: {
        color: "#CBD5E1",
        fontSize: 11,
        marginBottom: 12
    },
    name: {
        color: COLORS.white,
        fontSize: 21,
        fontWeight: "bold"
    },
    email: {
        color: "#D5DEEA",
        marginTop: 6
    },
    role: {
        color: COLORS.white,
        backgroundColor: COLORS.orange,
        paddingHorizontal: 13,
        paddingVertical: 6,
        borderRadius: 20,
        fontSize: 11,
        marginTop: 12
    },
    card: {
        backgroundColor: COLORS.white,
        borderRadius: 15,
        padding: 17,
        marginBottom: 16
    },
    heading: {
        fontSize: 17,
        fontWeight: "bold",
        color: COLORS.navy,
        flex: 1
    },
    infoRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 13,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border
    },
    infoLabel: {
        color: COLORS.muted,
        fontSize: 13
    },
    infoValue: {
        color: COLORS.text,
        fontSize: 13,
        fontWeight: "600",
        maxWidth: "60%",
        textAlign: "right"
    },
    action: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border
    },
    actionText: {
        color: COLORS.text,
        fontWeight: "600"
    },
    arrow: {
        color: COLORS.muted,
        fontSize: 25
    },
    vehicleHeading: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 12
    },
    count: {
        color: COLORS.orange,
        fontWeight: "bold"
    },
    empty: {
        color: COLORS.muted,
        textAlign: "center",
        padding: 18
    },
    vehicle: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: COLORS.background,
        borderRadius: 12,
        padding: 13,
        marginBottom: 10
    },
    carIcon: {
        fontSize: 27,
        marginRight: 12
    },
    vehicleName: {
        color: COLORS.navy,
        fontWeight: "bold",
        fontSize: 15
    },
    plate: {
        color: COLORS.orange,
        fontWeight: "bold",
        marginTop: 4
    },
    addButton: {
        backgroundColor: COLORS.navy,
        padding: 14,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 8
    },
    addText: {
        color: COLORS.white,
        fontWeight: "bold"
    },
    logoutButton: {
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.danger,
        borderRadius: 12,
        padding: 15,
        alignItems: "center"
    },
    logoutText: {
        color: COLORS.danger,
        fontWeight: "bold"
    },
    footer: {
        textAlign: "center",
        color: COLORS.muted,
        fontSize: 11,
        marginTop: 20
    }
});
