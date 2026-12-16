
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Image,
} from "react-native";

import api from "../api/api";
import { COLORS } from "../constants/theme";

// ==========================================
// THÔNG TIN MB BANK
// ==========================================

const BANK_INFO = {
  bankBin: "970422",
  bankName: "MB Bank",
  accountNumber: "0364944914",
  accountName: "NGUYEN HOANG HAI",
};

// ==========================================
// HÀM HỖ TRỢ
// ==========================================

const formatLocalDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const isValidDate = (dateString) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return false;
  }

  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
};

const formatPrice = (price) => {
  return `${Number(price || 0).toLocaleString("vi-VN")} đ`;
};

const generateTransferCode = () => {
  return `AC${Date.now().toString().slice(-10)}`;
};

const createVietQRUrl = (amount, transferCode) => {
  const safeAmount = Math.round(Number(amount) || 0);

  const params = [
    `amount=${safeAmount}`,
    `addInfo=${encodeURIComponent(transferCode)}`,
    `accountName=${encodeURIComponent(BANK_INFO.accountName)}`,
  ].join("&");

  return (
    `https://img.vietqr.io/image/` +
    `${BANK_INFO.bankBin}-${BANK_INFO.accountNumber}-compact2.png?${params}`
  );
};

// ==========================================
// BOOKING SCREEN
// ==========================================

