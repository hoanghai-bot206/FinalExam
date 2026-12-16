
import React, { useCallback, useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    StatusBar,
    ActivityIndicator,
    Alert,
    RefreshControl,
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";
import api from "../../api/api";
import AdminMenu from "../../components/admin/AdminMenu";

const COLORS = {
    navy: "#14263D",
    orange: "#FF851B",
    background: "#F3F5F9",
    white: "#FFFFFF",
    text: "#253247",
    gray: "#7B8798",
    border: "#E5E9F0",
    green: "#16A36A",
    red: "#E74C3C",
    blue: "#3478D4",
    purple: "#8064C8",
};

const STATUS_CONFIG = {
    pending: {
        label: "Chờ xác nhận",
        color: "#D98B13",
        background: "#FFF3D9",
    },
    confirmed: {
        label: "Đã xác nhận",
        color: "#3478D4",
        background: "#E7F0FF",
    },
    inProgress: {
        label: "Đang làm",
        color: "#8064C8",
        background: "#F0EAFE",
    },
    completed: {
        label: "Hoàn thành",
        color: "#16A36A",
        background: "#E3F7ED",
    },
    cancelled: {
        label: "Đã hủy",
        color: "#E74C3C",
        background: "#FDE9E7",
    },
};

const FILTER_TABS = [
    { key: "all", label: "Tất cả" },
    { key: "pending", label: "Chờ xác nhận" },
    { key: "confirmed", label: "Đã xác nhận" },
    { key: "inProgress", label: "Đang làm" },
    { key: "completed", label: "Hoàn thành" },
    { key: "cancelled", label: "Đã hủy" },
];

const formatMoney = (amount) => {
    return Number(amount || 0).toLocaleString("vi-VN") + " đ";
};

const formatDate = (date) => {
    if (!date) return "Chưa có thông tin";

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) {
        return "Chưa có thông tin";
    }

    return value.toLocaleDateString("vi-VN");
};

const getId = (value) => {
    if (!value) return "";
    if (typeof value === "string") return value;
    return value._id || value.id || "";
};

const getVehicleName = (vehicle) => {
    if (!vehicle) return "Chưa có thông tin";

    const brand = vehicle.brand || vehicle.vehicleBrand || "";
    const model = vehicle.model || vehicle.vehicleModel || "";
    const name = vehicle.name || "";

    return [brand, model].filter(Boolean).join(" ") ||
        name ||
        "Chưa có thông tin";
};

const getVehiclePlate = (vehicle) => {
    if (!vehicle) return "Chưa có biển số";

    return (
        vehicle.licensePlate ||
        vehicle.plateNumber ||
        vehicle.license_plate ||
        vehicle.plate ||
        "Chưa có biển số"
    );
};

