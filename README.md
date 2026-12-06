# Photo Wisdom

เว็บแอปพลิเคชันชุมชนคนรักการถ่ายภาพสำหรับแบ่งปันภาพถ่าย ข้อมูลอุปกรณ์กล้อง/เลนส์ พูดคุยแลกเปลี่ยนความรู้ในกระดานสนทนา และประชาสัมพันธ์กิจกรรมถ่ายภาพ พัฒนาด้วย **Node.js**, **Express**, **MySQL** และ **HTML/CSS/Vanilla JavaScript**

## คุณสมบัติหลัก

- **Community Feed & Photo Details**: อัปโหลดภาพถ่าย พร้อมระบุกล้อง เลนส์ และแคปชั่น รวมถึงกดถูกใจและแสดงความคิดเห็นแบบซ้อนระดับ (Reply)
- **Public Board**: สร้างหัวข้อสนทนา ค้นหา และร่วมแสดงความคิดเห็น
- **Events**: สร้าง แก้ไข และดูรายละเอียดกิจกรรม/เวิร์กชอปถ่ายภาพ
- **Profile & History**: จัดการข้อมูลส่วนตัว อุปกรณ์กล้อง/เลนส์ สถานะรับงาน และดูประวัติโพสต์ของตนเอง
- **Search**: ค้นหาภาพถ่ายตามชื่อผู้ใช้ กล้อง เลนส์ หรือแคปชั่น
- **Admin Dashboard**: ดูสถิติระบบ จัดการสิทธิ์ผู้ใช้ (Admin / User) ระงับการใช้งาน (Ban/Unban) และลบผู้ใช้ (สำหรับ Superb Admin)

## โครงสร้างโฟลเดอร์

```text
.
├── server.js               # Express server, API routes, Auth & DB initialization
├── package.json            # Node.js dependencies and scripts
├── Dockerfile              # Docker image configuration (Node 20 Alpine)
├── docker-compose.yml      # Multi-container setup (Node.js app + MySQL 8.0)
├── .env.example            # Example environment variables
├── public/
│   ├── css/                # Stylesheets (style.css, components.css, feed-grid.css, profile.css)
│   └── js/                 # Frontend logic (auth.js, data.js, main.js, feed.js, admin.js, ...)
├── views/                  # HTML pages (index.html, login.html, board.html, admin-dashboard.html, ...)
├── scripts/                # Database schema and utility scripts (database.sql, seed-users.js, create-admin.js, ...)
└── uploads/                # Uploaded images (gitignored, created at runtime)
```

## การตั้งค่า Environment Variables

คัดลอกไฟล์ `.env.example` เป็น `.env` แล้วปรับค่าให้ตรงกับสภาพแวดล้อมของคุณ:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=photo_community
SUPERB_ADMIN_USERNAME=admin
AUTH_SECRET=change-this-to-a-random-secret
```

## วิธีรันด้วย Docker

1. รันคำสั่งสร้างและเริ่มต้น container (App + MySQL 8.0):

   ```bash
   docker compose up --build
   ```

2. เปิดเบราว์เซอร์ไปที่ `http://localhost:3000`
3. ระบบจะสร้างฐานข้อมูล `photo_community` และตารางจาก `scripts/database.sql` ให้อัตโนมัติ

## วิธีรันแบบ Local (Node.js + MySQL)

1. ติดตั้ง dependencies:

   ```bash
   npm install
   ```

2. สร้างไฟล์ `.env` จาก `.env.example` และตรวจสอบให้ MySQL Server กำลังทำงานอยู่
3. (ตัวเลือก) เพิ่มบัญชีผู้ใช้ทดสอบลงฐานข้อมูล:

   ```bash
   node scripts/seed-users.js
   ```

   หรือสร้าง/อัปเดตบัญชี Superb Admin ตามค่า `SUPERB_ADMIN_USERNAME` ใน `.env`:

   ```bash
   node scripts/create-admin.js
   ```

4. เริ่มรันเซิร์ฟเวอร์:

   ```bash
   npm start
   ```

5. เปิดเบราว์เซอร์ไปที่ `http://localhost:3000`

## บัญชีทดสอบ (จาก `scripts/seed-users.js`)

| Username | Password | Role | หมายเหตุ |
| :--- | :--- | :--- | :--- |
| `admin` | `password` | `admin` | ผู้ดูแลระบบ (และค่าเริ่มต้นของ `SUPERB_ADMIN_USERNAME`) |
| `alice` | `password` | `user` | ผู้ใช้ทั่วไป |
| `bob` | `password` | `user` | ผู้ใช้ทั่วไป |

> หมายเหตุ: สำหรับการใช้งานจริงหรือการเก็บภาพหน้าจอประกอบเอกสาร ควรใช้บัญชีทดสอบสมมติใน `SUPERB_ADMIN_USERNAME` แทนอีเมลส่วนตัว และเปลี่ยนรหัสผ่าน/ค่า `AUTH_SECRET` ให้ปลอดภัย