export default function BookingScreen({ navigation }) {
  const [services, setServices] = useState([]);
  const [vehicles, setVehicles] = useState([]);

  const [selectedService, setSelectedService] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  const [bookingDate, setBookingDate] = useState(
    formatLocalDate(new Date())
  );

  const [bookingTime, setBookingTime] = useState("");
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");

  const [transferCode] = useState(generateTransferCode);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // ==========================================
  // TẢI DỊCH VỤ VÀ XE
  // ==========================================

  const loadData = async () => {
    try {
      setLoading(true);

      const [serviceResponse, vehicleResponse] = await Promise.all([
        api.get("/api/services"),
        api.get("/api/vehicles/my"),
      ]);

      const serviceData = serviceResponse?.data;
      const vehicleData = vehicleResponse?.data;

      const serviceList = Array.isArray(serviceData)
        ? serviceData
        : serviceData?.services ||
          serviceData?.data?.services ||
          [];

      const vehicleList = Array.isArray(vehicleData)
        ? vehicleData
        : vehicleData?.vehicles ||
          vehicleData?.data?.vehicles ||
          [];

      setServices(serviceList);
      setVehicles(vehicleList);
    } catch (error) {
      console.log(
        "LOAD BOOKING DATA ERROR:",
        error?.response?.data || error.message
      );

      Alert.alert(
        "Lỗi",
        error?.response?.data?.message ||
          "Không thể tải danh sách dịch vụ và xe."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // ==========================================
  // KIỂM TRA DỮ LIỆU
  // ==========================================

  const validateBooking = () => {
    if (!selectedService) {
      Alert.alert("Thông báo", "Vui lòng chọn dịch vụ!");
      return false;
    }

    if (!selectedVehicle) {
      Alert.alert("Thông báo", "Vui lòng chọn xe!");
      return false;
    }

    if (!bookingDate.trim() || !isValidDate(bookingDate)) {
      Alert.alert(
        "Ngày không hợp lệ",
        "Vui lòng nhập ngày đúng định dạng YYYY-MM-DD."
      );
      return false;
    }

    const today = formatLocalDate(new Date());

    if (bookingDate < today) {
      Alert.alert(
        "Ngày không hợp lệ",
        "Không thể đặt lịch trong quá khứ!"
      );
      return false;
    }

    if (!bookingTime.trim()) {
      Alert.alert("Thông báo", "Vui lòng nhập giờ đặt lịch!");
      return false;
    }

    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(bookingTime)) {
      Alert.alert(
        "Giờ không hợp lệ",
        "Nhập giờ theo định dạng HH:mm, ví dụ 09:30."
      );
      return false;
    }

    if (bookingDate === today) {
      const now = new Date();

      const currentTime =
        String(now.getHours()).padStart(2, "0") +
        ":" +
        String(now.getMinutes()).padStart(2, "0");

      if (bookingTime <= currentTime) {
        Alert.alert(
          "Giờ không hợp lệ",
          "Giờ đặt lịch phải muộn hơn thời gian hiện tại."
        );
        return false;
      }
    }

    if (note.length > 500) {
      Alert.alert(
        "Thông báo",
        "Ghi chú không được vượt quá 500 ký tự."
      );
      return false;
    }

    if (!selectedService._id || !selectedVehicle._id) {
      Alert.alert("Lỗi", "Thông tin dịch vụ hoặc xe không hợp lệ.");
      return false;
    }

    return true;
  };

  // ==========================================
  // TẠO LỊCH ĐẶT VÀ THANH TOÁN
  // Customer Token
  // POST /api/bookings
  // POST /api/payments
  // ==========================================

  const handleBooking = async () => {
    if (submitting) return;
    if (!validateBooking()) return;

    try {
      setSubmitting(true);

      // BƯỚC 1: TẠO LỊCH ĐẶT
      const bookingResponse = await api.post("/api/bookings", {
        vehicle: selectedVehicle._id,
        service: selectedService._id,
        bookingDate,
        bookingTime,
        note: note.trim(),
      });

      const booking =
        bookingResponse?.data?.booking ||
        bookingResponse?.data?.data?.booking;

      if (!booking?._id) {
        throw new Error(
          bookingResponse?.data?.message ||
            "Backend không trả về mã lịch đặt."
        );
      }

      console.log("BOOKING CREATED:", booking);

      // BƯỚC 2: TẠO THANH TOÁN CHO LỊCH VỪA TẠO
      const paymentPayload = {
        bookingId: booking._id,
        method: paymentMethod,
        note:
          paymentMethod === "bank"
            ? `Nội dung CK: ${transferCode}`
            : "",
      };

      try {
        const paymentResponse = await api.post(
          "/api/payments",
          paymentPayload
        );

        if (paymentResponse?.data?.success === false) {
          throw new Error(
            paymentResponse.data.message ||
              "Không thể tạo thông tin thanh toán."
          );
        }

        console.log(
          "PAYMENT CREATED:",
          paymentResponse?.data
        );

        const amount = Number(
          booking.totalPrice ?? selectedService.price ?? 0
        );

        Alert.alert(
          "Đặt lịch thành công",
          paymentMethod === "bank"
            ? `Đã tạo lịch đặt và thông tin thanh toán.\n\nSố tiền: ${formatPrice(amount)}\nNội dung chuyển khoản: ${transferCode}\n\nVui lòng chuyển khoản theo mã QR.`
            : `Đã tạo lịch đặt và thông tin thanh toán tiền mặt.\n\nSố tiền: ${formatPrice(amount)}`,
          [
            {
              text: "Xem lịch đặt",
              onPress: () => navigation.navigate("MyBookings"),
            },
          ]
        );
      } catch (paymentError) {
        console.log(
          "CREATE PAYMENT ERROR:",
          paymentError?.response?.data || paymentError.message
        );

        const isDuplicate =
          paymentError?.response?.status === 409;

        Alert.alert(
          "Lịch đặt đã được tạo",
          isDuplicate
            ? "Thanh toán cho lịch đặt này đã tồn tại. Hệ thống không tạo thêm giao dịch trùng."
            : "Lịch đặt đã được tạo nhưng thanh toán chưa thành công. Vui lòng kiểm tra lịch đặt và liên hệ quản trị viên trước khi thử lại.",
          [
            {
              text: "Xem lịch đặt",
              onPress: () => navigation.navigate("MyBookings"),
            },
          ]
        );
      }
    } catch (error) {
      console.log(
        "CREATE BOOKING ERROR:",
        error?.response?.data || error.message
      );

      Alert.alert(
        "Không thể đặt lịch",
        error?.response?.data?.message ||
          error.message ||
          "Đã xảy ra lỗi khi tạo lịch đặt."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color={COLORS.orange || "#FF851B"}
        />
        <Text style={styles.loadingText}>
          Đang tải dữ liệu...
        </Text>
      </View>
    );
  }

  // ==========================================
  // GIAO DIỆN
  // ==========================================

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            Đặt lịch dịch vụ
          </Text>
          <Text style={styles.headerSubtitle}>
            Chăm sóc xe của bạn một cách tốt nhất
          </Text>
        </View>

        {/* CHỌN DỊCH VỤ */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            1. Chọn dịch vụ
          </Text>

          {services.length === 0 ? (
            <Text style={styles.emptyText}>
              Hiện chưa có dịch vụ khả dụng.
            </Text>
          ) : (
            services.map((service) => {
              const isSelected =
                selectedService?._id === service._id;

              return (
                <TouchableOpacity
                  key={service._id}
                  style={[
                    styles.optionCard,
                    isSelected && styles.selectedCard,
                  ]}
                  onPress={() => setSelectedService(service)}
                  activeOpacity={0.8}
                >
                  <View style={styles.optionContent}>
                    <Text style={styles.optionTitle}>
                      {service.name}
                    </Text>

                    <Text style={styles.optionDescription}>
                      {service.description || "Dịch vụ chăm sóc xe"}
                    </Text>

                    <Text style={styles.priceText}>
                      {formatPrice(service.price)}
                    </Text>

                    {service.duration ? (
                      <Text style={styles.durationText}>
                        Thời gian: {service.duration} phút
                      </Text>
                    ) : null}
                  </View>

                  <View
                    style={[
                      styles.radio,
                      isSelected && styles.radioSelected,
                    ]}
                  >
                    {isSelected && (
                      <View style={styles.radioDot} />
                    )}
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        {/* CHỌN XE */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            2. Chọn xe
          </Text>

          {vehicles.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                Bạn chưa có xe trong hệ thống.
              </Text>

              <TouchableOpacity
                style={styles.addVehicleButton}
                onPress={() => navigation.navigate("AddVehicle")}
              >
                <Text style={styles.addVehicleText}>
                  + Thêm xe mới
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            vehicles.map((vehicle) => {
              const isSelected =
                selectedVehicle?._id === vehicle._id;

              return (
                <TouchableOpacity
                  key={vehicle._id}
                  style={[
                    styles.optionCard,
                    isSelected && styles.selectedCard,
                  ]}
                  onPress={() => setSelectedVehicle(vehicle)}
                  activeOpacity={0.8}
                >
                  <View style={styles.optionContent}>
                    <Text style={styles.optionTitle}>
                      {vehicle.brand} {vehicle.model}
                    </Text>

                    <Text style={styles.optionDescription}>
                      Biển số: {vehicle.licensePlate}
                    </Text>

                    <Text style={styles.vehicleInfo}>
                      Màu sắc: {vehicle.color || "Chưa cập nhật"}
                      {"  "}•{"  "}
                      Năm: {vehicle.year || "Chưa cập nhật"}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.radio,
                      isSelected && styles.radioSelected,
                    ]}
                  >
                    {isSelected && (
                      <View style={styles.radioDot} />
                    )}
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        {/* NGÀY GIỜ */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            3. Ngày và giờ đặt lịch
          </Text>

          <Text style={styles.inputLabel}>Ngày đặt lịch</Text>

          <TextInput
            style={styles.input}
            value={bookingDate}
            onChangeText={setBookingDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={COLORS.muted}
            keyboardType="numbers-and-punctuation"
            maxLength={10}
          />

          <Text style={styles.helperText}>
            Hôm nay: {formatLocalDate(new Date())}
          </Text>

          <Text style={styles.inputLabel}>Giờ đặt lịch</Text>

          <TextInput
            style={styles.input}
            value={bookingTime}
            onChangeText={setBookingTime}
            placeholder="Ví dụ: 09:30"
            placeholderTextColor={COLORS.muted}
            keyboardType="numbers-and-punctuation"
            maxLength={5}
          />

          <Text style={styles.helperText}>
            Nhập giờ theo định dạng 24 giờ (HH:mm).
          </Text>
        </View>

        {/* GHI CHÚ */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            4. Ghi chú
          </Text>

          <TextInput
            style={[styles.input, styles.noteInput]}
            value={note}
            onChangeText={setNote}
            placeholder="Nhập yêu cầu thêm về dịch vụ..."
            placeholderTextColor={COLORS.muted}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            maxLength={500}
          />

          <Text style={styles.characterCount}>
            {note.length}/500 ký tự
          </Text>
        </View>

        {/* THANH TOÁN */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            5. Phương thức thanh toán
          </Text>

          <TouchableOpacity
            style={[
              styles.paymentOption,
              paymentMethod === "cash" && styles.selectedCard,
            ]}
            onPress={() => setPaymentMethod("cash")}
            activeOpacity={0.8}
          >
            <View style={styles.paymentLeft}>
              <Text style={styles.paymentIcon}>💵</Text>
              <View>
                <Text style={styles.optionTitle}>Tiền mặt</Text>
                <Text style={styles.optionDescription}>
                  Thanh toán bằng tiền mặt
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.radio,
                paymentMethod === "cash" && styles.radioSelected,
              ]}
            >
              {paymentMethod === "cash" && (
                <View style={styles.radioDot} />
              )}
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.paymentOption,
              paymentMethod === "bank" && styles.selectedCard,
            ]}
            onPress={() => setPaymentMethod("bank")}
            activeOpacity={0.8}
          >
            <View style={styles.paymentLeft}>
              <Text style={styles.paymentIcon}>🏦</Text>
              <View>
                <Text style={styles.optionTitle}>Chuyển khoản</Text>
                <Text style={styles.optionDescription}>
                  Thanh toán bằng chuyển khoản ngân hàng
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.radio,
                paymentMethod === "bank" && styles.radioSelected,
              ]}
            >
              {paymentMethod === "bank" && (
                <View style={styles.radioDot} />
              )}
            </View>
          </TouchableOpacity>

          {/* QR */}
          {paymentMethod === "bank" && selectedService && (
            <View style={styles.qrCard}>
              <Text style={styles.qrTitle}>
                QUÉT MÃ QR ĐỂ CHUYỂN KHOẢN
              </Text>

              <Text style={styles.qrSubtitle}>
                MB Bank - AutoCare
              </Text>

              <View style={styles.qrImageContainer}>
                <Image
                  source={{
                    uri: createVietQRUrl(
                      selectedService.price,
                      transferCode
                    ),
                  }}
                  style={styles.qrImage}
                  resizeMode="contain"
                  onError={() => {
                    console.log("Không tải được ảnh QR VietQR");
                  }}
                />
              </View>

              <View style={styles.qrInfo}>
                <Text style={styles.qrLabel}>Ngân hàng</Text>
                <Text style={styles.qrValue}>
                  {BANK_INFO.bankName}
                </Text>

                <Text style={styles.qrLabel}>Số tài khoản</Text>
                <Text style={styles.qrValue}>
                  {BANK_INFO.accountNumber}
                </Text>

                <Text style={styles.qrLabel}>Chủ tài khoản</Text>
                <Text style={styles.qrValue}>
                  {BANK_INFO.accountName}
                </Text>

                <Text style={styles.qrLabel}>
                  Số tiền chuyển khoản
                </Text>
                <Text style={styles.qrAmount}>
                  {formatPrice(selectedService.price)}
                </Text>

                <Text style={styles.qrLabel}>
                  Nội dung chuyển khoản
                </Text>
                <Text style={styles.transferCode}>
                  {transferCode}
                </Text>
              </View>

              <Text style={styles.qrWarning}>
                Vui lòng chuyển đúng số tiền và giữ nguyên nội dung
                chuyển khoản để AutoCare đối chiếu thanh toán.
              </Text>
            </View>
          )}

          {paymentMethod === "bank" && !selectedService && (
            <View style={styles.qrNotice}>
              <Text style={styles.qrNoticeText}>
                Vui lòng chọn dịch vụ trước để hiển thị mã QR và số
                tiền cần chuyển khoản.
              </Text>
            </View>
          )}
        </View>

        {/* TỔNG TIỀN */}
        {selectedService && (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>
              Tổng chi phí dự kiến
            </Text>

            <Text style={styles.summaryPrice}>
              {formatPrice(selectedService.price)}
            </Text>

            <Text style={styles.summaryNote}>
              Chi phí chính thức được xác nhận theo dịch vụ trên hệ thống.
            </Text>
          </View>
        )}

        {/* XÁC NHẬN */}
        <TouchableOpacity
          style={[
            styles.submitButton,
            submitting && styles.disabledButton,
          ]}
          onPress={handleBooking}
          disabled={submitting}
          activeOpacity={0.8}
        >
          {submitting ? (
            <ActivityIndicator color={COLORS.white || "#FFFFFF"} />
          ) : (
            <Text style={styles.submitButtonText}>
              XÁC NHẬN ĐẶT LỊCH
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.historyButton}
          onPress={() => navigation.navigate("MyBookings")}
        >
          <Text style={styles.historyButtonText}>
            Xem lịch đặt của tôi
          </Text>
        </TouchableOpacity>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background || "#F3F5F9",
  },

  scrollContent: {
    padding: 18,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background || "#F3F5F9",
  },

  loadingText: {
    marginTop: 12,
    color: COLORS.muted || "#64748B",
    fontSize: 14,
  },

  header: {
    backgroundColor: COLORS.navy || "#14263D",
    padding: 22,
    borderRadius: 16,
    marginBottom: 20,
  },

  headerTitle: {
    color: COLORS.white || "#FFFFFF",
    fontSize: 23,
    fontWeight: "bold",
  },

  headerSubtitle: {
    color: "#D5DCE6",
    fontSize: 13,
    marginTop: 7,
  },

  section: {
    marginBottom: 20,
  },

  sectionTitle: {
    color: COLORS.navy || "#14263D",
    fontSize: 17,
    fontWeight: "bold",
    marginBottom: 12,
  },

  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white || "#FFFFFF",
    borderWidth: 1,
    borderColor: COLORS.border || "#E2E8F0",
    borderRadius: 13,
    padding: 15,
    marginBottom: 10,
  },

  selectedCard: {
    borderColor: COLORS.orange || "#FF851B",
    borderWidth: 2,
    backgroundColor: "#FFF8F1",
  },

  optionContent: {
    flex: 1,
    paddingRight: 10,
  },

  optionTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: COLORS.navy || "#14263D",
  },

  optionDescription: {
    color: COLORS.muted || "#64748B",
    fontSize: 13,
    marginTop: 5,
  },

  priceText: {
    color: COLORS.orange || "#FF851B",
    fontWeight: "bold",
    fontSize: 16,
    marginTop: 9,
  },

  durationText: {
    color: COLORS.muted || "#64748B",
    fontSize: 12,
    marginTop: 4,
  },

  vehicleInfo: {
    color: COLORS.muted || "#64748B",
    fontSize: 12,
    marginTop: 5,
  },

  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: COLORS.border || "#CBD5E1",
    justifyContent: "center",
    alignItems: "center",
  },

  radioSelected: {
    borderColor: COLORS.orange || "#FF851B",
  },

  radioDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: COLORS.orange || "#FF851B",
  },

  emptyCard: {
    backgroundColor: COLORS.white || "#FFFFFF",
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
  },

  emptyText: {
    color: COLORS.muted || "#64748B",
    fontSize: 14,
  },

  addVehicleButton: {
    backgroundColor: COLORS.orange || "#FF851B",
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 9,
    marginTop: 12,
  },

  addVehicleText: {
    color: COLORS.white || "#FFFFFF",
    fontWeight: "bold",
  },

  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text || "#1E293B",
    marginBottom: 8,
    marginTop: 5,
  },

  input: {
    backgroundColor: COLORS.white || "#FFFFFF",
    borderWidth: 1,
    borderColor: COLORS.border || "#E2E8F0",
    borderRadius: 11,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    color: COLORS.text || "#1E293B",
    marginBottom: 8,
  },

  helperText: {
    color: COLORS.muted || "#64748B",
    fontSize: 12,
    marginBottom: 12,
  },

  noteInput: {
    minHeight: 100,
  },

  characterCount: {
    color: COLORS.muted || "#64748B",
    textAlign: "right",
    fontSize: 12,
  },

  paymentOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.white || "#FFFFFF",
    borderWidth: 1,
    borderColor: COLORS.border || "#E2E8F0",
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
  },

  paymentLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  paymentIcon: {
    fontSize: 25,
    marginRight: 13,
  },

  qrCard: {
    backgroundColor: COLORS.white || "#FFFFFF",
    borderRadius: 15,
    padding: 16,
    marginTop: 8,
    borderWidth: 1,
    borderColor: COLORS.border || "#E2E8F0",
    alignItems: "center",
  },

  qrTitle: {
    color: COLORS.navy || "#14263D",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },

  qrSubtitle: {
    color: COLORS.muted || "#64748B",
    fontSize: 13,
    marginTop: 6,
  },

  qrImageContainer: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 12,
  },

  qrImage: {
    width: 250,
    height: 250,
  },

  qrInfo: {
    width: "100%",
    backgroundColor: COLORS.background || "#F3F5F9",
    borderRadius: 10,
    padding: 13,
  },

  qrLabel: {
    color: COLORS.muted || "#64748B",
    fontSize: 12,
    marginTop: 8,
  },

  qrValue: {
    color: COLORS.navy || "#14263D",
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 3,
  },

  qrAmount: {
    color: COLORS.orange || "#FF851B",
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 3,
  },

  transferCode: {
    color: COLORS.orange || "#FF851B",
    fontSize: 17,
    fontWeight: "bold",
    marginTop: 4,
  },

  qrWarning: {
    color: COLORS.muted || "#64748B",
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
    marginTop: 12,
  },

  qrNotice: {
    backgroundColor: "#FFF7ED",
    borderRadius: 10,
    padding: 13,
    borderWidth: 1,
    borderColor: "#FED7AA",
  },

  qrNoticeText: {
    color: "#9A3412",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
  },

  summaryCard: {
    backgroundColor: COLORS.navy || "#14263D",
    padding: 19,
    borderRadius: 14,
    marginBottom: 18,
  },

  summaryLabel: {
    color: "#D5DCE6",
    fontSize: 14,
  },

  summaryPrice: {
    color: COLORS.orange || "#FF851B",
    fontSize: 25,
    fontWeight: "bold",
    marginTop: 8,
  },

  summaryNote: {
    color: "#D5DCE6",
    fontSize: 11,
    marginTop: 8,
  },

  submitButton: {
    backgroundColor: COLORS.orange || "#FF851B",
    padding: 17,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 54,
  },

  disabledButton: {
    opacity: 0.6,
  },

  submitButtonText: {
    color: COLORS.white || "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },

  historyButton: {
    alignItems: "center",
    padding: 16,
  },

  historyButtonText: {
    color: COLORS.navy || "#14263D",
    fontWeight: "bold",
    fontSize: 14,
  },

  bottomSpace: {
    height: 25,
  },
});
