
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

const STAR_FILTERS = ["Tất cả", "5", "4", "3", "2", "1"];

const getId = (value) => {
    if (!value) return "";
    return typeof value === "object" ? value._id || "" : value;
};

const formatDate = (date) => {
    if (!date) return "Chưa có ngày";

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) return "Chưa có ngày";

    return value.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });
};

const getReviewInfo = (review) => {
    const booking = review?.booking || {};
    const user = review?.user || {};
    const vehicle = booking?.vehicle || {};
    const service = booking?.service || {};

    return {
        customerName:
            user?.name || "Khách hàng",
        email:
            user?.email || "",
        serviceName:
            service?.name || "Dịch vụ",
        vehicleName:
            vehicle?.name ||
            vehicle?.model ||
            vehicle?.brand ||
            "Chưa có thông tin xe",
        licensePlate:
            vehicle?.licensePlate ||
            vehicle?.license_plate ||
            vehicle?.plateNumber ||
            "",
    };
};

export default function ManageReviews() {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [search, setSearch] = useState("");
    const [selectedFilter, setSelectedFilter] = useState("Tất cả");
    const [selectedReview, setSelectedReview] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    // =====================================
    // LẤY DANH SÁCH ĐÁNH GIÁ
    // Admin Token
    // GET /api/reviews
    // =====================================
    const fetchReviews = useCallback(async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            const response = await api.get("/api/reviews");

            const data = response?.data;

            const reviewList = Array.isArray(data)
                ? data
                : Array.isArray(data?.reviews)
                    ? data.reviews
                    : Array.isArray(data?.data?.reviews)
                        ? data.data.reviews
                        : [];

            setReviews(reviewList);
        } catch (error) {
            console.log(
                "FETCH REVIEWS ERROR:",
                error?.response?.data || error.message
            );

            Alert.alert(
                "Lỗi",
                error?.response?.data?.message ||
                "Không thể tải danh sách đánh giá."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            fetchReviews();
        }, [fetchReviews])
    );

    // =====================================
    // LỌC VÀ TÌM KIẾM
    // =====================================
    const filteredReviews = useMemo(() => {
        return reviews.filter((review) => {
            const info = getReviewInfo(review);

            const keyword = search.trim().toLowerCase();

            const matchesSearch =
                !keyword ||
                info.customerName.toLowerCase().includes(keyword) ||
                info.email.toLowerCase().includes(keyword) ||
                info.serviceName.toLowerCase().includes(keyword) ||
                info.vehicleName.toLowerCase().includes(keyword) ||
                (review.comment || "").toLowerCase().includes(keyword);

            const matchesRating =
                selectedFilter === "Tất cả" ||
                Number(review.rating) === Number(selectedFilter);

            return matchesSearch && matchesRating;
        });
    }, [reviews, search, selectedFilter]);

    // =====================================
    // THỐNG KÊ
    // =====================================
    const averageRating = reviews.length
        ? (
            reviews.reduce(
                (total, item) => total + Number(item.rating || 0),
                0
            ) / reviews.length
        ).toFixed(1)
        : "0.0";

    const fiveStarCount = reviews.filter(
        (item) => Number(item.rating) === 5
    ).length;

    const lowStarCount = reviews.filter(
        (item) => Number(item.rating) <= 2
    ).length;

    // =====================================
    // XÓA ĐÁNH GIÁ
    // Admin Token
    // DELETE /api/reviews/:id
    // =====================================
    const handleDeleteReview = (review) => {
        const reviewId = getId(review?._id);

        if (!reviewId) {
            Alert.alert("Lỗi", "Không tìm thấy ID đánh giá.");
            return;
        }

        Alert.alert(
            "Xác nhận xóa",
            "Bạn có chắc chắn muốn xóa đánh giá này không?",
            [
                {
                    text: "Hủy",
                    style: "cancel",
                },
                {
                    text: "Xóa",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            setDeletingId(reviewId);

                            await api.delete(`/api/reviews/${reviewId}`);

                            setReviews((previous) =>
                                previous.filter(
                                    (item) => getId(item._id) !== reviewId
                                )
                            );

                            if (
                                getId(selectedReview?._id) === reviewId
                            ) {
                                setSelectedReview(null);
                            }

                            Alert.alert(
                                "Thành công",
                                "Đã xóa đánh giá."
                            );
                        } catch (error) {
                            console.log(
                                "DELETE REVIEW ERROR:",
                                error?.response?.data || error.message
                            );

                            Alert.alert(
                                "Lỗi",
                                error?.response?.data?.message ||
                                "Không thể xóa đánh giá."
                            );
                        } finally {
                            setDeletingId(null);
                        }
                    },
                },
            ]
        );
    };

    // =====================================
    // HIỂN THỊ SAO
    // =====================================
    const renderStars = (rating, size = 17) => {
        const score = Number(rating) || 0;

        return (
            <View style={styles.stars}>
                {[1, 2, 3, 4, 5].map((star) => (
                    <Text
                        key={star}
                        style={{
                            fontSize: size,
                            color: star <= score ? "#F5A623" : "#D7DCE3",
                        }}
                    >
                        ★
                    </Text>
                ))}
            </View>
        );
    };

    // =====================================
    // THẺ ĐÁNH GIÁ
    // =====================================
    const renderReviewItem = (review) => {
        const info = getReviewInfo(review);
        const reviewId = getId(review._id);
        const isDeleting = deletingId === reviewId;

        return (
            <TouchableOpacity
                key={reviewId}
                activeOpacity={0.85}
                style={styles.reviewCard}
                onPress={() => setSelectedReview(review)}
            >
                <View style={styles.reviewTop}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                            {info.customerName.charAt(0).toUpperCase()}
                        </Text>
                    </View>

                    <View style={styles.customerInfo}>
                        <Text style={styles.customerName}>
                            {info.customerName}
                        </Text>

                        <Text style={styles.customerEmail}>
                            {info.email || "Không có email"}
                        </Text>

                        <Text style={styles.reviewDate}>
                            {formatDate(review.createdAt)}
                        </Text>
                    </View>

                    <View style={styles.ratingBadge}>
                        <Text style={styles.ratingText}>
                            {Number(review.rating) || 0}/5
                        </Text>
                        <Text style={styles.ratingStar}>★</Text>
                    </View>
                </View>

                <View style={styles.ratingRow}>
                    {renderStars(review.rating)}
                </View>

                <View style={styles.serviceBox}>
                    <Text style={styles.serviceLabel}>DỊCH VỤ</Text>
                    <Text style={styles.serviceName}>
                        {info.serviceName}
                    </Text>
                    <Text style={styles.vehicleName}>
                        Xe: {info.vehicleName}
                    </Text>

                    {!!info.licensePlate && (
                        <Text style={styles.vehicleName}>
                            Biển số: {info.licensePlate}
                        </Text>
                    )}
                </View>

                <Text style={styles.commentLabel}>NỘI DUNG ĐÁNH GIÁ</Text>

                <Text style={styles.comment} numberOfLines={4}>
                    {review.comment || "Không có nội dung"}
                </Text>

                <View style={styles.cardFooter}>
                    <TouchableOpacity
                        style={styles.detailButton}
                        onPress={() => setSelectedReview(review)}
                    >
                        <Text style={styles.detailButtonText}>
                            Xem chi tiết
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.deleteButton}
                        disabled={isDeleting}
                        onPress={() => handleDeleteReview(review)}
                    >
                        {isDeleting ? (
                            <ActivityIndicator
                                size="small"
                                color="#FFFFFF"
                            />
                        ) : (
                            <Text style={styles.deleteButtonText}>
                                Xóa đánh giá
                            </Text>
                        )}
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        );
    };

    // =====================================
    // CHI TIẾT ĐÁNH GIÁ
    // =====================================
    const renderDetailModal = () => {
        if (!selectedReview) return null;

        const info = getReviewInfo(selectedReview);

        return (
            <Modal
                visible={!!selectedReview}
                transparent
                animationType="slide"
                onRequestClose={() => setSelectedReview(null)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                Chi tiết đánh giá
                            </Text>

                            <TouchableOpacity
                                onPress={() => setSelectedReview(null)}
                                style={styles.closeButton}
                            >
                                <Text style={styles.closeText}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            <View style={styles.detailRating}>
                                <Text style={styles.detailRatingNumber}>
                                    {Number(selectedReview.rating) || 0}.0
                                </Text>

                                {renderStars(selectedReview.rating, 25)}

                                <Text style={styles.detailRatingLabel}>
                                    Điểm đánh giá
                                </Text>
                            </View>

                            <Text style={styles.detailSectionTitle}>
                                THÔNG TIN KHÁCH HÀNG
                            </Text>

                            <View style={styles.detailBox}>
                                <Text style={styles.detailLabel}>
                                    Họ tên
                                </Text>
                                <Text style={styles.detailValue}>
                                    {info.customerName}
                                </Text>

                                <Text style={styles.detailLabel}>
                                    Email
                                </Text>
                                <Text style={styles.detailValue}>
                                    {info.email || "Không có"}
                                </Text>
                            </View>

                            <Text style={styles.detailSectionTitle}>
                                THÔNG TIN DỊCH VỤ
                            </Text>

                            <View style={styles.detailBox}>
                                <Text style={styles.detailLabel}>
                                    Dịch vụ
                                </Text>
                                <Text style={styles.detailValue}>
                                    {info.serviceName}
                                </Text>

                                <Text style={styles.detailLabel}>
                                    Xe
                                </Text>
                                <Text style={styles.detailValue}>
                                    {info.vehicleName}
                                </Text>

                                <Text style={styles.detailLabel}>
                                    Biển số
                                </Text>
                                <Text style={styles.detailValue}>
                                    {info.licensePlate || "Không có"}
                                </Text>
                            </View>

                            <Text style={styles.detailSectionTitle}>
                                NỘI DUNG ĐÁNH GIÁ
                            </Text>

                            <View style={styles.detailBox}>
                                <Text style={styles.detailComment}>
                                    {selectedReview.comment ||
                                        "Không có nội dung"}
                                </Text>
                            </View>

                            <Text style={styles.detailDate}>
                                Ngày đánh giá:{" "}
                                {formatDate(selectedReview.createdAt)}
                            </Text>

                            <TouchableOpacity
                                style={styles.modalDeleteButton}
                                onPress={() =>
                                    handleDeleteReview(selectedReview)
                                }
                            >
                                <Text style={styles.modalDeleteText}>
                                    Xóa đánh giá này
                                </Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        );
    };

    // =====================================
    // LOADING
    // =====================================
    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <StatusBar
                    backgroundColor={COLORS.navy || "#14263D"}
                    barStyle="light-content"
                />

                <ActivityIndicator
                    size="large"
                    color={COLORS.orange || "#FF851B"}
                />

                <Text style={styles.loadingText}>
                    Đang tải danh sách đánh giá...
                </Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar
                backgroundColor={COLORS.navy || "#14263D"}
                barStyle="light-content"
            />

            {/* HEADER */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>
                        Quản lý đánh giá
                    </Text>

                    <Text style={styles.headerSubtitle}>
                        Theo dõi phản hồi của khách hàng
                    </Text>
                </View>

                <View style={styles.headerIcon}>
                    <Text style={styles.headerIconText}>★</Text>
                </View>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => fetchReviews(true)}
                        colors={[COLORS.orange || "#FF851B"]}
                    />
                }
            >
                {/* THỐNG KÊ */}
                <View style={styles.statsContainer}>
                    <View style={styles.statCard}>
                        <Text style={styles.statIcon}>📝</Text>
                        <Text style={styles.statNumber}>
                            {reviews.length}
                        </Text>
                        <Text style={styles.statLabel}>
                            Tổng đánh giá
                        </Text>
                    </View>

                    <View style={styles.statCard}>
                        <Text style={styles.statIcon}>⭐</Text>
                        <Text style={styles.statNumber}>
                            {averageRating}
                        </Text>
                        <Text style={styles.statLabel}>
                            Trung bình
                        </Text>
                    </View>

                    <View style={styles.statCard}>
                        <Text style={styles.statIcon}>👍</Text>
                        <Text style={styles.statNumber}>
                            {fiveStarCount}
                        </Text>
                        <Text style={styles.statLabel}>
                            5 sao
                        </Text>
                    </View>

                    <View style={styles.statCard}>
                        <Text style={styles.statIcon}>⚠️</Text>
                        <Text style={styles.statNumber}>
                            {lowStarCount}
                        </Text>
                        <Text style={styles.statLabel}>
                            1–2 sao
                        </Text>
                    </View>
                </View>

                {/* TÌM KIẾM */}
                <View style={styles.searchContainer}>
                    <Text style={styles.searchIcon}>⌕</Text>

                    <TextInput
                        style={styles.searchInput}
                        placeholder="Tìm khách hàng, dịch vụ, nội dung..."
                        placeholderTextColor="#999999"
                        value={search}
                        onChangeText={setSearch}
                    />

                    {search.length > 0 && (
                        <TouchableOpacity
                            onPress={() => setSearch("")}
                        >
                            <Text style={styles.clearSearch}>✕</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* BỘ LỌC */}
                <Text style={styles.filterTitle}>
                    Lọc theo số sao
                </Text>

                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filterContainer}
                >
                    {STAR_FILTERS.map((filter) => {
                        const active = selectedFilter === filter;

                        return (
                            <TouchableOpacity
                                key={filter}
                                style={[
                                    styles.filterButton,
                                    active && styles.filterButtonActive,
                                ]}
                                onPress={() => setSelectedFilter(filter)}
                            >
                                <Text
                                    style={[
                                        styles.filterText,
                                        active && styles.filterTextActive,
                                    ]}
                                >
                                    {filter === "Tất cả"
                                        ? "Tất cả"
                                        : `${filter} ★`}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>

                {/* DANH SÁCH */}
                <View style={styles.listHeader}>
                    <View>
                        <Text style={styles.sectionTitle}>
                            Danh sách đánh giá
                        </Text>

                        <Text style={styles.sectionSubtitle}>
                            Tìm thấy {filteredReviews.length} đánh giá
                        </Text>
                    </View>

                    <TouchableOpacity
                        onPress={() => fetchReviews(true)}
                    >
                        <Text style={styles.refreshText}>
                            ↻ Làm mới
                        </Text>
                    </TouchableOpacity>
                </View>

                {filteredReviews.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyIcon}>☆</Text>

                        <Text style={styles.emptyTitle}>
                            Không có đánh giá
                        </Text>

                        <Text style={styles.emptyDescription}>
                            {reviews.length === 0
                                ? "Chưa có khách hàng nào gửi đánh giá."
                                : "Không tìm thấy đánh giá phù hợp."}
                        </Text>
                    </View>
                ) : (
                    filteredReviews.map(renderReviewItem)
                )}

                <View style={styles.footer}>
                    <Text style={styles.footerText}>
                        Auto Care - Quản lý đánh giá
                    </Text>
                </View>
            </ScrollView>

            {renderDetailModal()}
        </View>
    );
}

