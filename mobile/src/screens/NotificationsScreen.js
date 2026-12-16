
import React, { useCallback, useState } from "react";

import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
    Alert,
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";
import api from "../api/api";

// ==============================
// THEME
// ==============================

const COLORS = {
    navy: "#14263D",
    orange: "#FF851B",
    background: "#F3F5F9",
    white: "#FFFFFF",
    text: "#172B4D",
    muted: "#8493A8",
    border: "#E2E8F0",
    success: "#16A34A",
    danger: "#DC2626",
};

// ==============================
// NOTIFICATION TYPES
// ==============================

const NOTIFICATION_TYPES = {
    booking: {
        label: "Lịch đặt",
        icon: "🚗",
        color: "#2563EB",
        background: "#DBEAFE",
    },

    payment: {
        label: "Thanh toán",
        icon: "💳",
        color: "#16A34A",
        background: "#DCFCE7",
    },

    review: {
        label: "Đánh giá",
        icon: "⭐",
        color: "#D97706",
        background: "#FEF3C7",
    },

    service: {
        label: "Dịch vụ",
        icon: "🧽",
        color: "#7C3AED",
        background: "#EDE9FE",
    },

    user: {
        label: "Tài khoản",
        icon: "👤",
        color: "#0891B2",
        background: "#CFFAFE",
    },

    system: {
        label: "Hệ thống",
        icon: "🔔",
        color: "#64748B",
        background: "#F1F5F9",
    },
};

// ==============================
// HELPER
// ==============================