const ManageBookingsScreen = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchText, setSearchText] = useState("");
    const [activeFilter, setActiveFilter] = useState("all");
    const [expandedId, setExpandedId] = useState(null);
    const [updatingId, setUpdatingId] = useState(null);

    const fetchBookings = async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            const response = await api.get("/api/bookings");

            const data =
                response.data?.bookings ||
                response.data?.data?.bookings ||
                [];

            setBookings(Array.isArray(data) ? data : []);
        } catch (error) {
            console.log(
                "Fetch bookings error:",
                error.response?.data || error.message
            );

            Alert.alert(
                "Lỗi",
                error.response?.data?.message ||
                    "Không thể tải danh sách lịch đặt."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchBookings();
        }, [])
    );

    const getBookingStatus = (status) => {
        return STATUS_CONFIG[status] || {
            label: status || "Không xác định",
            color: COLORS.gray,
            background: "#EEF0F3",
        };
    };

    const getBookingCode = (booking) => {
        const id = getId(booking);
        return id ? id.slice(-8).toUpperCase() : "N/A";
    };

    const getUserName = (booking) => {
        if (!booking.user) return "Khách hàng";
        if (typeof booking.user === "string") return "Khách hàng";
        return booking.user.name || "Khách hàng";
    };

    const getUserPhone = (booking) => {
        if (!booking.user || typeof booking.user === "string") {
            return "Chưa có số điện thoại";
        }

        return booking.user.phone || "Chưa có số điện thoại";
    };

    const getUserEmail = (booking) => {
        if (!booking.user || typeof booking.user === "string") {
            return "Chưa có email";
        }

        return booking.user.email || "Chưa có email";
    };

    const getServiceName = (booking) => {
        if (!booking.service) return "Dịch vụ";
        if (typeof booking.service === "string") return "Dịch vụ";

        return booking.service.name || "Dịch vụ";
    };

    const getAllowedActions = (status) => {
        switch (status) {
            case "pending":
                return [
                    {
                        label: "Xác nhận",
                        status: "confirmed",
                        color: COLORS.green,
                    },
                    {
                        label: "Hủy lịch",
                        status: "cancelled",
                        color: COLORS.red,
                    },
                ];

            case "confirmed":
                return [
                    {
                        label: "Bắt đầu",
                        status: "inProgress",
                        color: COLORS.purple,
                    },
                    {
                        label: "Hủy lịch",
                        status: "cancelled",
                        color: COLORS.red,
                    },
                ];

            case "inProgress":
                return [
                    {
                        label: "Hoàn thành",
                        status: "completed",
                        color: COLORS.green,
                    },
                ];

            default:
                return [];
        }
    };

    const updateBookingStatus = (booking, newStatus) => {
        const bookingId = getId(booking);
        const statusInfo = getBookingStatus(newStatus);

        Alert.alert(
            "Xác nhận",
            "Bạn có chắc muốn chuyển lịch đặt sang " +
                statusInfo.label +
                " không?",
            [
                {
                    text: "Không",
                    style: "cancel",
                },
                {
                    text: "Xác nhận",
                    onPress: async () => {
                        try {
                            setUpdatingId(bookingId);

                            await api.patch(
                                "/api/bookings/" +
                                    bookingId +
                                    "/status",
                                {
                                    status: newStatus,
                                }
                            );

                            Alert.alert(
                                "Thành công",
                                "Cập nhật trạng thái lịch đặt thành công."
                            );

                            await fetchBookings(true);
                        } catch (error) {
                            console.log(
                                "Update booking error:",
                                error.response?.data || error.message
                            );

                            Alert.alert(
                                "Lỗi",
                                error.response?.data?.message ||
                                    "Không thể cập nhật trạng thái lịch đặt."
                            );
                        } finally {
                            setUpdatingId(null);
                        }
                    },
                },
            ]
        );
    };

    const deleteBooking = (booking) => {
        const bookingId = getId(booking);

        Alert.alert(
            "Xóa lịch đặt",
            "Bạn có chắc chắn muốn xóa lịch đặt này không? Dữ liệu liên quan đến lịch đặt cũng có thể bị xóa.",
            [
                {
                    text: "Không",
                    style: "cancel",
                },
                {
                    text: "Xóa",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            setUpdatingId(bookingId);

                            await api.delete(
                                "/api/bookings/" + bookingId
                            );

                            setExpandedId(null);

                            Alert.alert(
                                "Thành công",
                                "Đã xóa lịch đặt."
                            );

                            await fetchBookings(true);
                        } catch (error) {
                            console.log(
                                "Delete booking error:",
                                error.response?.data || error.message
                            );

                            Alert.alert(
                                "Lỗi",
                                error.response?.data?.message ||
                                    "Không thể xóa lịch đặt."
                            );
                        } finally {
                            setUpdatingId(null);
                        }
                    },
                },
            ]
        );
    };

    const filteredBookings = bookings.filter((booking) => {
        const matchesStatus =
            activeFilter === "all" ||
            booking.status === activeFilter;

        const keyword = searchText.trim().toLowerCase();

        const customerName = getUserName(booking).toLowerCase();
        const customerPhone = getUserPhone(booking).toLowerCase();
        const customerEmail = getUserEmail(booking).toLowerCase();
        const serviceName = getServiceName(booking).toLowerCase();
        const vehicleName = getVehicleName(booking.vehicle).toLowerCase();
        const vehiclePlate = getVehiclePlate(booking.vehicle).toLowerCase();
        const bookingCode = getBookingCode(booking).toLowerCase();
        const bookingId = getId(booking).toLowerCase();

        const matchesSearch =
            !keyword ||
            customerName.includes(keyword) ||
            customerPhone.includes(keyword) ||
            customerEmail.includes(keyword) ||
            serviceName.includes(keyword) ||
            vehicleName.includes(keyword) ||
            vehiclePlate.includes(keyword) ||
            bookingCode.includes(keyword) ||
            bookingId.includes(keyword);

        return matchesStatus && matchesSearch;
    });

    const getStatusCount = (status) => {
        if (status === "all") return bookings.length;

        return bookings.filter(
            (booking) => booking.status === status
        ).length;
    };

    const renderSummary = () => {
        return (
            <View style={styles.summaryContainer}>
                <View style={styles.summaryCard}>
                    <Text style={styles.summaryNumber}>
                        {bookings.length}
                    </Text>
                    <Text style={styles.summaryLabel}>Tổng lịch đặt</Text>
                </View>

                <View style={styles.summaryCard}>
                    <Text style={[styles.summaryNumber, { color: "#D98B13" }]}>
                        {getStatusCount("pending")}
                    </Text>
                    <Text style={styles.summaryLabel}>Chờ xác nhận</Text>
                </View>

                <View style={styles.summaryCard}>
                    <Text style={[styles.summaryNumber, { color: COLORS.green }]}>
                        {getStatusCount("completed")}
                    </Text>
                    <Text style={styles.summaryLabel}>Hoàn thành</Text>
                </View>
            </View>
        );
    };

    const renderFilterTabs = () => {
        return (
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.filterScroll}
                contentContainerStyle={styles.filterContainer}
            >
                {FILTER_TABS.map((tab) => {
                    const selected = activeFilter === tab.key;

                    return (
                        <TouchableOpacity
                            key={tab.key}
                            activeOpacity={0.8}
                            style={[
                                styles.filterTab,
                                selected && styles.filterTabActive,
                            ]}
                            onPress={() => setActiveFilter(tab.key)}
                        >
                            <Text
                                style={[
                                    styles.filterText,
                                    selected && styles.filterTextActive,
                                ]}
                            >
                                {tab.label}
                            </Text>

                            <View
                                style={[
                                    styles.filterCount,
                                    selected && styles.filterCountActive,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.filterCountText,
                                        selected && styles.filterCountTextActive,
                                    ]}
                                >
                                    {getStatusCount(tab.key)}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>
        );
    };

    const renderBookingCard = (booking) => {
        const bookingId = getId(booking);
        const statusInfo = getBookingStatus(booking.status);
        const isExpanded = expandedId === bookingId;
        const isUpdating = updatingId === bookingId;
        const actions = getAllowedActions(booking.status);

        return (
            <View key={bookingId} style={styles.bookingCard}>
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() =>
                        setExpandedId(isExpanded ? null : bookingId)
                    }
                >
                    <View style={styles.cardHeader}>
                        <View style={styles.bookingCodeContainer}>
                            <Text style={styles.bookingCodeLabel}>
                                MÃ LỊCH ĐẶT
                            </Text>
                            <Text style={styles.bookingCode}>
                                #{getBookingCode(booking)}
                            </Text>
                        </View>

                        <View
                            style={[
                                styles.statusBadge,
                                { backgroundColor: statusInfo.background },
                            ]}
                        >
                            <Text
                                style={[
                                    styles.statusText,
                                    { color: statusInfo.color },
                                ]}
                            >
                                {statusInfo.label}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.cardDivider} />

                    <Text style={styles.serviceName}>
                        {getServiceName(booking)}
                    </Text>

                    <View style={styles.infoRow}>
                        <Text style={styles.infoIcon}>👤</Text>
                        <Text style={styles.infoText}>
                            {getUserName(booking)}
                        </Text>
                    </View>

                    <View style={styles.infoRow}>
                        <Text style={styles.infoIcon}>🚗</Text>
                        <Text style={styles.infoText}>
                            {getVehicleName(booking.vehicle)}
                        </Text>
                    </View>

                    <View style={styles.infoRow}>
                        <Text style={styles.infoIcon}>📅</Text>
                        <Text style={styles.infoText}>
                            {formatDate(booking.bookingDate)}
                            {"  •  "}
                            {booking.bookingTime || "Chưa có giờ"}
                        </Text>
                    </View>

                    <View style={styles.cardDivider} />

                    <View style={styles.cardFooter}>
                        <View>
                            <Text style={styles.totalLabel}>
                                Tổng tiền dịch vụ
                            </Text>
                            <Text style={styles.totalPrice}>
                                {formatMoney(booking.totalPrice)}
                            </Text>
                        </View>

                        <Text style={styles.expandText}>
                            {isExpanded ? "Thu gọn ▲" : "Chi tiết ▼"}
                        </Text>
                    </View>
                </TouchableOpacity>

                {isExpanded && (
                    <View style={styles.detailContainer}>
                        <View style={styles.cardDivider} />

                        <Text style={styles.detailTitle}>
                            THÔNG TIN KHÁCH HÀNG
                        </Text>

                        <Text style={styles.detailText}>
                            Họ tên: {getUserName(booking)}
                        </Text>

                        <Text style={styles.detailText}>
                            Điện thoại: {getUserPhone(booking)}
                        </Text>

                        <Text style={styles.detailText}>
                            Email: {getUserEmail(booking)}
                        </Text>

                        <Text style={styles.detailTitle}>
                            THÔNG TIN XE
                        </Text>

                        <Text style={styles.detailText}>
                            Loại xe: {getVehicleName(booking.vehicle)}
                        </Text>

                        <Text style={styles.detailText}>
                            Biển số: {getVehiclePlate(booking.vehicle)}
                        </Text>

                        <Text style={styles.detailTitle}>
                            THÔNG TIN LỊCH ĐẶT
                        </Text>

                        <Text style={styles.detailText}>
                            Ngày: {formatDate(booking.bookingDate)}
                        </Text>

                        <Text style={styles.detailText}>
                            Giờ: {booking.bookingTime || "Chưa có giờ"}
                        </Text>

                        <Text style={styles.detailText}>
                            Ghi chú: {booking.note || "Không có ghi chú"}
                        </Text>

                        <Text style={styles.detailText}>
                            Tổng tiền: {formatMoney(booking.totalPrice)}
                        </Text>

                        {actions.length > 0 && (
                            <>
                                <Text style={styles.detailTitle}>
                                    CẬP NHẬT TRẠNG THÁI
                                </Text>

                                <View style={styles.actionContainer}>
                                    {actions.map((action) => (
                                        <TouchableOpacity
                                            key={action.status}
                                            disabled={isUpdating}
                                            style={[
                                                styles.actionButton,
                                                { backgroundColor: action.color },
                                                isUpdating && styles.disabledButton,
                                            ]}
                                            onPress={() =>
                                                updateBookingStatus(
                                                    booking,
                                                    action.status
                                                )
                                            }
                                        >
                                            {isUpdating ? (
                                                <ActivityIndicator
                                                    color={COLORS.white}
                                                    size="small"
                                                />
                                            ) : (
                                                <Text style={styles.actionButtonText}>
                                                    {action.label}
                                                </Text>
                                            )}
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </>
                        )}

                        <TouchableOpacity
                            disabled={isUpdating}
                            style={styles.deleteButton}
                            onPress={() => deleteBooking(booking)}
                        >
                            <Text style={styles.deleteButtonText}>
                                Xóa lịch đặt
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>
        );
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <StatusBar
                    backgroundColor={COLORS.navy}
                    barStyle="light-content"
                />
                <ActivityIndicator
                    size="large"
                    color={COLORS.orange}
                />
                <Text style={styles.loadingText}>
                    Đang tải danh sách lịch đặt...
                </Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar
                backgroundColor={COLORS.navy}
                barStyle="light-content"
            />

            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>
                        Quản lý lịch đặt
                    </Text>
                    <Text style={styles.headerSubtitle}>
                        Theo dõi và xử lý lịch đặt dịch vụ
                    </Text>
                </View>

                <TouchableOpacity
                    style={styles.refreshButton}
                    onPress={() => fetchBookings(true)}
                >
                    <Text style={styles.refreshButtonText}>↻</Text>
                </TouchableOpacity>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => fetchBookings(true)}
                        colors={[COLORS.orange]}
                    />
                }
                contentContainerStyle={styles.scrollContent}
            >
                {renderSummary()}

                <View style={styles.searchContainer}>
                    <Text style={styles.searchIcon}>⌕</Text>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Tìm tên, SĐT, dịch vụ, biển số..."
                        placeholderTextColor="#9AA4B2"
                        value={searchText}
                        onChangeText={setSearchText}
                    />

                    {searchText.length > 0 && (
                        <TouchableOpacity
                            onPress={() => setSearchText("")}
                        >
                            <Text style={styles.clearSearch}>✕</Text>
                        </TouchableOpacity>
                    )}
                </View>

                <Text style={styles.sectionTitle}>
                    Trạng thái lịch đặt
                </Text>

                {renderFilterTabs()}

                <View style={styles.resultHeader}>
                    <Text style={styles.sectionTitle}>
                        Danh sách lịch đặt
                    </Text>

                    <Text style={styles.resultCount}>
                        {filteredBookings.length} lịch đặt
                    </Text>
                </View>

                {filteredBookings.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyIcon}>📋</Text>
                        <Text style={styles.emptyTitle}>
                            Không tìm thấy lịch đặt
                        </Text>
                        <Text style={styles.emptyText}>
                            Thử thay đổi từ khóa tìm kiếm hoặc trạng thái.
                        </Text>
                    </View>
                ) : (
                    filteredBookings.map(renderBookingCard)
                )}
            </ScrollView>

            <AdminMenu activeRoute="ManageBookings" />
        </View>
    );
};

export default ManageBookingsScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },

    loadingContainer: {
        flex: 1,
        backgroundColor: COLORS.background,
        justifyContent: "center",
        alignItems: "center",
    },

    loadingText: {
        marginTop: 12,
        color: COLORS.gray,
        fontSize: 14,
    },

    header: {
        backgroundColor: COLORS.navy,
        paddingHorizontal: 20,
        paddingTop: 18,
        paddingBottom: 22,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    headerTitle: {
        color: COLORS.white,
        fontSize: 21,
        fontWeight: "bold",
    },

    headerSubtitle: {
        color: "#CBD4E0",
        fontSize: 12,
        marginTop: 5,
    },

    refreshButton: {
        width: 42,
        height: 42,
        borderRadius: 12,
        backgroundColor: "rgba(255,255,255,0.12)",
        justifyContent: "center",
        alignItems: "center",
    },

    refreshButtonText: {
        color: COLORS.white,
        fontSize: 28,
        fontWeight: "bold",
    },

    scrollContent: {
        padding: 15,
        paddingBottom: 30,
    },

    summaryContainer: {
        flexDirection: "row",
        gap: 10,
        marginBottom: 16,
    },

    summaryCard: {
        flex: 1,
        backgroundColor: COLORS.white,
        borderRadius: 12,
        paddingVertical: 15,
        paddingHorizontal: 8,
        alignItems: "center",
        elevation: 2,
    },

    summaryNumber: {
        color: COLORS.navy,
        fontSize: 23,
        fontWeight: "bold",
    },

    summaryLabel: {
        color: COLORS.gray,
        fontSize: 10,
        marginTop: 5,
        textAlign: "center",
    },

    searchContainer: {
        height: 48,
        backgroundColor: COLORS.white,
        borderRadius: 12,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 14,
        marginBottom: 18,
        borderWidth: 1,
        borderColor: COLORS.border,
    },

    searchIcon: {
        fontSize: 25,
        color: COLORS.gray,
        marginRight: 10,
    },

    searchInput: {
        flex: 1,
        color: COLORS.text,
        fontSize: 13,
        paddingVertical: 0,
    },

    clearSearch: {
        color: COLORS.gray,
        fontSize: 18,
        paddingHorizontal: 5,
    },

    sectionTitle: {
        fontSize: 15,
        fontWeight: "bold",
        color: COLORS.navy,
        marginBottom: 10,
    },

    filterScroll: {
        marginHorizontal: -15,
        marginBottom: 17,
        flexGrow: 0,
    },

    filterContainer: {
        paddingHorizontal: 15,
        gap: 8,
    },

    filterTab: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 20,
        paddingVertical: 9,
        paddingHorizontal: 12,
    },

    filterTabActive: {
        backgroundColor: COLORS.navy,
        borderColor: COLORS.navy,
    },

    filterText: {
        color: COLORS.gray,
        fontSize: 12,
        fontWeight: "600",
    },

    filterTextActive: {
        color: COLORS.white,
    },

    filterCount: {
        minWidth: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: "#EEF0F3",
        justifyContent: "center",
        alignItems: "center",
        marginLeft: 6,
        paddingHorizontal: 4,
    },

    filterCountActive: {
        backgroundColor: COLORS.orange,
    },

    filterCountText: {
        fontSize: 10,
        fontWeight: "bold",
        color: COLORS.gray,
    },

    filterCountTextActive: {
        color: COLORS.white,
    },

    resultHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
    },

    resultCount: {
        color: COLORS.gray,
        fontSize: 12,
    },

    bookingCard: {
        backgroundColor: COLORS.white,
        borderRadius: 14,
        padding: 15,
        marginBottom: 13,
        elevation: 2,
    },

    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    bookingCodeContainer: {
        flex: 1,
    },

    bookingCodeLabel: {
        color: COLORS.gray,
        fontSize: 9,
        fontWeight: "bold",
        letterSpacing: 0.5,
    },

    bookingCode: {
        color: COLORS.navy,
        fontSize: 15,
        fontWeight: "bold",
        marginTop: 3,
    },

    statusBadge: {
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 6,
        marginLeft: 8,
    },

    statusText: {
        fontSize: 10,
        fontWeight: "bold",
    },

    cardDivider: {
        height: 1,
        backgroundColor: COLORS.border,
        marginVertical: 12,
    },

    serviceName: {
        color: COLORS.navy,
        fontSize: 16,
        fontWeight: "bold",
        marginBottom: 10,
    },

    infoRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 8,
    },

    infoIcon: {
        width: 25,
        fontSize: 14,
    },

    infoText: {
        color: COLORS.text,
        fontSize: 12,
        flex: 1,
    },

    cardFooter: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    totalLabel: {
        color: COLORS.gray,
        fontSize: 11,
    },

    totalPrice: {
        color: COLORS.orange,
        fontSize: 17,
        fontWeight: "bold",
        marginTop: 4,
    },

    expandText: {
        color: COLORS.blue,
        fontSize: 12,
        fontWeight: "600",
    },

    detailContainer: {
        paddingTop: 2,
    },

    detailTitle: {
        color: COLORS.navy,
        fontSize: 11,
        fontWeight: "bold",
        marginTop: 10,
        marginBottom: 8,
    },

    detailText: {
        color: COLORS.text,
        fontSize: 12,
        lineHeight: 20,
        marginBottom: 3,
    },

    actionContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
        marginTop: 5,
    },

    actionButton: {
        flex: 1,
        minWidth: "40%",
        minHeight: 40,
        borderRadius: 9,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 10,
    },

    actionButtonText: {
        color: COLORS.white,
        fontSize: 12,
        fontWeight: "bold",
    },

    disabledButton: {
        opacity: 0.6,
    },

    deleteButton: {
        marginTop: 15,
        borderWidth: 1,
        borderColor: COLORS.red,
        borderRadius: 9,
        paddingVertical: 11,
        alignItems: "center",
    },

    deleteButtonText: {
        color: COLORS.red,
        fontSize: 12,
        fontWeight: "bold",
    },

    emptyContainer: {
        backgroundColor: COLORS.white,
        borderRadius: 14,
        padding: 30,
        alignItems: "center",
        marginTop: 5,
    },

    emptyIcon: {
        fontSize: 38,
        marginBottom: 10,
    },

    emptyTitle: {
        color: COLORS.navy,
        fontSize: 15,
        fontWeight: "bold",
    },

    emptyText: {
        color: COLORS.gray,
        fontSize: 12,
        textAlign: "center",
        marginTop: 7,
        lineHeight: 18,
    },
});