const NAVY = COLORS.navy || "#14263D";
const ORANGE = COLORS.orange || "#FF851B";
const BG = COLORS.background || "#F3F5F9";

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: BG,
    },

    header: {
        backgroundColor: NAVY,
        paddingHorizontal: 20,
        paddingTop: 17,
        paddingBottom: 20,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    headerTitle: {
        fontSize: 21,
        fontWeight: "bold",
        color: "#FFFFFF",
    },

    headerSubtitle: {
        color: "#D5DCE5",
        fontSize: 12,
        marginTop: 5,
    },

    headerIcon: {
        width: 43,
        height: 43,
        borderRadius: 13,
        backgroundColor: "rgba(255,255,255,0.13)",
        justifyContent: "center",
        alignItems: "center",
    },

    headerIconText: {
        fontSize: 27,
        color: "#FFB547",
    },

    scrollContent: {
        paddingBottom: 25,
    },

    statsContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        marginTop: 16,
    },

    statCard: {
        width: "48.5%",
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 13,
        marginBottom: 10,
        elevation: 2,
    },

    statIcon: {
        fontSize: 20,
        marginBottom: 7,
    },

    statNumber: {
        color: NAVY,
        fontSize: 23,
        fontWeight: "bold",
    },

    statLabel: {
        color: "#7A8492",
        fontSize: 12,
        marginTop: 3,
    },

    searchContainer: {
        marginHorizontal: 16,
        marginTop: 9,
        height: 47,
        borderRadius: 12,
        backgroundColor: "#FFFFFF",
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 13,
        borderWidth: 1,
        borderColor: "#E8EBF0",
    },

    searchIcon: {
        fontSize: 25,
        color: "#7D8794",
        marginRight: 8,
    },

    searchInput: {
        flex: 1,
        color: NAVY,
        fontSize: 13,
        paddingVertical: 0,
    },

    clearSearch: {
        fontSize: 17,
        color: "#8A929E",
        padding: 5,
    },

    filterTitle: {
        marginHorizontal: 18,
        marginTop: 17,
        marginBottom: 9,
        color: NAVY,
        fontSize: 14,
        fontWeight: "bold",
    },

    filterContainer: {
        paddingHorizontal: 16,
        gap: 8,
    },

    filterButton: {
        paddingHorizontal: 15,
        paddingVertical: 9,
        borderRadius: 20,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E5E8ED",
    },

    filterButtonActive: {
        backgroundColor: NAVY,
        borderColor: NAVY,
    },

    filterText: {
        color: "#626D7B",
        fontSize: 12,
        fontWeight: "600",
    },

    filterTextActive: {
        color: "#FFFFFF",
    },

    listHeader: {
        marginHorizontal: 18,
        marginTop: 22,
        marginBottom: 12,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    sectionTitle: {
        fontSize: 18,
        color: NAVY,
        fontWeight: "bold",
    },

    sectionSubtitle: {
        color: "#8A929E",
        fontSize: 12,
        marginTop: 4,
    },

    refreshText: {
        color: ORANGE,
        fontSize: 12,
        fontWeight: "bold",
    },

    reviewCard: {
        backgroundColor: "#FFFFFF",
        marginHorizontal: 16,
        marginBottom: 12,
        padding: 15,
        borderRadius: 15,
        elevation: 2,
        borderWidth: 1,
        borderColor: "#F0F1F4",
    },

    reviewTop: {
        flexDirection: "row",
        alignItems: "center",
    },

    avatar: {
        width: 43,
        height: 43,
        borderRadius: 14,
        backgroundColor: "#FFF0E3",
        justifyContent: "center",
        alignItems: "center",
    },

    avatarText: {
        color: ORANGE,
        fontSize: 19,
        fontWeight: "bold",
    },

    customerInfo: {
        flex: 1,
        marginLeft: 11,
    },

    customerName: {
        fontSize: 14,
        color: NAVY,
        fontWeight: "bold",
    },

    customerEmail: {
        fontSize: 11,
        color: "#89929E",
        marginTop: 3,
    },

    reviewDate: {
        fontSize: 10,
        color: "#A0A7B1",
        marginTop: 3,
    },

    ratingBadge: {
        backgroundColor: "#FFF5E7",
        borderRadius: 9,
        paddingHorizontal: 9,
        paddingVertical: 6,
        flexDirection: "row",
        alignItems: "center",
    },

    ratingText: {
        color: "#B97713",
        fontSize: 12,
        fontWeight: "bold",
    },

    ratingStar: {
        color: "#F5A623",
        fontSize: 13,
        marginLeft: 3,
    },

    ratingRow: {
        marginTop: 11,
        marginBottom: 12,
    },

    stars: {
        flexDirection: "row",
        alignItems: "center",
        gap: 2,
    },

    serviceBox: {
        backgroundColor: "#F6F8FA",
        padding: 11,
        borderRadius: 10,
        marginBottom: 12,
    },

    serviceLabel: {
        fontSize: 10,
        color: "#8B95A2",
        fontWeight: "bold",
        marginBottom: 5,
    },

    serviceName: {
        fontSize: 13,
        color: NAVY,
        fontWeight: "bold",
    },

    vehicleName: {
        fontSize: 11,
        color: "#75808D",
        marginTop: 4,
    },

    commentLabel: {
        color: "#8B95A2",
        fontSize: 10,
        fontWeight: "bold",
        marginBottom: 6,
    },

    comment: {
        color: "#485465",
        fontSize: 13,
        lineHeight: 20,
    },

    cardFooter: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 15,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: "#F0F1F3",
    },

    detailButton: {
        paddingVertical: 9,
        paddingHorizontal: 12,
        borderRadius: 9,
        backgroundColor: "#EEF2F7",
    },

    detailButtonText: {
        color: NAVY,
        fontSize: 11,
        fontWeight: "bold",
    },

    deleteButton: {
        backgroundColor: "#E94B4B",
        paddingVertical: 9,
        paddingHorizontal: 13,
        borderRadius: 9,
        minWidth: 100,
        alignItems: "center",
    },

    deleteButtonText: {
        color: "#FFFFFF",
        fontSize: 11,
        fontWeight: "bold",
    },

    emptyContainer: {
        marginHorizontal: 16,
        marginTop: 10,
        padding: 30,
        backgroundColor: "#FFFFFF",
        borderRadius: 15,
        alignItems: "center",
    },

    emptyIcon: {
        fontSize: 43,
        color: "#C7CDD5",
    },

    emptyTitle: {
        color: NAVY,
        fontSize: 16,
        fontWeight: "bold",
        marginTop: 10,
    },

    emptyDescription: {
        color: "#8A929E",
        fontSize: 12,
        textAlign: "center",
        marginTop: 6,
        lineHeight: 19,
    },

    footer: {
        alignItems: "center",
        marginTop: 20,
    },

    footerText: {
        fontSize: 11,
        color: "#A0A7B1",
    },

    loadingContainer: {
        flex: 1,
        backgroundColor: BG,
        justifyContent: "center",
        alignItems: "center",
    },

    loadingText: {
        marginTop: 12,
        color: NAVY,
        fontSize: 13,
    },

    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.48)",
        justifyContent: "flex-end",
    },

    modalContent: {
        backgroundColor: "#FFFFFF",
        borderTopLeftRadius: 22,
        borderTopRightRadius: 22,
        padding: 20,
        maxHeight: "88%",
    },

    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 18,
    },

    modalTitle: {
        color: NAVY,
        fontSize: 19,
        fontWeight: "bold",
    },

    closeButton: {
        width: 33,
        height: 33,
        borderRadius: 10,
        backgroundColor: "#F1F3F6",
        alignItems: "center",
        justifyContent: "center",
    },

    closeText: {
        color: NAVY,
        fontSize: 16,
    },

    detailRating: {
        alignItems: "center",
        backgroundColor: "#FFF8EF",
        borderRadius: 14,
        padding: 17,
        marginBottom: 20,
    },

    detailRatingNumber: {
        color: NAVY,
        fontSize: 35,
        fontWeight: "bold",
        marginBottom: 5,
    },

    detailRatingLabel: {
        color: "#8A929E",
        fontSize: 11,
        marginTop: 5,
    },

    detailSectionTitle: {
        color: NAVY,
        fontSize: 12,
        fontWeight: "bold",
        marginBottom: 9,
        marginTop: 8,
    },

    detailBox: {
        backgroundColor: "#F6F8FA",
        padding: 13,
        borderRadius: 11,
        marginBottom: 12,
    },

    detailLabel: {
        color: "#929BA6",
        fontSize: 11,
        marginBottom: 4,
    },

    detailValue: {
        color: NAVY,
        fontSize: 13,
        fontWeight: "600",
        marginBottom: 12,
    },

    detailComment: {
        color: "#465365",
        fontSize: 13,
        lineHeight: 21,
    },

    detailDate: {
        color: "#929BA6",
        fontSize: 11,
        marginVertical: 12,
    },

    modalDeleteButton: {
        backgroundColor: "#E94B4B",
        borderRadius: 11,
        padding: 14,
        alignItems: "center",
        marginBottom: 15,
    },

    modalDeleteText: {
        color: "#FFFFFF",
        fontSize: 13,
        fontWeight: "bold",
    },
});
