
import React, { useCallback, useMemo, useState } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    StatusBar,
    ActivityIndicator,
    Alert,
    RefreshControl,
    TextInput,
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";
import api from "../../api/api";
import { COLORS } from "../../constants/theme";
import AdminMenu from "../../components/admin/AdminMenu";

const FILTERS = [
    { key: "all", label: "Tất cả" },
    { key: "unread", label: "Chưa đọc" },
    { key: "read", label: "Đã đọc" },
];

const TYPE_CONFIG = {
    booking: { label: "Đặt lịch", icon: "📅", color: "#2563EB" },
    payment: { label: "Thanh toán", icon: "💳", color: "#16A34A" },
    review: { label: "Đánh giá", icon: "⭐", color: "#D97706" },
    service: { label: "Dịch vụ", icon: "🔧", color: "#7C3AED" },
    user: { label: "Người dùng", icon: "👤", color: "#0891B2" },
    system: { label: "Hệ thống", icon: "⚙️", color: "#64748B" },
};

export default function ManageNotifications() {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [processing, setProcessing] = useState(false);

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");

    // ==============================
    // LẤY DANH SÁCH THÔNG BÁO
    // Admin Token
    // GET /api/notifications
    // ==============================
    const fetchNotifications = useCallback(async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            const response = await api.get("/api/notifications");

            const data = response?.data;

            const list = Array.isArray(data)
                ? data
                : data?.notifications || data?.data?.notifications || [];

            setNotifications(list);

            const count = data?.unreadCount ??
                data?.data?.unreadCount ??
                list.filter(item => !item.isRead).length;

            setUnreadCount(count);
        } catch (error) {
            console.log(
                "FETCH NOTIFICATIONS ERROR:",
                error?.response?.data || error.message
            );

            Alert.alert(
                "Lỗi",
                error?.response?.data?.message ||
                "Không thể tải danh sách thông báo."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            fetchNotifications();
        }, [fetchNotifications])
    );

    // ==============================
    // LỌC THÔNG BÁO
    // ==============================
    const filteredNotifications = useMemo(() => {
        let result = [...notifications];

        if (filter === "unread") {
            result = result.filter(item => !item.isRead);
        } else if (filter === "read") {
            result = result.filter(item => item.isRead);
        }

        const keyword = search.trim().toLowerCase();

        if (keyword) {
            result = result.filter(item => {
                const content = [
                    item.title,
                    item.message,
                    item.type,
                ].filter(Boolean).join(" ").toLowerCase();

                return content.includes(keyword);
            });
        }

        return result;
    }, [notifications, filter, search]);

    // ==============================
    // ĐÁNH DẤU MỘT THÔNG BÁO
    // Admin Token
    // PUT /api/notifications/:id/read
    // ==============================
    const markAsRead = async (item) => {
        if (item.isRead || processing) return;

        try {
            setProcessing(true);

            await api.put(`/api/notifications/${item._id}/read`);

            setNotifications(previous =>
                previous.map(notification =>
                    notification._id === item._id
                        ? { ...notification, isRead: true }
                        : notification
                )
            );

            setUnreadCount(previous => Math.max(0, previous - 1));
        } catch (error) {
            Alert.alert(
                "Lỗi",
                error?.response?.data?.message ||
                "Không thể cập nhật thông báo."
            );
        } finally {
            setProcessing(false);
        }
    };

    // ==============================
    // ĐÁNH DẤU TẤT CẢ ĐÃ ĐỌC
    // Admin Token
    // PUT /api/notifications/read-all
    // ==============================
    const markAllAsRead = () => {
        if (unreadCount === 0 || processing) return;

        Alert.alert(
            "Xác nhận",
            "Bạn muốn đánh dấu tất cả thông báo là đã đọc?",
            [
                { text: "Hủy", style: "cancel" },
                {
                    text: "Đồng ý",
                    onPress: async () => {
                        try {
                            setProcessing(true);

                            await api.put("/api/notifications/read-all");

                            setNotifications(previous =>
                                previous.map(item => ({
                                    ...item,
                                    isRead: true,
                                }))
                            );

                            setUnreadCount(0);
                        } catch (error) {
                            Alert.alert(
                                "Lỗi",
                                error?.response?.data?.message ||
                                "Không thể cập nhật thông báo."
                            );
                        } finally {
                            setProcessing(false);
                        }
                    },
                },
            ]
        );
    };

    // ==============================
    // XÓA MỘT THÔNG BÁO
    // Admin Token
    // DELETE /api/notifications/:id
    // ==============================
    const deleteNotification = (item) => {
        Alert.alert(
            "Xóa thông báo",
            "Bạn có chắc muốn xóa thông báo này?",
            [
                { text: "Hủy", style: "cancel" },
                {
                    text: "Xóa",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            setProcessing(true);

                            await api.delete(
                                `/api/notifications/${item._id}`
                            );

                            setNotifications(previous =>
                                previous.filter(
                                    notification =>
                                        notification._id !== item._id
                                )
                            );

                            if (!item.isRead) {
                                setUnreadCount(previous =>
                                    Math.max(0, previous - 1)
                                );
                            }
                        } catch (error) {
                            Alert.alert(
                                "Lỗi",
                                error?.response?.data?.message ||
                                "Không thể xóa thông báo."
                            );
                        } finally {
                            setProcessing(false);
                        }
                    },
                },
            ]
        );
    };

    // ==============================
    // XÓA TẤT CẢ THÔNG BÁO
    // Admin Token
    // DELETE /api/notifications
    // ==============================
    const deleteAllNotifications = () => {
        if (notifications.length === 0 || processing) return;

        Alert.alert(
            "Xóa tất cả",
            "Bạn có chắc muốn xóa toàn bộ thông báo?",
            [
                { text: "Hủy", style: "cancel" },
                {
                    text: "Xóa tất cả",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            setProcessing(true);

                            await api.delete("/api/notifications");

                            setNotifications([]);
                            setUnreadCount(0);
                        } catch (error) {
                            Alert.alert(
                                "Lỗi",
                                error?.response?.data?.message ||
                                "Không thể xóa thông báo."
                            );
                        } finally {
                            setProcessing(false);
                        }
                    },
                },
            ]
        );
    };

    // ==============================
    // ĐỊNH DẠNG NGÀY
    // ==============================
    const formatDate = (date) => {
        if (!date) return "Không rõ thời gian";

        const value = new Date(date);

        if (Number.isNaN(value.getTime())) {
            return "Không rõ thời gian";
        }

        return value.toLocaleString("vi-VN", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    // ==============================
    // THẺ THÔNG BÁO
    // ==============================
    const renderNotification = (item) => {
        const config = TYPE_CONFIG[item.type] || TYPE_CONFIG.system;

        return (
            <View
                key={item._id}
                style={[
                    styles.notificationCard,
                    !item.isRead && styles.unreadCard,
                ]}
            >
                <View style={styles.cardTop}>
                    <View
                        style={[
                            styles.typeIcon,
                            { backgroundColor: `${config.color}18` },
                        ]}
                    >
                        <Text style={styles.typeEmoji}>
                            {config.icon}
                        </Text>
                    </View>

                    <View style={styles.cardContent}>
                        <View style={styles.titleRow}>
                            <Text style={styles.notificationTitle}>
                                {item.title || "Thông báo"}
                            </Text>

                            {!item.isRead && (
                                <View style={styles.unreadDot} />
                            )}
                        </View>

                        <Text style={styles.notificationType}>
                            {config.label}
                        </Text>
                    </View>
                </View>

                <Text style={styles.message}>
                    {item.message || "Không có nội dung."}
                </Text>

                <Text style={styles.date}>
                    {formatDate(item.createdAt)}
                </Text>

                <View style={styles.cardActions}>
                    {!item.isRead && (
                        <TouchableOpacity
                            style={styles.readButton}
                            onPress={() => markAsRead(item)}
                            disabled={processing}
                        >
                            <Text style={styles.readButtonText}>
                                ✓ Đánh dấu đã đọc
                            </Text>
                        </TouchableOpacity>
                    )}

                    {item.isRead && (
                        <View style={styles.readLabel}>
                            <Text style={styles.readLabelText}>
                                ✓ Đã đọc
                            </Text>
                        </View>
                    )}

                    <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={() => deleteNotification(item)}
                        disabled={processing}
                    >
                        <Text style={styles.deleteButtonText}>
                            Xóa
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar
                backgroundColor={COLORS.primary || "#14263D"}
                barStyle="light-content"
            />

            <View style={styles.header}>
                <Text style={styles.headerTitle}>
                    Quản lý thông báo
                </Text>

                <Text style={styles.headerSubtitle}>
                    Theo dõi thông báo hệ thống Auto Care
                </Text>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => fetchNotifications(true)}
                        colors={["#FF851B"]}
                    />
                }
                contentContainerStyle={styles.scrollContent}
            >
                {/* THỐNG KÊ */}
                <View style={styles.statsRow}>
                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>
                            {notifications.length}
                        </Text>
                        <Text style={styles.statLabel}>
                            Tổng thông báo
                        </Text>
                    </View>

                    <View style={styles.statCard}>
                        <Text style={[styles.statNumber, { color: "#EA580C" }]}>
                            {unreadCount}
                        </Text>
                        <Text style={styles.statLabel}>
                            Chưa đọc
                        </Text>
                    </View>

                    <View style={styles.statCard}>
                        <Text style={[styles.statNumber, { color: "#16A34A" }]}>
                            {notifications.length - unreadCount}
                        </Text>
                        <Text style={styles.statLabel}>
                            Đã đọc
                        </Text>
                    </View>
                </View>

                {/* THAO TÁC */}
                <View style={styles.actionRow}>
                    <TouchableOpacity
                        style={styles.markAllButton}
                        onPress={markAllAsRead}
                        disabled={processing || unreadCount === 0}
                    >
                        <Text style={styles.markAllText}>
                            ✓ Đọc tất cả
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.deleteAllButton}
                        onPress={deleteAllNotifications}
                        disabled={processing || notifications.length === 0}
                    >
                        <Text style={styles.deleteAllText}>
                            Xóa tất cả
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* TÌM KIẾM */}
                <View style={styles.searchBox}>
                    <Text style={styles.searchIcon}>⌕</Text>

                    <TextInput
                        style={styles.searchInput}
                        placeholder="Tìm theo tiêu đề, nội dung..."
                        placeholderTextColor="#94A3B8"
                        value={search}
                        onChangeText={setSearch}
                    />

                    {search.length > 0 && (
                        <TouchableOpacity onPress={() => setSearch("")}>
                            <Text style={styles.clearSearch}>✕</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* BỘ LỌC */}
                <View style={styles.filterRow}>
                    {FILTERS.map(item => (
                        <TouchableOpacity
                            key={item.key}
                            style={[
                                styles.filterButton,
                                filter === item.key &&
                                styles.activeFilter,
                            ]}
                            onPress={() => setFilter(item.key)}
                        >
                            <Text
                                style={[
                                    styles.filterText,
                                    filter === item.key &&
                                    styles.activeFilterText,
                                ]}
                            >
                                {item.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>
                        Danh sách thông báo
                    </Text>

                    <Text style={styles.resultCount}>
                        {filteredNotifications.length} kết quả
                    </Text>
                </View>

                {loading ? (
                    <View style={styles.centerBox}>
                        <ActivityIndicator
                            size="large"
                            color="#FF851B"
                        />
                        <Text style={styles.loadingText}>
                            Đang tải thông báo...
                        </Text>
                    </View>
                ) : filteredNotifications.length === 0 ? (
                    <View style={styles.emptyBox}>
                        <Text style={styles.emptyIcon}>🔔</Text>
                        <Text style={styles.emptyTitle}>
                            Không có thông báo
                        </Text>
                        <Text style={styles.emptyText}>
                            Chưa tìm thấy thông báo phù hợp.
                        </Text>
                    </View>
                ) : (
                    filteredNotifications.map(renderNotification)
                )}
            </ScrollView>

            {processing && (
                <View style={styles.processingOverlay}>
                    <ActivityIndicator color="#FF851B" size="large" />
                </View>
            )}

            <AdminMenu activeRoute="ManageNotifications" />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F3F5F9",
    },

    header: {
        backgroundColor: "#14263D",
        paddingHorizontal: 20,
        paddingTop: 18,
        paddingBottom: 22,
        borderBottomLeftRadius: 22,
        borderBottomRightRadius: 22,
    },

    headerTitle: {
        color: "#FFFFFF",
        fontSize: 21,
        fontWeight: "bold",
    },

    headerSubtitle: {
        color: "#CBD5E1",
        fontSize: 12,
        marginTop: 6,
    },

    scrollContent: {
        padding: 15,
        paddingBottom: 25,
    },

    statsRow: {
        flexDirection: "row",
        gap: 9,
        marginBottom: 14,
    },

    statCard: {
        flex: 1,
        backgroundColor: "#FFFFFF",
        borderRadius: 13,
        paddingVertical: 15,
        alignItems: "center",
        elevation: 2,
    },

    statNumber: {
        color: "#14263D",
        fontSize: 23,
        fontWeight: "bold",
    },

    statLabel: {
        color: "#64748B",
        fontSize: 10,
        marginTop: 5,
        textAlign: "center",
    },

    actionRow: {
        flexDirection: "row",
        gap: 10,
        marginBottom: 14,
    },

    markAllButton: {
        flex: 1,
        backgroundColor: "#FFF0E3",
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: "center",
    },

    markAllText: {
        color: "#EA580C",
        fontWeight: "bold",
        fontSize: 12,
    },

    deleteAllButton: {
        flex: 1,
        backgroundColor: "#FEE2E2",
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: "center",
    },

    deleteAllText: {
        color: "#DC2626",
        fontWeight: "bold",
        fontSize: 12,
    },

    searchBox: {
        backgroundColor: "#FFFFFF",
        flexDirection: "row",
        alignItems: "center",
        borderRadius: 11,
        paddingHorizontal: 13,
        marginBottom: 13,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },

    searchIcon: {
        color: "#64748B",
        fontSize: 23,
        marginRight: 8,
    },

    searchInput: {
        flex: 1,
        height: 45,
        color: "#14263D",
        fontSize: 13,
    },

    clearSearch: {
        color: "#64748B",
        fontSize: 17,
        padding: 5,
    },

    filterRow: {
        flexDirection: "row",
        gap: 8,
        marginBottom: 19,
    },

    filterButton: {
        flex: 1,
        backgroundColor: "#FFFFFF",
        borderRadius: 9,
        paddingVertical: 10,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },

    activeFilter: {
        backgroundColor: "#14263D",
        borderColor: "#14263D",
    },

    filterText: {
        fontSize: 12,
        color: "#64748B",
        fontWeight: "600",
    },

    activeFilterText: {
        color: "#FFFFFF",
    },

    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },

    sectionTitle: {
        color: "#14263D",
        fontSize: 16,
        fontWeight: "bold",
    },

    resultCount: {
        color: "#64748B",
        fontSize: 11,
    },

    notificationCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 14,
        marginBottom: 11,
        borderWidth: 1,
        borderColor: "#E8EDF3",
        elevation: 1,
    },

    unreadCard: {
        borderLeftWidth: 4,
        borderLeftColor: "#FF851B",
    },

    cardTop: {
        flexDirection: "row",
        alignItems: "center",
    },

    typeIcon: {
        width: 43,
        height: 43,
        borderRadius: 12,
        justifyContent: "center",
        alignItems: "center",
        marginRight: 11,
    },

    typeEmoji: {
        fontSize: 21,
    },

    cardContent: {
        flex: 1,
    },

    titleRow: {
        flexDirection: "row",
        alignItems: "center",
    },

    notificationTitle: {
        flex: 1,
        color: "#14263D",
        fontSize: 14,
        fontWeight: "bold",
    },

    unreadDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: "#FF851B",
        marginLeft: 7,
    },

    notificationType: {
        color: "#64748B",
        fontSize: 11,
        marginTop: 5,
    },

    message: {
        color: "#475569",
        fontSize: 13,
        lineHeight: 20,
        marginTop: 13,
    },

    date: {
        color: "#94A3B8",
        fontSize: 10,
        marginTop: 9,
    },

    cardActions: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderTopWidth: 1,
        borderTopColor: "#F1F5F9",
        marginTop: 12,
        paddingTop: 10,
    },

    readButton: {
        backgroundColor: "#FFF0E3",
        paddingHorizontal: 11,
        paddingVertical: 8,
        borderRadius: 8,
    },

    readButtonText: {
        color: "#EA580C",
        fontSize: 11,
        fontWeight: "bold",
    },

    readLabel: {
        paddingHorizontal: 10,
        paddingVertical: 8,
    },

    readLabelText: {
        color: "#16A34A",
        fontSize: 11,
        fontWeight: "600",
    },

    deleteButton: {
        backgroundColor: "#FEE2E2",
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 8,
    },

    deleteButtonText: {
        color: "#DC2626",
        fontSize: 11,
        fontWeight: "bold",
    },

    centerBox: {
        paddingVertical: 45,
        alignItems: "center",
    },

    loadingText: {
        color: "#64748B",
        marginTop: 10,
        fontSize: 12,
    },

    emptyBox: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        paddingVertical: 38,
        alignItems: "center",
    },

    emptyIcon: {
        fontSize: 38,
        marginBottom: 12,
    },

    emptyTitle: {
        color: "#14263D",
        fontSize: 15,
        fontWeight: "bold",
    },

    emptyText: {
        color: "#94A3B8",
        fontSize: 12,
        marginTop: 7,
    },

    processingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "rgba(255,255,255,0.35)",
        justifyContent: "center",
        alignItems: "center",
    },
});
