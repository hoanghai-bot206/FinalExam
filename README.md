# AUTO CARE – HỆ THỐNG QUẢN LÝ DỊCH VỤ CHĂM SÓC Ô TÔ

## 1. Thông tin đề tài

- **Tên dự án:** Auto Care
- **Tên đề tài:** Xây dựng hệ thống quản lý dịch vụ chăm sóc ô tô trên Website và ứng dụng di động.
- **Họ và tên sinh viên:** Nguyễn Hoàng Hải
- **Lớp:** CD-CNTT18A
- **Mã số sinh viên:** CD-CNTT18A12

> Các thông tin sinh viên, tài khoản demo và đường dẫn tải APK cần được điền/kiểm tra trước khi nộp.

## 2. Giới thiệu

Auto Care là hệ thống hỗ trợ khách hàng tra cứu dịch vụ chăm sóc ô tô, quản lý phương tiện, đặt lịch và theo dõi các giao dịch. Quản trị viên sử dụng hệ thống để quản lý người dùng, dịch vụ, phương tiện, lịch đặt, thanh toán, đánh giá và theo dõi số liệu hoạt động.

Dự án gồm ba thành phần:

1. **Backend:** REST API xây dựng bằng Node.js và Express.js, sử dụng MongoDB thông qua Mongoose và Socket.IO cho chức năng thông báo.
2. **Website (`wed`):** Ứng dụng React, định tuyến bằng React Router, gọi API bằng Axios.
3. **Mobile (`mobile`):** Ứng dụng React Native sử dụng Expo và React Navigation.

Website và Mobile sử dụng chung Backend API và cơ sở dữ liệu.

## 3. Công nghệ sử dụng

| Thành phần | Công nghệ/thư viện thể hiện trong mã nguồn |
|---|---|
| Backend runtime | Node.js |
| Backend framework | Express.js |
| Cơ sở dữ liệu | MongoDB |
| ODM | Mongoose |
| Xác thực | JSON Web Token (JWT), bcryptjs |
| Thông báo thời gian thực | Socket.IO |
| Website | React, Vite |
| Điều hướng Website | React Router |
| Gọi API Website | Axios |
| Mobile | React Native, Expo |
| Điều hướng Mobile | React Navigation |
| Lưu token Mobile | AsyncStorage |
| Gọi API Mobile | Axios |
| Triển khai Backend | Render |
| Triển khai Website | Render |
| Build ứng dụng Android | Expo Application Services (EAS) |

## 4. Chức năng

### 4.1. Khách hàng

Các chức năng được thể hiện trong mã nguồn Website/Backend gồm:

- Đăng ký và đăng nhập.
- Xem danh sách dịch vụ và thông tin chi tiết dịch vụ.
- Quản lý hồ sơ cá nhân và đổi mật khẩu.
- Quản lý phương tiện của khách hàng.
- Tạo, xem, cập nhật và hủy lịch đặt theo quyền được cấp.
- Xem thông tin thanh toán của bản thân và tạo thanh toán.
- Gửi, xem và quản lý đánh giá.
- Xem thông báo và đánh dấu thông báo đã đọc.

Trên Mobile, mã nguồn có các màn hình đăng nhập, đăng ký, trang chính, dịch vụ, đặt lịch, lịch đặt, hồ sơ, chỉnh sửa hồ sơ, đổi mật khẩu, quản lý xe/chi tiết xe và thông báo.

### 4.2. Quản trị viên

Các chức năng được thể hiện trong mã nguồn:

- Dashboard thống kê.
- Quản lý người dùng/khách hàng.
- Quản lý dịch vụ.
- Quản lý phương tiện.
- Quản lý lịch đặt và cập nhật trạng thái lịch.
- Quản lý thanh toán và cập nhật trạng thái thanh toán.
- Quản lý đánh giá.
- Quản lý thông báo.

Mobile có các màn hình quản trị Dashboard, người dùng, dịch vụ, lịch đặt, thanh toán, đánh giá và thông báo.

### 4.3. Xác thực và thông báo

