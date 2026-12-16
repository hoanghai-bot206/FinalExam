
# DOC.md – TÀI LIỆU KỸ THUẬT DỰ ÁN AUTO CARE

# 1. Giới thiệu dự án

**Tên dự án:** Auto Care – Hệ thống quản lý dịch vụ chăm sóc và bảo dưỡng ô tô.

Auto Care là hệ thống hỗ trợ khách hàng tìm hiểu dịch vụ chăm sóc ô tô, quản lý phương tiện, đặt lịch sử dụng dịch vụ, theo dõi lịch đặt, thanh toán và đánh giá chất lượng dịch vụ.

Hệ thống gồm ba thành phần chính:

1. **Backend:** Xây dựng bằng Node.js và Express.js, cung cấp REST API, xử lý nghiệp vụ và kết nối cơ sở dữ liệu MongoDB.
2. **Website:** Xây dựng bằng React và Vite, cung cấp giao diện sử dụng trên trình duyệt cho khách hàng và quản trị viên.
3. **Mobile:** Xây dựng bằng React Native và Expo, cung cấp ứng dụng di động Android cho khách hàng và quản trị viên.

Website và Mobile cùng sử dụng một Backend và một cơ sở dữ liệu, giúp dữ liệu được đồng bộ giữa hai nền tảng.

# 2. Công nghệ sử dụng

## 2.1. Backend

| Công nghệ | Chức năng |
|---|---|
| Node.js | Môi trường chạy JavaScript phía máy chủ |
| Express.js | Xây dựng REST API |
| MongoDB Atlas | Lưu trữ dữ liệu |
| Mongoose | Kết nối và quản lý dữ liệu MongoDB |
| JSON Web Token (JWT) | Xác thực người dùng |
| bcryptjs | Mã hóa mật khẩu |
| Socket.IO | Hỗ trợ thông báo thời gian thực |
| dotenv | Quản lý biến môi trường |
| CORS | Cho phép các ứng dụng truy cập API |

## 2.2. Website

| Công nghệ | Chức năng |
|---|---|
| React 19 | Xây dựng giao diện người dùng |
| Vite | Khởi chạy và đóng gói Website |
| React Router DOM | Điều hướng giữa các trang |
| Axios | Gửi yêu cầu đến Backend |
| React Icons | Hiển thị biểu tượng |
| Socket.IO Client | Nhận thông báo thời gian thực |

## 2.3. Mobile

| Công nghệ | Chức năng |
|---|---|
| React Native | Xây dựng ứng dụng di động |
| Expo | Hỗ trợ phát triển và build ứng dụng |
| React Navigation | Điều hướng giữa các màn hình |
| Axios | Kết nối Backend API |
| AsyncStorage | Lưu trữ JWT trên thiết bị |
| Expo Image Picker | Hỗ trợ chọn hình ảnh |
| React Native Safe Area Context | Quản lý vùng hiển thị an toàn |

# 3. Kiến trúc hệ thống

```text
                 KHÁCH HÀNG / ADMIN
                          |
             +------------+------------+
             |                         |
        WEBSITE                    MOBILE APP
      React + Vite             React Native + Expo
             |                         |
             +------------+------------+
                          |
                       Axios
                          |
                  REST API / JWT
                          |
                 BACKEND SERVER
                  Node.js + Express
                          |
              +-----------+-----------+
              |                       |
          MongoDB Atlas            Socket.IO
              |                       |
          Dữ liệu hệ thống      Thông báo thời gian thực
```

## 3.1. Nguyên lý hoạt động

- Website và Mobile gửi yêu cầu đến Backend thông qua API.
- Backend tiếp nhận yêu cầu và kiểm tra dữ liệu.
- JWT được sử dụng để xác thực người dùng.
- Middleware kiểm tra quyền truy cập trước khi thực hiện các chức năng cần đăng nhập.
- Backend xử lý nghiệp vụ và thao tác với MongoDB thông qua Mongoose.
- Kết quả được trả về cho Website hoặc Mobile dưới dạng JSON.
- Socket.IO được sử dụng để hỗ trợ gửi thông báo đến các client đã kết nối.

