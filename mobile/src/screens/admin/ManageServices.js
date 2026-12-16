
import React, { useCallback, useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    StatusBar,
    ActivityIndicator,
    Alert,
    Modal,
    RefreshControl,
    Image,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
} from "react-native";

import * as ImagePicker from "expo-image-picker";
import { useFocusEffect } from "@react-navigation/native";

import api from "../../api/api";
import { COLORS } from "../../constants/theme";
import AdminMenu from "../../components/admin/AdminMenu";

const CATEGORIES = [
    { key: "all", label: "Tất cả" },
    { key: "wash", label: "Rửa xe" },
    { key: "interior", label: "Nội thất" },
    { key: "polishing", label: "Đánh bóng" },
    { key: "ceramic", label: "Phủ Ceramic" },
    { key: "maintenance", label: "Bảo dưỡng" },
];

const INITIAL_FORM = {
    name: "",
    description: "",
    price: "",
    duration: "",
    category: "wash",
    status: "active",
};

// =====================================
// LẤY ẢNH TỪ DỮ LIỆU BACKEND
// =====================================
const getServiceImage = (service) => {
    if (!service) return null;

    const candidates = [
        service.image,
        service.imageUrl,
        service.imageURL,
        service.thumbnail,
        service.photo,
        service.images,
        service.img,
    ];

    for (const item of candidates) {
        if (typeof item === "string" && item.trim()) {
            return item.trim();
        }

        if (Array.isArray(item) && item.length > 0) {
            const first = item[0];

            if (typeof first === "string" && first.trim()) {
                return first.trim();
            }

            if (first && typeof first === "object") {
                const url = first.url || first.secure_url;

                if (url) return url;
            }
        }

        if (item && typeof item === "object" && !Array.isArray(item)) {
            const url = item.url || item.secure_url;

            if (url) return url;
        }
    }

    return null;
};

