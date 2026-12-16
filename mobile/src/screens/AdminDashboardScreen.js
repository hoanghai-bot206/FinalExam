
import React, { useCallback, useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    RefreshControl,
    TouchableOpacity,
    ActivityIndicator,
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";

import api from "../api/api";
import { COLORS } from "../constants/theme";

import AdminStatCard from "../components/admin/AdminStatCard";
import AdminMenu from "../components/admin/AdminMenu";

const STATUS_CONFIG = [
    { key: "pending", label: "Chờ xác nhận", color: "#F59E0B" },
    { key: "confirmed", label: "Đã xác nhận", color: "#3B82F6" },
    { key: "inProgress", label: "Đang thực hiện", color: "#8B5CF6" },
    { key: "completed", label: "Hoàn thành", color: "#16A34A" },
    { key: "cancelled", label: "Đã hủy", color: "#DC2626" },
];

const MONTHS = [
    "T1", "T2", "T3", "T4", "T5", "T6",
    "T7", "T8", "T9", "T10", "T11", "T12",
];

export default function AdminDashboardScreen({ navigation }) {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const fetchDashboard = async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            // GET /api/dashboard/stats
            // Quyền: Admin Token
            const response = await api.get("/api/dashboard/stats");

            const dashboardData = response.data?.stats;

            if (!dashboardData) {
                throw new Error("Backend không trả về dữ liệu thống kê.");
            }

            setStats(dashboardData);
        } catch (err) {
            console.log(
                "Dashboard error:",
                err.response?.data || err.message
            );

            setError(
                err.response?.data?.message ||
                err.message ||
                "Không thể tải dữ liệu Dashboard."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchDashboard();
        }, [])
    );

    const formatMoney = (value) => {
        return `${Number(value || 0).toLocaleString("vi-VN")} đ`;
    };

    const formatDate = (value) => {
        if (!value) return "Chưa có ngày";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return String(value);
        }

        return date.toLocaleDateString("vi-VN");
    };

    const getMonthlyRevenue = () => {
        const monthlyData = stats?.monthlyRevenue || [];

        return MONTHS.map((month, index) => {
            const found = monthlyData.find(
                (item) => Number(item.month) === index + 1
            );

            return {
                month,
                revenue: Number(found?.revenue || 0),
            };
        });
    };

    const renderRevenueChart = () => {
        const data = getMonthlyRevenue();

        const maxRevenue = Math.max(
            ...data.map((item) => item.revenue),
            1
        );

        return (
            <View style={styles.card}>
                <View style={styles.sectionHeader}>
                    <View>
                        <Text style={styles.sectionTitle}>
                            Doanh thu theo tháng
                        </Text>

                        <Text style={styles.sectionSubtitle}>
                            Năm {new Date().getFullYear()}
                        </Text>
                    </View>

                    <Text style={styles.chartIcon}>📈</Text>
                </View>

                <View style={styles.chart}>
                    {data.map((item, index) => {
                        const height =
                            item.revenue > 0
                                ? Math.max(
                                    (item.revenue / maxRevenue) * 125,
                                    5
                                )
                                : 3;

                        return (
                            <View
                                key={index}
                                style={styles.chartColumn}
                            >
                                <View style={styles.barContainer}>
                                    <View
                                        style={[
                                            styles.bar,
                                            {
                                                height,
                                                backgroundColor:
                                                    item.revenue > 0
                                                        ? COLORS.orange
                                                        : COLORS.border,
                                            },
                                        ]}
                                    />
                                </View>

                                <Text style={styles.monthLabel}>
                                    {item.month}
                                </Text>
                            </View>
                        );
                    })}
                </View>

                <Text style={styles.chartNote}>
                    Đơn vị: VNĐ
                </Text>
            </View>
        );
    };

    const renderBookingStatuses = () => {
        const statuses = stats?.bookingStatuses || {};

        const total = STATUS_CONFIG.reduce(
            (sum, item) =>
                sum + Number(statuses[item.key] || 0),
            0
        );

        return (
            <View style={styles.card}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>
                        Trạng thái đặt lịch
                    </Text>

                    <Text style={styles.totalBadge}>
                        {total} lịch
                    </Text>
                </View>

                {STATUS_CONFIG.map((item) => {
                    const count = Number(statuses[item.key] || 0);

                    const percent =
                        total > 0 ? (count / total) * 100 : 0;

                    return (
                        <View
                            key={item.key}
                            style={styles.statusItem}
                        >
                            <View style={styles.statusTop}>
                                <View style={styles.statusName}>
                                    <View
                                        style={[
                                            styles.statusDot,
                                            { backgroundColor: item.color },
                                        ]}
                                    />

                                    <Text style={styles.statusLabel}>
                                        {item.label}
                                    </Text>
                                </View>

                                <Text style={styles.statusCount}>
                                    {count}
                                </Text>
                            </View>

                            <View style={styles.progressBackground}>
                                <View
                                    style={[
                                        styles.progressBar,
                                        {
                                            width: `${percent}%`,
                                            backgroundColor: item.color,
                                        },
                                    ]}
                                />
                            </View>
                        </View>
                    );
                })}
            </View>
        );
    };

    const renderRecentBookings = () => {
        const bookings = stats?.recentBookings || [];

        return (
            <View style={styles.card}>
                <View style={styles.sectionHeader}>
                    <View>
                        <Text style={styles.sectionTitle}>
                            Lịch đặt gần đây
                        </Text>

                        <Text style={styles.sectionSubtitle}>
                            5 lịch đặt mới nhất
                        </Text>
                    </View>

                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => {
                            const routes =
                                navigation?.getState()?.routeNames || [];

                            if (routes.includes("ManageBookings")) {
                                navigation.navigate("ManageBookings");
                            } else {
                                navigation.navigate("ManageBookings");
                            }
                        }}
                    >
                        <Text style={styles.seeAll}>
                            Xem tất cả →
                        </Text>
                    </TouchableOpacity>
                </View>

                {bookings.length === 0 ? (
                    <Text style={styles.emptyText}>
                        Chưa có lịch đặt nào.
                    </Text>
                ) : (
                    bookings.map((booking, index) => {
                        const status =
                            STATUS_CONFIG.find(
                                (item) => item.key === booking.status
                            ) || {
                                label: booking.status || "Không xác định",
                                color: COLORS.muted,
                            };

                        return (
                            <View
                                key={booking._id || index}
                                style={styles.bookingItem}
                            >
                                <View style={styles.bookingIcon}>
                                    <Text style={{ fontSize: 20 }}>
                                        🚘
                                    </Text>
                                </View>

                                <View style={styles.bookingInfo}>
                                    <Text style={styles.customerName}>
                                        {booking.user?.name || "Khách hàng"}
                                    </Text>

                                    <Text style={styles.bookingService}>
                                        {booking.service?.name || "Dịch vụ"}
                                    </Text>

                                    <Text style={styles.bookingDate}>
                                        {formatDate(booking.bookingDate)}
                                        {booking.bookingTime
                                            ? ` • ${booking.bookingTime}`
                                            : ""}
                                    </Text>

                                    <Text style={styles.bookingPrice}>
                                        {formatMoney(
                                            booking.totalPrice ??
                                            booking.service?.price
                                        )}
                                    </Text>
                                </View>

                                <View
                                    style={[
                                        styles.statusBadge,
                                        {
                                            backgroundColor:
                                                `${status.color}18`,
                                        },
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.statusBadgeText,
                                            { color: status.color },
                                        ]}
                                    >
                                        {status.label}
                                    </Text>
                                </View>
                            </View>
                        );
                    })
                )}
            </View>
        );
    };

    // LOADING
    if (loading && !stats) {
        return (
            <View style={styles.center}>
                <ActivityIndicator
                    size="large"
                    color={COLORS.orange}
                />

                <Text style={styles.loadingText}>
                    Đang tải Dashboard...
                </Text>
            </View>
        );
    }

    // ERROR
    if (error && !stats) {
        return (
            <View style={styles.screen}>
                <View style={styles.centerContent}>
                    <Text style={styles.errorIcon}>⚠️</Text>

                    <Text style={styles.errorTitle}>
                        Không thể tải dữ liệu
                    </Text>

                    <Text style={styles.errorText}>
                        {error}
                    </Text>

                    <TouchableOpacity
                        style={styles.retryButton}
                        onPress={() => fetchDashboard()}
                    >
                        <Text style={styles.retryText}>
                            Thử lại
                        </Text>
                    </TouchableOpacity>
                </View>

                <AdminMenu
                    navigation={navigation}
                    activeRoute="AdminDashboard"
                />
            </View>
        );
    }

    return (
        <View style={styles.screen}>
            {/* DASHBOARD CONTENT */}
            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => fetchDashboard(true)}
                        colors={[COLORS.orange]}
                    />
                }
            >
                {/* WELCOME */}
                <View style={styles.welcomeCard}>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.welcomeSmall}>
                            XIN CHÀO QUẢN TRỊ VIÊN
                        </Text>

                        <Text style={styles.welcomeTitle}>
                            AUTO CARE ADMIN
                        </Text>

                        <Text style={styles.welcomeDescription}>
                            Quản lý hệ thống chăm sóc xe của bạn.
                        </Text>
                    </View>

                    <Text style={styles.welcomeIcon}>
                        🚘
                    </Text>
                </View>

                {/* STATISTICS */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        Tổng quan hệ thống
                    </Text>

                    <View style={styles.statGrid}>
                        <AdminStatCard
                            title="Tổng đặt lịch"
                            value={stats?.totalBookings || 0}
                            icon="📅"
                            description="Tất cả lịch đặt"
                            color="#3B82F6"
                        />

                        <AdminStatCard
                            title="Khách hàng"
                            value={stats?.totalCustomers || 0}
                            icon="👥"
                            description="Tài khoản khách"
                            color="#16A34A"
                        />
                    </View>

                    <View style={styles.statGrid}>
                        <AdminStatCard
                            title="Dịch vụ"
                            value={stats?.totalServices || 0}
                            icon="🚘"
                            description="Dịch vụ đang hoạt động"
                            color={COLORS.orange}
                        />

                        <AdminStatCard
                            title="Doanh thu"
                            value={formatMoney(stats?.totalRevenue)}
                            icon="💰"
                            description="Thanh toán thành công"
                            color="#8B5CF6"
                        />
                    </View>
                </View>

                {/* REVENUE */}
                {renderRevenueChart()}

                {/* BOOKING STATUS */}
                {renderBookingStatuses()}

                {/* RECENT BOOKINGS */}
                {renderRecentBookings()}

                <Text style={styles.footer}>
                    AUTO CARE ADMIN • MANAGEMENT SYSTEM
                </Text>
            </ScrollView>

            {/* FIXED BOTTOM MENU */}
            <AdminMenu
                navigation={navigation}
                activeRoute="AdminDashboard"
            />
        </View>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: COLORS.background,
    },

    scroll: {
        flex: 1,
    },

    scrollContent: {
        paddingBottom: 20,
    },

    center: {
        flex: 1,
        backgroundColor: COLORS.background,
        justifyContent: "center",
        alignItems: "center",
        padding: 25,
    },

    centerContent: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 25,
    },

    loadingText: {
        marginTop: 12,
        color: COLORS.muted,
        fontSize: 13,
    },

    errorIcon: {
        fontSize: 42,
        marginBottom: 12,
    },

    errorTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: COLORS.navy,
    },

    errorText: {
        fontSize: 13,
        color: COLORS.muted,
        textAlign: "center",
        marginTop: 8,
    },

    retryButton: {
        backgroundColor: COLORS.orange,
        paddingHorizontal: 30,
        paddingVertical: 12,
        borderRadius: 10,
        marginTop: 18,
    },

    retryText: {
        color: COLORS.white,
        fontWeight: "bold",
    },

    welcomeCard: {
        margin: 16,
        marginBottom: 4,
        padding: 18,
        backgroundColor: COLORS.navy,
        borderRadius: 17,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },

    welcomeSmall: {
        color: "#FFD6B3",
        fontSize: 10,
        fontWeight: "bold",
        letterSpacing: 1,
    },

    welcomeTitle: {
        color: COLORS.white,
        fontSize: 21,
        fontWeight: "bold",
        marginTop: 7,
    },

    welcomeDescription: {
        color: "#D8E0EA",
        fontSize: 12,
        marginTop: 6,
    },

    welcomeIcon: {
        fontSize: 43,
        marginLeft: 8,
    },

    section: {
        marginHorizontal: 16,
        marginTop: 20,
    },

    sectionTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: COLORS.navy,
    },

    statGrid: {
        flexDirection: "row",
        gap: 12,
        marginTop: 12,
    },

    card: {
        backgroundColor: COLORS.white,
        marginHorizontal: 16,
        marginTop: 16,
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: COLORS.border,
        elevation: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 5,
    },

    sectionHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 15,
    },

    sectionSubtitle: {
        fontSize: 11,
        color: COLORS.muted,
        marginTop: 4,
    },

    chartIcon: {
        fontSize: 24,
    },

    chart: {
        height: 155,
        flexDirection: "row",
        alignItems: "flex-end",
        justifyContent: "space-between",
        paddingTop: 10,
    },

    chartColumn: {
        flex: 1,
        alignItems: "center",
    },

    barContainer: {
        height: 125,
        width: "65%",
        justifyContent: "flex-end",
        alignItems: "center",
    },

    bar: {
        width: "100%",
        borderRadius: 5,
        minHeight: 3,
    },

    monthLabel: {
        fontSize: 9,
        color: COLORS.muted,
        marginTop: 7,
    },

    chartNote: {
        fontSize: 10,
        color: COLORS.muted,
        marginTop: 8,
    },

    totalBadge: {
        backgroundColor: "#FFF2E8",
        color: COLORS.orange,
        fontSize: 11,
        fontWeight: "bold",
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
    },

    statusItem: {
        marginBottom: 15,
    },

    statusTop: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 7,
    },

    statusName: {
        flexDirection: "row",
        alignItems: "center",
    },

    statusDot: {
        width: 9,
        height: 9,
        borderRadius: 5,
        marginRight: 8,
    },

    statusLabel: {
        fontSize: 12,
        color: COLORS.text,
    },

    statusCount: {
        fontSize: 12,
        fontWeight: "bold",
        color: COLORS.navy,
    },

    progressBackground: {
        height: 7,
        borderRadius: 10,
        backgroundColor: COLORS.background,
        overflow: "hidden",
    },

    progressBar: {
        height: 7,
        borderRadius: 10,
    },

    seeAll: {
        fontSize: 11,
        color: COLORS.orange,
        fontWeight: "bold",
    },

    emptyText: {
        color: COLORS.muted,
        fontSize: 12,
        textAlign: "center",
        paddingVertical: 20,
    },

    bookingItem: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 13,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },

    bookingIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: "#FFF2E8",
        justifyContent: "center",
        alignItems: "center",
    },

    bookingInfo: {
        flex: 1,
        marginLeft: 10,
    },

    customerName: {
        fontSize: 13,
        fontWeight: "bold",
        color: COLORS.navy,
    },

    bookingService: {
        fontSize: 11,
        color: COLORS.text,
        marginTop: 3,
    },

    bookingDate: {
        fontSize: 10,
        color: COLORS.muted,
        marginTop: 3,
    },

    bookingPrice: {
        fontSize: 11,
        fontWeight: "bold",
        color: COLORS.orange,
        marginTop: 4,
    },

    statusBadge: {
        paddingHorizontal: 7,
        paddingVertical: 6,
        borderRadius: 7,
        marginLeft: 5,
    },

    statusBadgeText: {
        fontSize: 9,
        fontWeight: "bold",
    },

    footer: {
        textAlign: "center",
        color: COLORS.muted,
        fontSize: 10,
        marginTop: 20,
        marginBottom: 15,
        letterSpacing: 1,
    },
});