const formatDateTime = (dateString) => {
    if (!dateString) return "";

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const getNotificationType = (type) => {
    return (
        NOTIFICATION_TYPES[type] ||
        NOTIFICATION_TYPES.system
    );
};

// ==============================
// MAIN SCREEN
// ==============================

export default function NotificationsScreen({ navigation }) {
    const [notifications, setNotifications] = useState([]);

    const [unreadCount, setUnreadCount] = useState(0);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [markingId, setMarkingId] = useState(null);
    const [markingAll, setMarkingAll] = useState(false);

    const [filter, setFilter] = useState("all");

    // ==============================
    // LOAD NOTIFICATIONS
    // ==============================

    const loadNotifications = useCallback(async (showLoading = true) => {
        try {
            if (showLoading) {
                setLoading(true);
            }

            const response = await api.get(
                "/api/notifications"
            );

            const data = response.data;

            const notificationList =
                data?.notifications ||
                data?.data?.notifications ||
                [];

            setNotifications(
                Array.isArray(notificationList)
                    ? notificationList
                    : []
            );

            setUnreadCount(
                Number(
                    data?.unreadCount ??
                    data?.data?.unreadCount ??
                    notificationList.filter(
                        (item) => !item.isRead
                    ).length
                )
            );
        } catch (error) {
            console.log(
                "Load notifications error:",
                error.response?.data || error.message
            );

            Alert.alert(
                "Lỗi",
                error.response?.data?.message ||
                "Không thể tải thông báo. Vui lòng thử lại."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    // Tự tải thông báo khi mở màn hình
    useFocusEffect(
        useCallback(() => {
            loadNotifications();
        }, [loadNotifications])
    );

    // ==============================
    // REFRESH
    // ==============================

    const handleRefresh = () => {
        setRefreshing(true);
        loadNotifications(false);
    };

    // ==============================
    // MARK ONE AS READ
    // ==============================

    const handleMarkAsRead = async (notification) => {
        if (notification.isRead) return;

        const notificationId = notification._id;

        if (!notificationId) return;

        try {
            setMarkingId(notificationId);

            await api.put(
                `/api/notifications/${notificationId}/read`
            );

            setNotifications((previous) =>
                previous.map((item) =>
                    item._id === notificationId
                        ? { ...item, isRead: true }
                        : item
                )
            );

            setUnreadCount((previous) =>
                Math.max(0, previous - 1)
            );
        } catch (error) {
            console.log(
                "Mark notification read error:",
                error.response?.data || error.message
            );

            Alert.alert(
                "Lỗi",
                error.response?.data?.message ||
                "Không thể cập nhật trạng thái thông báo."
            );
        } finally {
            setMarkingId(null);
        }
    };

    // ==============================
    // MARK ALL AS READ
    // ==============================

    const handleMarkAllAsRead = async () => {
        if (unreadCount === 0 || markingAll) return;

        try {
            setMarkingAll(true);

            await api.put(
                "/api/notifications/read-all"
            );

            setNotifications((previous) =>
                previous.map((item) => ({
                    ...item,
                    isRead: true,
                }))
            );

            setUnreadCount(0);

            Alert.alert(
                "Thành công",
                "Tất cả thông báo đã được đánh dấu là đã đọc."
            );
        } catch (error) {
            console.log(
                "Mark all notifications error:",
                error.response?.data || error.message
            );

            Alert.alert(
                "Lỗi",
                error.response?.data?.message ||
                "Không thể cập nhật thông báo."
            );
        } finally {
            setMarkingAll(false);
        }
    };

    // ==============================
    // FILTER
    // ==============================

    const filteredNotifications = notifications.filter(
        (item) => {
            if (filter === "unread") {
                return !item.isRead;
            }

            if (filter === "read") {
                return item.isRead;
            }

            return true;
        }
    );

    // ==============================
    // RENDER NOTIFICATION
    // ==============================

    const renderNotification = (item) => {
        const typeInfo = getNotificationType(item.type);

        const isMarking = markingId === item._id;

        return (
            <TouchableOpacity
                key={item._id}
                activeOpacity={0.8}
                style={[
                    styles.notificationCard,
                    !item.isRead && styles.unreadCard,
                ]}
                onPress={() => handleMarkAsRead(item)}
            >
                {/* ICON */}

                <View
                    style={[
                        styles.notificationIcon,
                        {
                            backgroundColor: typeInfo.background,
                        },
                    ]}
                >
                    <Text style={styles.notificationIconText}>
                        {typeInfo.icon}
                    </Text>
                </View>

                {/* CONTENT */}

                <View style={styles.notificationContent}>
                    <View style={styles.titleRow}>
                        <Text
                            style={[
                                styles.notificationTitle,
                                !item.isRead && styles.unreadTitle,
                            ]}
                        >
                            {item.title || "Thông báo AutoCare"}
                        </Text>

                        {!item.isRead && (
                            <View style={styles.unreadDot} />
                        )}
                    </View>

                    <Text style={styles.notificationMessage}>
                        {item.message || ""}
                    </Text>

                    <View style={styles.notificationFooter}>
                        <Text
                            style={[
                                styles.typeLabel,
                                { color: typeInfo.color },
                            ]}
                        >
                            {typeInfo.label}
                        </Text>

                        <Text style={styles.notificationDate}>
                            {formatDateTime(item.createdAt)}
                        </Text>
                    </View>

                    {isMarking && (
                        <ActivityIndicator
                            size="small"
                            color={COLORS.orange}
                            style={styles.markingIndicator}
                        />
                    )}

                    {!item.isRead && !isMarking && (
                        <Text style={styles.tapHint}>
                            Nhấn để đánh dấu đã đọc
                        </Text>
                    )}
                </View>
            </TouchableOpacity>
        );
    };

    // ==============================
    // LOADING
    // ==============================

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator
                    size="large"
                    color={COLORS.orange}
                />

                <Text style={styles.loadingText}>
                    Đang tải thông báo...
                </Text>
            </View>
        );
    }

    // ==============================
    // MAIN UI
    // ==============================

    return (
        <View style={styles.container}>
            {/* HEADER */}

            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <View style={styles.headerTitleGroup}>
                        <Text style={styles.headerTitle}>
                            Thông báo
                        </Text>

                        <Text style={styles.headerSubtitle}>
                            Cập nhật mới nhất từ AutoCare
                        </Text>
                    </View>

                    <View style={styles.headerBell}>
                        <Text style={styles.headerBellIcon}>
                            🔔
                        </Text>

                        {unreadCount > 0 && (
                            <View style={styles.headerBadge}>
                                <Text style={styles.headerBadgeText}>
                                    {unreadCount > 99
                                        ? "99+"
                                        : unreadCount}
                                </Text>
                            </View>
                        )}
                    </View>
                </View>

                <View style={styles.headerSummary}>
                    <Text style={styles.headerSummaryText}>
                        Bạn có
                    </Text>

                    <Text style={styles.headerSummaryNumber}>
                        {unreadCount}
                    </Text>

                    <Text style={styles.headerSummaryText}>
                        thông báo chưa đọc
                    </Text>
                </View>
            </View>

            {/* ACTION */}

            <View style={styles.actionContainer}>
                <Text style={styles.sectionHeading}>
                    Danh sách thông báo
                </Text>

                <TouchableOpacity
                    disabled={unreadCount === 0 || markingAll}
                    onPress={handleMarkAllAsRead}
                    style={[
                        styles.markAllButton,
                        unreadCount === 0 && styles.disabledButton,
                    ]}
                >
                    {markingAll ? (
                        <ActivityIndicator
                            size="small"
                            color={COLORS.orange}
                        />
                    ) : (
                        <Text style={styles.markAllText}>
                            Đọc tất cả
                        </Text>
                    )}
                </TouchableOpacity>
            </View>

            {/* FILTER */}

            <View style={styles.filterContainer}>
                <TouchableOpacity
                    style={[
                        styles.filterButton,
                        filter === "all" && styles.activeFilter,
                    ]}
                    onPress={() => setFilter("all")}
                >
                    <Text
                        style={[
                            styles.filterText,
                            filter === "all" && styles.activeFilterText,
                        ]}
                    >
                        Tất cả
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.filterButton,
                        filter === "unread" && styles.activeFilter,
                    ]}
                    onPress={() => setFilter("unread")}
                >
                    <Text
                        style={[
                            styles.filterText,
                            filter === "unread" && styles.activeFilterText,
                        ]}
                    >
                        Chưa đọc ({unreadCount})
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.filterButton,
                        filter === "read" && styles.activeFilter,
                    ]}
                    onPress={() => setFilter("read")}
                >
                    <Text
                        style={[
                            styles.filterText,
                            filter === "read" && styles.activeFilterText,
                        ]}
                    >
                        Đã đọc
                    </Text>
                </TouchableOpacity>
            </View>

            {/* NOTIFICATION LIST */}

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        colors={[COLORS.orange]}
                    />
                }
            >
                {filteredNotifications.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyIcon}>
                            🔔
                        </Text>

                        <Text style={styles.emptyTitle}>
                            {filter === "unread"
                                ? "Không có thông báo chưa đọc"
                                : filter === "read"
                                    ? "Chưa có thông báo đã đọc"
                                    : "Chưa có thông báo"}
                        </Text>

                        <Text style={styles.emptyDescription}>
                            Các thông báo từ AutoCare sẽ hiển thị tại đây.
                        </Text>

                        <TouchableOpacity
                            style={styles.reloadButton}
                            onPress={handleRefresh}
                        >
                            <Text style={styles.reloadButtonText}>
                                Tải lại
                            </Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    filteredNotifications.map(renderNotification)
                )}

                <View style={{ height: 30 }} />
            </ScrollView>
        </View>
    );
}

