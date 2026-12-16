
import React, { useCallback, useMemo, useState } from "react";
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
    Modal,
    RefreshControl,
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";
import api from "../../api/api";
import { COLORS } from "../../constants/theme";
import AdminMenu from "../../components/admin/AdminMenu";

// ============================================
// API CONFIG
// Tự nhận diện baseURL có hoặc không có /api
// ============================================

const BASE_URL = String(api.defaults.baseURL || "").replace(/\/+$/, "");

const PAYMENT_API = BASE_URL.endsWith("/api")
    ? "/payments"
    : "/api/payments";

console.log("PAYMENT API:", `${BASE_URL}${PAYMENT_API}`);

// ============================================
// CẤU HÌNH TRẠNG THÁI
// ============================================

const STATUS_CONFIG = {
    pending: {
        label: "Chờ thanh toán",
        color: "#D97706",
        background: "#FEF3C7",
    },
    paid: {
        label: "Đã thanh toán",
        color: "#15803D",
        background: "#DCFCE7",
    },
    failed: {
        label: "Thất bại",
        color: "#DC2626",
        background: "#FEE2E2",
    },
    refunded: {
        label: "Đã hoàn tiền",
        color: "#2563EB",
        background: "#DBEAFE",
    },
};

const FILTERS = [
    { key: "all", label: "Tất cả" },
    { key: "pending", label: "Chờ thanh toán" },
    { key: "paid", label: "Đã thanh toán" },
    { key: "failed", label: "Thất bại" },
    { key: "refunded", label: "Hoàn tiền" },
];

// ============================================
// HÀM HỖ TRỢ
// ============================================

const formatMoney = (value) => {
    return `${Number(value || 0).toLocaleString("vi-VN")} đ`;
};

const formatDate = (value) => {
    if (!value) return "Chưa có";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Chưa có";
    }

    return date.toLocaleString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });
};

const getCustomerName = (payment) => {
    const user = payment?.user;

    if (typeof user === "object" && user !== null) {
        return user.name || user.fullName || "Khách hàng";
    }

    return "Khách hàng";
};

const getCustomerEmail = (payment) => {
    const user = payment?.user;

    if (typeof user === "object" && user !== null) {
        return user.email || "";
    }

    return "";
};

const getServiceName = (payment) => {
    const service = payment?.booking?.service;

    if (typeof service === "object" && service !== null) {
        return service.name || "Dịch vụ";
    }

    return "Dịch vụ";
};

const getVehicleName = (payment) => {
    const vehicle = payment?.booking?.vehicle;

    if (typeof vehicle === "object" && vehicle !== null) {
        const brand = vehicle.brand || vehicle.make || "";
        const model = vehicle.model || vehicle.name || "";
        const name = `${brand} ${model}`.trim();

        return (
            name ||
            vehicle.licensePlate ||
            vehicle.plateNumber ||
            "Xe khách hàng"
        );
    }

    return "Xe khách hàng";
};

const getPlateNumber = (payment) => {
    const vehicle = payment?.booking?.vehicle;

    if (typeof vehicle === "object" && vehicle !== null) {
        return vehicle.licensePlate || vehicle.plateNumber || "";
    }

    return "";
};

const getAllowedActions = (status) => {
    if (status === "pending") {
        return [
            { key: "paid", label: "Xác nhận đã thanh toán" },
            { key: "failed", label: "Đánh dấu thất bại" },
        ];
    }

    if (status === "paid") {
        return [
            { key: "refunded", label: "Hoàn tiền" },
        ];
    }

    return [];
};

const getPaymentList = (data) => {
    if (Array.isArray(data)) {
        return data;
    }

    if (Array.isArray(data?.payments)) {
        return data.payments;
    }

    if (Array.isArray(data?.data?.payments)) {
        return data.data.payments;
    }

    if (Array.isArray(data?.data)) {
        return data.data;
    }

    return [];
};

// ============================================
// COMPONENT CHÍNH
// ============================================