export default function ManageServices({ navigation }) {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");

    const [modalVisible, setModalVisible] = useState(false);
    const [selectedService, setSelectedService] = useState(null);
    const [form, setForm] = useState(INITIAL_FORM);

    // Ảnh chọn trên Mobile chỉ lưu tạm trong state
    const [selectedImage, setSelectedImage] = useState(null);
    const [localImages, setLocalImages] = useState({});

    // =====================================
    // LẤY DANH SÁCH DỊCH VỤ
    // =====================================
    const fetchServices = async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            const response = await api.get("/api/services");
            const data = response.data;

            let list = [];

            if (Array.isArray(data)) {
                list = data;
            } else if (Array.isArray(data.services)) {
                list = data.services;
            } else if (Array.isArray(data.data)) {
                list = data.data;
            } else if (Array.isArray(data.data?.services)) {
                list = data.data.services;
            }

            //console.log("SERVICES DATA:", list);

            setServices(list);
        } catch (error) {
            console.log(
                "GET SERVICES ERROR:",
                error.response?.status,
                error.response?.data || error.message
            );

            Alert.alert(
                "Lỗi",
                error.response?.data?.message ||
                "Không thể tải danh sách dịch vụ."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchServices();
        }, [])
    );

    // =====================================
    // THỐNG KÊ
    // =====================================
    const activeCount = services.filter(
        (item) => item.status === "active"
    ).length;

    const inactiveCount = services.filter(
        (item) => item.status === "inactive"
    ).length;

    // =====================================
    // LỌC DỊCH VỤ
    // =====================================
    const filteredServices = services.filter((item) => {
        const keyword = search.toLowerCase().trim();

        const matchSearch =
            (item.name || "").toLowerCase().includes(keyword) ||
            (item.description || "").toLowerCase().includes(keyword);

        const matchCategory =
            categoryFilter === "all" ||
            item.category === categoryFilter;

        const matchStatus =
            statusFilter === "all" ||
            item.status === statusFilter;

        return matchSearch && matchCategory && matchStatus;
    });

    // =====================================
    // MỞ FORM THÊM
    // =====================================
    const openAddModal = () => {
        setSelectedService(null);
        setForm({ ...INITIAL_FORM });
        setSelectedImage(null);
        setModalVisible(true);
    };

    // =====================================
    // MỞ FORM SỬA
    // =====================================
    const openEditModal = (service) => {
        setSelectedService(service);

        setForm({
            name: service.name || "",
            description: service.description || "",
            price: String(service.price ?? ""),
            duration: String(service.duration ?? ""),
            category: service.category || "wash",
            status: service.status || "active",
        });

        // Ưu tiên ảnh tạm đã chọn, sau đó lấy ảnh Backend
        setSelectedImage(
            localImages[service._id] ||
            getServiceImage(service)
        );

        setModalVisible(true);
    };

    // =====================================
    // CHỌN ẢNH
    // =====================================
    const pickImage = async () => {
        try {
            const permission =
                await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (!permission.granted) {
                Alert.alert(
                    "Cần cấp quyền",
                    "Vui lòng cho phép ứng dụng truy cập thư viện ảnh."
                );
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ["images"],
                allowsEditing: true,
                aspect: [16, 9],
                quality: 0.8,
            });

            if (!result.canceled && result.assets?.length > 0) {
                setSelectedImage(result.assets[0].uri);
            }
        } catch (error) {
            console.log("PICK IMAGE ERROR:", error);
            Alert.alert("Lỗi", "Không thể mở thư viện ảnh.");
        }
    };

    // =====================================
    // ĐÓNG MODAL
    // =====================================
    const closeModal = () => {
        if (saving) return;

        setModalVisible(false);
        setSelectedService(null);
        setSelectedImage(null);
        setForm({ ...INITIAL_FORM });
    };

    // =====================================
    // LƯU DỊCH VỤ
    // =====================================
    const handleSave = async () => {
        if (!form.name.trim()) {
            Alert.alert("Thông báo", "Vui lòng nhập tên dịch vụ.");
            return;
        }

        const price = Number(form.price);
        const duration = Number(form.duration);

        if (
            form.price.trim() === "" ||
            !Number.isFinite(price) ||
            price < 0
        ) {
            Alert.alert("Thông báo", "Vui lòng nhập giá hợp lệ.");
            return;
        }

        if (
            form.duration.trim() === "" ||
            !Number.isFinite(duration) ||
            duration <= 0
        ) {
            Alert.alert("Thông báo", "Vui lòng nhập thời gian hợp lệ.");
            return;
        }

        const payload = {
            name: form.name.trim(),
            description: form.description.trim(),
            price,
            duration,
            category: form.category,
            status: form.status,
        };

        try {
            setSaving(true);

            let serviceId = selectedService?._id;

            if (selectedService) {
                await api.put(
                    `/api/services/${serviceId}`,
                    payload
                );
            } else {
                const response = await api.post(
                    "/api/services",
                    payload
                );

                serviceId =
                    response.data?._id ||
                    response.data?.service?._id ||
                    response.data?.data?._id;
            }

            // Chỉ lưu ảnh chọn trên điện thoại trong state
            if (serviceId) {
                setLocalImages((prev) => {
                    const updated = { ...prev };

                    if (
                        selectedImage &&
                        selectedImage !== getServiceImage(selectedService)
                    ) {
                        updated[serviceId] = selectedImage;
                    } else {
                        delete updated[serviceId];
                    }

                    return updated;
                });
            }

            setModalVisible(false);
            setSelectedService(null);
            setSelectedImage(null);
            setForm({ ...INITIAL_FORM });

            await fetchServices(true);

            Alert.alert(
                "Thành công",
                selectedService
                    ? "Đã cập nhật dịch vụ."
                    : "Đã thêm dịch vụ."
            );
        } catch (error) {
            console.log(
                "SAVE SERVICE ERROR:",
                error.response?.data || error.message
            );

            Alert.alert(
                "Lỗi",
                error.response?.data?.message ||
                "Không thể lưu dịch vụ."
            );
        } finally {
            setSaving(false);
        }
    };

    // =====================================
    // XÓA DỊCH VỤ
    // =====================================
    const handleDelete = (service) => {
        Alert.alert(
            "Xác nhận xóa",
            `Bạn có chắc muốn xóa dịch vụ "${service.name}" không?`,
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
                            await api.delete(
                                `/api/services/${service._id}`
                            );

                            setServices((prev) =>
                                prev.filter(
                                    (item) => item._id !== service._id
                                )
                            );

                            setLocalImages((prev) => {
                                const updated = { ...prev };
                                delete updated[service._id];
                                return updated;
                            });

                            Alert.alert(
                                "Thành công",
                                "Đã xóa dịch vụ."
                            );
                        } catch (error) {
                            console.log(
                                "DELETE SERVICE ERROR:",
                                error.response?.data || error.message
                            );

                            Alert.alert(
                                "Lỗi",
                                error.response?.data?.message ||
                                "Không thể xóa dịch vụ."
                            );
                        }
                    },
                },
            ]
        );
    };

    // =====================================
    // CARD DỊCH VỤ
    // =====================================
    const renderService = (service) => {
        // Ưu tiên ảnh từ Website/Backend
        const imageUri =
            getServiceImage(service) ||
            localImages[service._id];

        return (
            <View key={service._id} style={styles.serviceCard}>
                {imageUri ? (
                    <Image
                        source={{ uri: imageUri }}
                        style={styles.serviceImage}
                        resizeMode="cover"
                        onError={() => {
                            console.log(
                                "SERVICE IMAGE ERROR:",
                                imageUri
                            );
                        }}
                    />
                ) : (
                    <View style={styles.imagePlaceholder}>
                        <Text style={styles.placeholderIcon}>🚗</Text>
                        <Text style={styles.placeholderText}>
                            Chưa có ảnh dịch vụ
                        </Text>
                    </View>
                )}

                <View style={styles.cardContent}>
                    <View style={styles.serviceHeader}>
                        <View style={styles.serviceInfo}>
                            <Text style={styles.serviceName}>
                                {service.name}
                            </Text>

                            <Text style={styles.serviceCategory}>
                                {CATEGORIES.find(
                                    (item) => item.key === service.category
                                )?.label || service.category}
                            </Text>
                        </View>

                        <View
                            style={[
                                styles.statusBadge,
                                service.status === "active"
                                    ? styles.activeBadge
                                    : styles.inactiveBadge,
                            ]}
                        >
                            <Text
                                style={[
                                    styles.statusText,
                                    service.status === "active"
                                        ? styles.activeText
                                        : styles.inactiveText,
                                ]}
                            >
                                {service.status === "active"
                                    ? "Đang hoạt động"
                                    : "Đã ẩn"}
                            </Text>
                        </View>
                    </View>

                    <Text style={styles.description}>
                        {service.description || "Chưa có mô tả"}
                    </Text>

                    <View style={styles.serviceDetails}>
                        <View style={styles.detailBox}>
                            <Text style={styles.detailLabel}>
                                Giá dịch vụ
                            </Text>

                            <Text style={styles.price}>
                                {Number(
                                    service.price || 0
                                ).toLocaleString("vi-VN")} đ
                            </Text>
                        </View>

                        <View style={styles.detailBox}>
                            <Text style={styles.detailLabel}>
                                Thời gian
                            </Text>

                            <Text style={styles.duration}>
                                {service.duration || "--"} phút
                            </Text>
                        </View>
                    </View>

                    <View style={styles.actionRow}>
                        <TouchableOpacity
                            style={styles.editButton}
                            onPress={() => openEditModal(service)}
                        >
                            <Text style={styles.editButtonText}>
                                ✏️ Chỉnh sửa
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.deleteButton}
                            onPress={() => handleDelete(service)}
                        >
                            <Text style={styles.deleteButtonText}>
                                🗑 Xóa
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        );
    };

    // =====================================
    // GIAO DIỆN
    // =====================================
    return (
        <View style={styles.container}>
            <StatusBar
                backgroundColor={COLORS.navy}
                barStyle="light-content"
            />

            {/* HEADER */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>
                    Quản lý dịch vụ
                </Text>

                <Text style={styles.headerSubtitle}>
                    Quản lý dịch vụ chăm sóc xe Auto Care
                </Text>
            </View>

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => fetchServices(true)}
                        colors={[COLORS.orange]}
                    />
                }
            >
                {/* THỐNG KÊ */}
                <View style={styles.statsRow}>
                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>
                            {services.length}
                        </Text>
                        <Text style={styles.statLabel}>
                            Tổng dịch vụ
                        </Text>
                    </View>

                    <View style={styles.statCard}>
                        <Text
                            style={[
                                styles.statNumber,
                                { color: COLORS.success },
                            ]}
                        >
                            {activeCount}
                        </Text>
                        <Text style={styles.statLabel}>
                            Hoạt động
                        </Text>
                    </View>

                    <View style={styles.statCard}>
                        <Text
                            style={[
                                styles.statNumber,
                                { color: COLORS.danger },
                            ]}
                        >
                            {inactiveCount}
                        </Text>
                        <Text style={styles.statLabel}>
                            Đã ẩn
                        </Text>
                    </View>
                </View>

                {/* TÌM KIẾM */}
                <View style={styles.searchBox}>
                    <Text style={styles.searchIcon}>🔍</Text>

                    <TextInput
                        style={styles.searchInput}
                        placeholder="Tìm tên dịch vụ..."
                        placeholderTextColor={COLORS.muted}
                        value={search}
                        onChangeText={setSearch}
                    />

                    {search.length > 0 && (
                        <TouchableOpacity
                            onPress={() => setSearch("")}
                        >
                            <Text style={styles.clearText}>✕</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* THÊM DỊCH VỤ */}
                <TouchableOpacity
                    style={styles.addButton}
                    onPress={openAddModal}
                >
                    <Text style={styles.addButtonText}>
                        ＋ Thêm dịch vụ mới
                    </Text>
                </TouchableOpacity>

                {/* DANH MỤC */}
                <Text style={styles.filterTitle}>
                    Danh mục dịch vụ
                </Text>

                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.categoryList}
                >
                    {CATEGORIES.map((item) => (
                        <TouchableOpacity
                            key={item.key}
                            style={[
                                styles.categoryButton,
                                categoryFilter === item.key &&
                                    styles.categoryButtonActive,
                            ]}
                            onPress={() => setCategoryFilter(item.key)}
                        >
                            <Text
                                style={[
                                    styles.categoryText,
                                    categoryFilter === item.key &&
                                        styles.categoryTextActive,
                                ]}
                            >
                                {item.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {/* TRẠNG THÁI */}
                <View style={styles.statusFilterRow}>
                    {[
                        { key: "all", label: "Tất cả" },
                        { key: "active", label: "Hoạt động" },
                        { key: "inactive", label: "Đã ẩn" },
                    ].map((item) => (
                        <TouchableOpacity
                            key={item.key}
                            style={[
                                styles.statusFilter,
                                statusFilter === item.key &&
                                    styles.statusFilterActive,
                            ]}
                            onPress={() => setStatusFilter(item.key)}
                        >
                            <Text
                                style={[
                                    styles.statusFilterText,
                                    statusFilter === item.key &&
                                        styles.statusFilterTextActive,
                                ]}
                            >
                                {item.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* DANH SÁCH */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>
                        Danh sách dịch vụ
                    </Text>

                    <Text style={styles.resultCount}>
                        {filteredServices.length} dịch vụ
                    </Text>
                </View>

                {loading ? (
                    <ActivityIndicator
                        size="large"
                        color={COLORS.orange}
                        style={{ marginTop: 35 }}
                    />
                ) : filteredServices.length === 0 ? (
                    <View style={styles.emptyBox}>
                        <Text style={styles.emptyIcon}>🚗</Text>

                        <Text style={styles.emptyText}>
                            {services.length === 0
                                ? "Chưa có dữ liệu dịch vụ."
                                : "Không tìm thấy dịch vụ."}
                        </Text>

                        <TouchableOpacity
                            style={styles.refreshButton}
                            onPress={() => fetchServices()}
                        >
                            <Text style={styles.refreshText}>
                                Tải lại danh sách
                            </Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    filteredServices.map(renderService)
                )}
            </ScrollView>

            {/* MODAL THÊM / SỬA */}
            <Modal
                visible={modalVisible}
                transparent
                animationType="slide"
                onRequestClose={closeModal}
            >
                <KeyboardAvoidingView
                    style={styles.modalOverlay}
                    behavior={
                        Platform.OS === "ios"
                            ? "padding"
                            : undefined
                    }
                >
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                {selectedService
                                    ? "Chỉnh sửa dịch vụ"
                                    : "Thêm dịch vụ"}
                            </Text>

                            <TouchableOpacity
                                onPress={closeModal}
                                disabled={saving}
                            >
                                <Text style={styles.closeButton}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            keyboardShouldPersistTaps="handled"
                        >
                            {/* ẢNH */}
                            <Text style={styles.inputLabel}>
                                Ảnh dịch vụ
                            </Text>

                            <TouchableOpacity
                                style={styles.imagePicker}
                                onPress={pickImage}
                                activeOpacity={0.8}
                            >
                                {selectedImage ? (
                                    <Image
                                        source={{
                                            uri: selectedImage,
                                        }}
                                        style={styles.previewImage}
                                        resizeMode="cover"
                                    />
                                ) : (
                                    <View style={styles.pickerPlaceholder}>
                                        <Text style={styles.pickerIcon}>
                                            📷
                                        </Text>

                                        <Text style={styles.pickerText}>
                                            Chọn ảnh từ thư viện
                                        </Text>

                                        <Text style={styles.pickerHint}>
                                            Ảnh chọn trên Mobile chỉ hiển thị tạm
                                        </Text>
                                    </View>
                                )}
                            </TouchableOpacity>

                            {selectedImage && (
                                <TouchableOpacity
                                    style={styles.removeImage}
                                    onPress={() => setSelectedImage(null)}
                                >
                                    <Text style={styles.removeImageText}>
                                        ✕ Xóa ảnh xem trước
                                    </Text>
                                </TouchableOpacity>
                            )}

                            {/* TÊN */}
                            <Text style={styles.inputLabel}>
                                Tên dịch vụ
                            </Text>

                            <TextInput
                                style={styles.input}
                                value={form.name}
                                onChangeText={(value) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        name: value,
                                    }))
                                }
                                placeholder="Nhập tên dịch vụ"
                                placeholderTextColor={COLORS.muted}
                            />

                            {/* MÔ TẢ */}
                            <Text style={styles.inputLabel}>
                                Mô tả
                            </Text>

                            <TextInput
                                style={[
                                    styles.input,
                                    styles.descriptionInput,
                                ]}
                                value={form.description}
                                onChangeText={(value) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        description: value,
                                    }))
                                }
                                placeholder="Nhập mô tả dịch vụ"
                                placeholderTextColor={COLORS.muted}
                                multiline
                            />

                            {/* GIÁ */}
                            <Text style={styles.inputLabel}>
                                Giá (VNĐ)
                            </Text>

                            <TextInput
                                style={styles.input}
                                value={form.price}
                                onChangeText={(value) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        price: value,
                                    }))
                                }
                                placeholder="Ví dụ: 150000"
                                placeholderTextColor={COLORS.muted}
                                keyboardType="numeric"
                            />

                            {/* THỜI GIAN */}
                            <Text style={styles.inputLabel}>
                                Thời gian (phút)
                            </Text>

                            <TextInput
                                style={styles.input}
                                value={form.duration}
                                onChangeText={(value) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        duration: value,
                                    }))
                                }
                                placeholder="Ví dụ: 60"
                                placeholderTextColor={COLORS.muted}
                                keyboardType="numeric"
                            />

                            {/* DANH MỤC */}
                            <Text style={styles.inputLabel}>
                                Danh mục
                            </Text>

                            <View style={styles.optionList}>
                                {CATEGORIES.filter(
                                    (item) => item.key !== "all"
                                ).map((item) => (
                                    <TouchableOpacity
                                        key={item.key}
                                        style={[
                                            styles.optionButton,
                                            form.category === item.key &&
                                                styles.optionButtonActive,
                                        ]}
                                        onPress={() =>
                                            setForm((prev) => ({
                                                ...prev,
                                                category: item.key,
                                            }))
                                        }
                                    >
                                        <Text
                                            style={[
                                                styles.optionText,
                                                form.category === item.key &&
                                                    styles.optionTextActive,
                                            ]}
                                        >
                                            {item.label}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            {/* TRẠNG THÁI */}
                            <Text style={styles.inputLabel}>
                                Trạng thái
                            </Text>

                            <View style={styles.roleSelectRow}>
                                {[
                                    {
                                        key: "active",
                                        label: "Hoạt động",
                                    },
                                    {
                                        key: "inactive",
                                        label: "Ngừng hoạt động",
                                    },
                                ].map((item) => (
                                    <TouchableOpacity
                                        key={item.key}
                                        style={[
                                            styles.roleOption,
                                            form.status === item.key &&
                                                styles.roleOptionActive,
                                        ]}
                                        onPress={() =>
                                            setForm((prev) => ({
                                                ...prev,
                                                status: item.key,
                                            }))
                                        }
                                    >
                                        <Text
                                            style={[
                                                styles.roleOptionText,
                                                form.status === item.key &&
                                                    styles.roleOptionTextActive,
                                            ]}
                                        >
                                            {item.label}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            {/* LƯU */}
                            <TouchableOpacity
                                style={[
                                    styles.saveButton,
                                    saving && { opacity: 0.6 },
                                ]}
                                onPress={handleSave}
                                disabled={saving}
                            >
                                {saving ? (
                                    <ActivityIndicator
                                        color={COLORS.white}
                                    />
                                ) : (
                                    <Text style={styles.saveButtonText}>
                                        Lưu dịch vụ
                                    </Text>
                                )}
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.cancelButton}
                                onPress={closeModal}
                                disabled={saving}
                            >
                                <Text style={styles.cancelButtonText}>
                                    Hủy
                                </Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </KeyboardAvoidingView>
            </Modal>

            <AdminMenu
                navigation={navigation}
                activeRoute="ManageServices"
            />
        </View>
    );
}

// =====================================
// STYLE GIAO DIỆN MOBILE
// =====================================
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },

    header: {
        backgroundColor: COLORS.navy,
        paddingHorizontal: 20,
        paddingTop: Platform.OS === "android" ? 18 : 14,
        paddingBottom: 22,
        borderBottomLeftRadius: 22,
        borderBottomRightRadius: 22,
    },
    headerTitle: {
        color: COLORS.white,
        fontSize: 22,
        fontWeight: "800",
    },
    headerSubtitle: {
        color: "#CBD5E1",
        fontSize: 12,
        marginTop: 6,
    },

    scroll: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 110,
    },

    statsRow: {
        flexDirection: "row",
        marginHorizontal: 14,
        marginTop: 15,
        gap: 9,
    },
    statCard: {
        flex: 1,
        backgroundColor: COLORS.white,
        borderRadius: 13,
        paddingVertical: 14,
        paddingHorizontal: 5,
        alignItems: "center",
        elevation: 2,
    },
    statNumber: {
        fontSize: 21,
        fontWeight: "800",
        color: COLORS.navy,
    },
    statLabel: {
        fontSize: 10,
        color: COLORS.muted,
        marginTop: 5,
        textAlign: "center",
    },

    searchBox: {
        marginHorizontal: 15,
        marginTop: 17,
        height: 47,
        borderRadius: 12,
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: 13,
        flexDirection: "row",
        alignItems: "center",
    },
    searchIcon: {
        fontSize: 17,
        marginRight: 9,
    },
    searchInput: {
        flex: 1,
        color: COLORS.text,
        fontSize: 13,
    },
    clearText: {
        color: COLORS.muted,
        fontSize: 18,
        padding: 5,
    },

    addButton: {
        marginHorizontal: 15,
        marginTop: 13,
        backgroundColor: COLORS.orange,
        borderRadius: 12,
        height: 47,
        alignItems: "center",
        justifyContent: "center",
        elevation: 2,
    },
    addButtonText: {
        color: COLORS.white,
        fontSize: 14,
        fontWeight: "800",
    },

    filterTitle: {
        color: COLORS.navy,
        fontSize: 13,
        fontWeight: "800",
        marginHorizontal: 16,
        marginTop: 19,
        marginBottom: 10,
    },
    categoryList: {
        paddingHorizontal: 15,
        gap: 8,
    },
    categoryButton: {
        backgroundColor: COLORS.white,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: 14,
        paddingVertical: 9,
    },
    categoryButtonActive: {
        backgroundColor: COLORS.navy,
        borderColor: COLORS.navy,
    },
    categoryText: {
        color: COLORS.muted,
        fontSize: 11,
        fontWeight: "600",
    },
    categoryTextActive: {
        color: COLORS.white,
    },

    statusFilterRow: {
        flexDirection: "row",
        marginHorizontal: 15,
        marginTop: 13,
        gap: 8,
    },
    statusFilter: {
        flex: 1,
        backgroundColor: COLORS.white,
        paddingVertical: 10,
        borderRadius: 9,
        alignItems: "center",
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    statusFilterActive: {
        backgroundColor: COLORS.navy,
        borderColor: COLORS.navy,
    },
    statusFilterText: {
        color: COLORS.muted,
        fontSize: 11,
        fontWeight: "600",
    },
    statusFilterTextActive: {
        color: COLORS.white,
    },

    sectionHeader: {
        marginHorizontal: 16,
        marginTop: 21,
        marginBottom: 11,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    sectionTitle: {
        color: COLORS.navy,
        fontSize: 15,
        fontWeight: "800",
    },
    resultCount: {
        color: COLORS.muted,
        fontSize: 11,
    },

    serviceCard: {
        backgroundColor: COLORS.white,
        marginHorizontal: 14,
        marginBottom: 14,
        borderRadius: 15,
        overflow: "hidden",
        elevation: 2,
    },
    serviceImage: {
        width: "100%",
        height: 165,
        backgroundColor: "#E8EDF3",
    },
    imagePlaceholder: {
        width: "100%",
        height: 145,
        backgroundColor: "#E8EDF3",
        justifyContent: "center",
        alignItems: "center",
    },
    placeholderIcon: {
        fontSize: 45,
    },
    placeholderText: {
        color: COLORS.muted,
        fontSize: 11,
        marginTop: 7,
    },

    cardContent: {
        padding: 14,
    },
    serviceHeader: {
        flexDirection: "row",
        alignItems: "flex-start",
    },
    serviceInfo: {
        flex: 1,
        marginRight: 8,
    },
    serviceName: {
        color: COLORS.navy,
        fontSize: 15,
        fontWeight: "800",
    },
    serviceCategory: {
        color: COLORS.muted,
        fontSize: 11,
        marginTop: 5,
    },
    statusBadge: {
        paddingHorizontal: 9,
        paddingVertical: 6,
        borderRadius: 7,
    },
    activeBadge: {
        backgroundColor: "#DCFCE7",
    },
    inactiveBadge: {
        backgroundColor: "#FEE2E2",
    },
    statusText: {
        fontSize: 9,
        fontWeight: "800",
    },
    activeText: {
        color: "#15803D",
    },
    inactiveText: {
        color: COLORS.danger,
    },
    description: {
        color: COLORS.muted,
        fontSize: 12,
        lineHeight: 19,
        marginTop: 12,
    },

    serviceDetails: {
        flexDirection: "row",
        marginTop: 15,
        gap: 10,
    },
    detailBox: {
        flex: 1,
        backgroundColor: "#F7F8FA",
        padding: 11,
        borderRadius: 10,
    },
    detailLabel: {
        color: COLORS.muted,
        fontSize: 10,
    },
    price: {
        color: COLORS.orange,
        fontSize: 16,
        fontWeight: "800",
        marginTop: 5,
    },
    duration: {
        color: COLORS.navy,
        fontSize: 14,
        fontWeight: "800",
        marginTop: 5,
    },

    actionRow: {
        flexDirection: "row",
        marginTop: 13,
        gap: 9,
    },
    editButton: {
        flex: 1,
        backgroundColor: "#EFF6FF",
        paddingVertical: 11,
        borderRadius: 9,
        alignItems: "center",
    },
    editButtonText: {
        color: "#2563EB",
        fontSize: 12,
        fontWeight: "800",
    },
    deleteButton: {
        flex: 1,
        backgroundColor: "#FEF2F2",
        paddingVertical: 11,
        borderRadius: 9,
        alignItems: "center",
    },
    deleteButtonText: {
        color: COLORS.danger,
        fontSize: 12,
        fontWeight: "800",
    },

    emptyBox: {
        alignItems: "center",
        paddingVertical: 40,
        marginHorizontal: 15,
        backgroundColor: COLORS.white,
        borderRadius: 13,
    },
    emptyIcon: {
        fontSize: 40,
    },
    emptyText: {
        color: COLORS.muted,
        fontSize: 12,
        marginTop: 10,
    },
    refreshButton: {
        padding: 12,
    },
    refreshText: {
        color: COLORS.orange,
        fontWeight: "800",
        fontSize: 12,
    },

    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.55)",
        justifyContent: "center",
        paddingHorizontal: 15,
        paddingVertical: 25,
    },
    modalContent: {
        backgroundColor: COLORS.white,
        borderRadius: 18,
        padding: 17,
        maxHeight: "95%",
    },
    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 13,
    },
    modalTitle: {
        color: COLORS.navy,
        fontSize: 17,
        fontWeight: "800",
    },
    closeButton: {
        fontSize: 22,
        color: COLORS.muted,
        paddingHorizontal: 5,
    },

    inputLabel: {
        color: COLORS.navy,
        fontSize: 12,
        fontWeight: "800",
        marginTop: 13,
        marginBottom: 7,
    },
    input: {
        minHeight: 45,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        paddingHorizontal: 12,
        color: COLORS.text,
        fontSize: 13,
        backgroundColor: "#FAFBFC",
    },
    descriptionInput: {
        height: 80,
        textAlignVertical: "top",
        paddingTop: 11,
    },

    imagePicker: {
        height: 155,
        borderRadius: 12,
        overflow: "hidden",
        backgroundColor: "#F1F5F9",
        borderWidth: 1,
        borderColor: COLORS.border,
        borderStyle: "dashed",
        alignItems: "center",
        justifyContent: "center",
    },
    previewImage: {
        width: "100%",
        height: "100%",
    },
    pickerPlaceholder: {
        alignItems: "center",
    },
    pickerIcon: {
        fontSize: 32,
    },
    pickerText: {
        color: COLORS.navy,
        fontSize: 12,
        fontWeight: "700",
        marginTop: 7,
    },
    pickerHint: {
        color: COLORS.muted,
        fontSize: 10,
        marginTop: 4,
    },
    removeImage: {
        alignSelf: "flex-end",
        paddingVertical: 8,
    },
    removeImageText: {
        color: COLORS.danger,
        fontSize: 11,
        fontWeight: "700",
    },

    optionList: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    optionButton: {
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 9,
        paddingHorizontal: 11,
        paddingVertical: 10,
    },
    optionButtonActive: {
        backgroundColor: COLORS.navy,
        borderColor: COLORS.navy,
    },
    optionText: {
        color: COLORS.muted,
        fontSize: 11,
    },
    optionTextActive: {
        color: COLORS.white,
        fontWeight: "800",
    },

    roleSelectRow: {
        flexDirection: "row",
        gap: 8,
    },
    roleOption: {
        flex: 1,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 9,
        paddingVertical: 11,
        alignItems: "center",
    },
    roleOptionActive: {
        backgroundColor: COLORS.navy,
        borderColor: COLORS.navy,
    },
    roleOptionText: {
        color: COLORS.muted,
        fontSize: 11,
        fontWeight: "600",
    },
    roleOptionTextActive: {
        color: COLORS.white,
    },

    saveButton: {
        backgroundColor: COLORS.orange,
        borderRadius: 11,
        paddingVertical: 14,
        alignItems: "center",
        marginTop: 22,
    },
    saveButtonText: {
        color: COLORS.white,
        fontSize: 13,
        fontWeight: "800",
    },
    cancelButton: {
        alignItems: "center",
        paddingVertical: 13,
    },
    cancelButtonText: {
        color: COLORS.muted,
        fontSize: 12,
        fontWeight: "700",
    },
});