- Backend có middleware xác thực và phân quyền.
- Website gửi JWT trong header `Authorization` khi có token trong `localStorage`.
- Mobile gửi JWT trong header `Authorization` khi có token trong `AsyncStorage`.
- Backend tích hợp Socket.IO để phục vụ thông báo thời gian thực.

## 5. Kiến trúc hệ thống

```mermaid
flowchart TD
    U[Khách hàng / Quản trị viên]
    U --> W[Website - React + Vite]
    U --> M[Mobile App - React Native + Expo]
    W -->|HTTP REST API / Socket.IO| B[Backend - Node.js + Express]
    M -->|HTTP REST API| B
    B -->|Mongoose| DB[(MongoDB Atlas)]
    B --> AUTH[JWT Authentication / Authorization]
```

Website và Mobile là hai ứng dụng giao diện riêng, cùng giao tiếp với Backend. Backend xử lý nghiệp vụ, xác thực/phân quyền và đọc/ghi dữ liệu MongoDB.

## 6. Cấu trúc thư mục

Cấu trúc chính được rút gọn từ mã nguồn dự án:

```text
FinalExam/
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
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── layouts/
│   │   ├── pages/
│   │   └── services/
│   ├── package.json
│   └── vite.config.mjs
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
│   └── package.json
│
├── postman/
│   └── AutoCare.postman_collection.json
├── README.md
└── DOC.md
```

## 7. Cài đặt và chạy dự án

### 7.1. Yêu cầu

- Node.js và npm.
- MongoDB Atlas hoặc một MongoDB instance có thể kết nối.
- Git.
- Visual Studio Code (khuyến nghị).
- Expo Go hoặc thiết bị Android; có thể dùng EAS để build ứng dụng Android.

### 7.2. Backend

Mở Terminal tại thư mục `backend`:

```bash
cd backend
npm install
```

Tạo file `.env` trong thư mục `backend` dựa trên `.env.example`. Điền các biến môi trường theo cấu hình thực tế của dự án. Các biến tối thiểu mà mã nguồn cần sử dụng gồm:

```env
PORT=5000
MONGODB_URI=<MongoDB connection string>
JWT_SECRET=<secret key>
```

Không đưa file `.env` thật lên GitHub.

Chạy môi trường phát triển:

```bash
npm run dev
```

Hoặc chạy bằng Node.js:

```bash
npm start
```

Backend mặc định lắng nghe cổng `5000` khi không có biến môi trường `PORT`. Truy cập đường dẫn gốc `/` để kiểm tra trạng thái API.

### 7.3. Website

Mở Terminal tại thư mục `wed`:

```bash
cd wed
npm install
npm run dev
```

Vite hiển thị địa chỉ local trong Terminal khi khởi động. Cấu hình API hiện tại:
- Khi chạy development, Website mặc định gọi Backend tại `http://localhost:5000`.
- Khi chạy production, Website mặc định gọi `https://autocare-backend-08ds.onrender.com`.
- Có thể ghi đè địa chỉ Backend bằng biến môi trường `VITE_API_URL`.

Build Website:

```bash
npm run build
```

### 7.4. Mobile

Mở Terminal tại thư mục `mobile`:

```bash
cd mobile
npm install
```

Địa chỉ Backend được cấu hình trong `src/constants/config.js`. Mã nguồn hiện tại sử dụng:

```js
export const API_URL = "https://autocare-backend-08ds.onrender.com";
```

Khởi động Expo:

```bash
npx expo start
```

Sau đó chạy ứng dụng bằng Expo Go hoặc thiết bị Android tương thích.

### 7.5. Build APK Android

Dự án có cấu hình EAS trong `mobile/eas.json`, profile `preview` được thiết lập để tạo APK:

```bash
cd mobile
npx eas-cli build -p android --profile preview
```

Đăng nhập EAS và hoàn tất các bước được công cụ yêu cầu nếu đây là lần build đầu tiên. Sau khi build thành công, lấy đường dẫn tải APK từ trang kết quả build và cập nhật vào mục triển khai bên dưới.

## 8. API và triển khai

### 8.1. Địa chỉ triển khai hiện có