# 4. Cấu trúc thư mục dự án

```text
AutoCare/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── sockets/
│   ├── server.js
│   └── package.json
│
├── wed/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── customer/
│   │   │   └── notifications/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   └── package.json
│
├── mobile/
│   ├── assets/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── constants/
│   │   ├── context/
│   │   ├── navigation/
│   │   └── screens/
│   ├── App.js
│   ├── app.json
│   ├── eas.json
│   ├── index.js
│   └── package.json
│
├── postman/
│   └── AutoCare.postman_collection.json
│
├── README.md
└── DOC.md
```

# 5. Chức năng hệ thống

## 5.1. Chức năng khách hàng

| STT | Chức năng | Mô tả |
|---|---|---|
| 1 | Đăng ký | Tạo tài khoản khách hàng |
| 2 | Đăng nhập | Xác thực tài khoản |
| 3 | Xem dịch vụ | Xem danh sách dịch vụ chăm sóc ô tô |
| 4 | Quản lý xe | Thêm, xem, cập nhật và xóa phương tiện |
| 5 | Đặt lịch | Tạo lịch sử dụng dịch vụ |
| 6 | Quản lý lịch đặt | Theo dõi và hủy lịch đặt theo quy định |
| 7 | Thanh toán | Tạo và theo dõi giao dịch thanh toán |
| 8 | Đánh giá | Gửi đánh giá sau khi hoàn thành dịch vụ |
| 9 | Hồ sơ cá nhân | Xem và cập nhật thông tin |
| 10 | Đổi mật khẩu | Thay đổi mật khẩu tài khoản |
| 11 | Thông báo | Theo dõi các thông báo từ hệ thống |

## 5.2. Chức năng quản trị viên

| STT | Chức năng | Mô tả |
|---|---|---|
| 1 | Dashboard | Theo dõi thống kê hệ thống |
| 2 | Quản lý người dùng | Xem, cập nhật và xóa tài khoản |
| 3 | Quản lý dịch vụ | Thêm, sửa, xóa và quản lý dịch vụ |
| 4 | Quản lý xe | Theo dõi phương tiện của khách hàng |
| 5 | Quản lý lịch đặt | Xem và cập nhật trạng thái lịch đặt |
| 6 | Quản lý thanh toán | Theo dõi và cập nhật giao dịch |
| 7 | Quản lý đánh giá | Theo dõi và xử lý đánh giá |
| 8 | Quản lý thông báo | Theo dõi và quản lý thông báo |

# 6. Cơ sở dữ liệu MongoDB

Dự án sử dụng MongoDB và Mongoose để quản lý dữ liệu. Các Model được đặt trong `backend/models/`.

## 6.1. Các Collections

| Model | Chức năng |
|---|---|
| User | Lưu thông tin tài khoản |
| Vehicle | Lưu thông tin phương tiện |
| Service | Lưu thông tin dịch vụ |
| Booking | Lưu lịch đặt dịch vụ |
| Payment | Lưu thông tin thanh toán |
| Review | Lưu đánh giá của khách hàng |
| Notification | Lưu thông báo của hệ thống |

# 7. Backend API

## 7.1. Địa chỉ Backend

```text
https://autocare-backend-08ds.onrender.com
```

Kiểm tra Backend:

```http
GET /
```

## 7.2. Các nhóm API

| Nhóm API | Đường dẫn | Chức năng |
|---|---|---|
| Auth | `/api/auth` | Đăng ký, đăng nhập |
| Users | `/api/users` | Quản lý tài khoản |
| Services | `/api/services` | Quản lý dịch vụ |
| Vehicles | `/api/vehicles` | Quản lý xe |
| Bookings | `/api/bookings` | Quản lý lịch đặt |
| Payments | `/api/payments` | Quản lý thanh toán |
| Reviews | `/api/reviews` | Quản lý đánh giá |
| Dashboard | `/api/dashboard` | Thống kê |
| Notifications | `/api/notifications` | Quản lý thông báo |

