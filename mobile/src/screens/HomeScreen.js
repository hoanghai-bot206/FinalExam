
import React, { useCallback, useState } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    StatusBar,
    Image,
    RefreshControl,
    ActivityIndicator
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { useAuth } from "../context/AuthContext";
import { COLORS } from "../constants/theme";
import api from "../api/api";

import CustomerMenu from "../components/Customer/CustomerMenu";
import CustomerStatCard from "../components/Customer/CustomerStatCard";

const features = [
    {
        title: "Dịch vụ",
        description: "Khám phá các dịch vụ chăm sóc xe",
        icon: "🚘",
        route: "Services",
    },
    {
        title: "Đặt lịch",
        description: "Đặt lịch chăm sóc xe nhanh chóng",
        icon: "📅",
        route: "Booking",
    },
    {
        title: "Lịch đã đặt",
        description: "Theo dõi lịch hẹn và thanh toán",
        icon: "📋",
        route: "MyBookings",
    },
    {
        title: "Thông tin cá nhân",
        description: "Quản lý tài khoản của bạn",
        icon: "👤",
        route: "Profile",
    },
    {
        title: "Thông báo",
        description: "Xem các thông báo mới nhất",
        icon: "🔔",
        route: "Notifications",
    },
];

export default function HomeScreen({ navigation }) {
    const { user } = useAuth();

    const [avatarUri, setAvatarUri] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // Lấy dữ liệu khách hàng
    const loadData = async () => {
        try {
            const [savedAvatar, response] = await Promise.all([
                AsyncStorage.getItem("avatarUri"),
                api.get("/api/bookings/my")
            ]);

            setAvatarUri(savedAvatar);

            const data = response.data;

            const bookingList = Array.isArray(data)
                ? data
                : data?.bookings || data?.data || [];

            setBookings(Array.isArray(bookingList) ? bookingList : []);

        } catch (error) {
            console.log(
                "Lỗi tải dữ liệu trang chủ:",
                error.response?.data || error.message
            );

            // Vẫn tải avatar nếu API lịch đặt gặp lỗi
            try {
                const savedAvatar = await AsyncStorage.getItem("avatarUri");
                setAvatarUri(savedAvatar);
            } catch (e) {
                console.log("Lỗi tải avatar:", e);
            }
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

    const onRefresh = () => {
        setRefreshing(true);
        loadData();
    };

    const getInitial = () => {
        return user?.name?.trim()?.charAt(0)?.toUpperCase() || "U";
    };

    // Thống kê lịch đặt
    const totalBookings = bookings.length;

    const processingBookings = bookings.filter(
        item => ["pending", "confirmed", "inProgress"].includes(item.status)
    ).length;

    const completedBookings = bookings.filter(
        item => item.status === "completed"
    ).length;

    const totalSpent = bookings
        .filter(item => item.status === "completed")
        .reduce((sum, item) => {
            return sum + Number(item.totalPrice || 0);
        }, 0);

    const formatCurrency = (value) => {
        return Number(value || 0).toLocaleString("vi-VN") + "đ";
    };

    return (
        <View style={styles.container}>
            <StatusBar
                backgroundColor={COLORS.navy}
                barStyle="light-content"
            />

            <ScrollView
                style={styles.scroll}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={[COLORS.orange]}
                    />
                }
            >
                {/* HEADER */}
                <View style={styles.header}>
                    <View style={styles.headerLeft}>
                        <Text style={styles.logo}>AUTO CARE</Text>

                        <Text style={styles.headerSubtitle}>
                            Chăm sóc xe chuyên nghiệp
                        </Text>
                    </View>

                    <TouchableOpacity
                        style={styles.avatar}
                        activeOpacity={0.85}
                        onPress={() => navigation.navigate("Profile")}
                    >
                        {avatarUri ? (
                            <Image
                                source={{ uri: avatarUri }}
                                style={styles.avatarImage}
                            />
                        ) : (
                            <Text style={styles.avatarText}>
                                {getInitial()}
                            </Text>
                        )}
                    </TouchableOpacity>
                </View>

                {/* WELCOME */}
                <View style={styles.welcomeCard}>
                    <View style={styles.welcomeContent}>
                        <Text style={styles.welcomeSmall}>
                            XIN CHÀO,
                        </Text>

                        <Text style={styles.welcomeName}>
                            {user?.name || "Khách hàng"}
                        </Text>

                        <Text style={styles.welcomeDescription}>
                            Chào mừng bạn đến với Auto Care.
                            Hãy để chúng tôi chăm sóc chiếc xe của bạn!
                        </Text>
                    </View>

                    <Text style={styles.welcomeIcon}></Text>
                </View>

                {/* STATISTICS */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>
                        Tổng quan của bạn
                    </Text>

                    <Text style={styles.sectionSubtitle}>
                        Theo dõi hoạt động chăm sóc xe
                    </Text>
                </View>

                {loading ? (
                    <View style={styles.loadingBox}>
                        <ActivityIndicator
                            size="small"
                            color={COLORS.orange}
                        />
                        <Text style={styles.loadingText}>
                            Đang tải dữ liệu...
                        </Text>
                    </View>
                ) : (
                    <View style={styles.statsContainer}>
                        <View style={styles.statsRow}>
                            <CustomerStatCard
                                title="Tổng lịch đặt"
                                value={totalBookings}
                                icon="📋"
                                color={COLORS.navy}
                            />

                            <CustomerStatCard
                                title="Đang xử lý"
                                value={processingBookings}
                                icon="⏳"
                                color={COLORS.warning}
                            />
                        </View>

                        <View style={styles.statsRow}>
                            <CustomerStatCard
                                title="Hoàn thành"
                                value={completedBookings}
                                icon="✅"
                                color={COLORS.success}
                            />

                            <CustomerStatCard
                                title="Đã chi tiêu"
                                value={formatCurrency(totalSpent)}
                                icon="💰"
                                color={COLORS.orange}
                            />
                        </View>
                    </View>
                )}

                {/* SECTION TITLE */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>
                        Dịch vụ của chúng tôi
                    </Text>

                    <Text style={styles.sectionSubtitle}>
                        Lựa chọn chức năng bạn muốn sử dụng
                    </Text>
                </View>

                {/* FEATURE LIST */}
                <View style={styles.featureList}>
                    {features.map((item) => (
                        <TouchableOpacity
                            key={item.route}
                            style={styles.featureCard}
                            activeOpacity={0.8}
                            onPress={() => navigation.navigate(item.route)}
                        >
                            <View style={styles.featureIcon}>
                                <Text style={styles.featureIconText}>
                                    {item.icon}
                                </Text>
                            </View>

                            <View style={styles.featureInfo}>
                                <Text style={styles.featureTitle}>
                                    {item.title}
                                </Text>

                                <Text style={styles.featureDescription}>
                                    {item.description}
                                </Text>
                            </View>

                            <Text style={styles.arrow}>›</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* FOOTER */}
                <View style={styles.footer}>
                    <Text style={styles.footerTitle}>
                        AUTO CARE
                    </Text>

                    <Text style={styles.footerText}>
                        Đồng hành cùng bạn trên mọi hành trình.
                    </Text>
                </View>
            </ScrollView>

            {/* MENU CỐ ĐỊNH PHÍA DƯỚI */}
            <CustomerMenu
                navigation={navigation}
                activeRoute="Home"
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },

    scroll: {
        flex: 1,
    },

    scrollContent: {
        paddingBottom: 25,
    },

    // HEADER
    header: {
        backgroundColor: COLORS.navy,
        paddingHorizontal: 20,
        paddingTop: 18,
        paddingBottom: 25,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottomLeftRadius: 22,
        borderBottomRightRadius: 22,
    },

    headerLeft: {
        flex: 1,
    },

    logo: {
        fontSize: 23,
        fontWeight: "bold",
        color: COLORS.white,
        letterSpacing: 1,
    },

    headerSubtitle: {
        color: "#C6D0DD",
        fontSize: 12,
        marginTop: 4,
    },

    // AVATAR
    avatar: {
        width: 65,
        height: 65,
        borderRadius: 35,
        backgroundColor: COLORS.orange,
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
        borderWidth: 3,
        borderColor: COLORS.white,
    },

    avatarImage: {
        width: "100%",
        height: "100%",
        borderRadius: 35,
    },

    avatarText: {
        fontSize: 27,
        fontWeight: "bold",
        color: COLORS.white,
    },

    // WELCOME
    welcomeCard: {
    backgroundColor: COLORS.orange,
    marginHorizontal: 18,
    marginTop: 12,
    borderRadius: 14,
    padding: 12,
    minHeight: 85,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
},

welcomeContent: {
    flex: 1,
    paddingRight: 6,
},

welcomeSmall: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: "bold",
},

welcomeName: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: "bold",
    marginTop: 2,
},

welcomeDescription: {
    color: COLORS.white,
    fontSize: 11,
    lineHeight: 15,
    marginTop: 3,
},

welcomeIcon: {
    fontSize: 30,
},

    // SECTION
    sectionHeader: {
        marginHorizontal: 18,
        marginTop: 25,
        marginBottom: 13,
    },

    sectionTitle: {
        fontSize: 19,
        fontWeight: "bold",
        color: COLORS.navy,
    },

    sectionSubtitle: {
        color: COLORS.muted,
        fontSize: 12,
        marginTop: 5,
    },

    // STATISTICS
    statsContainer: {
        paddingHorizontal: 18,
        gap: 10,
    },

    statsRow: {
        flexDirection: "row",
        gap: 10,
    },

    loadingBox: {
        height: 100,
        justifyContent: "center",
        alignItems: "center",
    },

    loadingText: {
        color: COLORS.muted,
        fontSize: 12,
        marginTop: 8,
    },

    // FEATURES
    featureList: {
        paddingHorizontal: 18,
    },

    featureCard: {
        backgroundColor: COLORS.white,
        borderRadius: 14,
        padding: 14,
        marginBottom: 11,
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: COLORS.border,
        elevation: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },

    featureIcon: {
        width: 50,
        height: 50,
        borderRadius: 13,
        backgroundColor: "#FFF1E5",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 13,
    },

    featureIconText: {
        fontSize: 24,
    },

    featureInfo: {
        flex: 1,
    },

    featureTitle: {
        fontSize: 15,
        fontWeight: "bold",
        color: COLORS.navy,
    },

    featureDescription: {
        fontSize: 11,
        color: COLORS.muted,
        marginTop: 5,
    },

    arrow: {
        fontSize: 27,
        color: COLORS.orange,
        fontWeight: "bold",
        marginLeft: 8,
    },

    // FOOTER
    footer: {
        alignItems: "center",
        marginTop: 15,
        paddingHorizontal: 20,
    },

    footerTitle: {
        color: COLORS.navy,
        fontSize: 15,
        fontWeight: "bold",
        letterSpacing: 1,
    },

    footerText: {
        color: COLORS.muted,
        fontSize: 12,
        marginTop: 5,
        textAlign: "center",
    },
});
