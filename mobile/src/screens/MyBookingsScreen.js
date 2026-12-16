
import React, {
    useCallback,
    useState,
} from "react";

import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
    Image,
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
    warning: "#F59E0B",
};

// ==============================
// BANK INFORMATION
// ==============================

const BANK_INFO = {
    bankName: "MB Bank",
    bankBin: "970422",
    accountNumber: "0364944914",
    accountName: "NGUYEN HOANG HAI",
};

// ==============================
// STATUS CONFIG
// ==============================

const BOOKING_STATUS = {
    pending: {
        label: "Chờ xác nhận",
        color: "#F59E0B",
        background: "#FEF3C7",
    },
    confirmed: {
        label: "Đã xác nhận",
        color: "#2563EB",
        background: "#DBEAFE",
    },
    inProgress: {
        label: "Đang thực hiện",
        color: "#7C3AED",
        background: "#EDE9FE",
    },
    completed: {
        label: "Hoàn thành",
        color: "#16A34A",
        background: "#DCFCE7",
    },
    cancelled: {
        label: "Đã hủy",
        color: "#DC2626",
        background: "#FEE2E2",
    },
};

const PAYMENT_STATUS = {
    pending: {
        label: "Chờ thanh toán",
        color: "#D97706",
        background: "#FEF3C7",
    },
    paid: {
        label: "Đã thanh toán",
        color: "#16A34A",
        background: "#DCFCE7",
    },
    failed: {
        label: "Thanh toán thất bại",
        color: "#DC2626",
        background: "#FEE2E2",
    },
    refunded: {
        label: "Đã hoàn tiền",
        color: "#2563EB",
        background: "#DBEAFE",
    },
};

// ==============================
// HELPER FUNCTIONS
// ==============================

const formatMoney = (amount) => {
    return `${Number(amount || 0).toLocaleString("vi-VN")} đ`;
};

const formatDate = (dateString) => {
    if (!dateString) return "Chưa có";

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
        return "Chưa có";
    }

    return date.toLocaleDateString("vi-VN");
};

const getId = (value) => {
    if (!value) return "";

    if (typeof value === "object") {
        return value._id || value.id || "";
    }

    return String(value);
};

const getPaymentForBooking = (payments, bookingId) => {
    return payments.find((payment) => {
        return getId(payment.booking) === getId(bookingId);
    });
};

// Lấy mã chuyển khoản ACxxxxxxxxxx từ ghi chú thanh toán
const getTransferCode = (note) => {
    if (!note) return "";

    const match = String(note).match(/AC\d{10}/);

    return match ? match[0] : "";
};

// Tạo URL QR VietQR
const createVietQRUrl = (amount, transferCode) => {
    const params = new URLSearchParams({
        amount: String(Math.round(Number(amount || 0))),
        addInfo: transferCode,
        accountName: BANK_INFO.accountName,
    });

    return `https://img.vietqr.io/image/${BANK_INFO.bankBin}-${BANK_INFO.accountNumber}-compact2.png?${params.toString()}`;
};

// ==============================
// MAIN SCREEN
// ==============================