## 7.3. Chi tiết API và quyền truy cập

### A. Authentication – `/api/auth`

| Method | Endpoint | Quyền |
|---|---|---|
| POST | `/register` | Public / No Auth |
| POST | `/login` | Public / No Auth |

### B. Users – `/api/users`

| Method | Endpoint | Quyền |
|---|---|---|
| GET | `/profile` | Customer Token hoặc Admin Token |
| PUT | `/profile` | Customer Token hoặc Admin Token |
| PUT | `/change-password` | Customer Token hoặc Admin Token |
| GET | `/` | Admin Token |
| GET | `/customers` | Admin Token |
| GET | `/:id` | Admin Token |
| PUT | `/:id` | Admin Token |
| DELETE | `/:id` | Admin Token |

### C. Services – `/api/services`

| Method | Endpoint | Quyền |
|---|---|---|
| GET | `/` | Public / No Auth |
| GET | `/:id` | Public / No Auth |
| POST | `/` | Admin Token |
| PUT | `/:id` | Admin Token |
| DELETE | `/:id` | Admin Token |

### D. Vehicles – `/api/vehicles`

| Method | Endpoint | Quyền |
|---|---|---|
| POST | `/` | Customer Token |
| GET | `/my` | Customer Token |
| GET | `/` | Admin Token |
| GET | `/:id` | Customer Token hoặc Admin Token theo quyền sở hữu |
| PUT | `/:id` | Customer Token hoặc Admin Token theo quyền sở hữu |
| DELETE | `/:id` | Customer Token hoặc Admin Token theo quyền sở hữu |

### E. Bookings – `/api/bookings`

| Method | Endpoint | Quyền |
|---|---|---|
| POST | `/` | Customer Token |
| GET | `/my` | Customer Token |
| GET | `/` | Admin Token |
| PATCH | `/:id/status` | Admin Token |
| PATCH | `/:id/cancel` | Customer Token |
| GET | `/:id` | Customer Token hoặc Admin Token theo quyền sở hữu |
| PUT | `/:id` | Customer Token hoặc Admin Token theo quyền sở hữu |
| DELETE | `/:id` | Admin Token |

### F. Payments – `/api/payments`

| Method | Endpoint | Quyền |
|---|---|---|
| POST | `/` | Customer Token |
| GET | `/my` | Customer Token |
| GET | `/` | Admin Token |
| PATCH | `/:id/status` | Admin Token |
| GET | `/:id` | Customer Token hoặc Admin Token theo quyền sở hữu |

### G. Reviews – `/api/reviews`

| Method | Endpoint | Quyền |
|---|---|---|
| GET | `/` | Public / No Auth |
| POST | `/` | Customer Token |
| GET | `/my` | Customer Token |
| GET | `/:id` | Public / No Auth |
| PUT | `/:id` | Customer Token |
| DELETE | `/:id` | Customer Token hoặc Admin Token theo kiểm tra trong Controller |

### H. Dashboard – `/api/dashboard`

| Method | Endpoint | Quyền |
|---|---|---|
| GET | `/stats` | Admin Token |

### I. Notifications – `/api/notifications`

| Method | Endpoint | Quyền |
|---|---|---|
| GET | `/` | Customer Token hoặc Admin Token |
| GET | `/unread-count` | Customer Token hoặc Admin Token |
| PUT | `/read-all` | Customer Token hoặc Admin Token |
| PUT | `/:id/read` | Customer Token hoặc Admin Token |
| DELETE | `/delete-all` | Customer Token hoặc Admin Token |
| DELETE | `/:id` | Customer Token hoặc Admin Token |

**Lưu ý:** Controller có thể kiểm tra thêm quyền sở hữu dữ liệu hoặc vai trò người dùng.