// ==============================
// STYLES
// ==============================

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },

    header: {
        backgroundColor: COLORS.navy,
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 28,
        borderBottomLeftRadius: 22,
        borderBottomRightRadius: 22,
    },

    headerTop: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    headerTitleGroup: {
        flex: 1,
    },

    headerTitle: {
        color: COLORS.white,
        fontSize: 23,
        fontWeight: "bold",
    },

    headerSubtitle: {
        color: "#CBD5E1",
        fontSize: 12,
        marginTop: 6,
    },

    headerBell: {
        width: 48,
        height: 48,
        borderRadius: 15,
        backgroundColor: "#263B55",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
    },

    headerBellIcon: {
        fontSize: 22,
    },

    headerBadge: {
        position: "absolute",
        top: -5,
        right: -5,
        minWidth: 20,
        height: 20,
        paddingHorizontal: 4,
        borderRadius: 10,
        backgroundColor: COLORS.orange,
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 2,
        borderColor: COLORS.navy,
    },

    headerBadgeText: {
        color: COLORS.white,
        fontSize: 9,
        fontWeight: "bold",
    },

    headerSummary: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 22,
    },

    headerSummaryText: {
        color: "#CBD5E1",
        fontSize: 13,
    },

    headerSummaryNumber: {
        color: COLORS.orange,
        fontSize: 20,
        fontWeight: "bold",
        marginHorizontal: 7,
    },

    actionContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 18,
        paddingTop: 20,
        paddingBottom: 12,
    },

    sectionHeading: {
        color: COLORS.navy,
        fontSize: 16,
        fontWeight: "bold",
    },

    markAllButton: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        backgroundColor: "#FFF3E8",
        borderRadius: 8,
    },

    markAllText: {
        color: COLORS.orange,
        fontSize: 12,
        fontWeight: "bold",
    },

    disabledButton: {
        opacity: 0.45,
    },

    filterContainer: {
        flexDirection: "row",
        paddingHorizontal: 16,
        marginBottom: 12,
        gap: 8,
    },

    filterButton: {
        paddingHorizontal: 13,
        paddingVertical: 9,
        borderRadius: 20,
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.border,
    },

    activeFilter: {
        backgroundColor: COLORS.navy,
        borderColor: COLORS.navy,
    },

    filterText: {
        color: COLORS.muted,
        fontSize: 11,
        fontWeight: "600",
    },

    activeFilterText: {
        color: COLORS.white,
    },

    listContent: {
        paddingHorizontal: 16,
        paddingTop: 4,
    },

    notificationCard: {
        flexDirection: "row",
        backgroundColor: COLORS.white,
        borderRadius: 14,
        padding: 14,
        marginBottom: 11,
        borderWidth: 1,
        borderColor: COLORS.border,
    },

    unreadCard: {
        backgroundColor: "#FFFDFC",
        borderLeftWidth: 4,
        borderLeftColor: COLORS.orange,
    },

    notificationIcon: {
        width: 43,
        height: 43,
        borderRadius: 13,
        justifyContent: "center",
        alignItems: "center",
        marginRight: 12,
    },

    notificationIconText: {
        fontSize: 19,
    },

    notificationContent: {
        flex: 1,
    },

    titleRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },

    notificationTitle: {
        color: COLORS.text,
        fontSize: 13,
        fontWeight: "600",
        flex: 1,
        marginRight: 8,
    },

    unreadTitle: {
        color: COLORS.navy,
        fontWeight: "bold",
    },

    unreadDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: COLORS.orange,
    },

    notificationMessage: {
        color: "#64748B",
        fontSize: 12,
        lineHeight: 19,
        marginTop: 7,
    },

    notificationFooter: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        marginTop: 12,
        gap: 6,
    },

    typeLabel: {
        fontSize: 10,
        fontWeight: "bold",
    },

    notificationDate: {
        color: COLORS.muted,
        fontSize: 10,
    },

    tapHint: {
        color: COLORS.orange,
        fontSize: 10,
        marginTop: 8,
    },

    markingIndicator: {
        marginTop: 8,
        alignSelf: "flex-start",
    },

    loadingContainer: {
        flex: 1,
        backgroundColor: COLORS.background,
        justifyContent: "center",
        alignItems: "center",
    },

    loadingText: {
        color: COLORS.muted,
        fontSize: 13,
        marginTop: 12,
    },

    emptyContainer: {
        backgroundColor: COLORS.white,
        padding: 28,
        borderRadius: 16,
        alignItems: "center",
        marginTop: 20,
    },

    emptyIcon: {
        fontSize: 45,
        marginBottom: 14,
    },

    emptyTitle: {
        color: COLORS.navy,
        fontSize: 15,
        fontWeight: "bold",
        textAlign: "center",
    },

    emptyDescription: {
        color: COLORS.muted,
        fontSize: 12,
        lineHeight: 19,
        textAlign: "center",
        marginTop: 9,
    },

    reloadButton: {
        backgroundColor: COLORS.orange,
        paddingHorizontal: 22,
        paddingVertical: 10,
        borderRadius: 9,
        marginTop: 16,
    },

    reloadButtonText: {
        color: COLORS.white,
        fontSize: 12,
        fontWeight: "bold",
    },
});