| Thành phần | Đường dẫn |
|---|---|
| Website | https://autocare-z723.onrender.com |
| Backend API | https://autocare-backend-08ds.onrender.com |
| Kiểm tra Backend | https://autocare-backend-08ds.onrender.com/ |
| GitHub FinalExam | https://github.com/hoanghai-bot206/FinalExam |
| Tải APK Android | https://expo.dev/accounts/hoanghai0501/projects/autocare/builds/13f2b1b5-19c0-4440-9de9-0eda43ffbc18 |

### 8.2. Các nhóm API

Backend đăng ký các nhóm endpoint sau:

| Nhóm | Base path | Nội dung |
|---|---|---|
| Xác thực | `/api/auth` | Đăng ký, đăng nhập |
| Người dùng | `/api/users` | Hồ sơ, đổi mật khẩu, quản lý người dùng |
| Dịch vụ | `/api/services` | Danh sách, chi tiết và quản lý dịch vụ |
| Phương tiện | `/api/vehicles` | Quản lý xe |
| Lịch đặt | `/api/bookings` | Tạo, xem, cập nhật, hủy và quản lý lịch |
| Thanh toán | `/api/payments` | Tạo, xem và cập nhật thanh toán |
| Đánh giá | `/api/reviews` | Xem, tạo và quản lý đánh giá |
| Dashboard | `/api/dashboard` | Thống kê quản trị |
| Thông báo | `/api/notifications` | Danh sách, số chưa đọc, đọc và xóa thông báo |

Chi tiết method HTTP, tham số, quyền truy cập và cấu trúc request/response được trình bày trong `DOC.md` và Postman Collection.

## 9. Tài khoản demo

Điền tài khoản demo đã tạo và kiểm tra trên môi trường triển khai. Không sử dụng mật khẩu cá nhân.

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin | admin@gmail.com | 12345678 |
| Customer | hai123@gmail.com | 12345678 |

## 10. Hình ảnh minh họa

Bổ sung ảnh chụp màn hình thực tế sau khi triển khai/chạy ứng dụng:

- Website trang chủ.
  

<img width="1912" height="970" alt="image" src="https://github.com/user-attachments/assets/855f34b0-71c6-4f6d-81f5-56eab0f8a39d" />


- Website trang dịch vụ và đặt lịch.

  
<img width="1920" height="970" alt="image" src="https://github.com/user-attachments/assets/9cd4fd1e-f1b5-4c80-86de-54e7c00f8dce" />


<img width="1898" height="962" alt="image" src="https://github.com/user-attachments/assets/34cf01b3-9e52-4c40-86f1-7517ce003ed8" />


- Website khu vực quản trị/Dashboard.


Khách Hàng


<img width="1920" height="974" alt="image" src="https://github.com/user-attachments/assets/f3b347f2-827f-46af-a0ba-3acf94ddba88" />


Admin


<img width="1920" height="964" alt="image" src="https://github.com/user-attachments/assets/4364f3b1-fac1-42cf-8206-c944714287f7" />


- Mobile App màn hình khách hàng.


<img width="1080" height="2220" alt="image" src="https://github.com/user-attachments/assets/c06cf367-550b-45dc-9915-9a98af6d9b40" />


- Mobile App màn hình quản trị.


<img width="893" height="1835" alt="image" src="https://github.com/user-attachments/assets/4ea923c6-9579-4282-95c0-15908161c6eb" />


- Mobile App lỗi mạng


<img width="893" height="1835" alt="image" src="https://github.com/user-attachments/assets/931a4d1f-2a73-454a-a5d2-c8382088359f" />


## 11. Kiểm thử API bằng Postman

Import file:

```text
postman/AutoCare.postman_collection.json
```

Chọn môi trường hoặc cập nhật base URL thành:

```text
https://autocare-backend-08ds.onrender.com
```

Các API có yêu cầu xác thực cần gửi JWT trong header:

```http
Authorization: Bearer <token>
```

Quyền truy cập cụ thể của từng endpoint được mô tả trong `DOC.md` và cấu hình route/middleware của Backend.

## 12. Tài liệu dự án

- **`DOC.md`:** Tài liệu thiết kế cơ sở dữ liệu, API Contract và hướng dẫn kiểm thử.
- **`postman/AutoCare.postman_collection.json`:** Bộ sưu tập request để kiểm thử API.


