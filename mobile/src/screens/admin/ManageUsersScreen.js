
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
    Modal,
    RefreshControl,
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";
import api from "../../api/api";
import { COLORS } from "../../constants/theme";
import AdminMenu from "../../components/admin/AdminMenu";

export default function ManageUsersScreen({ navigation }) {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");

    const [modalVisible, setModalVisible] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [saving, setSaving] = useState(false);

    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        role: "customer",
    });

    // =========================
    // LẤY DANH SÁCH NGƯỜI DÙNG
    // =========================
    const fetchUsers = async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            const response = await api.get("/api/users");

            const data = response.data;

            let userList = [];

            if (Array.isArray(data)) {
                userList = data;
            } else if (Array.isArray(data.users)) {
                userList = data.users;
            } else if (Array.isArray(data.data)) {
                userList = data.data;
            } else if (Array.isArray(data.data?.users)) {
                userList = data.data.users;
            }

            setUsers(userList);
        } catch (error) {
            console.log(
                "GET USERS ERROR:",
                error.response?.status,
                error.response?.data || error.message
            );

            const message =
                error.response?.data?.message ||
                error.response?.data?.error ||
                (error.response?.status === 401
                    ? "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."
                    : error.response?.status === 403
                        ? "Bạn không có quyền quản lý người dùng."
                        : "Không thể kết nối hoặc tải danh sách người dùng.");

            Alert.alert("Lỗi tải danh sách", message);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchUsers();
        }, [])
    );

    // =========================
    // LỌC VÀ TÌM KIẾM
    // =========================
    const filteredUsers = users.filter((user) => {
        const keyword = search.toLowerCase().trim();

        const matchSearch =
            (user.name || "").toLowerCase().includes(keyword) ||
            (user.email || "").toLowerCase().includes(keyword) ||
            (user.phone || "").includes(keyword);

        const matchFilter =
            filter === "all" || user.role === filter;

        return matchSearch && matchFilter;
    });

    const customerCount = users.filter(
        (user) => user.role === "customer"
    ).length;

    const adminCount = users.filter(
        (user) => user.role === "admin"
    ).length;

    // =========================
    // MỞ FORM CHỈNH SỬA
    // =========================
    const openEditModal = (user) => {
        setSelectedUser(user);

        setForm({
            name: user.name || "",
            email: user.email || "",
            phone: user.phone || "",
            role: user.role || "customer",
        });

        setModalVisible(true);
    };

    // =========================
    // CẬP NHẬT NGƯỜI DÙNG
    // =========================
    const handleUpdate = async () => {
        if (!form.name.trim()) {
            Alert.alert("Thông báo", "Vui lòng nhập họ tên.");
            return;
        }

        if (!form.email.trim()) {
            Alert.alert("Thông báo", "Vui lòng nhập email.");
            return;
        }

        if (!selectedUser?._id) {
            Alert.alert("Lỗi", "Không tìm thấy người dùng cần sửa.");
            return;
        }

        try {
            setSaving(true);

            await api.put(`/api/users/${selectedUser._id}`, {
                name: form.name.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
                role: form.role,
            });

            Alert.alert("Thành công", "Cập nhật người dùng thành công.");

            setModalVisible(false);
            setSelectedUser(null);

            await fetchUsers(true);
        } catch (error) {
            console.log(
                "UPDATE USER ERROR:",
                error.response?.data || error.message
            );

            Alert.alert(
                "Lỗi",
                error.response?.data?.message ||
                "Không thể cập nhật người dùng."
            );
        } finally {
            setSaving(false);
        }
    };

    // =========================
    // XÓA NGƯỜI DÙNG
    // =========================
    const handleDelete = (user) => {
        Alert.alert(
            "Xác nhận xóa",
            `Bạn có chắc muốn xóa tài khoản "${user.name}" không?`,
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
                            await api.delete(`/api/users/${user._id}`);

                            setUsers((prev) =>
                                prev.filter((item) => item._id !== user._id)
                            );

                            Alert.alert(
                                "Thành công",
                                "Đã xóa người dùng."
                            );
                        } catch (error) {
                            console.log(
                                "DELETE USER ERROR:",
                                error.response?.data || error.message
                            );

                            Alert.alert(
                                "Lỗi",
                                error.response?.data?.message ||
                                "Không thể xóa người dùng."
                            );
                        }
                    },
                },
            ]
        );
    };

    // =========================
    // HIỂN THỊ TỪNG NGƯỜI DÙNG
    // =========================
    const renderUser = (user) => (
        <View key={user._id} style={styles.userCard}>
            <View style={styles.userTop}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                        {(user.name || "U").charAt(0).toUpperCase()}
                    </Text>
                </View>

                <View style={styles.userInfo}>
                    <Text style={styles.userName}>
                        {user.name || "Chưa có tên"}
                    </Text>

                    <Text style={styles.userEmail}>
                        {user.email || "Chưa có email"}
                    </Text>

                    <Text style={styles.userPhone}>
                        {user.phone || "Chưa có số điện thoại"}
                    </Text>
                </View>

                <View
                    style={[
                        styles.roleBadge,
                        user.role === "admin"
                            ? styles.adminBadge
                            : styles.customerBadge,
                    ]}
                >
                    <Text
                        style={[
                            styles.roleText,
                            user.role === "admin"
                                ? styles.adminText
                                : styles.customerText,
                        ]}
                    >
                        {user.role === "admin" ? "ADMIN" : "CUSTOMER"}
                    </Text>
                </View>
            </View>

            <View style={styles.cardDivider} />

            <View style={styles.actionRow}>
                <TouchableOpacity
                    style={styles.editButton}
                    onPress={() => openEditModal(user)}
                >
                    <Text style={styles.editButtonText}>
                        ✏️ Chỉnh sửa
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDelete(user)}
                >
                    <Text style={styles.deleteButtonText}>
                        🗑 Xóa
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    // =========================
    // GIAO DIỆN
    // =========================
    return (
        <View style={styles.container}>
            <StatusBar
                backgroundColor={COLORS.navy}
                barStyle="light-content"
            />

            <View style={styles.header}>
                <Text style={styles.headerTitle}>
                    Quản lý người dùng
                </Text>

                <Text style={styles.headerSubtitle}>
                    Quản lý tài khoản Auto Care
                </Text>
            </View>

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => fetchUsers(true)}
                        colors={[COLORS.orange]}
                    />
                }
            >
                <View style={styles.statsRow}>
                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>
                            {users.length}
                        </Text>
                        <Text style={styles.statLabel}>
                            Tổng tài khoản
                        </Text>
                    </View>

                    <View style={styles.statCard}>
                        <Text style={[styles.statNumber, { color: COLORS.orange }]}>
                            {customerCount}
                        </Text>
                        <Text style={styles.statLabel}>
                            Khách hàng
                        </Text>
                    </View>

                    <View style={styles.statCard}>
                        <Text style={[styles.statNumber, { color: COLORS.success }]}>
                            {adminCount}
                        </Text>
                        <Text style={styles.statLabel}>
                            Quản trị viên
                        </Text>
                    </View>
                </View>

                <View style={styles.searchBox}>
                    <Text style={styles.searchIcon}>🔍</Text>

                    <TextInput
                        style={styles.searchInput}
                        placeholder="Tìm tên, email, số điện thoại..."
                        placeholderTextColor={COLORS.muted}
                        value={search}
                        onChangeText={setSearch}
                    />

                    {search.length > 0 && (
                        <TouchableOpacity onPress={() => setSearch("")}>
                            <Text style={styles.clearText}>✕</Text>
                        </TouchableOpacity>
                    )}
                </View>

                <View style={styles.filterRow}>
                    {[
                        { key: "all", label: "Tất cả" },
                        { key: "customer", label: "Khách hàng" },
                        { key: "admin", label: "Admin" },
                    ].map((item) => (
                        <TouchableOpacity
                            key={item.key}
                            style={[
                                styles.filterButton,
                                filter === item.key && styles.filterActive,
                            ]}
                            onPress={() => setFilter(item.key)}
                        >
                            <Text
                                style={[
                                    styles.filterText,
                                    filter === item.key && styles.filterTextActive,
                                ]}
                            >
                                {item.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>
                        Danh sách tài khoản
                    </Text>

                    <Text style={styles.resultCount}>
                        {filteredUsers.length} tài khoản
                    </Text>
                </View>

                {loading ? (
                    <ActivityIndicator
                        size="large"
                        color={COLORS.orange}
                        style={{ marginTop: 35 }}
                    />
                ) : filteredUsers.length === 0 ? (
                    <View style={styles.emptyBox}>
                        <Text style={styles.emptyIcon}>👥</Text>
                        <Text style={styles.emptyText}>
                            {users.length === 0
                                ? "Chưa có dữ liệu người dùng."
                                : "Không tìm thấy người dùng."}
                        </Text>

                        <TouchableOpacity
                            style={styles.refreshButton}
                            onPress={() => fetchUsers()}
                        >
                            <Text style={styles.refreshText}>
                                Tải lại danh sách
                            </Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    filteredUsers.map(renderUser)
                )}
            </ScrollView>

            {/* MODAL CHỈNH SỬA */}
            <Modal
                visible={modalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                Chỉnh sửa người dùng
                            </Text>

                            <TouchableOpacity
                                onPress={() => setModalVisible(false)}
                            >
                                <Text style={styles.closeButton}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        <ScrollView
                            keyboardShouldPersistTaps="handled"
                            showsVerticalScrollIndicator={false}
                        >
                            <Text style={styles.inputLabel}>Họ và tên</Text>
                            <TextInput
                                style={styles.input}
                                value={form.name}
                                onChangeText={(value) =>
                                    setForm((prev) => ({ ...prev, name: value }))
                                }
                                placeholder="Nhập họ tên"
                            />

                            <Text style={styles.inputLabel}>Email</Text>
                            <TextInput
                                style={styles.input}
                                value={form.email}
                                onChangeText={(value) =>
                                    setForm((prev) => ({ ...prev, email: value }))
                                }
                                placeholder="Nhập email"
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />

                            <Text style={styles.inputLabel}>Số điện thoại</Text>
                            <TextInput
                                style={styles.input}
                                value={form.phone}
                                onChangeText={(value) =>
                                    setForm((prev) => ({ ...prev, phone: value }))
                                }
                                placeholder="Nhập số điện thoại"
                                keyboardType="phone-pad"
                            />

                            <Text style={styles.inputLabel}>Phân quyền</Text>

                            <View style={styles.roleSelectRow}>
                                {[
                                    { key: "customer", label: "Khách hàng" },
                                    { key: "admin", label: "Admin" },
                                ].map((item) => (
                                    <TouchableOpacity
                                        key={item.key}
                                        style={[
                                            styles.roleOption,
                                            form.role === item.key &&
                                            styles.roleOptionActive,
                                        ]}
                                        onPress={() =>
                                            setForm((prev) => ({
                                                ...prev,
                                                role: item.key,
                                            }))
                                        }
                                    >
                                        <Text
                                            style={[
                                                styles.roleOptionText,
                                                form.role === item.key &&
                                                styles.roleOptionTextActive,
                                            ]}
                                        >
                                            {item.label}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            <TouchableOpacity
                                style={[
                                    styles.saveButton,
                                    saving && { opacity: 0.6 },
                                ]}
                                onPress={handleUpdate}
                                disabled={saving}
                            >
                                {saving ? (
                                    <ActivityIndicator color={COLORS.white} />
                                ) : (
                                    <Text style={styles.saveButtonText}>
                                        Lưu thay đổi
                                    </Text>
                                )}
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.cancelButton}
                                onPress={() => setModalVisible(false)}
                            >
                                <Text style={styles.cancelButtonText}>
                                    Hủy
                                </Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>

            <AdminMenu
                navigation={navigation}
                activeRoute="ManageUsers"
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        backgroundColor: COLORS.navy,
        paddingHorizontal: 18,
        paddingTop: 18,
        paddingBottom: 20,
        borderBottomLeftRadius: 18,
        borderBottomRightRadius: 18,
    },
    headerTitle: {
        color: COLORS.white,
        fontSize: 21,
        fontWeight: "bold",
    },
    headerSubtitle: {
        color: "#D7DFEA",
        fontSize: 12,
        marginTop: 5,
    },
    scroll: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 20,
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
        borderRadius: 12,
        paddingVertical: 13,
        alignItems: "center",
        elevation: 2,
    },
    statNumber: {
        color: COLORS.navy,
        fontSize: 21,
        fontWeight: "bold",
    },
    statLabel: {
        color: COLORS.muted,
        fontSize: 10,
        marginTop: 4,
        textAlign: "center",
    },
    searchBox: {
        marginHorizontal: 15,
        marginTop: 17,
        backgroundColor: COLORS.white,
        borderRadius: 12,
        paddingHorizontal: 13,
        height: 46,
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    searchIcon: {
        fontSize: 16,
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        color: COLORS.text,
        fontSize: 13,
    },
    clearText: {
        color: COLORS.muted,
        fontSize: 17,
        padding: 5,
    },
    filterRow: {
        flexDirection: "row",
        marginHorizontal: 15,
        marginTop: 13,
        gap: 8,
    },
    filterButton: {
        backgroundColor: COLORS.white,
        paddingHorizontal: 13,
        paddingVertical: 9,
        borderRadius: 9,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    filterActive: {
        backgroundColor: COLORS.navy,
        borderColor: COLORS.navy,
    },
    filterText: {
        color: COLORS.muted,
        fontSize: 11,
        fontWeight: "600",
    },
    filterTextActive: {
        color: COLORS.white,
    },
    sectionHeader: {
        marginHorizontal: 16,
        marginTop: 20,
        marginBottom: 10,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    sectionTitle: {
        color: COLORS.navy,
        fontSize: 15,
        fontWeight: "bold",
    },
    resultCount: {
        color: COLORS.muted,
        fontSize: 11,
    },
    userCard: {
        backgroundColor: COLORS.white,
        marginHorizontal: 15,
        marginBottom: 11,
        borderRadius: 13,
        padding: 13,
        elevation: 2,
    },
    userTop: {
        flexDirection: "row",
        alignItems: "center",
    },
    avatar: {
        width: 43,
        height: 43,
        borderRadius: 22,
        backgroundColor: "#FFF0E3",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 10,
    },
    avatarText: {
        color: COLORS.orange,
        fontSize: 19,
        fontWeight: "bold",
    },
    userInfo: {
        flex: 1,
    },
    userName: {
        color: COLORS.navy,
        fontSize: 13,
        fontWeight: "bold",
    },
    userEmail: {
        color: COLORS.muted,
        fontSize: 11,
        marginTop: 4,
    },
    userPhone: {
        color: COLORS.muted,
        fontSize: 11,
        marginTop: 3,
    },
    roleBadge: {
        paddingHorizontal: 7,
        paddingVertical: 5,
        borderRadius: 6,
    },
    adminBadge: {
        backgroundColor: "#DCFCE7",
    },
    customerBadge: {
        backgroundColor: "#FFF0E3",
    },
    roleText: {
        fontSize: 9,
        fontWeight: "bold",
    },
    adminText: {
        color: "#15803D",
    },
    customerText: {
        color: COLORS.orange,
    },
    cardDivider: {
        height: 1,
        backgroundColor: COLORS.border,
        marginVertical: 11,
    },
    actionRow: {
        flexDirection: "row",
        gap: 9,
    },
    editButton: {
        flex: 1,
        backgroundColor: "#EFF6FF",
        paddingVertical: 9,
        borderRadius: 8,
        alignItems: "center",
    },
    editButtonText: {
        color: "#2563EB",
        fontSize: 11,
        fontWeight: "bold",
    },
    deleteButton: {
        flex: 1,
        backgroundColor: "#FEF2F2",
        paddingVertical: 9,
        borderRadius: 8,
        alignItems: "center",
    },
    deleteButtonText: {
        color: COLORS.danger,
        fontSize: 11,
        fontWeight: "bold",
    },
    emptyBox: {
        alignItems: "center",
        paddingVertical: 35,
    },
    emptyIcon: {
        fontSize: 35,
    },
    emptyText: {
        color: COLORS.muted,
        fontSize: 13,
        marginTop: 10,
    },
    refreshButton: {
        alignSelf: "center",
        padding: 12,
    },
    refreshText: {
        color: COLORS.orange,
        fontSize: 12,
        fontWeight: "bold",
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        padding: 18,
    },
    modalContent: {
        backgroundColor: COLORS.white,
        borderRadius: 16,
        padding: 18,
        maxHeight: "90%",
    },
    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 17,
    },
    modalTitle: {
        color: COLORS.navy,
        fontSize: 17,
        fontWeight: "bold",
    },
    closeButton: {
        color: COLORS.muted,
        fontSize: 21,
        paddingHorizontal: 5,
    },
    inputLabel: {
        color: COLORS.navy,
        fontSize: 12,
        fontWeight: "bold",
        marginBottom: 6,
        marginTop: 10,
    },
    input: {
        height: 44,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 9,
        paddingHorizontal: 12,
        color: COLORS.text,
        fontSize: 13,
    },
    roleSelectRow: {
        flexDirection: "row",
        gap: 10,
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
        fontSize: 12,
        fontWeight: "600",
    },
    roleOptionTextActive: {
        color: COLORS.white,
    },
    saveButton: {
        backgroundColor: COLORS.orange,
        borderRadius: 10,
        paddingVertical: 13,
        alignItems: "center",
        marginTop: 22,
    },
    saveButtonText: {
        color: COLORS.white,
        fontSize: 13,
        fontWeight: "bold",
    },
    cancelButton: {
        alignItems: "center",
        paddingVertical: 12,
    },
    cancelButtonText: {
        color: COLORS.muted,
        fontSize: 12,
        fontWeight: "600",
    },
});