export default function MyBookingsScreen() {
    const [bookings, setBookings] = useState([]);
    const [payments, setPayments] = useState([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [cancellingId, setCancellingId] = useState(null);

    const [expandedId, setExpandedId] = useState(null);

    // ==============================
    // LOAD DATA
    // ==============================

    const loadData = useCallback(async (showLoading = true) => {
        try {
            if (showLoading) {
                setLoading(true);
            }

            const [bookingResponse, paymentResponse] =
                await Promise.all([
                    api.get("/api/bookings/my"),
                    api.get("/api/payments/my"),
                ]);

            const bookingData =
                bookingResponse.data?.bookings ||
                bookingResponse.data?.data?.bookings ||
                [];

            const paymentData =
                paymentResponse.data?.payments ||
                paymentResponse.data?.data?.payments ||
                [];

            setBookings(
                Array.isArray(bookingData) ? bookingData : []
            );

            setPayments(
                Array.isArray(paymentData) ? paymentData : []
            );
        } catch (error) {
            console.log(
                "Load bookings error:",
                error.response?.data || error.message
            );

            Alert.alert(
                "Lỗi",
                error.response?.data?.message ||
                "Không thể tải danh sách lịch đặt. Vui lòng thử lại."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    // Tự tải lại khi mở màn hình
    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [loadData])
    );

    // ==============================
    // REFRESH
    // ==============================

    const handleRefresh = () => {
        setRefreshing(true);
        loadData(false);
    };

    // ==============================
    // CANCEL BOOKING
    // ==============================

    const handleCancelBooking = (booking) => {
        const bookingId = getId(booking._id);

        Alert.alert(
            "Xác nhận hủy lịch",
            "Bạn có chắc chắn muốn hủy lịch đặt này không?",
            [
                {
                    text: "Không",
                    style: "cancel",
                },
                {
                    text: "Hủy lịch",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            setCancellingId(bookingId);

                            await api.patch(
                                `/api/bookings/${bookingId}/cancel`
                            );

                            Alert.alert(
                                "Thành công",
                                "Lịch đặt đã được hủy."
                            );

                            await loadData(false);
                        } catch (error) {
                            console.log(
                                "Cancel booking error:",
                                error.response?.data || error.message
                            );

                            Alert.alert(
                                "Không thể hủy lịch",
                                error.response?.data?.message ||
                                "Backend không cho phép hủy lịch này."
                            );
                        } finally {
                            setCancellingId(null);
                        }
                    },
                },
            ]
        );
    };

    // ==============================
    // BOOKING CARD
    // ==============================

    const renderBooking = (booking) => {
        const bookingId = getId(booking._id);

        const service =
            booking.service && typeof booking.service === "object"
                ? booking.service
                : {};

        const vehicle =
            booking.vehicle && typeof booking.vehicle === "object"
                ? booking.vehicle
                : {};

        const payment = getPaymentForBooking(
            payments,
            booking._id
        );

        const bookingStatus =
            BOOKING_STATUS[booking.status] ||
            BOOKING_STATUS.pending;

        const paymentStatus = payment
            ? PAYMENT_STATUS[payment.status] ||
              PAYMENT_STATUS.pending
            : null;

        const isExpanded = expandedId === bookingId;

        const canCancel = [
            "pending",
            "confirmed",
        ].includes(booking.status);

        const transferCode = payment
            ? getTransferCode(payment.note)
            : "";

        const isBankTransfer =
            payment?.method === "bank";

        const showQR =
            payment &&
            isBankTransfer &&
            payment.status === "pending" &&
            booking.status !== "cancelled";

        const paymentAmount =
            payment?.amount ?? booking.totalPrice ?? 0;

        return (
            <View
                key={bookingId}
                style={styles.bookingCard}
            >
                {/* CARD HEADER */}

                <View style={styles.cardHeader}>
                    <View style={styles.bookingTitle}>
                        <Text style={styles.bookingCode}>
                            MÃ LỊCH ĐẶT
                        </Text>

                        <Text style={styles.bookingId}>
                            #{bookingId.slice(-8).toUpperCase()}
                        </Text>
                    </View>

                    <View
                        style={[
                            styles.statusBadge,
                            {
                                backgroundColor:
                                    bookingStatus.background,
                            },
                        ]}
                    >
                        <Text
                            style={[
                                styles.statusText,
                                {
                                    color: bookingStatus.color,
                                },
                            ]}
                        >
                            {bookingStatus.label}
                        </Text>
                    </View>
                </View>

                <View style={styles.separator} />

                {/* SERVICE */}

                <View style={styles.infoRow}>
                    <View style={styles.infoIcon}>
                        <Text style={styles.iconText}>✦</Text>
                    </View>

                    <View style={styles.infoContent}>
                        <Text style={styles.infoLabel}>
                            Dịch vụ
                        </Text>

                        <Text style={styles.infoValue}>
                            {service.name || "Dịch vụ AutoCare"}
                        </Text>
                    </View>
                </View>

                {/* VEHICLE */}

                <View style={styles.infoRow}>
                    <View style={styles.infoIcon}>
                        <Text style={styles.iconText}>🚗</Text>
                    </View>

                    <View style={styles.infoContent}>
                        <Text style={styles.infoLabel}>
                            Xe sử dụng
                        </Text>

                        <Text style={styles.infoValue}>
                            {vehicle.brand || ""}
                            {" "}
                            {vehicle.model || "Chưa có thông tin xe"}
                        </Text>

                        {vehicle.licensePlate ? (
                            <Text style={styles.subInfo}>
                                Biển số: {vehicle.licensePlate}
                            </Text>
                        ) : null}
                    </View>
                </View>

                {/* DATE */}

                <View style={styles.infoRow}>
                    <View style={styles.infoIcon}>
                        <Text style={styles.iconText}>📅</Text>
                    </View>

                    <View style={styles.infoContent}>
                        <Text style={styles.infoLabel}>
                            Ngày đặt
                        </Text>

                        <Text style={styles.infoValue}>
                            {formatDate(booking.bookingDate)}
                        </Text>
                    </View>
                </View>

                {/* TIME */}

                <View style={styles.infoRow}>
                    <View style={styles.infoIcon}>
                        <Text style={styles.iconText}>🕒</Text>
                    </View>

                    <View style={styles.infoContent}>
                        <Text style={styles.infoLabel}>
                            Giờ đặt
                        </Text>

                        <Text style={styles.infoValue}>
                            {booking.bookingTime || "Chưa có"}
                        </Text>
                    </View>
                </View>

                {/* TOTAL */}

                <View style={styles.totalBox}>
                    <Text style={styles.totalLabel}>
                        Tổng chi phí
                    </Text>

                    <Text style={styles.totalPrice}>
                        {formatMoney(booking.totalPrice)}
                    </Text>
                </View>

                {/* EXPAND BUTTON */}

                <TouchableOpacity
                    style={styles.detailButton}
                    activeOpacity={0.8}
                    onPress={() => {
                        setExpandedId(
                            isExpanded ? null : bookingId
                        );
                    }}
                >
                    <Text style={styles.detailButtonText}>
                        {isExpanded
                            ? "Thu gọn chi tiết"
                            : "Xem chi tiết và thanh toán"}
                    </Text>

                    <Text style={styles.arrow}>
                        {isExpanded ? "▲" : "▼"}
                    </Text>
                </TouchableOpacity>

                {/* EXPANDED DETAILS */}

                {isExpanded && (
                    <View style={styles.expandedContent}>
                        <Text style={styles.sectionTitle}>
                            Chi tiết lịch đặt
                        </Text>

                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>
                                Mã lịch
                            </Text>

                            <Text style={styles.detailValue}>
                                {bookingId}
                            </Text>
                        </View>

                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>
                                Thời lượng
                            </Text>

                            <Text style={styles.detailValue}>
                                {service.duration
                                    ? `${service.duration} phút`
                                    : "Chưa có thông tin"}
                            </Text>
                        </View>

                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>
                                Ghi chú
                            </Text>

                            <Text style={styles.detailValue}>
                                {booking.note || "Không có"}
                            </Text>
                        </View>

                        <View style={styles.separator} />

                        {/* PAYMENT */}

                        <Text style={styles.sectionTitle}>
                            Thông tin thanh toán
                        </Text>

                        {!payment ? (
                            <View style={styles.emptyPayment}>
                                <Text style={styles.emptyPaymentText}>
                                    Chưa có thông tin thanh toán cho lịch đặt này.
                                </Text>
                            </View>
                        ) : (
                            <>
                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>
                                        Phương thức
                                    </Text>

                                    <Text style={styles.detailValue}>
                                        {payment.method === "bank"
                                            ? "Chuyển khoản ngân hàng"
                                            : payment.method === "cash"
                                                ? "Tiền mặt"
                                                : payment.method}
                                    </Text>
                                </View>

                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>
                                        Số tiền
                                    </Text>

                                    <Text style={styles.detailValue}>
                                        {formatMoney(paymentAmount)}
                                    </Text>
                                </View>

                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>
                                        Trạng thái
                                    </Text>

                                    <View
                                        style={[
                                            styles.statusBadge,
                                            {
                                                backgroundColor:
                                                    paymentStatus.background,
                                            },
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.statusText,
                                                {
                                                    color:
                                                        paymentStatus.color,
                                                },
                                            ]}
                                        >
                                            {paymentStatus.label}
                                        </Text>
                                    </View>
                                </View>

                                {payment.transactionCode ? (
                                    <View style={styles.detailRow}>
                                        <Text style={styles.detailLabel}>
                                            Mã giao dịch
                                        </Text>

                                        <Text style={styles.detailValue}>
                                            {payment.transactionCode}
                                        </Text>
                                    </View>
                                ) : null}

                                {payment.paidAt ? (
                                    <View style={styles.detailRow}>
                                        <Text style={styles.detailLabel}>
                                            Ngày thanh toán
                                        </Text>

                                        <Text style={styles.detailValue}>
                                            {formatDate(payment.paidAt)}
                                        </Text>
                                    </View>
                                ) : null}

                                {/* BANK QR */}

                                {showQR && (
                                    <View style={styles.qrContainer}>
                                        <Text style={styles.qrTitle}>
                                            QUÉT MÃ QR ĐỂ CHUYỂN KHOẢN
                                        </Text>

                                        {transferCode ? (
                                            <>
                                                <Image
                                                    source={{
                                                        uri: createVietQRUrl(
                                                            paymentAmount,
                                                            transferCode
                                                        ),
                                                    }}
                                                    style={styles.qrImage}
                                                    resizeMode="contain"
                                                />

                                                <Text style={styles.qrAmount}>
                                                    {formatMoney(paymentAmount)}
                                                </Text>

                                                <View style={styles.bankInfoBox}>
                                                    <Text style={styles.bankInfoText}>
                                                        Ngân hàng: {BANK_INFO.bankName}
                                                    </Text>

                                                    <Text style={styles.bankInfoText}>
                                                        Số tài khoản: {BANK_INFO.accountNumber}
                                                    </Text>

                                                    <Text style={styles.bankInfoText}>
                                                        Chủ tài khoản: {BANK_INFO.accountName}
                                                    </Text>

                                                    <Text style={styles.transferCode}>
                                                        Nội dung chuyển khoản:
                                                    </Text>

                                                    <Text style={styles.transferCodeValue}>
                                                        {transferCode}
                                                    </Text>
                                                </View>

                                                <Text style={styles.qrNote}>
                                                    Vui lòng chuyển đúng số tiền và
                                                    nội dung chuyển khoản để thuận
                                                    tiện đối chiếu.
                                                </Text>
                                            </>
                                        ) : (
                                            <Text style={styles.qrWarning}>
                                                Không tìm thấy mã chuyển khoản trong
                                                thông tin thanh toán. Vui lòng liên
                                                hệ quản trị viên để được hỗ trợ.
                                            </Text>
                                        )}
                                    </View>
                                )}

                                {payment.status === "pending" &&
                                    !showQR && (
                                        <Text style={styles.paymentNotice}>
                                            Thanh toán đang chờ xử lý.
                                        </Text>
                                    )}
                            </>
                        )}

                        <View style={styles.separator} />

                        {/* CANCEL */}

                        {canCancel && (
                            <TouchableOpacity
                                style={styles.cancelButton}
                                disabled={cancellingId === bookingId}
                                onPress={() => handleCancelBooking(booking)}
                            >
                                {cancellingId === bookingId ? (
                                    <ActivityIndicator
                                        color={COLORS.white}
                                    />
                                ) : (
                                    <Text style={styles.cancelButtonText}>
                                        Hủy lịch đặt
                                    </Text>
                                )}
                            </TouchableOpacity>
                        )}
                    </View>
                )}
            </View>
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
                    Đang tải lịch đặt...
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
                <View>
                    <Text style={styles.headerTitle}>
                        Quản lý lịch đặt
                    </Text>

                    <Text style={styles.headerSubtitle}>
                        Theo dõi lịch chăm sóc xe của bạn
                    </Text>
                </View>

                <TouchableOpacity
                    style={styles.refreshButton}
                    onPress={handleRefresh}
                >
                    <Text style={styles.refreshIcon}>
                        ↻
                    </Text>
                </TouchableOpacity>
            </View>

            {/* SUMMARY */}

            <View style={styles.summaryCard}>
                <View style={styles.summaryItem}>
                    <Text style={styles.summaryNumber}>
                        {bookings.length}
                    </Text>

                    <Text style={styles.summaryLabel}>
                        Tổng lịch đặt
                    </Text>
                </View>

                <View style={styles.summaryDivider} />

                <View style={styles.summaryItem}>
                    <Text style={styles.summaryNumber}>
                        {
                            bookings.filter(
                                (item) =>
                                    item.status === "pending" ||
                                    item.status === "confirmed"
                            ).length
                        }
                    </Text>

                    <Text style={styles.summaryLabel}>
                        Đang chờ
                    </Text>
                </View>

                <View style={styles.summaryDivider} />

                <View style={styles.summaryItem}>
                    <Text style={styles.summaryNumber}>
                        {
                            bookings.filter(
                                (item) => item.status === "completed"
                            ).length
                        }
                    </Text>

                    <Text style={styles.summaryLabel}>
                        Hoàn thành
                    </Text>
                </View>
            </View>

            {/* BOOKING LIST */}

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
                {bookings.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyIcon}>
                            🚗
                        </Text>

                        <Text style={styles.emptyTitle}>
                            Chưa có lịch đặt
                        </Text>

                        <Text style={styles.emptyDescription}>
                            Bạn chưa có lịch chăm sóc xe nào.
                            Hãy đặt lịch dịch vụ để trải nghiệm AutoCare nhé!
                        </Text>
                    </View>
                ) : (
                    bookings.map(renderBooking)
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
        paddingTop: 18,
        paddingBottom: 24,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    headerTitle: {
        color: COLORS.white,
        fontSize: 22,
        fontWeight: "bold",
    },

    headerSubtitle: {
        color: "#CBD5E1",
        fontSize: 13,
        marginTop: 5,
    },

    refreshButton: {
        width: 42,
        height: 42,
        borderRadius: 12,
        backgroundColor: "#263B55",
        alignItems: "center",
        justifyContent: "center",
    },

    refreshIcon: {
        color: COLORS.white,
        fontSize: 28,
        fontWeight: "bold",
    },

    summaryCard: {
        backgroundColor: COLORS.white,
        marginHorizontal: 16,
        marginTop: -10,
        borderRadius: 16,
        paddingVertical: 18,
        flexDirection: "row",
        justifyContent: "space-around",
        alignItems: "center",
        elevation: 3,
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 8,
        shadowOffset: {
            width: 0,
            height: 3,
        },
    },

    summaryItem: {
        flex: 1,
        alignItems: "center",
    },

    summaryNumber: {
        color: COLORS.navy,
        fontSize: 21,
        fontWeight: "bold",
    },

    summaryLabel: {
        color: COLORS.muted,
        fontSize: 11,
        marginTop: 5,
    },

    summaryDivider: {
        width: 1,
        height: 34,
        backgroundColor: COLORS.border,
    },

    listContent: {
        paddingHorizontal: 16,
        paddingTop: 18,
    },

    bookingCard: {
        backgroundColor: COLORS.white,
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        elevation: 2,
        shadowColor: "#000",
        shadowOpacity: 0.04,
        shadowRadius: 6,
        shadowOffset: {
            width: 0,
            height: 2,
        },
    },

    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    bookingTitle: {
        flex: 1,
    },

    bookingCode: {
        color: COLORS.muted,
        fontSize: 10,
        fontWeight: "600",
        letterSpacing: 1,
    },

    bookingId: {
        color: COLORS.navy,
        fontSize: 16,
        fontWeight: "bold",
        marginTop: 4,
    },

    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 20,
        alignSelf: "flex-start",
    },

    statusText: {
        fontSize: 11,
        fontWeight: "bold",
    },

    separator: {
        height: 1,
        backgroundColor: COLORS.border,
        marginVertical: 14,
    },

    infoRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 14,
    },

    infoIcon: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: "#FFF3E8",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 12,
    },

    iconText: {
        fontSize: 16,
    },

    infoContent: {
        flex: 1,
    },

    infoLabel: {
        color: COLORS.muted,
        fontSize: 11,
        marginBottom: 3,
    },

    infoValue: {
        color: COLORS.text,
        fontSize: 14,
        fontWeight: "600",
    },

    subInfo: {
        color: COLORS.muted,
        fontSize: 12,
        marginTop: 3,
    },

    totalBox: {
        backgroundColor: "#FFF7ED",
        borderRadius: 12,
        padding: 14,
        marginTop: 2,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    totalLabel: {
        color: COLORS.text,
        fontSize: 13,
        fontWeight: "600",
    },

    totalPrice: {
        color: COLORS.orange,
        fontSize: 17,
        fontWeight: "bold",
    },

    detailButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 14,
    },

    detailButtonText: {
        color: COLORS.navy,
        fontSize: 13,
        fontWeight: "bold",
    },

    arrow: {
        color: COLORS.orange,
        marginLeft: 8,
        fontSize: 12,
    },

    expandedContent: {
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
        paddingTop: 15,
    },

    sectionTitle: {
        color: COLORS.navy,
        fontSize: 15,
        fontWeight: "bold",
        marginBottom: 14,
    },

    detailRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 13,
        gap: 12,
    },

    detailLabel: {
        color: COLORS.muted,
        fontSize: 12,
        flex: 1,
    },

    detailValue: {
        color: COLORS.text,
        fontSize: 12,
        fontWeight: "600",
        flex: 1.5,
        textAlign: "right",
    },

    emptyPayment: {
        padding: 14,
        backgroundColor: COLORS.background,
        borderRadius: 10,
    },

    emptyPaymentText: {
        color: COLORS.muted,
        fontSize: 12,
        lineHeight: 19,
    },

    paymentNotice: {
        color: COLORS.warning,
        fontSize: 12,
        marginTop: 10,
    },

    qrContainer: {
        backgroundColor: "#FFF7ED",
        borderRadius: 14,
        padding: 15,
        marginTop: 12,
        alignItems: "center",
    },

    qrTitle: {
        color: COLORS.navy,
        fontSize: 13,
        fontWeight: "bold",
        textAlign: "center",
        marginBottom: 12,
    },

    qrImage: {
        width: 230,
        height: 230,
        backgroundColor: COLORS.white,
        borderRadius: 10,
    },

    qrAmount: {
        color: COLORS.orange,
        fontSize: 21,
        fontWeight: "bold",
        marginTop: 12,
        marginBottom: 14,
    },

    bankInfoBox: {
        width: "100%",
        backgroundColor: COLORS.white,
        borderRadius: 10,
        padding: 13,
    },

    bankInfoText: {
        color: COLORS.text,
        fontSize: 12,
        marginBottom: 8,
    },

    transferCode: {
        color: COLORS.muted,
        fontSize: 11,
        marginTop: 5,
    },

    transferCodeValue: {
        color: COLORS.orange,
        fontSize: 16,
        fontWeight: "bold",
        marginTop: 5,
    },

    qrNote: {
        color: COLORS.muted,
        fontSize: 11,
        lineHeight: 18,
        textAlign: "center",
        marginTop: 12,
    },

    qrWarning: {
        color: COLORS.danger,
        fontSize: 12,
        textAlign: "center",
        lineHeight: 19,
    },

    cancelButton: {
        backgroundColor: COLORS.danger,
        paddingVertical: 13,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 5,
    },

    cancelButtonText: {
        color: COLORS.white,
        fontSize: 13,
        fontWeight: "bold",
    },

    loadingContainer: {
        flex: 1,
        backgroundColor: COLORS.background,
        alignItems: "center",
        justifyContent: "center",
    },

    loadingText: {
        color: COLORS.muted,
        marginTop: 12,
        fontSize: 13,
    },

    emptyContainer: {
        backgroundColor: COLORS.white,
        borderRadius: 16,
        padding: 28,
        alignItems: "center",
        marginTop: 20,
    },

    emptyIcon: {
        fontSize: 48,
        marginBottom: 15,
    },

    emptyTitle: {
        color: COLORS.navy,
        fontSize: 17,
        fontWeight: "bold",
    },

    emptyDescription: {
        color: COLORS.muted,
        fontSize: 12,
        textAlign: "center",
        lineHeight: 20,
        marginTop: 10,
    },
});