## 7.4. Xác thực JWT

Sau khi đăng nhập thành công, Backend trả về JWT Token.

Client gửi token trong HTTP Header:

```http
Authorization: Bearer <TOKEN>
```

Backend sử dụng:

- `protect`: Kiểm tra người dùng đã đăng nhập và token hợp lệ.
- `adminOnly`: Kiểm tra người dùng có vai trò Admin.

Ba loại xác thực:

- **Public / No Auth:** Không cần token.
- **Customer Token:** Token của tài khoản khách hàng.
- **Admin Token:** Token của tài khoản quản trị viên.


# 8. Kiểm thử API bằng Postman

## 8.1. File Collection

File Postman Collection được lưu tại:

```text
postman/AutoCare.postman_collection.json
```

Cách import:

1. Mở Postman.
2. Chọn **Import**.
3. Chọn file `AutoCare.postman_collection.json`.
4. Mở Collection Auto Care.
5. Kiểm tra biến `baseUrl`.
6. Đăng nhập để lấy token.
7. Gửi các request kiểm thử.

## 12.2. Cấu hình biến

| Biến | Ý nghĩa |
|---|---|
| `baseUrl` | Địa chỉ Backend |
| `adminToken` | JWT của Admin |
| `customerToken` | JWT của Customer |
| `userToken` | Token người dùng |
| `userId` | ID người dùng |
| `serviceId` | ID dịch vụ |
| `vehicleId` | ID phương tiện |
| `bookingId` | ID lịch đặt |
| `paymentId` | ID thanh toán |
| `reviewId` | ID đánh giá |
| `notificationId` | ID thông báo |

Địa chỉ mặc định của `baseUrl`:

```text
https://autocare-backend-08ds.onrender.com
```

## 12.3. Phân biệt Token

| Loại API | Token cần dùng |
|---|---|
| Đăng ký, đăng nhập | Public / No Auth |
| Xem dịch vụ công khai | Public / No Auth |
| Xem đánh giá công khai | Public / No Auth |
| Chức năng khách hàng | Customer Token |
| Chức năng quản trị | Admin Token |

Không sử dụng Admin Token thay cho Customer Token khi kiểm thử các chức năng dành riêng cho khách hàng. Customer Token không thể thực hiện các API yêu cầu quyền Admin.

## 12.4. Quy trình kiểm thử đề xuất

1. Kiểm tra Backend bằng API `GET /`.
2. Đăng ký hoặc sử dụng tài khoản Customer đã có.
3. Đăng nhập Customer để lấy Customer Token.
4. Đăng nhập Admin để lấy Admin Token.
5. Kiểm tra danh sách dịch vụ.
6. Tạo phương tiện bằng Customer Token.
7. Tạo lịch đặt bằng Customer Token.
8. Kiểm tra lịch đặt bằng Customer Token.
9. Kiểm tra lịch đặt bằng Admin Token.
10. Thực hiện kiểm thử thanh toán.
11. Thực hiện kiểm thử đánh giá.
12. Kiểm tra các API thông báo.
13. Kiểm tra Dashboard bằng Admin Token.

Các request tạo, cập nhật và xóa dữ liệu nên được thực hiện trên dữ liệu thử nghiệm.

# 13. Kết luận

Dự án Auto Care xây dựng một hệ thống quản lý dịch vụ chăm sóc ô tô gồm Backend, Website và ứng dụng Mobile.

Backend chịu trách nhiệm xử lý nghiệp vụ, xác thực tài khoản, quản lý dữ liệu và cung cấp API. Website cung cấp giao diện truy cập qua trình duyệt. Mobile mang đến khả năng sử dụng hệ thống trên thiết bị di động.

Việc sử dụng chung Backend và MongoDB giúp Website và Mobile cùng truy cập dữ liệu, hỗ trợ quản lý tập trung và đồng bộ thông tin khách hàng, phương tiện, dịch vụ, lịch đặt, thanh toán, đánh giá và thông báo.