export default function ManagePayments() {
    const [payments, setPayments] = useState([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [updating, setUpdating] = useState(false);

    const [search, setSearch] = useState("");
    const [activeFilter, setActiveFilter] = useState("all");

    const [selectedPayment, setSelectedPayment] = useState(null);
    const [detailVisible, setDetailVisible] = useState(false);

    // ========================================
    // TẢI DANH SÁCH THANH TOÁN
    // Admin Token
    // GET /api/payments
    // ========================================

    const fetchPayments = useCallback(async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            const response = await api.get(PAYMENT_API);

            console.log(
                "PAYMENT RESPONSE:",
                JSON.stringify(response.data, null, 2)
            );

            const data = response?.data;

            if (data?.success === false) {
                throw new Error(
                    data.message || "Không thể tải thanh toán."
                );
            }

            const paymentList = getPaymentList(data);

            setPayments(paymentList);

            setSelectedPayment((current) => {
                if (!current?._id) return current;

                const updated = paymentList.find(
                    (item) => item._id === current._id
                );

                return updated || current;
            });

        } catch (error) {
            console.log(
                "GET PAYMENTS ERROR:",
                error?.response?.status,
                error?.response?.data || error.message
            );

            Alert.alert(
                "Lỗi tải thanh toán",
                error?.response?.data?.message ||
                error.message ||
                "Không thể tải danh sách thanh toán."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    // Tự tải lại khi vào màn hình

    useFocusEffect(
        useCallback(() => {
            fetchPayments();
        }, [fetchPayments])
    );

    // ========================================
    // LỌC VÀ TÌM KIẾM
    // ========================================

    const filteredPayments = useMemo(() => {
        let result = [...payments];

        if (activeFilter !== "all") {
            result = result.filter(
                (payment) => payment.status === activeFilter
            );
        }

        const keyword = search.trim().toLowerCase();

        if (keyword) {
            result = result.filter((payment) => {
                const customer = getCustomerName(payment).toLowerCase();
                const email = getCustomerEmail(payment).toLowerCase();
                const service = getServiceName(payment).toLowerCase();
                const vehicle = getVehicleName(payment).toLowerCase();
                const plate = getPlateNumber(payment).toLowerCase();

                const transactionCode = String(
                    payment.transactionCode || ""
                ).toLowerCase();

                const paymentId = String(
                    payment._id || ""
                ).toLowerCase();

                const bookingId = String(
                    payment.booking?._id || payment.booking || ""
                ).toLowerCase();

                return (
                    customer.includes(keyword) ||
                    email.includes(keyword) ||
                    service.includes(keyword) ||
                    vehicle.includes(keyword) ||
                    plate.includes(keyword) ||
                    transactionCode.includes(keyword) ||
                    paymentId.includes(keyword) ||
                    bookingId.includes(keyword)
                );
            });
        }

        return result.sort(
            (a, b) =>
                new Date(b.createdAt || 0) -
                new Date(a.createdAt || 0)
        );
    }, [payments, activeFilter, search]);

    // ========================================
    // THỐNG KÊ
    // ========================================

    const statistics = useMemo(() => {
        const count = {
            all: payments.length,
            pending: 0,
            paid: 0,
            failed: 0,
            refunded: 0,
            revenue: 0,
        };

        payments.forEach((payment) => {
            if (count[payment.status] !== undefined) {
                count[payment.status] += 1;
            }

            if (payment.status === "paid") {
                count.revenue += Number(payment.amount || 0);
            }
        });

        return count;
    }, [payments]);

    // ========================================
    // CẬP NHẬT TRẠNG THÁI
    // Admin Token
    // PATCH /api/payments/:id/status
    // ========================================

    const updatePaymentStatus = (payment, newStatus) => {
        if (updating) return;

        if (!payment?._id) {
            Alert.alert("Lỗi", "Không tìm thấy mã thanh toán.");
            return;
        }

        const config = STATUS_CONFIG[newStatus];

        if (!config) return;

        const actionText = {
            paid: "xác nhận giao dịch này đã thanh toán",
            failed: "đánh dấu giao dịch này thất bại",
            refunded: "xác nhận hoàn tiền cho giao dịch này",
        };

        Alert.alert(
            "Xác nhận",
            `Bạn có chắc muốn ${actionText[newStatus]}?`,
            [
                {
                    text: "Hủy",
                    style: "cancel",
                },
                {
                    text: "Xác nhận",
                    onPress: async () => {
                        if (updating) return;

                        try {
                            setUpdating(true);

                            const response = await api.patch(
                                `${PAYMENT_API}/${payment._id}/status`,
                                {
                                    status: newStatus,
                                }
                            );

                            console.log(
                                "UPDATE PAYMENT RESPONSE:",
                                response?.data
                            );

                            if (response?.data?.success === false) {
                                throw new Error(
                                    response?.data?.message ||
                                    "Cập nhật thanh toán thất bại."
                                );
                            }

                            // Cập nhật giao dịch ngay trên giao diện
                            setPayments((currentPayments) =>
                                currentPayments.map((item) =>
                                    item._id === payment._id
                                        ? {
                                            ...item,
                                            ...(response?.data?.payment || {}),
                                            status: newStatus,
                                        }
                                        : item
                                )
                            );

                            setSelectedPayment((current) => {
                                if (current?._id !== payment._id) {
                                    return current;
                                }

                                return {
                                    ...current,
                                    ...(response?.data?.payment || {}),
                                    status: newStatus,
                                };
                            });

                            Alert.alert(
                                "Thành công",
                                response?.data?.message ||
                                `Đã cập nhật: ${config.label}`
                            );

                            setDetailVisible(false);

                            // Tải lại dữ liệu mới nhất từ Backend
                            await fetchPayments(true);

                        } catch (error) {
                            console.log(
                                "UPDATE PAYMENT ERROR:",
                                error?.response?.status,
                                error?.response?.data || error.message
                            );

                            const message =
                                error?.response?.data?.message ||
                                error?.message ||
                                "Không thể cập nhật trạng thái thanh toán.";

                            Alert.alert("Lỗi cập nhật", message);

                        } finally {
                            setUpdating(false);
                        }
                    },
                },
            ]
        );
    };

    // ========================================
    // MỞ CHI TIẾT
    // ========================================

    const openDetail = (payment) => {
        setSelectedPayment(payment);
        setDetailVisible(true);
    };

    // ========================================
    // ĐÓNG CHI TIẾT
    // ========================================

    const closeDetail = () => {
        if (updating) return;

        setDetailVisible(false);
    };

    // ========================================
    // HIỂN THỊ TRẠNG THÁI
    // ========================================

    const renderStatus = (status) => {
        const config = STATUS_CONFIG[status] || {
            label: status || "Không xác định",
            color: "#64748B",
            background: "#E2E8F0",
        };

        return (
            <View
                style={[
                    styles.statusBadge,
                    { backgroundColor: config.background },
                ]}
            >
                <Text
                    style={[
                        styles.statusText,
                        { color: config.color },
                    ]}
                >
                    {config.label}
                </Text>
            </View>
        );
    };

    // ========================================
    // THẺ THANH TOÁN
    // ========================================

    const renderPaymentItem = (payment) => {
        const actions = getAllowedActions(payment.status);

        return (
            <TouchableOpacity
                key={payment._id}
                style={styles.paymentCard}
                activeOpacity={0.85}
                onPress={() => openDetail(payment)}
            >
                <View style={styles.cardTop}>
                    <View style={styles.customerAvatar}>
                        <Text style={styles.avatarText}>
                            {getCustomerName(payment)
                                .charAt(0)
                                .toUpperCase()}
                        </Text>
                    </View>

                    <View style={styles.customerInfo}>
                        <Text style={styles.customerName}>
                            {getCustomerName(payment)}
                        </Text>

                        <Text style={styles.customerEmail}>
                            {getCustomerEmail(payment) || "Không có email"}
                        </Text>
                    </View>

                    {renderStatus(payment.status)}
                </View>

                <View style={styles.cardDivider} />

                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Dịch vụ</Text>
                    <Text style={styles.infoValue}>
                        {getServiceName(payment)}
                    </Text>
                </View>

                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Phương tiện</Text>
                    <Text style={styles.infoValue}>
                        {getVehicleName(payment)}
                    </Text>
                </View>

                {getPlateNumber(payment) ? (
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Biển số</Text>
                        <Text style={styles.infoValue}>
                            {getPlateNumber(payment)}
                        </Text>
                    </View>
                ) : null}

                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Phương thức</Text>
                    <Text style={styles.infoValue}>
                        {payment.method === "cash"
                            ? "Tiền mặt"
                            : payment.method === "bank"
                                ? "Chuyển khoản"
                                : payment.method || "Chưa xác định"}
                    </Text>
                </View>

                <View style={styles.amountRow}>
                    <Text style={styles.amountLabel}>Số tiền</Text>
                    <Text style={styles.amountValue}>
                        {formatMoney(payment.amount)}
                    </Text>
                </View>

                <View style={styles.cardBottom}>
                    <Text style={styles.dateText}>
                        {formatDate(payment.createdAt)}
                    </Text>

                    <Text style={styles.detailLink}>
                        Xem chi tiết ›
                    </Text>
                </View>

                {actions.length > 0 && (
                    <View style={styles.quickActions}>
                        {actions.map((action) => (
                            <TouchableOpacity
                                key={action.key}
                                style={[
                                    styles.quickActionButton,
                                    action.key === "paid"
                                        ? styles.confirmButton
                                        : action.key === "failed"
                                            ? styles.failedButton
                                            : styles.refundButton,
                                ]}
                                disabled={updating}
                                onPress={() =>
                                    updatePaymentStatus(payment, action.key)
                                }
                            >
                                <Text style={styles.quickActionText}>
                                    {action.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}
            </TouchableOpacity>
        );
    };

    // ========================================
    // GIAO DIỆN
    // ========================================

    return (
        <View style={styles.container}>
            <StatusBar
                backgroundColor={COLORS.primary || "#14263D"}
                barStyle="light-content"
            />

            <View style={styles.header}>
                <Text style={styles.headerTitle}>
                    Quản lý thanh toán
                </Text>

                <Text style={styles.headerSubtitle}>
                    Theo dõi và quản lý giao dịch khách hàng
                </Text>
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => fetchPayments(true)}
                        colors={[COLORS.orange || "#FF851B"]}
                    />
                }
            >
                {/* THỐNG KÊ */}

                <View style={styles.statisticsGrid}>
                    <View style={styles.statCard}>
                        <Text style={styles.statLabel}>
                            Tổng giao dịch
                        </Text>
                        <Text style={styles.statValue}>
                            {statistics.all}
                        </Text>
                    </View>

                    <View style={styles.statCard}>
                        <Text style={styles.statLabel}>
                            Chờ thanh toán
                        </Text>
                        <Text style={[styles.statValue, { color: "#D97706" }]}>
                            {statistics.pending}
                        </Text>
                    </View>

                    <View style={styles.statCard}>
                        <Text style={styles.statLabel}>
                            Thành công
                        </Text>
                        <Text style={[styles.statValue, { color: "#15803D" }]}>
                            {statistics.paid}
                        </Text>
                    </View>

                    <View style={styles.statCard}>
                        <Text style={styles.statLabel}>
                            Thất bại
                        </Text>
                        <Text style={[styles.statValue, { color: "#DC2626" }]}>
                            {statistics.failed}
                        </Text>
                    </View>
                </View>

                <View style={styles.revenueCard}>
                    <Text style={styles.revenueLabel}>
                        Tổng tiền giao dịch đã thanh toán
                    </Text>

                    <Text style={styles.revenueValue}>
                        {formatMoney(statistics.revenue)}
                    </Text>
                </View>

                {/* TÌM KIẾM */}

                <View style={styles.searchContainer}>
                    <Text style={styles.searchIcon}>⌕</Text>

                    <TextInput
                        style={styles.searchInput}
                        placeholder="Tìm khách hàng, dịch vụ, mã giao dịch..."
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

                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.filterScroll}
                    contentContainerStyle={styles.filterContent}
                >
                    {FILTERS.map((filter) => {
                        const active = activeFilter === filter.key;

                        const amount =
                            filter.key === "all"
                                ? statistics.all
                                : statistics[filter.key];

                        return (
                            <TouchableOpacity
                                key={filter.key}
                                style={[
                                    styles.filterButton,
                                    active && styles.filterButtonActive,
                                ]}
                                onPress={() => setActiveFilter(filter.key)}
                            >
                                <Text
                                    style={[
                                        styles.filterText,
                                        active && styles.filterTextActive,
                                    ]}
                                >
                                    {filter.label} ({amount})
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>

                {/* DANH SÁCH */}

                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>
                        Danh sách giao dịch
                    </Text>

                    <Text style={styles.resultCount}>
                        {filteredPayments.length} kết quả
                    </Text>
                </View>

                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator
                            size="large"
                            color={COLORS.orange || "#FF851B"}
                        />

                        <Text style={styles.loadingText}>
                            Đang tải thanh toán...
                        </Text>
                    </View>
                ) : filteredPayments.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyIcon}>▤</Text>

                        <Text style={styles.emptyTitle}>
                            Không có giao dịch
                        </Text>

                        <Text style={styles.emptyText}>
                            Chưa tìm thấy giao dịch phù hợp.
                        </Text>

                        <TouchableOpacity
                            style={styles.retryButton}
                            onPress={() => fetchPayments()}
                        >
                            <Text style={styles.retryButtonText}>
                                Tải lại danh sách
                            </Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    filteredPayments.map(renderPaymentItem)
                )}

                <View style={{ height: 20 }} />
            </ScrollView>

            {/* MENU ADMIN */}

            <AdminMenu activeRoute="ManagePayments" />

            {/* MODAL CHI TIẾT */}

            <Modal
                visible={detailVisible}
                transparent
                animationType="slide"
                onRequestClose={closeDetail}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                Chi tiết thanh toán
                            </Text>

                            <TouchableOpacity
                                onPress={closeDetail}
                                style={styles.closeButton}
                                disabled={updating}
                            >
                                <Text style={styles.closeText}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        {selectedPayment && (
                            <ScrollView
                                showsVerticalScrollIndicator={false}
                                contentContainerStyle={styles.modalContent}
                            >
                                <View style={styles.modalAmountBox}>
                                    <Text style={styles.modalAmountLabel}>
                                        Số tiền giao dịch
                                    </Text>

                                    <Text style={styles.modalAmount}>
                                        {formatMoney(selectedPayment.amount)}
                                    </Text>

                                    {renderStatus(selectedPayment.status)}
                                </View>

                                <Text style={styles.detailSectionTitle}>
                                    Thông tin khách hàng
                                </Text>

                                <DetailRow
                                    label="Khách hàng"
                                    value={getCustomerName(selectedPayment)}
                                />

                                <DetailRow
                                    label="Email"
                                    value={getCustomerEmail(selectedPayment)}
                                />

                                <Text style={styles.detailSectionTitle}>
                                    Thông tin giao dịch
                                </Text>

                                <DetailRow
                                    label="Mã thanh toán"
                                    value={selectedPayment._id}
                                />

                                <DetailRow
                                    label="Mã giao dịch"
                                    value={selectedPayment.transactionCode || "Chưa có"}
                                />

                                <DetailRow
                                    label="Phương thức"
                                    value={
                                        selectedPayment.method === "cash"
                                            ? "Tiền mặt"
                                            : selectedPayment.method === "bank"
                                                ? "Chuyển khoản"
                                                : selectedPayment.method || "Chưa xác định"
                                    }
                                />

                                <DetailRow
                                    label="Dịch vụ"
                                    value={getServiceName(selectedPayment)}
                                />

                                <DetailRow
                                    label="Phương tiện"
                                    value={getVehicleName(selectedPayment)}
                                />

                                <DetailRow
                                    label="Biển số"
                                    value={getPlateNumber(selectedPayment) || "Chưa có"}
                                />

                                <DetailRow
                                    label="Ngày tạo"
                                    value={formatDate(selectedPayment.createdAt)}
                                />

                                <DetailRow
                                    label="Ngày thanh toán"
                                    value={formatDate(selectedPayment.paidAt)}
                                />

                                <DetailRow
                                    label="Ghi chú"
                                    value={selectedPayment.note || "Không có"}
                                />

                                {/* NÚT CẬP NHẬT TRẠNG THÁI */}

                                {getAllowedActions(selectedPayment.status).map(
                                    (action) => (
                                        <TouchableOpacity
                                            key={action.key}
                                            style={[
                                                styles.modalActionButton,
                                                action.key === "paid"
                                                    ? styles.confirmButton
                                                    : action.key === "failed"
                                                        ? styles.failedButton
                                                        : styles.refundButton,
                                            ]}
                                            disabled={updating}
                                            onPress={() =>
                                                updatePaymentStatus(
                                                    selectedPayment,
                                                    action.key
                                                )
                                            }
                                        >
                                            {updating ? (
                                                <ActivityIndicator color="#FFFFFF" />
                                            ) : (
                                                <Text style={styles.modalActionText}>
                                                    {action.label}
                                                </Text>
                                            )}
                                        </TouchableOpacity>
                                    )
                                )}

                                {getAllowedActions(selectedPayment.status).length === 0 && (
                                    <View style={styles.finalStatusBox}>
                                        <Text style={styles.finalStatusText}>
                                            Giao dịch này không còn thao tác cập nhật.
                                        </Text>
                                    </View>
                                )}
                            </ScrollView>
                        )}
                    </View>
                </View>
            </Modal>
        </View>
    );
}

// ============================================
// COMPONENT DÒNG CHI TIẾT
// ============================================

function DetailRow({ label, value }) {
    return (
        <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>{label}</Text>

            <Text style={styles.detailValue}>
                {String(value || "Chưa có")}
            </Text>
        </View>
    );
}

// ============================================
// STYLES
// ============================================

const NAVY = COLORS.primary || "#14263D";
const ORANGE = COLORS.orange || "#FF851B";

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F3F5F9",
    },

    header: {
        backgroundColor: NAVY,
        paddingHorizontal: 20,
        paddingTop: 18,
        paddingBottom: 22,
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
    },

    headerTitle: {
        color: "#FFFFFF",
        fontSize: 22,
        fontWeight: "bold",
    },

    headerSubtitle: {
        color: "#CBD5E1",
        fontSize: 12,
        marginTop: 5,
    },

    scrollView: {
        flex: 1,
    },

    content: {
        padding: 15,
    },

    statisticsGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
        gap: 10,
    },

    statCard: {
        width: "48%",
        backgroundColor: "#FFFFFF",
        padding: 14,
        borderRadius: 13,
        borderWidth: 1,
        borderColor: "#E8EDF3",
    },

    statLabel: {
        fontSize: 12,
        color: "#64748B",
    },

    statValue: {
        fontSize: 24,
        fontWeight: "bold",
        color: NAVY,
        marginTop: 7,
    },

    revenueCard: {
        backgroundColor: NAVY,
        borderRadius: 13,
        padding: 16,
        marginTop: 12,
    },

    revenueLabel: {
        color: "#CBD5E1",
        fontSize: 12,
    },

    revenueValue: {
        color: "#FFFFFF",
        fontSize: 23,
        fontWeight: "bold",
        marginTop: 7,
    },

    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        paddingHorizontal: 13,
        height: 48,
        marginTop: 18,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },

    searchIcon: {
        fontSize: 25,
        color: "#64748B",
        marginRight: 9,
    },

    searchInput: {
        flex: 1,
        fontSize: 13,
        color: "#1E293B",
    },

    clearSearch: {
        fontSize: 17,
        color: "#64748B",
        padding: 5,
    },

    filterScroll: {
        marginTop: 15,
        flexGrow: 0,
    },

    filterContent: {
        gap: 8,
        paddingBottom: 4,
    },

    filterButton: {
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },

    filterButtonActive: {
        backgroundColor: NAVY,
        borderColor: NAVY,
    },

    filterText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#64748B",
    },

    filterTextActive: {
        color: "#FFFFFF",
    },

    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 20,
        marginBottom: 12,
    },

    sectionTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: NAVY,
    },

    resultCount: {
        fontSize: 12,
        color: "#64748B",
    },

    paymentCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 14,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#E8EDF3",
        elevation: 2,
    },

    cardTop: {
        flexDirection: "row",
        alignItems: "center",
    },

    customerAvatar: {
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: "#FFF0E3",
        justifyContent: "center",
        alignItems: "center",
    },

    avatarText: {
        color: ORANGE,
        fontSize: 18,
        fontWeight: "bold",
    },

    customerInfo: {
        flex: 1,
        marginLeft: 10,
        marginRight: 5,
    },

    customerName: {
        fontSize: 14,
        fontWeight: "bold",
        color: NAVY,
    },

    customerEmail: {
        fontSize: 11,
        color: "#64748B",
        marginTop: 3,
    },

    statusBadge: {
        paddingHorizontal: 9,
        paddingVertical: 6,
        borderRadius: 20,
        alignSelf: "flex-start",
    },

    statusText: {
        fontSize: 10,
        fontWeight: "bold",
    },

    cardDivider: {
        height: 1,
        backgroundColor: "#EDF0F4",
        marginVertical: 13,
    },

    infoRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 9,
    },

    infoLabel: {
        color: "#64748B",
        fontSize: 12,
    },

    infoValue: {
        color: "#1E293B",
        fontSize: 12,
        fontWeight: "600",
        maxWidth: "62%",
        textAlign: "right",
    },

    amountRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: "#F8FAFC",
        padding: 11,
        borderRadius: 9,
        marginTop: 4,
    },

    amountLabel: {
        fontSize: 12,
        color: "#475569",
        fontWeight: "600",
    },

    amountValue: {
        fontSize: 17,
        fontWeight: "bold",
        color: ORANGE,
    },

    cardBottom: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 12,
    },

    dateText: {
        color: "#94A3B8",
        fontSize: 10,
    },

    detailLink: {
        color: ORANGE,
        fontSize: 11,
        fontWeight: "bold",
    },

    quickActions: {
        flexDirection: "row",
        gap: 8,
        marginTop: 12,
    },

    quickActionButton: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 8,
        alignItems: "center",
        justifyContent: "center",
    },

    quickActionText: {
        color: "#FFFFFF",
        fontSize: 11,
        fontWeight: "bold",
        textAlign: "center",
    },

    confirmButton: {
        backgroundColor: "#15803D",
    },

    failedButton: {
        backgroundColor: "#DC2626",
    },

    refundButton: {
        backgroundColor: "#2563EB",
    },

    loadingContainer: {
        alignItems: "center",
        paddingVertical: 45,
    },

    loadingText: {
        color: "#64748B",
        marginTop: 12,
        fontSize: 13,
    },

    emptyContainer: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 30,
        alignItems: "center",
        marginTop: 5,
    },

    emptyIcon: {
        fontSize: 35,
        color: "#94A3B8",
    },

    emptyTitle: {
        color: NAVY,
        fontSize: 15,
        fontWeight: "bold",
        marginTop: 12,
    },

    emptyText: {
        color: "#94A3B8",
        fontSize: 12,
        marginTop: 5,
        textAlign: "center",
    },

    retryButton: {
        backgroundColor: NAVY,
        paddingHorizontal: 20,
        paddingVertical: 11,
        borderRadius: 9,
        marginTop: 15,
    },

    retryButtonText: {
        color: "#FFFFFF",
        fontSize: 12,
        fontWeight: "bold",
    },

    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "flex-end",
    },

    modalContainer: {
        backgroundColor: "#FFFFFF",
        borderTopLeftRadius: 22,
        borderTopRightRadius: 22,
        maxHeight: "90%",
        paddingBottom: 25,
    },

    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingVertical: 17,
        borderBottomWidth: 1,
        borderBottomColor: "#E2E8F0",
    },

    modalTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: NAVY,
    },

    closeButton: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: "#F1F5F9",
        justifyContent: "center",
        alignItems: "center",
    },

    closeText: {
        color: "#475569",
        fontSize: 16,
    },

    modalContent: {
        padding: 20,
        paddingBottom: 30,
    },

    modalAmountBox: {
        backgroundColor: "#F8FAFC",
        borderRadius: 13,
        padding: 18,
        alignItems: "center",
        marginBottom: 20,
    },

    modalAmountLabel: {
        color: "#64748B",
        fontSize: 12,
    },

    modalAmount: {
        color: ORANGE,
        fontSize: 27,
        fontWeight: "bold",
        marginVertical: 10,
    },

    detailSectionTitle: {
        fontSize: 14,
        color: NAVY,
        fontWeight: "bold",
        marginTop: 12,
        marginBottom: 9,
    },

    detailRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 11,
        borderBottomWidth: 1,
        borderBottomColor: "#F1F5F9",
        gap: 12,
    },

    detailLabel: {
        color: "#64748B",
        fontSize: 12,
        flex: 0.8,
    },

    detailValue: {
        color: "#1E293B",
        fontSize: 12,
        fontWeight: "600",
        flex: 1.2,
        textAlign: "right",
    },

    modalActionButton: {
        minHeight: 46,
        borderRadius: 10,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 12,
        paddingHorizontal: 12,
    },

    modalActionText: {
        color: "#FFFFFF",
        fontSize: 13,
        fontWeight: "bold",
    },

    finalStatusBox: {
        backgroundColor: "#F1F5F9",
        padding: 13,
        borderRadius: 9,
        marginTop: 15,
    },

    finalStatusText: {
        color: "#64748B",
        fontSize: 12,
        textAlign: "center",
    },
});
