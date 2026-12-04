# บทที่ 3 (ฉบับปรับปรุง): Diagram ที่ Reverse Engineer จากซอร์สโค้ด (หัวข้อ 3.4 – 3.7)

> **ที่มา:** reverse engineer จากซอร์สโค้ดใน repo นี้ (commit `324e81d`) ได้แก่ `server.js`, `scripts/database.sql`, `public/js/*.js`, `views/*.html`
>
> **รูปแบบ:** Mermaid (GitHub แสดงผลใน .md ได้ทันที; ใน VS Code ใช้ส่วนขยาย *Markdown Preview Mermaid Support*; export เป็นภาพความละเอียดสูงด้วย `mmdc -i chapter3-diagrams.md -o out.svg` หรือ `-o out.png -s 3`)
>
> **หมายเหตุ:** diagram ทุกภาพเขียนตามโค้ดที่เป็นอยู่จริง รวมถึงจุดที่เป็นบั๊ก (มีหมายเหตุกำกับ) ยังไม่ได้ render ทดสอบในเครื่อง ให้ตรวจการแสดงผลก่อนนำเข้าเล่ม

## สรุปเลขภาพและเลขตารางของบทที่ 3 (ฉบับใหม่)

| เลขใหม่ | เนื้อหา | อยู่ในไฟล์นี้ |
|---|---|---|
| ภาพที่ 3.1 | สถาปัตยกรรมของระบบ | – |
| ภาพที่ 3.2 – 3.14 | หน้าจอ 13 หน้า (เดิม 3.3.1 – 3.3.13) | – |
| **ภาพที่ 3.15** | Use Case Diagram (ก) Use Case และ (ข) ลำดับชั้น Actor | ✅ |
| **ภาพที่ 3.16** | Class Diagram: Entity / Domain Model | ✅ |
| **ภาพที่ 3.17** | Class Diagram: ส่วน Client (ApiClient, AuthManager) | ✅ |
| **ภาพที่ 3.18 – 3.40** | Sequence Diagram ระดับ Implementation ของ UC-01 – UC-23 (1 ภาพต่อ 1 Use Case) | ✅ |
| **ภาพที่ 3.41** | ER Diagram | ✅ |
| ตารางที่ 3.1 | สัญลักษณ์ของ Use Case Diagram | ✅ |
| ตารางที่ 3.2 | รายการ Use Case | ✅ |
| ตารางที่ 3.3 – 3.25 | Use Case Description ของ UC-01 – UC-23 | ✅ |
| ตารางที่ 3.26 | สัญลักษณ์ของ Class Diagram | ✅ |
| ตารางที่ 3.27 | คำอธิบาย Entity Class | ✅ |
| ตารางที่ 3.28 | Operation ของ Entity Class กับ API ใน `server.js` | ✅ |
| ตารางที่ 3.29 | คำอธิบาย Class ฝั่ง Client | ✅ |
| ตารางที่ 3.30 | สัญลักษณ์ของ Sequence Diagram | ✅ |
| ตารางที่ 3.31 | ความสัมพันธ์ระหว่าง Use Case, Sequence Diagram, ไฟล์ และ API | ✅ |
| ตารางที่ 3.32 | สัญลักษณ์ของ ER Diagram | ✅ |
| ตารางที่ 3.33 | คำอธิบายตารางใน ER Diagram | ✅ |
| ตารางที่ 3.34 – 3.40 | พจนานุกรมข้อมูล 7 ตาราง | – (ใช้ของเดิม และเพิ่ม `google_id` ในตาราง users) |

---

## 3.4 Use Case Diagram

Use Case Diagram แสดงหน้าที่ของระบบที่ผู้ใช้แต่ละกลุ่มใช้งานได้ โดยได้จากการไล่ดูหน้าเว็บ (`views/*.html`), สคริปต์ฝั่ง Client (`public/js/*.js`) และ API ใน `server.js` ระบบมีผู้ใช้ 4 กลุ่ม ซึ่งสืบทอดสิทธิ์กันเป็นลำดับชั้น: สมาชิกทำได้ทุกอย่างที่ผู้เยี่ยมชมทำได้ ผู้ดูแลระบบทำได้ทุกอย่างที่สมาชิกทำได้ และผู้ดูแลระบบสูงสุดทำได้ทุกอย่างที่ผู้ดูแลระบบทำได้

การล็อกอินเป็น **เงื่อนไขก่อนเริ่ม (Pre-condition)** ของ Use Case ฝั่งสมาชิก ไม่ได้เขียนเป็น «include»

##### ตารางที่ 3.1 สัญลักษณ์ของ Use Case Diagram

| สัญลักษณ์ (UML) | วิธีแสดงใน Mermaid | ความหมาย |
|---|---|---|
| Actor | กล่องที่มี 👤 นำหน้าชื่อ | ผู้ใช้หรือระบบภายนอกที่ใช้งานระบบ |
| Use Case | กล่องปลายมน `([ ])` | หน้าที่ที่ระบบทำให้ Actor |
| System Boundary | กรอบ `subgraph` ชื่อ "ระบบ Photo Wisdom" | ขอบเขตของระบบ |
| Association | เส้นทึบไม่มีหัวลูกศร `---` | Actor ใช้งาน Use Case นั้น |
| «extend» | เส้นประมีหัวลูกศร ชี้จาก Use Case ที่ขยาย ไปหา Use Case หลัก | Use Case ที่เกิดได้เป็นทางเลือกระหว่างทำ Use Case หลัก |
| Generalization | เส้นทึบหัวสามเหลี่ยมโปร่ง (ภาพ ข) | Actor ลูกสืบทอดสิทธิ์ทั้งหมดของ Actor แม่ |

> Mermaid ไม่มีชนิด Use Case Diagram โดยตรง ภาพ (ก) จึงใช้ `flowchart` วาดตามรูปแบบ UML และภาพ (ข) ใช้ `classDiagram` เพื่อให้ได้หัวลูกศร Generalization ที่ถูกต้อง

**(ก) Use Case Diagram**

```mermaid
flowchart LR
    Guest["👤 ผู้เยี่ยมชม<br/>(Guest)"]
    Member["👤 สมาชิก<br/>(Member)"]

    subgraph SYS["ระบบ Photo Wisdom"]
        direction TB
        UC01(["UC-01 สมัครสมาชิก<br/>(Register)"])
        UC02(["UC-02 เข้าสู่ระบบ<br/>(Login)"])
        UC03(["UC-03 ดูฟีดภาพถ่าย<br/>(View Feed)"])
        UC04(["UC-04 ดูรายละเอียดภาพถ่าย<br/>(View Photo Detail)"])
        UC05(["UC-05 ค้นหาภาพถ่าย<br/>(Search Photos)"])
        UC06(["UC-06 ดูกระดานสนทนาและอ่านกระทู้<br/>(View Board / Topic)"])
        UC07(["UC-07 ดูกิจกรรมและรายละเอียดกิจกรรม<br/>(View Events)"])
        UC08(["UC-08 ออกจากระบบ<br/>(Logout)"])
        UC09(["UC-09 ดูโปรไฟล์สมาชิก<br/>(View Profile)"])
        UC10(["UC-10 แก้ไขข้อมูลส่วนตัว<br/>(Edit Profile)"])
        UC11(["UC-11 อัปโหลดภาพถ่าย<br/>(Upload Photo)"])
        UC12(["UC-12 แก้ไข/ลบภาพถ่ายของตนเอง<br/>(Manage Own Photos)"])
        UC13(["UC-13 กดถูกใจ/ยกเลิกถูกใจ<br/>(Like / Unlike)"])
        UC14(["UC-14 แสดงและจัดการความคิดเห็นในภาพ<br/>(Photo Comments)"])
        UC15(["UC-15 ตั้งและจัดการกระทู้<br/>(Manage Topics)"])
        UC16(["UC-16 ตอบและจัดการคำตอบในกระทู้<br/>(Topic Replies)"])
        UC17(["UC-17 สร้างและจัดการกิจกรรม<br/>(Manage Events)"])
        UC18(["UC-18 ดูประวัติผลงานของตนเอง<br/>(View History)"])
        UC19(["UC-19 ดูแดชบอร์ดผู้ดูแลระบบ<br/>(Admin Dashboard)"])
        UC20(["UC-20 ระงับ/ยกเลิกระงับผู้ใช้<br/>(Ban / Unban)"])
        UC21(["UC-21 ดูแลเนื้อหาของผู้อื่น<br/>(Moderate Content)"])
        UC22(["UC-22 เปลี่ยนบทบาทผู้ใช้<br/>(Change Role)"])
        UC23(["UC-23 ลบบัญชีผู้ใช้<br/>(Delete User)"])
    end

    Admin["👤 ผู้ดูแลระบบ<br/>(Admin)"]
    Super["👤 ผู้ดูแลระบบสูงสุด<br/>(Super Admin)"]

    Guest --- UC01
    Guest --- UC02
    Guest --- UC03
    Guest --- UC04
    Guest --- UC05
    Guest --- UC06
    Guest --- UC07

    Member --- UC08
    Member --- UC09
    Member --- UC10
    Member --- UC11
    Member --- UC12
    Member --- UC13
    Member --- UC14
    Member --- UC15
    Member --- UC16
    Member --- UC17
    Member --- UC18

    UC19 --- Admin
    UC20 --- Admin
    UC21 --- Admin
    UC22 --- Super
    UC23 --- Super

    UC20 -.->|"«extend»"| UC19
    UC22 -.->|"«extend»"| UC19
    UC23 -.->|"«extend»"| UC19
```

**(ข) ลำดับชั้นของ Actor (Generalization)**

```mermaid
classDiagram
    direction BT
    class Guest["ผู้เยี่ยมชม (Guest)"]
    class Member["สมาชิก (Member)"]
    class Admin["ผู้ดูแลระบบ (Admin)"]
    class Super["ผู้ดูแลระบบสูงสุด (Super Admin)"]
    <<actor>> Guest
    <<actor>> Member
    <<actor>> Admin
    <<actor>> Super
    Guest <|-- Member
    Member <|-- Admin
    Admin <|-- Super
```

###### ภาพที่ 3.15 Use Case Diagram ของระบบ Photo Wisdom (ก) Use Case และ (ข) ลำดับชั้นของ Actor

จากภาพที่ 3.15 (ก) ผู้เยี่ยมชมใช้ได้ 7 Use Case (UC-01 – UC-07) โดยไม่ต้องล็อกอิน สมาชิกใช้เพิ่มได้อีก 11 Use Case (UC-08 – UC-18) ผู้ดูแลระบบใช้เพิ่มได้ 3 Use Case (UC-19 – UC-21) และผู้ดูแลระบบสูงสุดใช้เพิ่มได้ 2 Use Case (UC-22 – UC-23)

การระงับผู้ใช้ การเปลี่ยนบทบาท และการลบบัญชี เป็นปุ่มคำสั่งในหน้าแดชบอร์ด จึงเป็น «extend» ของ UC-19

ภาพที่ 3.15 (ข) แสดงว่า Actor แต่ละระดับสืบทอดสิทธิ์จากระดับก่อนหน้า ในโค้ด ระดับ Admin กำหนดจาก `users.role = 'admin'` ส่วนผู้ดูแลระบบสูงสุดคือบัญชีที่ `username` ตรงกับค่าคงที่ `SUPERB_ADMIN` ใน `server.js` และ `admin.js`

##### ตารางที่ 3.2 รายการ Use Case ของระบบ Photo Wisdom

| รหัส | Use Case | Actor | หน้าเว็บ / สคริปต์ | API ที่เรียก |
|---|---|---|---|---|
| UC-01 | สมัครสมาชิก | Guest | `register.html` / `register.js` | `POST /api/register` |
| UC-02 | เข้าสู่ระบบ | Guest | `login.html` / `auth.js` | `POST /api/login` |
| UC-03 | ดูฟีดภาพถ่าย | Guest | `index.html` / `feed.js` | `GET /api/photos` |
| UC-04 | ดูรายละเอียดภาพถ่าย | Guest | `photo.html` / `photo.js` | `GET /api/photos/:id` |
| UC-05 | ค้นหาภาพถ่าย | Guest | `search.html` / `search.js` | `GET /api/photos` (กรองที่ browser) |
| UC-06 | ดูกระดานสนทนาและอ่านกระทู้ | Guest | `board.js`, `topic.js` | `GET /api/topics`, `GET /api/topics/:id`, `GET /api/topics/:id/comments` |
| UC-07 | ดูกิจกรรมและรายละเอียดกิจกรรม | Guest | `events.js`, `event.js` | `GET /api/events`, `GET /api/events/:id` |
| UC-08 | ออกจากระบบ | Member | `main.js` / `auth.js` | – (ลบ localStorage) |
| UC-09 | ดูโปรไฟล์สมาชิก | Member | `profile.js` | `GET /api/users`, `GET /api/photos?username=` |
| UC-10 | แก้ไขข้อมูลส่วนตัว | Member | `profile.js` | `PUT /api/users/:username` |
| UC-11 | อัปโหลดภาพถ่าย | Member | `upload.js` | `POST /api/photos` |
| UC-12 | แก้ไข/ลบภาพถ่ายของตนเอง | Member | `feed.js`, `history.js` | `PUT /api/photos/:id`, `DELETE /api/photos/:id` |
| UC-13 | กดถูกใจ/ยกเลิกถูกใจ | Member | `feed.js`, `photo.js` | `POST /api/photos/:id/like` |
| UC-14 | แสดงและจัดการความคิดเห็นในภาพ | Member | `photo.js` | `POST /api/photos/:id/comments`, `PUT` / `DELETE /api/comments/:id` |
| UC-15 | ตั้งและจัดการกระทู้ | Member | `board.js`, `topic.js`, `history.js` | `POST /api/topics`, `PUT` / `DELETE /api/topics/:id` |
| UC-16 | ตอบและจัดการคำตอบในกระทู้ | Member | `topic.js` | `POST /api/topics/:id/comments`, `PUT` / `DELETE /api/topic-comments/:id` |
| UC-17 | สร้างและจัดการกิจกรรม | Member | `create-event.js`, `events.js` | `POST /api/events`, `PUT` / `DELETE /api/events/:id` |
| UC-18 | ดูประวัติผลงานของตนเอง | Member | `history.js` | `GET /api/topics?username=`, `GET /api/photos?username=` |
| UC-19 | ดูแดชบอร์ดผู้ดูแลระบบ | Admin | `admin.js` | `GET /api/admin/stats`, `GET /api/users` |
| UC-20 | ระงับ/ยกเลิกระงับผู้ใช้ | Admin | `admin.js` | `PUT /api/users/:username/ban` |
| UC-21 | ดูแลเนื้อหาของผู้อื่น | Admin | `feed.js`, `board.js`, `topic.js`, `photo.js`, `events.js` | API แก้ไข/ลบของ UC-12, 14, 15, 16, 17 (ผ่านเพราะ `role = 'admin'`) |
| UC-22 | เปลี่ยนบทบาทผู้ใช้ | Super Admin | `admin.js` | `PUT /api/users/:username/role` |
| UC-23 | ลบบัญชีผู้ใช้ | Super Admin | `admin.js` | `DELETE /api/users/:username` |

> **ไม่รวมใน diagram:** Google Login (`POST /api/auth/google`, `auth.googleLogin()`) มีโค้ดต้นแบบอยู่ แต่ใช้งานจากหน้าเว็บไม่ได้ เพราะ `login.html` เรียก callback `handleCredentialResponse` ซึ่งไม่มีอยู่ในโค้ด และยังใช้ `YOUR_GOOGLE_CLIENT_ID` ถ้าจะเก็บไว้ ต้องแก้โค้ดก่อนแล้วเพิ่มเป็น UC-24 (ดู issue #2)


### คำอธิบาย Use Case (Use Case Description)

ตารางที่ 3.3 – 3.25 อธิบาย Use Case ทั้ง 23 รายการตามตารางที่ 3.2 เขียนจากการทำงานจริงของโค้ด และขั้นตอนตรงกับ Sequence Diagram ภาพที่ 3.18 – 3.40

- **Main Flow:** เส้นทางปกติ
- **Alternative Flow:** เส้นทางอื่นที่ยังสำเร็จได้
- **Exceptional Flow:** กรณีที่ทำไม่สำเร็จ
- ข้อที่มีคำว่า **(ข้อจำกัดของระบบปัจจุบัน)** คือพฤติกรรมจริงของโค้ดที่ควรแก้หรือระบุในบทที่ 6

##### ตารางที่ 3.3 Use Case สมัครสมาชิก (Register)

| Use Case Title | สมัครสมาชิก (Register) |
| :--- | :--- |
| Use Case ID | UC-01 |
| Primary Actor | ผู้เยี่ยมชม (Guest) |
| Stakeholder | – |
| Pre-condition | ยังไม่ได้เข้าสู่ระบบ |
| Post-condition | มีบัญชีใหม่ในตาราง `users` บทบาท `user` พร้อมรูปโปรไฟล์เริ่มต้น |
| Main Flow | 1. ผู้เยี่ยมชมคลิกลิงก์ "Create an Account" ในหน้าเข้าสู่ระบบ<br>2. ระบบแสดงฟอร์มสมัครสมาชิก ได้แก่ Full Name, Username, Password และ Confirm Password<br>3. ผู้เยี่ยมชมกรอกข้อมูลแล้วกด Sign Up<br>4. ระบบตรวจว่ารหัสผ่านทั้งสองช่องตรงกันและยาวอย่างน้อย 4 ตัวอักษร<br>5. ระบบส่งข้อมูลไปที่ `POST /api/register`<br>6. ระบบตรวจว่าชื่อผู้ใช้ยังไม่มีในระบบ<br>7. ระบบสร้างรูปโปรไฟล์เริ่มต้นจากชื่อที่แสดง และบันทึกบัญชีใหม่ด้วยบทบาท user<br>8. ระบบแสดงข้อความ "Registration successful! Please login." และพาไปหน้าเข้าสู่ระบบ |
| Alternative Flow | ขั้นที่ 7: ถ้าไม่ได้กรอกชื่อที่แสดง ระบบใช้ชื่อผู้ใช้เป็นชื่อที่แสดงแทน |
| Exceptional Flow ที่ 1 | รหัสผ่านไม่ตรงกัน (ขั้นที่ 4): ระบบแสดง "Passwords do not match!" และไม่ส่งข้อมูล ผู้เยี่ยมชมแก้ไขในฟอร์มเดิม |
| Exceptional Flow ที่ 2 | รหัสผ่านสั้นกว่า 4 ตัวอักษร (ขั้นที่ 4): ระบบแสดง "Password must be at least 4 characters." และไม่ส่งข้อมูล |
| Exceptional Flow ที่ 3 | ชื่อผู้ใช้ซ้ำ (ขั้นที่ 6): เซิร์ฟเวอร์ตอบ 400 "Username already taken" ระบบแสดงข้อความนี้ และให้กดสมัครใหม่ได้โดยข้อมูลในฟอร์มยังอยู่ |
| Sequence Diagram / API | ภาพที่ 3.18 / `POST /api/register` |

##### ตารางที่ 3.4 Use Case เข้าสู่ระบบ (Login)

| Use Case Title | เข้าสู่ระบบ (Login) |
| :--- | :--- |
| Use Case ID | UC-02 |
| Primary Actor | ผู้เยี่ยมชม (Guest) |
| Stakeholder | – |
| Pre-condition | มีบัญชีในระบบแล้ว (UC-01) |
| Post-condition | ข้อมูลผู้ใช้ (ไม่รวมรหัสผ่าน) ถูกเก็บใน `localStorage` คีย์ `pc_current_user` และแถบเมนูเปลี่ยนเป็น Profile และ Logout (มี Admin เพิ่มเมื่อบทบาทเป็น admin) |
| Main Flow | 1. ผู้เยี่ยมชมคลิก Login ในแถบเมนู<br>2. ระบบแสดงฟอร์มเข้าสู่ระบบ<br>3. ผู้เยี่ยมชมกรอก Username และ Password แล้วกด Sign In<br>4. ระบบส่งข้อมูลไปที่ `POST /api/login`<br>5. ระบบค้นหาบัญชีที่ชื่อผู้ใช้และรหัสผ่านตรงกัน<br>6. ระบบตรวจว่าบัญชีไม่ถูกระงับ<br>7. ระบบส่งข้อมูลผู้ใช้กลับ และเก็บไว้ใน localStorage<br>8. ระบบพาไปหน้าฟีด (`index.html`) ทุกบทบาท |
| Alternative Flow | – |
| Exceptional Flow ที่ 1 | ไม่พบบัญชีหรือรหัสผ่านไม่ถูกต้อง (ขั้นที่ 5): เซิร์ฟเวอร์ตอบ 401 "Invalid credentials" ระบบแสดงข้อความ และให้กรอกใหม่ |
| Exceptional Flow ที่ 2 | บัญชีถูกระงับ (ขั้นที่ 6): เซิร์ฟเวอร์ตอบ 403 "Your account has been banned." ระบบแสดงข้อความและไม่ให้เข้าสู่ระบบ |
| Sequence Diagram / API | ภาพที่ 3.19 / `POST /api/login` |

##### ตารางที่ 3.5 Use Case ดูฟีดภาพถ่าย (View Feed)

| Use Case Title | ดูฟีดภาพถ่าย (View Feed) |
| :--- | :--- |
| Use Case ID | UC-03 |
| Primary Actor | ผู้เยี่ยมชม (Guest) และผู้ใช้ทุกระดับ |
| Stakeholder | สมาชิกผู้โพสต์ภาพ |
| Pre-condition | – |
| Post-condition | – |
| Main Flow | 1. ผู้ใช้เปิดหน้าแรกหรือคลิก Feed<br>2. ระบบดึงภาพทั้งหมดจาก `GET /api/photos` พร้อมข้อมูลผู้โพสต์และความคิดเห็น เรียงจากใหม่ไปเก่า<br>3. ระบบแสดงการ์ดภาพ ได้แก่ รูปและชื่อผู้โพสต์ วันที่ ภาพ คำบรรยาย กล้องและเลนส์ ยอดถูกใจ และจำนวนความคิดเห็น<br>4. ผู้ใช้เลื่อนดูภาพ และคลิกภาพหรือปุ่ม Comments เพื่อดูรายละเอียด (UC-04) |
| Alternative Flow | ขั้นที่ 3: ถ้าผู้ใช้ล็อกอินอยู่ ระบบแสดงปุ่ม Edit บนภาพของตนเอง (UC-12) และผู้ดูแลระบบเห็นปุ่ม Edit และ Delete (Admin) บนทุกภาพ (UC-21) |
| Exceptional Flow ที่ 1 | เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ (ขั้นที่ 2): ระบบแสดง "Failed to load feed. Is the server running?" |
| Exceptional Flow ที่ 2 | ยังไม่มีภาพในระบบ: ระบบแสดงพื้นที่ว่างโดยไม่มีข้อความ **(ข้อจำกัดของระบบปัจจุบัน)** |
| Sequence Diagram / API | ภาพที่ 3.20 / `GET /api/photos` |

##### ตารางที่ 3.6 Use Case ดูรายละเอียดภาพถ่าย (View Photo Detail)

| Use Case Title | ดูรายละเอียดภาพถ่าย (View Photo Detail) |
| :--- | :--- |
| Use Case ID | UC-04 |
| Primary Actor | ผู้เยี่ยมชม (Guest) และผู้ใช้ทุกระดับ |
| Stakeholder | สมาชิกผู้โพสต์ภาพ |
| Pre-condition | – |
| Post-condition | – |
| Main Flow | 1. ผู้ใช้คลิกภาพหรือปุ่ม Comments จากหน้าฟีด ผลการค้นหา หรือโปรไฟล์<br>2. ระบบเปิด `photo.html?id=รหัสภาพ` และดึงข้อมูลจาก `GET /api/photos/:id`<br>3. ระบบแสดงภาพขนาดใหญ่ ผู้โพสต์ วันที่ คำบรรยาย กล้องและเลนส์ และปุ่ม Like พร้อมยอดถูกใจ<br>4. ระบบจัดความคิดเห็นเป็นลำดับชั้นตาม `parent_id` และแสดงแบบซ้อน<br>5. ถ้าผู้ใช้ล็อกอินอยู่ ระบบแสดงฟอร์มแสดงความคิดเห็น (UC-14) ถ้าไม่ได้ล็อกอิน ระบบแสดงลิงก์ "Login to post a comment." |
| Alternative Flow | ขั้นที่ 4: ถ้ายังไม่มีความคิดเห็น ระบบแสดง "No comments yet. Be the first!" |
| Exceptional Flow ที่ 1 | URL ไม่มีรหัสภาพ (ขั้นที่ 2): ระบบแสดง "No photo specified." |
| Exceptional Flow ที่ 2 | ไม่พบภาพหรือภาพถูกลบแล้ว (ขั้นที่ 2): เซิร์ฟเวอร์ตอบ 404 ระบบแสดง "Photo not found." |
| Exceptional Flow ที่ 3 | เกิดข้อผิดพลาดระหว่างโหลด: ระบบแสดง "Error loading content." |
| Sequence Diagram / API | ภาพที่ 3.21 / `GET /api/photos/:id` |

##### ตารางที่ 3.7 Use Case ค้นหาภาพถ่าย (Search Photos)

| Use Case Title | ค้นหาภาพถ่าย (Search Photos) |
| :--- | :--- |
| Use Case ID | UC-05 |
| Primary Actor | ผู้เยี่ยมชม (Guest) และผู้ใช้ทุกระดับ |
| Stakeholder | – |
| Pre-condition | – |
| Post-condition | – |
| Main Flow | 1. ผู้ใช้คลิก Search ในแถบเมนู<br>2. ระบบดึงภาพทั้งหมดจาก `GET /api/photos` ครั้งเดียว และแสดงภาพทั้งหมด<br>3. ผู้ใช้พิมพ์คำค้นและเลือกตัวกรอง ได้แก่ All, Camera, Lens หรือ Author<br>4. ระบบกรองภาพที่ browser ทันทีทุกครั้งที่พิมพ์หรือเปลี่ยนตัวกรอง (All ค้นจากกล้อง เลนส์ ชื่อผู้โพสต์ และคำบรรยายรวมกัน) โดยไม่ส่งคำขอใหม่ไปเซิร์ฟเวอร์<br>5. ระบบแสดงภาพที่ตรงกัน ผู้ใช้คลิกภาพเพื่อดูรายละเอียด (UC-04) |
| Alternative Flow | – |
| Exceptional Flow ที่ 1 | ไม่พบภาพที่ตรงกัน (ขั้นที่ 4): ระบบแสดง "No results found." และให้ผู้ใช้เปลี่ยนคำค้นได้ |
| Exceptional Flow ที่ 2 | โหลดข้อมูลไม่สำเร็จ (ขั้นที่ 2): ระบบแสดง "Failed to load data." |
| Sequence Diagram / API | ภาพที่ 3.22 / `GET /api/photos` |

##### ตารางที่ 3.8 Use Case ดูกระดานสนทนาและอ่านกระทู้ (View Board / Topic)

| Use Case Title | ดูกระดานสนทนาและอ่านกระทู้ (View Board / Topic) |
| :--- | :--- |
| Use Case ID | UC-06 |
| Primary Actor | ผู้เยี่ยมชม (Guest) และผู้ใช้ทุกระดับ |
| Stakeholder | สมาชิกผู้ตั้งกระทู้ |
| Pre-condition | – |
| Post-condition | ยอดเข้าชม (`views`) ของกระทู้ที่เปิดอ่านเพิ่มขึ้น 1 |
| Main Flow | 1. ผู้ใช้คลิก Board ในแถบเมนู<br>2. ระบบดึงกระทู้ทั้งหมดจาก `GET /api/topics` เรียงจากใหม่ไปเก่า<br>3. ระบบแสดงรายการกระทู้ ได้แก่ หัวข้อ ผู้ตั้ง จำนวนคำตอบ และยอดเข้าชม<br>4. ผู้ใช้คลิกหัวข้อกระทู้ ระบบเปิด `topic.html?id=รหัสกระทู้`<br>5. ระบบดึงกระทู้จาก `GET /api/topics/:id` และเพิ่มยอดเข้าชม 1<br>6. ระบบดึงคำตอบจาก `GET /api/topics/:id/comments`<br>7. ระบบแสดงหัวข้อ หมวดหมู่ วันที่ และคำตอบเรียงตามเวลา ถ้าผู้ใช้ล็อกอินอยู่จะเห็นฟอร์มตอบกระทู้ (UC-16) |
| Alternative Flow | ขั้นที่ 3: ผู้ใช้พิมพ์คำในช่องค้นหากระทู้ ระบบกรองรายการตามหัวข้อหรือชื่อผู้ตั้งที่ browser |
| Exceptional Flow ที่ 1 | ยังไม่มีกระทู้หรือค้นหาไม่พบ (ขั้นที่ 3): ระบบแสดง "No topics found." |
| Exceptional Flow ที่ 2 | URL ไม่มีรหัสกระทู้ (ขั้นที่ 4): ระบบแสดง "No topic specified" และพากลับหน้า Board |
| Exceptional Flow ที่ 3 | ไม่พบกระทู้ (ขั้นที่ 5): เซิร์ฟเวอร์ตอบ 404 แต่หน้าเว็บไม่ได้ตรวจ จึงแสดงหน้ากระทู้ที่ไม่มีข้อมูล **(ข้อจำกัดของระบบปัจจุบัน)** |
| Sequence Diagram / API | ภาพที่ 3.23 / `GET /api/topics`, `GET /api/topics/:id`, `GET /api/topics/:id/comments` |

##### ตารางที่ 3.9 Use Case ดูกิจกรรมและรายละเอียดกิจกรรม (View Events)

| Use Case Title | ดูกิจกรรมและรายละเอียดกิจกรรม (View Events) |
| :--- | :--- |
| Use Case ID | UC-07 |
| Primary Actor | ผู้เยี่ยมชม (Guest) และผู้ใช้ทุกระดับ |
| Stakeholder | สมาชิกผู้สร้างกิจกรรม |
| Pre-condition | – |
| Post-condition | – |
| Main Flow | 1. ผู้ใช้คลิก Events ในแถบเมนู<br>2. ระบบดึงกิจกรรมทั้งหมดจาก `GET /api/events` เรียงตามวันที่สร้างจากใหม่ไปเก่า<br>3. ระบบแสดงการ์ดกิจกรรม ได้แก่ ภาพโปสเตอร์ ชื่อกิจกรรม วันเวลา และสถานที่<br>4. ผู้ใช้คลิกการ์ด ระบบเปิด `event.html?id=รหัสกิจกรรม`<br>5. ระบบดึงกิจกรรมจาก `GET /api/events/:id`<br>6. ระบบแสดงโปสเตอร์ ชื่อ วันเวลา สถานที่ รายละเอียด ลิงก์เพิ่มเติม และผู้สร้าง |
| Alternative Flow | ขั้นที่ 3 และ 6: ถ้าผู้ใช้เป็นผู้สร้างกิจกรรมหรือผู้ดูแลระบบ ระบบแสดงปุ่ม Edit และ Delete (UC-17, UC-21) |
| Exceptional Flow ที่ 1 | ยังไม่มีกิจกรรม (ขั้นที่ 3): ระบบแสดง "No upcoming events found. Be the first to post one!" |
| Exceptional Flow ที่ 2 | URL ไม่มีรหัสกิจกรรม (ขั้นที่ 4): ระบบพากลับหน้า Events |
| Exceptional Flow ที่ 3 | ไม่พบกิจกรรมหรือถูกลบแล้ว (ขั้นที่ 5): เซิร์ฟเวอร์ตอบ 404 ระบบแสดง "Event not found." |
| Sequence Diagram / API | ภาพที่ 3.24 / `GET /api/events`, `GET /api/events/:id` |

##### ตารางที่ 3.10 Use Case ออกจากระบบ (Logout)

| Use Case Title | ออกจากระบบ (Logout) |
| :--- | :--- |
| Use Case ID | UC-08 |
| Primary Actor | สมาชิก (Member) |
| Stakeholder | – |
| Pre-condition | เข้าสู่ระบบแล้ว |
| Post-condition | ข้อมูลผู้ใช้ถูกลบออกจาก localStorage และผู้ใช้กลับเป็นผู้เยี่ยมชม |
| Main Flow | 1. สมาชิกคลิก Logout ในแถบเมนู<br>2. ระบบลบคีย์ `pc_current_user` (และ `user`, `user_token`) ออกจาก localStorage<br>3. ระบบพาไปหน้าเข้าสู่ระบบ และแถบเมนูกลับเป็นปุ่ม Login |
| Alternative Flow | – |
| Exceptional Flow ที่ 1 | – (การออกจากระบบทำที่ browser เท่านั้น ไม่มีการติดต่อเซิร์ฟเวอร์) |
| Sequence Diagram / API | ภาพที่ 3.25 / – |

##### ตารางที่ 3.11 Use Case ดูโปรไฟล์สมาชิก (View Profile)

| Use Case Title | ดูโปรไฟล์สมาชิก (View Profile) |
| :--- | :--- |
| Use Case ID | UC-09 |
| Primary Actor | สมาชิก (Member) |
| Stakeholder | สมาชิกเจ้าของโปรไฟล์ |
| Pre-condition | เข้าสู่ระบบแล้ว |
| Post-condition | – |
| Main Flow | 1. สมาชิกคลิก Profile ในแถบเมนู (หรือเปิด `profile.html?username=ชื่อผู้ใช้` เพื่อดูโปรไฟล์ของผู้อื่น)<br>2. ระบบตรวจว่าเข้าสู่ระบบแล้ว<br>3. ระบบดึงรายชื่อผู้ใช้จาก `GET /api/users` และเลือกผู้ใช้เป้าหมาย (ถ้าไม่ระบุ username จะเป็นตนเอง)<br>4. ระบบแสดงรูปโปรไฟล์ ชื่อ @username ป้าย Admin (ถ้ามี) Bio กล้อง เลนส์ ช่องทางติดต่อ และสถานะ Open for work<br>5. ระบบดึงภาพของผู้ใช้จาก `GET /api/photos?username=` และแสดงเป็นแกลเลอรี<br>6. ผู้ใช้คลิกภาพในแกลเลอรีเพื่อดูรายละเอียด (UC-04) |
| Alternative Flow | ขั้นที่ 4: ถ้าเป็นเจ้าของโปรไฟล์หรือผู้ดูแลระบบ ระบบแสดงปุ่ม Edit Profile (UC-10) |
| Exceptional Flow ที่ 1 | ยังไม่ได้เข้าสู่ระบบ (ขั้นที่ 2): ระบบพาไปหน้าเข้าสู่ระบบ |
| Exceptional Flow ที่ 2 | ไม่พบผู้ใช้ (ขั้นที่ 3): ระบบแสดง "User not found" |
| Exceptional Flow ที่ 3 | โหลดข้อมูลไม่สำเร็จ: ระบบแสดง "Failed to load profile" |
| Sequence Diagram / API | ภาพที่ 3.26 / `GET /api/users`, `GET /api/photos?username=` |

##### ตารางที่ 3.12 Use Case แก้ไขข้อมูลส่วนตัว (Edit Profile)

| Use Case Title | แก้ไขข้อมูลส่วนตัว (Edit Profile) |
| :--- | :--- |
| Use Case ID | UC-10 |
| Primary Actor | สมาชิก (Member) |
| Stakeholder | – |
| Pre-condition | เข้าสู่ระบบแล้ว และอยู่ในหน้าโปรไฟล์ของตนเอง (UC-09) |
| Post-condition | ข้อมูลโปรไฟล์ในตาราง `users` ถูกอัปเดต และรูปโปรไฟล์ใหม่ (ถ้ามี) ถูกบันทึกในโฟลเดอร์ `uploads/` |
| Main Flow | 1. สมาชิกกดปุ่ม Edit Profile<br>2. ระบบแสดงหน้าต่างแก้ไขพร้อมค่าปัจจุบัน ได้แก่ Bio, Facebook, Instagram, กล้อง, เลนส์, Open for Work และรูปโปรไฟล์<br>3. สมาชิกแก้ข้อมูลแล้วกด Save Changes<br>4. ระบบส่งข้อมูลแบบ FormData ไปที่ `PUT /api/users/:username`<br>5. เซิร์ฟเวอร์ตรวจว่าผู้ส่งคำขอเป็นเจ้าของโปรไฟล์หรือเป็นผู้ดูแลระบบ<br>6. เซิร์ฟเวอร์บันทึกข้อมูล โดยเปลี่ยนรูปโปรไฟล์เฉพาะเมื่อมีการเลือกไฟล์ใหม่<br>7. ระบบปิดหน้าต่างแก้ไขและแสดงโปรไฟล์ด้วยข้อมูลใหม่ |
| Alternative Flow | ขั้นที่ 3: สมาชิกกด Cancel ระบบปิดหน้าต่างโดยไม่บันทึก |
| Exceptional Flow ที่ 1 | ไม่มีสิทธิ์แก้ไข (ขั้นที่ 5): เซิร์ฟเวอร์ตอบ 403 "Unauthorized" ระบบแสดง "Failed: Unauthorized" ไฟล์รูปที่ส่งมาค้างอยู่ใน `uploads/` **(ข้อจำกัดของระบบปัจจุบัน)** |
| Exceptional Flow ที่ 2 | ไม่พบผู้ส่งคำขอ (ขั้นที่ 5): เซิร์ฟเวอร์ตอบ 401 ระบบแสดงข้อความผิดพลาด |
| Sequence Diagram / API | ภาพที่ 3.27 / `PUT /api/users/:username` |

หมายเหตุ: ระบบปัจจุบันไม่มีการแก้ไขชื่อที่แสดง ชื่อผู้ใช้ หรือรหัสผ่าน

##### ตารางที่ 3.13 Use Case อัปโหลดภาพถ่าย (Upload Photo)

| Use Case Title | อัปโหลดภาพถ่าย (Upload Photo) |
| :--- | :--- |
| Use Case ID | UC-11 |
| Primary Actor | สมาชิก (Member) |
| Stakeholder | สมาชิกคนอื่น (ผู้ชมภาพ) |
| Pre-condition | เข้าสู่ระบบแล้ว |
| Post-condition | มีไฟล์ภาพใหม่ในโฟลเดอร์ `uploads/` และมีข้อมูลภาพใหม่ในตาราง `photos` |
| Main Flow | 1. สมาชิกคลิก Upload ในแถบเมนู<br>2. ระบบตรวจว่าเข้าสู่ระบบแล้ว และแสดงฟอร์มอัปโหลด<br>3. สมาชิกเลือกไฟล์ภาพ ระบบแสดงภาพตัวอย่าง<br>4. สมาชิกกรอก Caption, Camera และ Lens แล้วกด Post Photo<br>5. ระบบตรวจว่าเลือกไฟล์แล้ว<br>6. ระบบส่งข้อมูลแบบ FormData ไปที่ `POST /api/photos`<br>7. เซิร์ฟเวอร์บันทึกไฟล์ลง `uploads/` ด้วยชื่อใหม่ (เวลา + เลขสุ่ม)<br>8. เซิร์ฟเวอร์บันทึกข้อมูลภาพ ได้แก่ ผู้อัปโหลด ที่อยู่ไฟล์ คำบรรยาย กล้อง และเลนส์<br>9. ระบบพาไปหน้าฟีด ภาพใหม่อยู่บนสุด |
| Alternative Flow | ขั้นที่ 4: ไม่กรอก Camera หรือ Lens ระบบบันทึกเป็นค่าว่าง (NULL) |
| Exceptional Flow ที่ 1 | ไม่ได้เลือกไฟล์ (ขั้นที่ 5): ระบบแสดง "Please select a file!" และไม่ส่งข้อมูล |
| Exceptional Flow ที่ 2 | ไม่พบผู้ใช้ (ขั้นที่ 8): เซิร์ฟเวอร์ตอบ 401 ระบบแสดง "Failed: User not found" |
| Exceptional Flow ที่ 3 | เชื่อมต่อเซิร์ฟเวอร์ไม่ได้: ระบบแสดง "Error connecting to server." |
| Sequence Diagram / API | ภาพที่ 3.28 / `POST /api/photos` |

หมายเหตุ: ระบบปัจจุบันไม่ตรวจชนิดและขนาดของไฟล์ที่อัปโหลด **(ข้อจำกัดของระบบปัจจุบัน)**

##### ตารางที่ 3.14 Use Case แก้ไข/ลบภาพถ่ายของตนเอง (Manage Own Photos)

| Use Case Title | แก้ไข/ลบภาพถ่ายของตนเอง (Manage Own Photos) |
| :--- | :--- |
| Use Case ID | UC-12 |
| Primary Actor | สมาชิก (Member) ที่เป็นเจ้าของภาพ |
| Stakeholder | สมาชิกคนอื่นที่แสดงความคิดเห็นหรือกดถูกใจภาพนั้น |
| Pre-condition | เข้าสู่ระบบแล้ว และเป็นเจ้าของภาพ |
| Post-condition | คำบรรยายภาพถูกแก้ไข หรือภาพถูกลบพร้อมไฟล์ ความคิดเห็น และการกดถูกใจ |
| Main Flow | **แก้ไขคำบรรยาย**<br>1. สมาชิกกดปุ่ม Edit ที่ภาพของตนเองในหน้าฟีดหรือหน้า History<br>2. ระบบแสดงกล่องข้อความพร้อมคำบรรยายเดิม<br>3. สมาชิกแก้คำบรรยายแล้วกด OK<br>4. ระบบส่งคำขอไปที่ `PUT /api/photos/:id`<br>5. เซิร์ฟเวอร์ตรวจว่าผู้ส่งคำขอเป็นเจ้าของภาพหรือเป็นผู้ดูแลระบบ<br>6. เซิร์ฟเวอร์บันทึกคำบรรยายใหม่<br>7. ระบบโหลดรายการใหม่และแสดงคำบรรยายที่แก้ไขแล้ว |
| Alternative Flow | **ลบภาพ (จากหน้า History)**<br>1. สมาชิกกดปุ่ม Delete ที่ภาพของตนเอง<br>2. ระบบถามยืนยัน "Delete this photo? This cannot be undone."<br>3. ระบบส่งคำขอไปที่ `DELETE /api/photos/:id`<br>4. เซิร์ฟเวอร์ตรวจสิทธิ์เหมือนขั้นที่ 5<br>5. เซิร์ฟเวอร์ลบข้อมูลภาพ (ความคิดเห็นและการกดถูกใจถูกลบตาม) และลบไฟล์ภาพ<br>6. ระบบโหลดรายการใหม่ |
| Exceptional Flow ที่ 1 | สมาชิกกด Cancel เว้นว่าง หรือไม่ได้เปลี่ยนคำบรรยาย (ขั้นที่ 3): ระบบไม่ส่งคำขอ |
| Exceptional Flow ที่ 2 | ไม่พบภาพ หรือไม่มีสิทธิ์ (ขั้นที่ 5): เซิร์ฟเวอร์ตอบ 404 หรือ 403 ระบบแสดง "Failed: ..." |
| Sequence Diagram / API | ภาพที่ 3.29 / `PUT /api/photos/:id`, `DELETE /api/photos/:id` |

##### ตารางที่ 3.15 Use Case กดถูกใจ/ยกเลิกถูกใจ (Like / Unlike)

| Use Case Title | กดถูกใจ/ยกเลิกถูกใจ (Like / Unlike) |
| :--- | :--- |
| Use Case ID | UC-13 |
| Primary Actor | สมาชิก (Member) |
| Stakeholder | สมาชิกเจ้าของภาพ |
| Pre-condition | เข้าสู่ระบบแล้ว |
| Post-condition | มีหรือไม่มีรายการในตาราง `photo_likes` และยอด `photos.likes` เปลี่ยนตาม |
| Main Flow | 1. สมาชิกคลิกปุ่ม Like ที่ภาพในหน้าฟีด<br>2. ระบบตรวจว่าเข้าสู่ระบบแล้ว<br>3. ระบบส่งรหัสภาพและชื่อผู้ใช้ไปที่ `POST /api/photos/:id/like`<br>4. เซิร์ฟเวอร์ตรวจว่าผู้ใช้เคยกดถูกใจภาพนี้หรือไม่<br>5. ถ้ายังไม่เคย เซิร์ฟเวอร์บันทึกการกดถูกใจและเพิ่มยอด 1<br>6. ถ้าเคยกดแล้ว เซิร์ฟเวอร์ลบการกดถูกใจและลดยอด 1 (ไม่ต่ำกว่า 0)<br>7. เซิร์ฟเวอร์ส่งยอดล่าสุดและสถานะการถูกใจกลับ<br>8. ระบบอัปเดตตัวเลขและสีของปุ่มโดยไม่โหลดหน้าใหม่ |
| Alternative Flow | – |
| Exceptional Flow ที่ 1 | ยังไม่ได้เข้าสู่ระบบ (ขั้นที่ 2): ระบบแสดง "Please login to like photos!" และไม่ส่งคำขอ |
| Exceptional Flow ที่ 2 | กดถูกใจในหน้ารายละเอียดภาพ: หน้าเว็บไม่ได้ส่งชื่อผู้ใช้ไปด้วย เซิร์ฟเวอร์ตอบ 401 "Login required" และยอดไม่เปลี่ยน **(ข้อจำกัดของระบบปัจจุบัน: บั๊กใน `photo.js`)** |
| Sequence Diagram / API | ภาพที่ 3.30 / `POST /api/photos/:id/like` |

##### ตารางที่ 3.16 Use Case แสดงและจัดการความคิดเห็นในภาพ (Photo Comments)

| Use Case Title | แสดงและจัดการความคิดเห็นในภาพ (Photo Comments) |
| :--- | :--- |
| Use Case ID | UC-14 |
| Primary Actor | สมาชิก (Member) |
| Stakeholder | สมาชิกเจ้าของภาพ และเจ้าของความคิดเห็นที่ถูกตอบกลับ |
| Pre-condition | เข้าสู่ระบบแล้ว และอยู่ในหน้ารายละเอียดภาพ (UC-04) |
| Post-condition | ความคิดเห็นถูกเพิ่ม แก้ไข หรือลบในตาราง `comments` |
| Main Flow | **แสดงความคิดเห็น**<br>1. สมาชิกพิมพ์ข้อความในช่อง "Write a comment..."<br>2. สมาชิกกด Post Comment<br>3. ระบบตรวจว่าข้อความไม่ว่าง<br>4. ระบบส่งข้อมูลไปที่ `POST /api/photos/:id/comments`<br>5. เซิร์ฟเวอร์บันทึกความคิดเห็น<br>6. ระบบโหลดหน้ารายละเอียดใหม่และแสดงความคิดเห็นใหม่ |
| Alternative Flow | **ก. ตอบกลับความคิดเห็น:** ก่อนขั้นที่ 1 สมาชิกกด Reply ใต้ความคิดเห็นเดิม ระบบแสดง "Replying to @username" และส่งรหัสความคิดเห็นเดิม (`parentId`) ไปด้วยในขั้นที่ 4 ความคิดเห็นใหม่จะแสดงซ้อนใต้ความคิดเห็นเดิม (กด ✕ เพื่อยกเลิกการตอบกลับ)<br>**ข. แก้ไขความคิดเห็นของตนเอง:** กด Edit → กรอกข้อความใหม่ → ระบบส่ง `PUT /api/comments/:id` → เซิร์ฟเวอร์ตรวจว่าเป็นเจ้าของหรือผู้ดูแลระบบ → บันทึก → โหลดหน้าใหม่<br>**ค. ลบความคิดเห็นของตนเอง:** กด Delete → ยืนยัน "Delete this comment?" → ระบบส่ง `DELETE /api/comments/:id` → ตรวจสิทธิ์ → ลบ → โหลดหน้าใหม่ |
| Exceptional Flow ที่ 1 | ข้อความว่าง (ขั้นที่ 3): ระบบไม่ส่งข้อมูล |
| Exceptional Flow ที่ 2 | ไม่พบความคิดเห็น หรือไม่มีสิทธิ์แก้ไข/ลบ (ทางเลือก ข และ ค): เซิร์ฟเวอร์ตอบ 404 หรือ 403 ระบบแสดง "Failed: ..." |
| Exceptional Flow ที่ 3 | ส่งความคิดเห็นไม่สำเร็จ (ขั้นที่ 4): ระบบแสดง "Failed to post comment" |
| Sequence Diagram / API | ภาพที่ 3.31 / `POST /api/photos/:id/comments`, `PUT /api/comments/:id`, `DELETE /api/comments/:id` |

หมายเหตุ: เมื่อลบความคิดเห็นหลัก ความคิดเห็นที่ตอบกลับยังค้างอยู่ในฐานข้อมูล **(ข้อจำกัดของระบบปัจจุบัน)**

##### ตารางที่ 3.17 Use Case ตั้งและจัดการกระทู้ (Manage Topics)

| Use Case Title | ตั้งและจัดการกระทู้ (Manage Topics) |
| :--- | :--- |
| Use Case ID | UC-15 |
| Primary Actor | สมาชิก (Member) |
| Stakeholder | สมาชิกคนอื่นที่ตอบกระทู้ |
| Pre-condition | เข้าสู่ระบบแล้ว (สำหรับแก้ไขหรือลบ ต้องเป็นผู้ตั้งกระทู้) |
| Post-condition | กระทู้ถูกเพิ่ม แก้ไขหัวข้อ หรือถูกลบพร้อมคำตอบทั้งหมด |
| Main Flow | **ตั้งกระทู้**<br>1. สมาชิกกด + Create Topic ในหน้า Board<br>2. ระบบตรวจว่าเข้าสู่ระบบแล้ว<br>3. ระบบแสดงกล่อง "Enter Topic Title:"<br>4. สมาชิกพิมพ์หัวข้อแล้วกด OK<br>5. ระบบส่งข้อมูลไปที่ `POST /api/topics` โดยกำหนดหมวดหมู่เป็น General<br>6. เซิร์ฟเวอร์บันทึกกระทู้ใหม่<br>7. ระบบโหลดรายการกระทู้ใหม่ |
| Alternative Flow | **ก. แก้ไขหัวข้อ (หน้า Board, หน้ากระทู้ หรือ History):** กด Edit → กรอกหัวข้อใหม่ → ระบบส่ง `PUT /api/topics/:id` → เซิร์ฟเวอร์ตรวจว่าเป็นผู้ตั้งหรือผู้ดูแลระบบ → บันทึก → โหลดใหม่<br>**ข. ลบกระทู้ (หน้า Board หรือ History):** กด Delete → ยืนยัน "Delete this topic?" → ระบบส่ง `DELETE /api/topics/:id` → ตรวจสิทธิ์ → ลบกระทู้และคำตอบทั้งหมด → โหลดใหม่ |
| Exceptional Flow ที่ 1 | ยังไม่ได้เข้าสู่ระบบ (ขั้นที่ 2): ระบบแสดง "Please login to create a topic." และพาไปหน้าเข้าสู่ระบบ |
| Exceptional Flow ที่ 2 | สมาชิกกด Cancel หรือเว้นว่าง (ขั้นที่ 4): ระบบไม่ส่งคำขอ |
| Exceptional Flow ที่ 3 | ไม่พบกระทู้ หรือไม่มีสิทธิ์ (ทางเลือก ก และ ข): เซิร์ฟเวอร์ตอบ 404 หรือ 403 ระบบแสดง "Failed: ..." |
| Sequence Diagram / API | ภาพที่ 3.32 / `POST /api/topics`, `PUT /api/topics/:id`, `DELETE /api/topics/:id` |

หมายเหตุ: กระทู้มีเฉพาะหัวข้อ ไม่มีช่องเนื้อหา การพูดคุยเกิดในคำตอบ (UC-16)

##### ตารางที่ 3.18 Use Case ตอบและจัดการคำตอบในกระทู้ (Topic Replies)

| Use Case Title | ตอบและจัดการคำตอบในกระทู้ (Topic Replies) |
| :--- | :--- |
| Use Case ID | UC-16 |
| Primary Actor | สมาชิก (Member) |
| Stakeholder | สมาชิกผู้ตั้งกระทู้ |
| Pre-condition | เข้าสู่ระบบแล้ว และอยู่ในหน้ากระทู้ (UC-06) |
| Post-condition | คำตอบถูกเพิ่ม แก้ไข หรือลบ และจำนวนคำตอบ (`replies`) ของกระทู้เปลี่ยนตาม |
| Main Flow | **ตอบกระทู้**<br>1. สมาชิกพิมพ์คำตอบในฟอร์มท้ายกระทู้<br>2. สมาชิกกด Post<br>3. ระบบตรวจว่าเข้าสู่ระบบแล้ว<br>4. ระบบส่งข้อมูลไปที่ `POST /api/topics/:id/comments`<br>5. เซิร์ฟเวอร์บันทึกคำตอบ และเพิ่มจำนวนคำตอบของกระทู้ 1<br>6. ระบบแสดงคำตอบใหม่ต่อท้ายกระทู้ |
| Alternative Flow | **ก. แก้ไขคำตอบของตนเอง:** กด Edit → กรอกข้อความใหม่ → ระบบส่ง `PUT /api/topic-comments/:id` → เซิร์ฟเวอร์ตรวจว่าเป็นเจ้าของหรือผู้ดูแลระบบ → บันทึก → โหลดใหม่<br>**ข. ลบคำตอบของตนเอง:** กด Delete → ยืนยัน "Are you sure you want to delete this comment?" → ระบบส่ง `DELETE /api/topic-comments/:id` → ตรวจสิทธิ์ → ลบ และลดจำนวนคำตอบ 1 → โหลดใหม่ |
| Exceptional Flow ที่ 1 | ยังไม่ได้เข้าสู่ระบบ (ขั้นที่ 3): ระบบแสดง "Please login to comment." และพาไปหน้าเข้าสู่ระบบ |
| Exceptional Flow ที่ 2 | ไม่พบคำตอบ หรือไม่มีสิทธิ์ (ทางเลือก ก และ ข): เซิร์ฟเวอร์ตอบ 404 หรือ 403 ระบบแสดง "Failed: ..." |
| Sequence Diagram / API | ภาพที่ 3.33 / `POST /api/topics/:id/comments`, `PUT /api/topic-comments/:id`, `DELETE /api/topic-comments/:id` |

##### ตารางที่ 3.19 Use Case สร้างและจัดการกิจกรรม (Manage Events)

| Use Case Title | สร้างและจัดการกิจกรรม (Manage Events) |
| :--- | :--- |
| Use Case ID | UC-17 |
| Primary Actor | สมาชิก (Member) |
| Stakeholder | สมาชิกคนอื่นที่สนใจเข้าร่วมกิจกรรม |
| Pre-condition | เข้าสู่ระบบแล้ว (สำหรับแก้ไขหรือลบ ต้องเป็นผู้สร้างกิจกรรม) |
| Post-condition | กิจกรรมถูกเพิ่ม แก้ไข หรือลบ พร้อมไฟล์โปสเตอร์ใน `uploads/` |
| Main Flow | **สร้างกิจกรรม**<br>1. สมาชิกกด Create Event ในหน้า Events<br>2. ระบบตรวจว่าเข้าสู่ระบบแล้ว และแสดงฟอร์ม ได้แก่ ภาพโปสเตอร์ (บังคับ) ชื่อกิจกรรม รายละเอียด วันและเวลา สถานที่ และลิงก์เพิ่มเติม<br>3. สมาชิกกรอกข้อมูล ระบบแสดงป้ายวันที่ตัวอย่างตามวันที่ที่เลือก<br>4. สมาชิกกดยืนยัน<br>5. ระบบส่งข้อมูลแบบ FormData ไปที่ `POST /api/events`<br>6. เซิร์ฟเวอร์บันทึกไฟล์โปสเตอร์ลง `uploads/`<br>7. เซิร์ฟเวอร์บันทึกข้อมูลกิจกรรม<br>8. ระบบพาไปหน้า Events |
| Alternative Flow | **ก. แก้ไขกิจกรรม:** กด Edit Event (หน้ารายละเอียดหรือหน้ารายการ) → ระบบเปิดฟอร์มเดิมพร้อมข้อมูลปัจจุบัน (โปสเตอร์ไม่บังคับ) → แก้ไขแล้วกดยืนยัน → ระบบส่ง `PUT /api/events/:id` → เซิร์ฟเวอร์ตรวจว่าเป็นผู้สร้างหรือผู้ดูแลระบบ → บันทึก (เปลี่ยนโปสเตอร์เมื่อเลือกไฟล์ใหม่) → พาไปหน้า Events<br>**ข. ลบกิจกรรม (หน้ารายการ):** กด Delete → ยืนยัน "Are you sure you want to delete this event?" → ระบบส่ง `DELETE /api/events/:id` → ตรวจสิทธิ์ → ลบข้อมูลและไฟล์โปสเตอร์ → โหลดรายการใหม่ |
| Exceptional Flow ที่ 1 | ไม่ได้แนบโปสเตอร์ (ขั้นที่ 4): browser ไม่ให้ส่งฟอร์ม (ช่องบังคับ) และถ้าส่งมาถึงเซิร์ฟเวอร์จะตอบ 400 "Event poster required" |
| Exceptional Flow ที่ 2 | ไม่พบกิจกรรม หรือไม่มีสิทธิ์ (ทางเลือก ก และ ข): เซิร์ฟเวอร์ตอบ 404 หรือ 403 ระบบแสดง "Failed: ..." และกรณีเปิดฟอร์มแก้ไขแล้วไม่พบกิจกรรม ระบบแสดง "Event not found" แล้วพากลับหน้า Events |
| Exceptional Flow ที่ 3 | เชื่อมต่อเซิร์ฟเวอร์ไม่ได้: ระบบแสดง "Error connecting to server." |
| Sequence Diagram / API | ภาพที่ 3.34 / `POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id` |

หมายเหตุ: ระบบปัจจุบันไม่ตรวจว่าวันจัดกิจกรรมเป็นวันในอดีต และไม่ลบไฟล์โปสเตอร์เก่าเมื่อเปลี่ยนโปสเตอร์ **(ข้อจำกัดของระบบปัจจุบัน)**

##### ตารางที่ 3.20 Use Case ดูประวัติผลงานของตนเอง (View History)

| Use Case Title | ดูประวัติผลงานของตนเอง (View History) |
| :--- | :--- |
| Use Case ID | UC-18 |
| Primary Actor | สมาชิก (Member) |
| Stakeholder | – |
| Pre-condition | เข้าสู่ระบบแล้ว |
| Post-condition | – |
| Main Flow | 1. สมาชิกคลิก History ในแถบเมนู<br>2. ระบบตรวจว่าเข้าสู่ระบบแล้ว<br>3. ระบบดึงกระทู้ (`GET /api/topics?username=`) และภาพ (`GET /api/photos?username=`) ของสมาชิกพร้อมกัน<br>4. ระบบรวมเป็นรายการเดียวและเรียงจากใหม่ไปเก่า<br>5. ระบบแสดงตาราง ได้แก่ ประเภท (Topic/Photo) หัวข้อหรือคำบรรยาย สถิติ (กระทู้: จำนวนคำตอบและยอดเข้าชม, ภาพ: ยอดถูกใจและจำนวนความคิดเห็น) และปุ่ม Edit/Delete<br>6. สมาชิกเลือกแก้ไขหรือลบรายการ (UC-12, UC-15) |
| Alternative Flow | ขั้นที่ 5: สมาชิกพิมพ์ในช่องค้นหา ระบบกรองรายการตามหัวข้อหรือคำบรรยายที่ browser |
| Exceptional Flow ที่ 1 | ยังไม่ได้เข้าสู่ระบบ (ขั้นที่ 2): ระบบแสดง "Please login to view your history." พร้อมลิงก์ไปหน้าเข้าสู่ระบบ |
| Exceptional Flow ที่ 2 | ยังไม่มีผลงาน (ขั้นที่ 5): ระบบแสดง "No items found." |
| Sequence Diagram / API | ภาพที่ 3.35 / `GET /api/topics?username=`, `GET /api/photos?username=` |

##### ตารางที่ 3.21 Use Case ดูแดชบอร์ดผู้ดูแลระบบ (Admin Dashboard)

| Use Case Title | ดูแดชบอร์ดผู้ดูแลระบบ (Admin Dashboard) |
| :--- | :--- |
| Use Case ID | UC-19 |
| Primary Actor | ผู้ดูแลระบบ (Admin) |
| Stakeholder | ผู้ดูแลระบบสูงสุด (Super Admin) |
| Pre-condition | เข้าสู่ระบบด้วยบัญชีบทบาท admin |
| Post-condition | – |
| Main Flow | 1. ผู้ดูแลระบบคลิก Admin ในแถบเมนู (แสดงเฉพาะบทบาท admin)<br>2. ระบบตรวจว่าเข้าสู่ระบบแล้วและบทบาทเป็น admin<br>3. ระบบดึงสถิติ (`GET /api/admin/stats`) และรายชื่อผู้ใช้ (`GET /api/users`) พร้อมกัน<br>4. ระบบแสดงการ์ดสถิติ 3 ใบ ได้แก่ Total Users, Total Photos และ Topics<br>5. ระบบแสดงตารางผู้ใช้ ได้แก่ ID, ชื่อ (@username), Role และปุ่มคำสั่ง ปุ่ม Ban/Unban แสดงทุกแถวยกเว้น Super Admin และตนเอง ส่วนปุ่ม Make/Revoke Admin และ Delete แสดงเฉพาะเมื่อผู้ใช้งานคือ Super Admin<br>6. ผู้ดูแลระบบเลือกคำสั่งจากตาราง (UC-20, UC-22, UC-23) |
| Alternative Flow | ขั้นที่ 5: ผู้ดูแลระบบพิมพ์ในช่อง "Search users" ระบบกรองตารางตามชื่อหรือ username ที่ browser |
| Exceptional Flow ที่ 1 | ยังไม่ได้เข้าสู่ระบบ (ขั้นที่ 2): ระบบพาไปหน้าเข้าสู่ระบบ |
| Exceptional Flow ที่ 2 | บทบาทไม่ใช่ admin (ขั้นที่ 2): ระบบแสดง "Access Denied. Admins only." และพากลับหน้าฟีด |
| Exceptional Flow ที่ 3 | โหลดข้อมูลไม่สำเร็จ (ขั้นที่ 3): ระบบแสดง "Failed to load admin data." |
| Sequence Diagram / API | ภาพที่ 3.36 / `GET /api/admin/stats`, `GET /api/users` |

หมายเหตุ: การตรวจบทบาทในขั้นที่ 2 ทำที่ browser เท่านั้น API ทั้งสองไม่ได้ตรวจสิทธิ์ที่เซิร์ฟเวอร์ **(ข้อจำกัดของระบบปัจจุบัน)**

##### ตารางที่ 3.22 Use Case ระงับ/ยกเลิกระงับผู้ใช้ (Ban / Unban)

| Use Case Title | ระงับ/ยกเลิกระงับผู้ใช้ (Ban / Unban) |
| :--- | :--- |
| Use Case ID | UC-20 |
| Primary Actor | ผู้ดูแลระบบ (Admin) |
| Stakeholder | สมาชิกที่ถูกระงับ |
| Pre-condition | อยู่ในหน้าแดชบอร์ดผู้ดูแลระบบ (UC-19) |
| Post-condition | สถานะ `is_banned` ของผู้ใช้เป้าหมายสลับค่า ผู้ใช้ที่ถูกระงับเข้าสู่ระบบใหม่ไม่ได้ (UC-02 Exceptional Flow ที่ 2) |
| Main Flow | 1. ผู้ดูแลระบบกดปุ่ม Ban (หรือ Unban) ที่แถวของผู้ใช้<br>2. ระบบถามยืนยัน "Ban user @username?" (หรือ "Unban user @username?")<br>3. ระบบส่งคำขอไปที่ `PUT /api/users/:username/ban`<br>4. เซิร์ฟเวอร์ตรวจว่าผู้ส่งคำขอมีบทบาท admin<br>5. เซิร์ฟเวอร์ตรวจว่าผู้ใช้เป้าหมายไม่ใช่ Super Admin<br>6. เซิร์ฟเวอร์สลับสถานะการถูกระงับของผู้ใช้เป้าหมาย<br>7. ระบบโหลดแดชบอร์ดใหม่ ปุ่มเปลี่ยนเป็น Unban (หรือ Ban) |
| Alternative Flow | – |
| Exceptional Flow ที่ 1 | ผู้ส่งคำขอไม่ใช่ admin (ขั้นที่ 4): เซิร์ฟเวอร์ตอบ 403 "Unauthorized" |
| Exceptional Flow ที่ 2 | ผู้ใช้เป้าหมายเป็น Super Admin (ขั้นที่ 5): เซิร์ฟเวอร์ตอบ 403 "Cannot ban Superb Admin." |
| Exceptional Flow ที่ 3 | ไม่พบผู้ใช้เป้าหมาย (ขั้นที่ 6): เซิร์ฟเวอร์ตอบ 404 "User not found" |
| Sequence Diagram / API | ภาพที่ 3.37 / `PUT /api/users/:username/ban` |

หมายเหตุ: ผู้ใช้ที่ล็อกอินค้างอยู่ก่อนถูกระงับยังใช้งานต่อได้ เพราะระบบตรวจสถานะเฉพาะตอนเข้าสู่ระบบ **(ข้อจำกัดของระบบปัจจุบัน)**

##### ตารางที่ 3.23 Use Case ดูแลเนื้อหาของผู้อื่น (Moderate Content)

| Use Case Title | ดูแลเนื้อหาของผู้อื่น (Moderate Content) |
| :--- | :--- |
| Use Case ID | UC-21 |
| Primary Actor | ผู้ดูแลระบบ (Admin) |
| Stakeholder | สมาชิกเจ้าของเนื้อหา |
| Pre-condition | เข้าสู่ระบบด้วยบัญชีบทบาท admin |
| Post-condition | เนื้อหาที่ไม่เหมาะสมถูกแก้ไขหรือลบ (รวมไฟล์ภาพหรือโปสเตอร์เมื่อลบ) |
| Main Flow | 1. ผู้ดูแลระบบเปิดหน้าที่มีเนื้อหาของผู้อื่น<br>2. ระบบแสดงปุ่ม Edit/Delete บนเนื้อหาทุกชิ้น ได้แก่ ภาพ (หน้าฟีด: Edit และ Delete (Admin)), ความคิดเห็นในภาพ (หน้ารายละเอียดภาพ), กระทู้ (หน้า Board และหน้ากระทู้), คำตอบในกระทู้ (หน้ากระทู้) และกิจกรรม (หน้า Events และหน้ารายละเอียดกิจกรรม)<br>3. ผู้ดูแลระบบเลือกแก้ไขหรือลบ และยืนยัน<br>4. ระบบส่งคำขอไปที่ API แก้ไข/ลบของเนื้อหานั้น พร้อมชื่อผู้ใช้ของผู้ดูแลระบบ<br>5. เซิร์ฟเวอร์ตรวจพบว่าผู้ส่งคำขอมีบทบาท admin จึงอนุญาตแม้ไม่ใช่เจ้าของ<br>6. เซิร์ฟเวอร์แก้ไขหรือลบเนื้อหา (ลบไฟล์ภาพหรือโปสเตอร์เมื่อลบภาพหรือกิจกรรม)<br>7. ระบบโหลดหน้าใหม่ |
| Alternative Flow | – |
| Exceptional Flow ที่ 1 | ไม่พบเนื้อหา (เช่น ถูกลบไปแล้ว) (ขั้นที่ 5): เซิร์ฟเวอร์ตอบ 404 ระบบแสดง "Failed: ..." |
| Exceptional Flow ที่ 2 | ผู้ดูแลระบบกด Cancel ในกล่องยืนยัน (ขั้นที่ 3): ระบบไม่ส่งคำขอ |
| Sequence Diagram / API | ภาพที่ 3.38 / API แก้ไข/ลบของ UC-12, UC-14, UC-15, UC-16 และ UC-17 |

##### ตารางที่ 3.24 Use Case เปลี่ยนบทบาทผู้ใช้ (Change Role)

| Use Case Title | เปลี่ยนบทบาทผู้ใช้ (Change Role) |
| :--- | :--- |
| Use Case ID | UC-22 |
| Primary Actor | ผู้ดูแลระบบสูงสุด (Super Admin) |
| Stakeholder | ผู้ใช้ที่ถูกเปลี่ยนบทบาท |
| Pre-condition | เข้าสู่ระบบด้วยบัญชี Super Admin และอยู่ในหน้าแดชบอร์ด (UC-19) |
| Post-condition | บทบาท (`role`) ของผู้ใช้เป้าหมายเปลี่ยนระหว่าง user และ admin |
| Main Flow | 1. Super Admin กดปุ่ม Make Admin (หรือ Revoke Admin) ที่แถวของผู้ใช้<br>2. ระบบถามยืนยันการเปลี่ยนบทบาท<br>3. ระบบส่งบทบาทใหม่ไปที่ `PUT /api/users/:username/role`<br>4. เซิร์ฟเวอร์ตรวจว่าผู้ส่งคำขอคือบัญชี Super Admin ที่กำหนดไว้ในโค้ด<br>5. เซิร์ฟเวอร์ตรวจว่าผู้ส่งคำขอมีบทบาท admin ในฐานข้อมูล<br>6. เซิร์ฟเวอร์บันทึกบทบาทใหม่<br>7. ระบบโหลดแดชบอร์ดใหม่และแสดงบทบาทที่เปลี่ยนแล้ว |
| Alternative Flow | – |
| Exceptional Flow ที่ 1 | ผู้ส่งคำขอไม่ใช่ Super Admin (ขั้นที่ 4): เซิร์ฟเวอร์ตอบ 403 "Unauthorized: Only Superb Admin can change roles." |
| Exceptional Flow ที่ 2 | ข้อมูลไม่ครบ (ขั้นที่ 3): เซิร์ฟเวอร์ตอบ 400 "Missing parameters" |
| Sequence Diagram / API | ภาพที่ 3.39 / `PUT /api/users/:username/role` |

หมายเหตุ: เซิร์ฟเวอร์ไม่ได้ตรวจว่าผู้ใช้เป้าหมายเป็น Super Admin เอง มีเพียงหน้าเว็บที่ไม่แสดงปุ่มในแถวของตนเอง **(ข้อจำกัดของระบบปัจจุบัน)**

##### ตารางที่ 3.25 Use Case ลบบัญชีผู้ใช้ (Delete User)

| Use Case Title | ลบบัญชีผู้ใช้ (Delete User) |
| :--- | :--- |
| Use Case ID | UC-23 |
| Primary Actor | ผู้ดูแลระบบสูงสุด (Super Admin) |
| Stakeholder | ผู้ใช้ที่ถูกลบบัญชี |
| Pre-condition | เข้าสู่ระบบด้วยบัญชี Super Admin และอยู่ในหน้าแดชบอร์ด (UC-19) |
| Post-condition | บัญชีถูกลบจากตาราง `users` และกิจกรรมที่ผู้ใช้สร้างถูกลบตาม |
| Main Flow | 1. Super Admin กดปุ่ม Delete ที่แถวของผู้ใช้<br>2. ระบบถามยืนยัน "Are you sure you want to PERMANENTLY DELETE user @username? This cannot be undone."<br>3. ระบบส่งคำขอไปที่ `DELETE /api/users/:username`<br>4. เซิร์ฟเวอร์ตรวจว่าผู้ส่งคำขอคือบัญชี Super Admin<br>5. เซิร์ฟเวอร์ตรวจว่าบัญชีเป้าหมายไม่ใช่ Super Admin เอง<br>6. เซิร์ฟเวอร์ลบบัญชี (กิจกรรมของผู้ใช้ถูกลบตาม)<br>7. ระบบแสดง "User deleted successfully." และโหลดแดชบอร์ดใหม่ |
| Alternative Flow | – |
| Exceptional Flow ที่ 1 | ผู้ส่งคำขอไม่ใช่ Super Admin (ขั้นที่ 4): เซิร์ฟเวอร์ตอบ 403 "Unauthorized: Only Superb Admin can delete users." |
| Exceptional Flow ที่ 2 | พยายามลบบัญชีตนเอง (ขั้นที่ 5): เซิร์ฟเวอร์ตอบ 400 "Cannot delete yourself." |
| Exceptional Flow ที่ 3 | ไม่พบผู้ใช้เป้าหมาย (ขั้นที่ 6): เซิร์ฟเวอร์ตอบ 404 "User not found" |
| Exceptional Flow ที่ 4 | ผู้ใช้เป้าหมายยังมีภาพถ่ายอยู่ (ขั้นที่ 6): ฐานข้อมูลปฏิเสธการลบเพราะ Foreign Key ของ `photos.user_id` ไม่มี CASCADE เซิร์ฟเวอร์ตอบ 500 ระบบแสดง "Failed: ..." **(ข้อจำกัดของระบบปัจจุบัน)** |
| Sequence Diagram / API | ภาพที่ 3.40 / `DELETE /api/users/:username` |

หมายเหตุ: เมื่อลบสำเร็จ ความคิดเห็น การกดถูกใจ กระทู้ และคำตอบที่อ้างด้วยชื่อผู้ใช้ยังค้างอยู่ในฐานข้อมูล **(ข้อจำกัดของระบบปัจจุบัน)**

---

## 3.5 Class Diagram

ระบบไม่มี class ฝั่ง Server (ทุก API เป็นฟังก์ชัน route handler ใน `server.js`) จึงแสดง Class Diagram 2 ภาพ:
1. **ภาพที่ 3.16 Entity / Domain Model:** class ที่แทนข้อมูลในแต่ละตาราง พร้อม operation ที่ระบบทำกับข้อมูลนั้นได้ (แต่ละ operation ตรงกับ API หนึ่งตัวใน `server.js` ตามตารางที่ 3.28)
2. **ภาพที่ 3.17 ส่วน Client:** class ที่มีอยู่จริงในโค้ด คือ `ApiClient` (`public/js/data.js`) และ `AuthManager` (`public/js/auth.js`)

##### ตารางที่ 3.26 สัญลักษณ์ของ Class Diagram

| สัญลักษณ์ | ไวยากรณ์ Mermaid | ความหมาย |
|---|---|---|
| Class | `class ชื่อ { ... }` | กล่อง 3 ช่อง: ชื่อ class, attribute, operation |
| Visibility | `+` public, `-` private | ระดับการเข้าถึงของ attribute และ operation |
| Static operation | ลงท้ายด้วย `$` (แสดงเป็นขีดเส้นใต้) | operation ระดับ class เช่น ค้นหาทั้งหมด |
| Enumeration | `<<enumeration>>` | ชนิดข้อมูลที่มีค่าจำกัด เช่น `Role` |
| Stereotype | `<<module>>`, `<<external>>` | ระบุประเภทของ class |
| Association + Multiplicity | `A "1" -- "0..*" B : ชื่อ` (เส้นทึบ) | ความสัมพันธ์และจำนวนที่เกี่ยวข้องกัน |
| Composition | `A "1" *-- "0..*" B` (เพชรทึบฝั่ง A) | B ถูกลบตามเมื่อ A ถูกลบ (ตรงกับ `ON DELETE CASCADE`) |
| Dependency | `A ..> B : use` (เส้นประหัวลูกศรเปิด) | A เรียกใช้ B |
| Note | `note for X "..."` | หมายเหตุประกอบ |

```mermaid
classDiagram
    direction TB

    class Role {
        <<enumeration>>
        user
        admin
    }

    class User {
        -int id
        -String username
        -String password
        -String name
        -Role role
        -String avatar
        -String email
        -String google_id
        -String bio
        -String facebook
        -String instagram
        -String camera_gear
        -String lens_gear
        -boolean is_open_for_work
        -boolean is_banned
        -DateTime created_at
        +register(username, password, name)$
        +login(username, password)$
        +findAll()$
        +updateProfile(bio, facebook, instagram, camera_gear, lens_gear, is_open_for_work, avatarFile)
        +changeRole(role)
        +toggleBan()
        +delete()
    }

    class Photo {
        -int id
        -String url
        -String caption
        -int likes
        -String camera
        -String lens
        -DateTime created_at
        +findAll(username)$
        +findById(id)$
        +create(username, file, caption, camera, lens)$
        +updateCaption(caption)
        +delete()
        +toggleLike(username)
    }

    class Comment {
        -int id
        -String username
        -String text
        -int parent_id
        -DateTime created_at
        +create(photoId, username, text, parentId)$
        +updateText(text)
        +delete()
    }

    class PhotoLike {
        -int id
        -String username
        -DateTime created_at
    }

    class Topic {
        -int id
        -String title
        -String author_username
        -String category
        -int views
        -int replies
        -DateTime created_at
        +findAll(username)$
        +findById(id)$
        +create(title, category, username)$
        +updateTitle(title)
        +delete()
    }

    class TopicComment {
        -int id
        -String username
        -String text
        -DateTime created_at
        +findByTopic(topicId)$
        +create(topicId, username, text)$
        +updateText(text)
        +delete()
    }

    class Event {
        -int id
        -String title
        -String description
        -DateTime event_date
        -String location
        -String image_url
        -String link_url
        -DateTime created_at
        +findAll()$
        +findById(id)$
        +create(username, poster, title, description, event_date, location, link_url)$
        +update(title, description, event_date, location, link_url, poster)
        +delete()
    }

    User --> Role
    User "1" -- "0..*" Photo : อัปโหลด
    User "1" *-- "0..*" Event : สร้าง
    Photo "1" *-- "0..*" Comment : มี
    Photo "1" *-- "0..*" PhotoLike : มี
    Topic "1" *-- "0..*" TopicComment : มี
    User "1" -- "0..*" Comment : เขียน (username)
    User "1" -- "0..*" PhotoLike : กด (username)
    User "1" -- "0..*" Topic : ตั้ง (author_username)
    User "1" -- "0..*" TopicComment : ตอบ (username)

    note for Comment "parent_id อ้างถึง Comment ตัวอื่น (การตอบกลับแบบซ้อน)<br/>ไม่มี Foreign Key ในฐานข้อมูล"
    note for PhotoLike "UNIQUE (photo_id, username)<br/>ป้องกันการกดถูกใจซ้ำ"
```

###### ภาพที่ 3.16 Class Diagram (Entity / Domain Model) ของระบบ Photo Wisdom

จากภาพที่ 3.16 ความสัมพันธ์แบบ Composition (เพชรทึบ) ใช้กับคู่ที่ฐานข้อมูลกำหนด `ON DELETE CASCADE` ได้แก่ User–Event, Photo–Comment, Photo–PhotoLike และ Topic–TopicComment

User–Photo เป็น Association ธรรมดา เพราะ `photos.user_id` ไม่มี CASCADE จึงลบผู้ใช้ที่ยังมีภาพไม่ได้

ความสัมพันธ์ที่วงเล็บว่า (username) หรือ (author_username) เชื่อมกันด้วยชื่อผู้ใช้ ไม่มี Foreign Key ในฐานข้อมูล

##### ตารางที่ 3.27 คำอธิบาย Entity Class

| Class | ตารางในฐานข้อมูล | หน้าที่ |
|---|---|---|
| User | `users` | บัญชีสมาชิก บทบาท โปรไฟล์ อุปกรณ์ถ่ายภาพ สถานะรับงาน และสถานะการถูกระงับ |
| Role | (ENUM ของ `users.role`) | บทบาทของผู้ใช้: `user` หรือ `admin` |
| Photo | `photos` | ภาพถ่าย ที่อยู่ไฟล์ คำบรรยาย รุ่นกล้อง รุ่นเลนส์ และยอดถูกใจ |
| Comment | `comments` | ความคิดเห็นในภาพ รองรับการตอบกลับผ่าน `parent_id` |
| PhotoLike | `photo_likes` | บันทึกว่าใครกดถูกใจภาพใด เพื่อให้กดซ้ำเป็นการยกเลิก |
| Topic | `topics` | กระทู้ (มีเฉพาะหัวข้อ) พร้อมยอดเข้าชมและจำนวนคำตอบ |
| TopicComment | `topic_comments` | คำตอบในกระทู้ |
| Event | `events` | กิจกรรม วันเวลา สถานที่ ภาพโปสเตอร์ และลิงก์ภายนอก |

##### ตารางที่ 3.28 Operation ของ Entity Class กับ API ใน `server.js`

| Class.operation | API | บรรทัดใน `server.js` |
|---|---|---|
| User.register | `POST /api/register` | 183 |
| User.login | `POST /api/login` | 132 |
| User.findAll | `GET /api/users` | 757 |
| User.updateProfile | `PUT /api/users/:username` | 768 |
| User.changeRole | `PUT /api/users/:username/role` | 820 |
| User.toggleBan | `PUT /api/users/:username/ban` | 886 |
| User.delete | `DELETE /api/users/:username` | 853 |
| Photo.findAll | `GET /api/photos[?username=]` | 214 |
| Photo.findById | `GET /api/photos/:id` | 287 |
| Photo.create | `POST /api/photos` | 264 |
| Photo.updateCaption | `PUT /api/photos/:id` | 400 |
| Photo.delete | `DELETE /api/photos/:id` | 364 |
| Photo.toggleLike | `POST /api/photos/:id/like` | 336 |
| Comment.create | `POST /api/photos/:id/comments` | 320 |
| Comment.updateText | `PUT /api/comments/:id` | 940 |
| Comment.delete | `DELETE /api/comments/:id` | 986 |
| Topic.findAll | `GET /api/topics[?username=]` | 426 |
| Topic.findById | `GET /api/topics/:id` | 563 |
| Topic.create | `POST /api/topics` | 454 |
| Topic.updateTitle | `PUT /api/topics/:id` | 489 |
| Topic.delete | `DELETE /api/topics/:id` | 465 |
| TopicComment.findByTopic | `GET /api/topics/:id/comments` | 584 |
| TopicComment.create | `POST /api/topics/:id/comments` | 600 |
| TopicComment.updateText | `PUT /api/topic-comments/:id` | 919 |
| TopicComment.delete | `DELETE /api/topic-comments/:id` | 961 |
| Event.findAll | `GET /api/events` | 617 |
| Event.findById | `GET /api/events/:id` | 655 |
| Event.create | `POST /api/events` | 632 |
| Event.update | `PUT /api/events/:id` | 672 |
| Event.delete | `DELETE /api/events/:id` | 705 |
| (สถิติแดชบอร์ด) | `GET /api/admin/stats` | 741 |

```mermaid
classDiagram
    direction LR

    class Pages["หน้าเว็บ (public/js/*.js)"] {
        <<module>>
        register.js
        main.js
        feed.js
        photo.js
        upload.js
        search.js
        profile.js
        history.js
        board.js
        topic.js
        events.js
        event.js
        create-event.js
        admin.js
    }

    class AuthManager {
        -String currentUserKey
        +login(username, password)
        +logout()
        +googleLogin(credentialResponse)
        +setCurrentUser(user)
        +getCurrentUser()
        +isAuthenticated() boolean
        +requireAuth()
        +devLoginAs(role)
    }

    class ApiClient {
        +login(username, password)
        +googleAuth(userData)
        +register(username, password, name)
        +getPhotos(username)
        +getPhotoById(id)
        +uploadPhotoFile(formData)
        +updatePhoto(id, caption, username)
        +deletePhoto(id, username)
        +likePhoto(id, username)
        +addComment(photoId, text, username, parentId)
        +updateComment(id, text, username)
        +deleteComment(id, username)
        +getTopics(username)
        +getTopicById(id)
        +createTopic(title, category, username)
        +updateTopic(id, title, username)
        +deleteTopic(id, username)
        +getTopicComments(id)
        +addTopicComment(id, text, username)
        +updateTopicComment(id, text, username)
        +deleteTopicComment(id, username)
        +getEvents()
        +getEventById(id)
        +createEvent(formData)
        +updateEvent(id, formData)
        +deleteEvent(id, username)
        +getAdminStats()
        +getUsers()
        +updateUserProfile(username, formData)
        +updateUserRole(username, role, requesterUsername)
        +banUser(username, requesterUsername)
        +deleteUser(username, requesterUsername)
    }

    class LocalStorage["localStorage"] {
        <<external>>
        +getItem(key)
        +setItem(key, value)
        +removeItem(key)
    }

    class Server["server.js (Express)"] {
        <<module>>
        +POST /api/login
        +POST /api/register
        +GET, POST /api/photos
        +GET, PUT, DELETE /api/photos/:id
        +POST /api/photos/:id/like
        +POST /api/photos/:id/comments
        +PUT, DELETE /api/comments/:id
        +GET, POST /api/topics
        +GET, PUT, DELETE /api/topics/:id
        +GET, POST /api/topics/:id/comments
        +PUT, DELETE /api/topic-comments/:id
        +GET, POST /api/events
        +GET, PUT, DELETE /api/events/:id
        +GET /api/admin/stats
        +GET /api/users
        +PUT, DELETE /api/users/:username
        +PUT /api/users/:username/role
        +PUT /api/users/:username/ban
        +POST /api/auth/google ประกาศซ้ำ 2 ครั้ง
    }

    Pages ..> AuthManager : use (auth)
    Pages ..> ApiClient : use (api)
    AuthManager ..> ApiClient : use
    AuthManager ..> LocalStorage : pc_current_user
    ApiClient ..> Server : fetch() HTTP/JSON

    note for ApiClient "instance ส่วนกลาง: const api = new ApiClient()<br/>ทุก method เป็น async และคืนค่า Promise"
    note for AuthManager "instance ส่วนกลาง: const auth = new AuthManager()"
```

###### ภาพที่ 3.17 Class Diagram ส่วน Client ของระบบ Photo Wisdom

##### ตารางที่ 3.29 คำอธิบาย Class ฝั่ง Client

| Class | ไฟล์ | หน้าที่ |
|---|---|---|
| ApiClient | `public/js/data.js` | รวมการเรียก API ทั้งหมด (32 method) ด้วย `fetch()` แล้วคืนผลเป็น JSON |
| AuthManager | `public/js/auth.js` | จัดการผู้ใช้ที่ล็อกอิน: บันทึก/อ่าน/ลบข้อมูลใน `localStorage` คีย์ `pc_current_user` และพาไปหน้า login เมื่อยังไม่ล็อกอิน |
| หน้าเว็บ | `public/js/*.js` | สคริปต์ของแต่ละหน้า เรียกใช้ instance `api` และ `auth` (เป็น module ไม่ใช่ class) |
| localStorage | Web Storage API | ที่เก็บข้อมูลผู้ใช้ฝั่ง browser |
| server.js | `server.js` | Express app ที่มี route handler ทั้งหมด (`/api/auth/google` ถูกประกาศซ้ำ 2 ครั้ง) |

---

## 3.6 Sequence Diagram

Sequence Diagram ในหัวข้อนี้เป็น **ระดับ Implementation** และมี **1 ภาพต่อ 1 Use Case** (UC-01 – UC-23):
- **Lifeline** คือ object หรือ module ที่มีอยู่จริงในโค้ด
- **Message** คือการเรียกฟังก์ชัน คำขอ HTTP หรือคำสั่ง SQL ที่โค้ดใช้จริง
- **เลขลำดับ** ใช้อ้างอิงในคำอธิบาย

##### ตารางที่ 3.30 สัญลักษณ์ของ Sequence Diagram

| สัญลักษณ์ | ไวยากรณ์ Mermaid | ความหมาย |
|---|---|---|
| Actor | `actor U as ...` | ผู้ใช้ที่เริ่มการทำงาน |
| Lifeline | `participant X as object : Class` | object หรือ module ในโค้ด พร้อมเส้นประแสดงช่วงชีวิต |
| Activation | `activate X` / `deactivate X` | ช่วงที่ object กำลังทำงาน (แถบสี่เหลี่ยมบน lifeline) |
| Synchronous message | `A->>B: ...` (เส้นทึบหัวลูกศรทึบ) | เรียกฟังก์ชัน ส่งคำขอ HTTP หรือ query |
| Return message | `B-->>A: ...` (เส้นประ) | ค่าที่ส่งกลับหรือ HTTP response |
| Self message | `A->>A: ...` | object เรียกฟังก์ชันของตัวเอง |
| alt / else | `alt เงื่อนไข ... else ... end` | ทางเลือกตามเงื่อนไข |
| opt | `opt เงื่อนไข ... end` | ทำเฉพาะเมื่อเงื่อนไขเป็นจริง |
| loop | `loop ... end` | ทำซ้ำ |
| par | `par ... and ... end` | ทำพร้อมกัน (เช่น `Promise.all`) |
| Note | `Note over A,B: ...` | หมายเหตุหรือหัวข้อย่อยในภาพ |
| Sequence number | `autonumber` | เลขลำดับของ message |

##### ตารางที่ 3.31 ความสัมพันธ์ระหว่าง Use Case, Sequence Diagram, ไฟล์ และ API

| Use Case | หัวข้อ / ภาพ | ไฟล์ฝั่ง Client | API |
|---|---|---|---|
| UC-01 สมัครสมาชิก | 3.6.1 / ภาพที่ 3.18 | `register.js` | `POST /api/register` |
| UC-02 เข้าสู่ระบบ | 3.6.2 / ภาพที่ 3.19 | `login.html`, `auth.js` | `POST /api/login` |
| UC-03 ดูฟีดภาพถ่าย | 3.6.3 / ภาพที่ 3.20 | `feed.js` | `GET /api/photos` |
| UC-04 ดูรายละเอียดภาพถ่าย | 3.6.4 / ภาพที่ 3.21 | `photo.js` | `GET /api/photos/:id` |
| UC-05 ค้นหาภาพถ่าย | 3.6.5 / ภาพที่ 3.22 | `search.js` | `GET /api/photos` |
| UC-06 ดูกระดานสนทนาและอ่านกระทู้ | 3.6.6 / ภาพที่ 3.23 | `board.js`, `topic.js` | `GET /api/topics`, `/api/topics/:id`, `/api/topics/:id/comments` |
| UC-07 ดูกิจกรรม | 3.6.7 / ภาพที่ 3.24 | `events.js`, `event.js` | `GET /api/events`, `/api/events/:id` |
| UC-08 ออกจากระบบ | 3.6.8 / ภาพที่ 3.25 | `main.js`, `auth.js` | – |
| UC-09 ดูโปรไฟล์สมาชิก | 3.6.9 / ภาพที่ 3.26 | `profile.js` | `GET /api/users`, `GET /api/photos?username=` |
| UC-10 แก้ไขข้อมูลส่วนตัว | 3.6.10 / ภาพที่ 3.27 | `profile.js` | `PUT /api/users/:username` |
| UC-11 อัปโหลดภาพถ่าย | 3.6.11 / ภาพที่ 3.28 | `upload.js` | `POST /api/photos` |
| UC-12 แก้ไข/ลบภาพถ่ายของตนเอง | 3.6.12 / ภาพที่ 3.29 | `feed.js`, `history.js` | `PUT`, `DELETE /api/photos/:id` |
| UC-13 กดถูกใจ/ยกเลิกถูกใจ | 3.6.13 / ภาพที่ 3.30 | `feed.js`, `photo.js` | `POST /api/photos/:id/like` |
| UC-14 ความคิดเห็นในภาพ | 3.6.14 / ภาพที่ 3.31 | `photo.js` | `POST /api/photos/:id/comments`, `PUT`/`DELETE /api/comments/:id` |
| UC-15 ตั้งและจัดการกระทู้ | 3.6.15 / ภาพที่ 3.32 | `board.js`, `topic.js`, `history.js` | `POST /api/topics`, `PUT`/`DELETE /api/topics/:id` |
| UC-16 คำตอบในกระทู้ | 3.6.16 / ภาพที่ 3.33 | `topic.js` | `POST /api/topics/:id/comments`, `PUT`/`DELETE /api/topic-comments/:id` |
| UC-17 สร้างและจัดการกิจกรรม | 3.6.17 / ภาพที่ 3.34 | `create-event.js`, `events.js` | `POST /api/events`, `PUT`/`DELETE /api/events/:id` |
| UC-18 ดูประวัติผลงาน | 3.6.18 / ภาพที่ 3.35 | `history.js` | `GET /api/topics?username=`, `GET /api/photos?username=` |
| UC-19 แดชบอร์ดผู้ดูแลระบบ | 3.6.19 / ภาพที่ 3.36 | `admin.js` | `GET /api/admin/stats`, `GET /api/users` |
| UC-20 ระงับ/ยกเลิกระงับ | 3.6.20 / ภาพที่ 3.37 | `admin.js` | `PUT /api/users/:username/ban` |
| UC-21 ดูแลเนื้อหาของผู้อื่น | 3.6.21 / ภาพที่ 3.38 | `feed.js`, `board.js`, `topic.js`, `photo.js`, `events.js` | API แก้ไข/ลบของเนื้อหาแต่ละประเภท |
| UC-22 เปลี่ยนบทบาท | 3.6.22 / ภาพที่ 3.39 | `admin.js` | `PUT /api/users/:username/role` |
| UC-23 ลบบัญชีผู้ใช้ | 3.6.23 / ภาพที่ 3.40 | `admin.js` | `DELETE /api/users/:username` |

### 3.6.1 Sequence Diagram UC-01 สมัครสมาชิก (Register)

```mermaid
sequenceDiagram
    autonumber
    actor U as ผู้เยี่ยมชม
    participant P as register.js
    participant A as api : ApiClient
    participant S as server.js : Express
    participant DB as pool : mysql2 Pool

    U->>P: submit register-form (name, username, password, confirm-password)
    activate P
    P->>P: e.preventDefault() และอ่านค่าจากฟอร์ม
    alt password ≠ confirmPassword
        P-->>U: alert("Passwords do not match!")
    else password.length น้อยกว่า 4
        P-->>U: alert("Password must be at least 4 characters.")
    else ข้อมูลผ่าน
        P->>P: btn.disabled = true
        P->>A: register(username, password, name)
        activate A
        A->>S: fetch POST /api/register {username, password, name}
        activate S
        S->>DB: query("SELECT id FROM users WHERE username = ?", [username])
        DB-->>S: existing[]
        alt existing.length > 0
            S-->>A: 400 {success: false, message: "Username already taken"}
        else ไม่ซ้ำ
            S->>S: displayName = name หรือ username<br/>avatarUrl = ui-avatars.com/api/?name=displayName
            S->>DB: query("INSERT INTO users (username, password, name, role, avatar) VALUES (?, ?, ?, 'user', ?)")
            DB-->>S: result
            S-->>A: 200 {success: true, message: "Registration successful"}
        end
        deactivate S
        A-->>P: res.json()
        deactivate A
        alt res.success
            P-->>U: alert("Registration successful! Please login.") แล้วไป login.html
        else
            P-->>U: alert(res.message) และเปิดปุ่มให้กดใหม่
        end
    end
    deactivate P
```

###### ภาพที่ 3.18 Sequence Diagram UC-01 สมัครสมาชิก (Register)

ขั้นที่ 3–4 ตรวจรหัสผ่านที่ browser ส่วน server ตรวจแค่ชื่อซ้ำ (ขั้นที่ 9–11) ไม่ได้ตรวจความยาวรหัสผ่าน และบันทึกรหัสผ่านเป็นข้อความธรรมดา

### 3.6.2 Sequence Diagram UC-02 เข้าสู่ระบบ (Login)

```mermaid
sequenceDiagram
    autonumber
    actor U as ผู้เยี่ยมชม
    participant P as login.html (script)
    participant AU as auth : AuthManager
    participant A as api : ApiClient
    participant S as server.js : Express
    participant DB as pool : mysql2 Pool
    participant LS as localStorage

    U->>P: submit login-form (username, password)
    activate P
    P->>P: e.preventDefault() และ button.disabled = true
    P->>AU: login(u, p)
    activate AU
    AU->>A: login(username, password)
    activate A
    A->>S: fetch POST /api/login {username, password}
    activate S
    S->>DB: query("SELECT * FROM users WHERE username = ? AND password = ?")
    DB-->>S: rows[]
    alt rows.length = 0
        S-->>A: 401 {success: false, message: "Invalid credentials"}
    else rows[0].is_banned
        S-->>A: 403 {success: false, message: "Your account has been banned."}
    else พบผู้ใช้
        S->>S: const { password, ...user } = rows[0]
        S-->>A: 200 {success: true, user}
    end
    deactivate S
    A-->>AU: result
    deactivate A
    opt result.success
        AU->>LS: setItem("pc_current_user", JSON.stringify(user))
    end
    AU-->>P: result
    deactivate AU
    alt result.success
        P-->>U: window.location.href = "index.html" (ทุกบทบาท)
    else
        P-->>U: alert(result.message) และเปิดปุ่มให้กดใหม่
    end
    deactivate P
```

###### ภาพที่ 3.19 Sequence Diagram UC-02 เข้าสู่ระบบ (Login)

ขั้นที่ 7 เทียบรหัสผ่านตรง ๆ ใน SQL ขั้นที่ 14 เก็บข้อมูลผู้ใช้ไว้ที่ browser ซึ่งเป็นวิธีเดียวที่ระบบใช้ระบุตัวตนในคำขอถัด ๆ ไป (ไม่มี token หรือ session)

### 3.6.3 Sequence Diagram UC-03 ดูฟีดภาพถ่าย (View Feed)

```mermaid
sequenceDiagram
    autonumber
    actor U as ผู้ใช้งาน
    participant P as feed.js
    participant AU as auth : AuthManager
    participant A as api : ApiClient
    participant S as server.js : Express
    participant DB as pool : mysql2 Pool

    U->>P: เปิด index.html (DOMContentLoaded → renderFeed())
    activate P
    P->>A: getPhotos()
    activate A
    A->>S: fetch GET /api/photos
    activate S
    S->>DB: query("SELECT p.*, u.username, u.name, u.avatar, (SELECT COUNT(*) FROM comments ...) FROM photos p JOIN users u ON p.user_id = u.id ORDER BY p.created_at DESC")
    DB-->>S: rows[]
    loop ทุกภาพใน rows (Promise.all)
        S->>DB: query("SELECT * FROM comments WHERE photo_id = ?")
        DB-->>S: comments[]
    end
    S-->>A: 200 photos[] (url, caption, likes, camera, lens, author, comments[])
    deactivate S
    A-->>P: photos[]
    deactivate A
    loop ทุกภาพ
        P->>AU: getCurrentUser()
        AU-->>P: user หรือ null
        P->>P: สร้างการ์ด: ปุ่ม Like, จำนวนความคิดเห็น<br/>ปุ่ม Edit (เจ้าของหรือ admin), ปุ่ม Delete (admin)
    end
    P-->>U: แสดงฟีดเรียงจากใหม่ไปเก่า
    deactivate P
```

###### ภาพที่ 3.20 Sequence Diagram UC-03 ดูฟีดภาพถ่าย (View Feed)

ขั้นที่ 6–7 เป็นรูปแบบ N+1 query คือดึงความคิดเห็นทีละภาพ ถ้าโหลดไม่สำเร็จ `feed.js` จะแสดง "Failed to load feed. Is the server running?"

### 3.6.4 Sequence Diagram UC-04 ดูรายละเอียดภาพถ่าย (View Photo Detail)

```mermaid
sequenceDiagram
    autonumber
    actor U as ผู้ใช้งาน
    participant P as photo.js
    participant AU as auth : AuthManager
    participant A as api : ApiClient
    participant S as server.js : Express
    participant DB as pool : mysql2 Pool

    U->>P: เปิด photo.html?id=:id (renderPhotoDetails())
    activate P
    alt ไม่มี id ใน URL
        P-->>U: "No photo specified."
    else มี id
        P->>A: getPhotoById(id)
        activate A
        A->>S: fetch GET /api/photos/:id
        activate S
        S->>DB: query("SELECT p.*, u.username, u.name, u.avatar FROM photos p JOIN users u ON p.user_id = u.id WHERE p.id = ?")
        DB-->>S: rows[]
        alt rows.length = 0
            S-->>A: 404 {success: false, message: "Not found"}
            A-->>P: null (res.ok = false)
            P-->>U: "Photo not found."
        else พบภาพ
            S->>DB: query("SELECT * FROM comments WHERE photo_id = ? ORDER BY created_at ASC")
            DB-->>S: comments[]
            S-->>A: 200 photo + comments[]
            A-->>P: photo
            P->>AU: getCurrentUser()
            AU-->>P: user หรือ null
            P->>P: buildCommentTree(photo.comments)<br/>renderCommentTree(tree, currentUser)
            P-->>U: แสดงภาพ คำบรรยาย กล้อง/เลนส์ ปุ่ม Like<br/>และความคิดเห็นแบบซ้อน (ฟอร์มความคิดเห็นเฉพาะผู้ที่ล็อกอิน)
        end
        deactivate S
        deactivate A
    end
    deactivate P
```

###### ภาพที่ 3.21 Sequence Diagram UC-04 ดูรายละเอียดภาพถ่าย (View Photo Detail)

### 3.6.5 Sequence Diagram UC-05 ค้นหาภาพถ่าย (Search Photos)

```mermaid
sequenceDiagram
    autonumber
    actor U as ผู้ใช้งาน
    participant P as search.js
    participant A as api : ApiClient
    participant S as server.js : Express
    participant DB as pool : mysql2 Pool

    U->>P: เปิด search.html
    activate P
    P->>A: getPhotos()
    activate A
    A->>S: fetch GET /api/photos
    activate S
    S->>DB: query(SELECT photos JOIN users ORDER BY created_at DESC)
    DB-->>S: rows[]
    loop ทุกภาพ
        S->>DB: query("SELECT * FROM comments WHERE photo_id = ?")
        DB-->>S: comments[]
    end
    S-->>A: 200 photos[]
    deactivate S
    A-->>P: photos[]
    deactivate A
    P->>P: allPhotos = photos และ renderResults(allPhotos)
    P-->>U: แสดงภาพทั้งหมด
    loop ทุกครั้งที่พิมพ์ (input) หรือเปลี่ยนตัวกรอง (change)
        U->>P: คำค้น และตัวกรอง (all / camera / lens / author)
        P->>P: handleSearch(): allPhotos.filter(...)<br/>all = camera + lens + authorName + caption
        alt ไม่พบภาพที่ตรงกัน
            P-->>U: "No results found."
        else พบ
            P-->>U: renderResults(filtered)
        end
    end
    deactivate P
```

###### ภาพที่ 3.22 Sequence Diagram UC-05 ค้นหาภาพถ่าย (Search Photos)

การค้นหาทำที่ browser ทั้งหมด หลังโหลดครั้งแรกไม่มีการส่งคำขอไป server อีก ตัวกรอง author ใช้ `authorName` เป็นหลัก ส่วน `authorUsername` ใช้เฉพาะเมื่อไม่มี `authorName` (ตามลำดับการทำงานของตัวดำเนินการในโค้ด)

### 3.6.6 Sequence Diagram UC-06 ดูกระดานสนทนาและอ่านกระทู้ (View Board / Topic)

```mermaid
sequenceDiagram
    autonumber
    actor U as ผู้ใช้งาน
    participant PB as board.js
    participant PT as topic.js
    participant A as api : ApiClient
    participant S as server.js : Express
    participant DB as pool : mysql2 Pool

    Note over U,DB: ดูรายการกระทู้ (board.html)
    U->>PB: เปิด board.html (renderPublicBoard())
    activate PB
    PB->>A: getTopics()
    activate A
    A->>S: fetch GET /api/topics
    activate S
    S->>DB: query("SELECT * FROM topics")
    DB-->>S: rows[] (ไม่ได้ใช้)
    S->>DB: query("SELECT t.*, u.avatar, u.name FROM topics t LEFT JOIN users u ON t.author_username = u.username ORDER BY t.created_at DESC")
    DB-->>S: topics[]
    S-->>A: 200 topics[]
    deactivate S
    A-->>PB: topics[]
    deactivate A
    PB-->>U: แสดงหัวข้อ ผู้ตั้ง จำนวนคำตอบ และยอดเข้าชม
    opt พิมพ์คำค้นในช่องค้นหากระทู้
        U->>PB: คำค้น
        PB->>PB: กรองตาม title หรือชื่อผู้ตั้ง (ที่ browser)
        PB-->>U: แสดงรายการที่กรองแล้ว
    end
    deactivate PB

    Note over U,DB: อ่านกระทู้ (topic.html?id=:id)
    U->>PT: คลิกหัวข้อกระทู้
    activate PT
    PT->>A: getTopicById(id)
    activate A
    A->>S: fetch GET /api/topics/:id
    activate S
    S->>DB: query("SELECT t.*, u.avatar, u.name FROM topics t LEFT JOIN users u ... WHERE t.id = ?")
    DB-->>S: rows[]
    alt rows.length = 0
        S-->>A: 404 {message: "Topic not found"}
    else พบกระทู้
        S->>DB: query("UPDATE topics SET views = views + 1 WHERE id = ?")
        DB-->>S: result
        S-->>A: 200 rows[0] (ค่า views ก่อนบวก)
    end
    deactivate S
    A-->>PT: topic
    deactivate A
    PT->>A: getTopicComments(id)
    activate A
    A->>S: fetch GET /api/topics/:id/comments
    activate S
    S->>DB: query("SELECT c.*, u.avatar, u.name FROM topic_comments c LEFT JOIN users u ... WHERE c.topic_id = ? ORDER BY c.created_at ASC")
    DB-->>S: comments[]
    S-->>A: 200 comments[]
    deactivate S
    A-->>PT: comments[]
    deactivate A
    PT-->>U: แสดงกระทู้และคำตอบ (ฟอร์มตอบและปุ่มแก้ไข/ลบตามสิทธิ์)
    deactivate PT
```

###### ภาพที่ 3.23 Sequence Diagram UC-06 ดูกระดานสนทนาและอ่านกระทู้ (View Board / Topic)

ขั้นที่ 5–6 เป็น query ที่ไม่ได้ใช้ผล ขั้นที่ 21 คืนค่ายอดเข้าชมก่อนบวก และ `board.js` แสดงยอดเข้าชมด้วยคำว่า "likes"

กรณีไม่พบกระทู้ `getTopicById()` ไม่ได้ตรวจ `res.ok` จึงได้ object ข้อผิดพลาดกลับมา และ `topic.js` แสดงหน้าที่มีค่าเป็น undefined แทนข้อความ "Topic not found"

### 3.6.7 Sequence Diagram UC-07 ดูกิจกรรมและรายละเอียดกิจกรรม (View Events)

```mermaid
sequenceDiagram
    autonumber
    actor U as ผู้ใช้งาน
    participant PL as events.js
    participant PD as event.js
    participant AU as auth : AuthManager
    participant A as api : ApiClient
    participant S as server.js : Express
    participant DB as pool : mysql2 Pool

    Note over U,DB: รายการกิจกรรม (events.html)
    U->>PL: เปิด events.html
    activate PL
    PL->>A: getEvents()
    activate A
    A->>S: fetch GET /api/events
    activate S
    S->>DB: query("SELECT e.*, u.username, u.name, u.avatar FROM events e JOIN users u ON e.user_id = u.id ORDER BY e.created_at DESC")
    DB-->>S: events[]
    S-->>A: 200 events[]
    deactivate S
    A-->>PL: events[]
    deactivate A
    PL->>AU: getCurrentUser()
    AU-->>PL: user หรือ null
    PL-->>U: แสดงการ์ดกิจกรรม (ปุ่ม Edit/Delete เมื่อเป็นเจ้าของหรือ admin)
    deactivate PL

    Note over U,DB: รายละเอียดกิจกรรม (event.html?id=:id)
    U->>PD: คลิกการ์ดกิจกรรม
    activate PD
    PD->>A: getEventById(id)
    activate A
    A->>S: fetch GET /api/events/:id
    activate S
    S->>DB: query("SELECT e.*, u.username, COALESCE(u.name, u.username), u.avatar FROM events e JOIN users u ... WHERE e.id = ?")
    DB-->>S: rows[]
    alt rows.length = 0
        S-->>A: 404
        A-->>PD: null
        PD-->>U: "Event not found."
    else พบกิจกรรม
        S-->>A: 200 event
        A-->>PD: event
        PD->>AU: getCurrentUser()
        AU-->>PD: user หรือ null
        PD->>PD: canManage = เจ้าของ หรือ role = admin
        PD-->>U: แสดงโปสเตอร์ ชื่อ วันเวลา สถานที่ รายละเอียด ลิงก์ (และปุ่ม Edit เมื่อ canManage)
    end
    deactivate S
    deactivate A
    deactivate PD
```

###### ภาพที่ 3.24 Sequence Diagram UC-07 ดูกิจกรรมและรายละเอียดกิจกรรม (View Events)

### 3.6.8 Sequence Diagram UC-08 ออกจากระบบ (Logout)

```mermaid
sequenceDiagram
    autonumber
    actor U as สมาชิก
    participant MN as main.js (navbar)
    participant AU as auth : AuthManager
    participant LS as localStorage

    U->>MN: คลิก Logout
    activate MN
    MN->>AU: logout()
    activate AU
    AU->>LS: removeItem("user_token")
    AU->>LS: removeItem("user")
    AU->>LS: removeItem("pc_current_user")
    AU-->>U: window.location.href = "login.html"
    deactivate AU
    deactivate MN
```

###### ภาพที่ 3.25 Sequence Diagram UC-08 ออกจากระบบ (Logout)

การออกจากระบบลบข้อมูลที่ browser เท่านั้น ไม่มีการแจ้ง server เพราะระบบไม่มี session

### 3.6.9 Sequence Diagram UC-09 ดูโปรไฟล์สมาชิก (View Profile)

```mermaid
sequenceDiagram
    autonumber
    actor U as สมาชิก
    participant P as profile.js
    participant AU as auth : AuthManager
    participant A as api : ApiClient
    participant S as server.js : Express
    participant DB as pool : mysql2 Pool

    U->>P: เปิด profile.html[?username=xxx] (renderProfile())
    activate P
    P->>AU: requireAuth()
    alt ยังไม่ได้ล็อกอิน
        AU-->>U: window.location.href = "login.html"
    else ล็อกอินแล้ว
        P->>AU: getCurrentUser()
        AU-->>P: currentUser
        P->>P: targetUsername = ?username หรือ currentUser.username
        P->>A: getUsers()
        activate A
        A->>S: fetch GET /api/users
        activate S
        S->>DB: query("SELECT * FROM users")
        DB-->>S: rows[]
        S-->>A: 200 ผู้ใช้ทุกคน (ตัด password ออก)
        deactivate S
        A-->>P: users[]
        deactivate A
        P->>P: profile = users.find(username = targetUsername)
        alt ไม่พบ
            P-->>U: alert("User not found")
        else พบ
            P->>A: getPhotos(targetUsername)
            activate A
            A->>S: fetch GET /api/photos?username=targetUsername
            activate S
            S->>DB: query(SELECT photos JOIN users WHERE u.username = ? ORDER BY created_at DESC)
            DB-->>S: rows[]
            loop ทุกภาพ
                S->>DB: query("SELECT * FROM comments WHERE photo_id = ?")
                DB-->>S: comments[]
            end
            S-->>A: 200 photos[]
            deactivate S
            A-->>P: photos[]
            deactivate A
            P-->>U: แสดงรูปโปรไฟล์ ชื่อ Bio อุปกรณ์ ช่องทางติดต่อ สถานะ Open for work<br/>แกลเลอรีภาพ และปุ่ม Edit Profile (เจ้าของหรือ admin)
        end
    end
    deactivate P
```

###### ภาพที่ 3.26 Sequence Diagram UC-09 ดูโปรไฟล์สมาชิก (View Profile)

ขั้นที่ 6–11 ดึงข้อมูลผู้ใช้ทุกคน (รวมอีเมล) มากรองที่ browser เพราะไม่มี API ดึงผู้ใช้รายคน

### 3.6.10 Sequence Diagram UC-10 แก้ไขข้อมูลส่วนตัว (Edit Profile)

```mermaid
sequenceDiagram
    autonumber
    actor U as สมาชิก
    participant P as profile.js
    participant AU as auth : AuthManager
    participant A as api : ApiClient
    participant S as server.js : Express
    participant M as upload : multer
    participant FS as uploads/
    participant DB as pool : mysql2 Pool

    U->>P: กด Edit Profile แล้วแก้ Bio, Facebook, Instagram, กล้อง, เลนส์, Open for work, รูปโปรไฟล์ แล้วกด Save Changes
    activate P
    P->>AU: getCurrentUser()
    AU-->>P: user
    P->>P: formData = new FormData()<br/>append(username = user.username, bio, facebook, instagram, camera_gear, lens_gear, is_open_for_work, avatar)
    P->>A: updateUserProfile(currentProfile.username, formData)
    activate A
    A->>S: fetch PUT /api/users/:username (multipart/form-data)
    activate S
    S->>M: upload.single("avatar")
    activate M
    opt มีไฟล์ avatar
        M->>FS: บันทึก avatar-timestamp-random.ext
    end
    M-->>S: req.file, req.body
    deactivate M
    alt ไม่มี req.body.username
        S-->>A: 401 "Login required"
    else มี username
        S->>DB: query("SELECT role, avatar FROM users WHERE username = ?", [requester])
        DB-->>S: users[]
        alt ไม่พบผู้ส่งคำขอ
            S-->>A: 401 "User not found"
        else role ≠ admin และ requester ≠ :username
            S-->>A: 403 "Unauthorized" (ไฟล์ avatar ที่บันทึกแล้วยังค้างอยู่)
        else เจ้าของโปรไฟล์ หรือ admin
            S->>DB: query("UPDATE users SET bio = ?, facebook = ?, instagram = ?, camera_gear = ?, lens_gear = ?, is_open_for_work = ? [, avatar = ?] WHERE username = ?")
            DB-->>S: result
            S-->>A: 200 {success: true, avatar}
        end
    end
    deactivate S
    A-->>P: res
    deactivate A
    alt res.success
        P->>P: closeEditModal() และ renderProfile()
        P-->>U: แสดงข้อมูลใหม่
    else
        P-->>U: alert("Failed: " + res.message)
    end
    deactivate P
```

###### ภาพที่ 3.27 Sequence Diagram UC-10 แก้ไขข้อมูลส่วนตัว (Edit Profile)

multer บันทึกไฟล์ (ขั้นที่ 8–9) **ก่อน** ตรวจสิทธิ์ ถ้าคำขอถูกปฏิเสธ ไฟล์จะค้างอยู่ใน `uploads/` ระบบไม่มีการแก้ชื่อที่แสดงหรือรหัสผ่าน

### 3.6.11 Sequence Diagram UC-11 อัปโหลดภาพถ่าย (Upload Photo)

```mermaid
sequenceDiagram
    autonumber
    actor U as สมาชิก
    participant P as upload.js
    participant AU as auth : AuthManager
    participant A as api : ApiClient
    participant S as server.js : Express
    participant M as upload : multer
    participant FS as uploads/
    participant DB as pool : mysql2 Pool

    U->>P: เปิด upload.html
    activate P
    P->>AU: requireAuth()
    AU-->>P: (ถ้ายังไม่ล็อกอินจะไป login.html)
    U->>P: เลือกไฟล์ (FileReader แสดงตัวอย่าง) กรอก caption, camera, lens แล้วกด Post Photo
    alt ไม่ได้เลือกไฟล์
        P-->>U: alert("Please select a file!")
    else มีไฟล์
        P->>AU: getCurrentUser()
        AU-->>P: user
        P->>P: formData: photo, caption, camera, lens, username
        P->>A: uploadPhotoFile(formData)
        activate A
        A->>S: fetch POST /api/photos (multipart/form-data)
        activate S
        S->>M: upload.single("photo")
        activate M
        M->>FS: บันทึก photo-timestamp-random.ext (ไม่ตรวจชนิดและขนาดไฟล์)
        M-->>S: req.file
        deactivate M
        alt ไม่มี req.file
            S-->>A: 400 "No file"
        else มีไฟล์
            S->>DB: query("SELECT id FROM users WHERE username = ?")
            DB-->>S: users[]
            alt ไม่พบผู้ใช้
                S-->>A: 401 "User not found"
            else พบผู้ใช้
                S->>DB: query("INSERT INTO photos (user_id, url, caption, camera, lens) VALUES (?, '/uploads/filename', ?, ?, ?)")
                DB-->>S: result
                S-->>A: 200 {success: true, message: "Uploaded"}
            end
        end
        deactivate S
        A-->>P: res
        deactivate A
        alt res.success
            P-->>U: window.location.href = "index.html"
        else
            P-->>U: alert("Failed: " + res.message)
        end
    end
    deactivate P
```

###### ภาพที่ 3.28 Sequence Diagram UC-11 อัปโหลดภาพถ่าย (Upload Photo)

### 3.6.12 Sequence Diagram UC-12 แก้ไข/ลบภาพถ่ายของตนเอง (Manage Own Photos)

```mermaid
sequenceDiagram
    autonumber
    actor U as สมาชิก (เจ้าของภาพ)
    participant P as feed.js / history.js
    participant AU as auth : AuthManager
    participant A as api : ApiClient
    participant S as server.js : Express
    participant DB as pool : mysql2 Pool
    participant FS as fs / uploads/

    Note over U,FS: แก้ไขคำบรรยาย (ปุ่ม Edit ใน feed.js หรือ history.js)
    U->>P: กด Edit แล้วกรอก caption ใหม่ใน prompt()
    activate P
    alt ยกเลิก ค่าว่าง หรือไม่เปลี่ยน
        P-->>U: (ไม่ทำอะไร)
    else caption ใหม่
        P->>AU: getCurrentUser()
        AU-->>P: user
        P->>A: updatePhoto(id, newCaption, user.username)
        activate A
        A->>S: fetch PUT /api/photos/:id {username, caption}
        activate S
        S->>DB: query("SELECT user_id FROM photos WHERE id = ?")
        DB-->>S: photos[]
        S->>DB: query("SELECT id, role FROM users WHERE username = ?")
        DB-->>S: users[]
        S->>S: ตรวจ: พบภาพ / พบผู้ใช้ / role = admin หรือ user.id = photo.user_id
        alt ไม่ผ่าน
            S-->>A: 404 / 401 / 403
        else ผ่าน
            S->>DB: query("UPDATE photos SET caption = ? WHERE id = ?")
            DB-->>S: result
            S-->>A: 200 {success: true}
        end
        deactivate S
        A-->>P: res
        deactivate A
        P-->>U: renderFeed() / renderHistory() หรือ alert("Failed: ...")
    end
    deactivate P

    Note over U,FS: ลบภาพ (ปุ่ม Delete ใน history.js)
    U->>P: กด Delete และยืนยัน confirm()
    activate P
    P->>A: deletePhoto(id, user.username)
    activate A
    A->>S: fetch DELETE /api/photos/:id {username}
    activate S
    S->>DB: query("SELECT user_id, url FROM photos WHERE id = ?")
    DB-->>S: photos[]
    S->>DB: query("SELECT id, role, username FROM users WHERE username = ?")
    DB-->>S: users[]
    S->>S: ตรวจ: พบภาพ / พบผู้ใช้ / role = admin หรือเป็นเจ้าของ
    alt ไม่ผ่าน
        S-->>A: 404 / 401 / 403
    else ผ่าน
        S->>DB: query("DELETE FROM photos WHERE id = ?")
        DB-->>S: result (comments และ photo_likes ถูกลบตามด้วย ON DELETE CASCADE)
        S->>FS: fs.unlink(path ของไฟล์ภาพ) (ไม่รอผล)
        S-->>A: 200 {success: true}
    end
    deactivate S
    A-->>P: res
    deactivate A
    P-->>U: renderHistory() หรือ alert("Failed: ...")
    deactivate P
```

###### ภาพที่ 3.29 Sequence Diagram UC-12 แก้ไข/ลบภาพถ่ายของตนเอง (Manage Own Photos)

สมาชิกทั่วไปลบภาพของตนเองได้จากหน้า History เท่านั้น (ปุ่ม Delete ในหน้า Feed แสดงเฉพาะ admin ซึ่งอยู่ใน UC-21) ฟังก์ชัน `enableEditMode()` ใน `photo.js` ไม่ถูกเรียกใช้

### 3.6.13 Sequence Diagram UC-13 กดถูกใจ/ยกเลิกถูกใจ (Like / Unlike)

```mermaid
sequenceDiagram
    autonumber
    actor U as สมาชิก
    participant PF as feed.js
    participant PP as photo.js
    participant AU as auth : AuthManager
    participant A as api : ApiClient
    participant S as server.js : Express
    participant DB as pool : mysql2 Pool

    Note over U,DB: กดถูกใจในหน้า Feed
    U->>PF: คลิกปุ่ม Like (toggleLike(photoId))
    activate PF
    PF->>AU: getCurrentUser()
    AU-->>PF: user หรือ null
    alt user = null
        PF-->>U: alert("Please login to like photos!")
    else ล็อกอินแล้ว
        PF->>A: likePhoto(photoId, user.username)
        activate A
        A->>S: fetch POST /api/photos/:id/like {username}
        activate S
        S->>DB: query("SELECT id FROM photo_likes WHERE photo_id = ? AND username = ?")
        DB-->>S: likes[]
        alt likes.length > 0 (เคยกดแล้ว)
            S->>DB: query("DELETE FROM photo_likes WHERE photo_id = ? AND username = ?")
            DB-->>S: result
            S->>DB: query("UPDATE photos SET likes = GREATEST(likes - 1, 0) WHERE id = ?")
            DB-->>S: result
        else ยังไม่เคยกด
            S->>DB: query("INSERT INTO photo_likes (photo_id, username) VALUES (?, ?)")
            DB-->>S: result
            S->>DB: query("UPDATE photos SET likes = likes + 1 WHERE id = ?")
            DB-->>S: result
        end
        S->>DB: query("SELECT likes FROM photos WHERE id = ?")
        DB-->>S: rows[]
        S-->>A: 200 {success: true, likes, liked}
        deactivate S
        A-->>PF: result
        deactivate A
        PF-->>U: อัปเดตตัวเลข like-count และสีปุ่ม (btn-primary เมื่อ liked)
    end
    deactivate PF

    Note over U,DB: กดถูกใจในหน้ารายละเอียดภาพ (บั๊ก: ไม่ได้ส่ง username)
    U->>PP: คลิกปุ่ม Like (toggleLike(id))
    activate PP
    PP->>AU: isAuthenticated()
    AU-->>PP: true
    PP->>A: likePhoto(id) (ไม่ได้ส่ง username)
    activate A
    A->>S: fetch POST /api/photos/:id/like {} (username เป็น undefined)
    activate S
    S-->>A: 401 {success: false, message: "Login required"}
    deactivate S
    A-->>PP: result
    deactivate A
    PP-->>U: ยอดถูกใจไม่เปลี่ยน (ไม่มีข้อความแจ้ง)
    deactivate PP
```

###### ภาพที่ 3.30 Sequence Diagram UC-13 กดถูกใจ/ยกเลิกถูกใจ (Like / Unlike)

ขั้นที่ 9–12 หรือ 13–16 เป็น 2 query ที่ไม่ได้อยู่ใน transaction ขั้นที่ 25 เป็นบั๊ก: `photo.js` เรียก `api.likePhoto(id)` โดยไม่ส่ง `username` การกดถูกใจในหน้ารายละเอียดภาพจึงไม่ทำงาน (TC-23 ในบทที่ 5 ต้องทดสอบใหม่)

### 3.6.14 Sequence Diagram UC-14 แสดงและจัดการความคิดเห็นในภาพ (Photo Comments)

```mermaid
sequenceDiagram
    autonumber
    actor U as สมาชิก
    participant P as photo.js
    participant AU as auth : AuthManager
    participant A as api : ApiClient
    participant S as server.js : Express
    participant DB as pool : mysql2 Pool

    Note over U,DB: แสดงความคิดเห็น หรือตอบกลับ (ฟอร์มแสดงเฉพาะผู้ที่ล็อกอิน)
    opt กด Reply ที่ความคิดเห็นเดิม
        U->>P: replyToProxy(commentId, username)
        P->>P: replyingToId = commentId และแสดง "Replying to @username"
    end
    U->>P: พิมพ์ข้อความแล้วกด Post Comment (handleCommentSubmit)
    activate P
    alt text.trim() ว่าง
        P-->>U: (ไม่ส่งข้อมูล)
    else มีข้อความ
        P->>AU: getCurrentUser()
        AU-->>P: user
        P->>A: addComment(photoId, text, user.username, replyingToId)
        activate A
        A->>S: fetch POST /api/photos/:id/comments {text, user, parentId}
        activate S
        S->>DB: query("INSERT INTO comments (photo_id, username, text, parent_id) VALUES (?, ?, ?, ?)")
        DB-->>S: result
        S-->>A: 200 {success: true}
        deactivate S
        A-->>P: res
        deactivate A
        P->>P: cancelReply() และ renderPhotoDetails() (โหลดภาพและความคิดเห็นใหม่ตาม UC-04)
        P-->>U: แสดงความคิดเห็นใหม่แบบซ้อน
    end
    deactivate P

    Note over U,DB: แก้ไข หรือลบความคิดเห็น (ปุ่มแสดงเมื่อเป็นเจ้าของหรือ admin)
    U->>P: editCommentProxy (prompt) หรือ deleteCommentProxy (confirm)
    activate P
    P->>A: updateComment(id, newText, username) หรือ deleteComment(id, username)
    activate A
    A->>S: fetch PUT หรือ DELETE /api/comments/:id {username[, text]}
    activate S
    S->>DB: query("SELECT username FROM comments WHERE id = ?")
    DB-->>S: comments[]
    S->>DB: query("SELECT role FROM users WHERE username = ?")
    DB-->>S: users[]
    alt ไม่พบความคิดเห็น / ไม่พบผู้ใช้ / ไม่ใช่เจ้าของและไม่ใช่ admin
        S-->>A: 404 / 401 / 403
    else ผ่าน
        S->>DB: query("UPDATE comments SET text = ? WHERE id = ?") หรือ query("DELETE FROM comments WHERE id = ?")
        DB-->>S: result
        S-->>A: 200 {success: true}
    end
    deactivate S
    A-->>P: res
    deactivate A
    P-->>U: renderPhotoDetails() หรือ alert("Failed: ...")
    deactivate P
```

###### ภาพที่ 3.31 Sequence Diagram UC-14 แสดงและจัดการความคิดเห็นในภาพ (Photo Comments)

server ไม่ได้ตรวจว่าผู้ส่งล็อกอินอยู่หรือข้อความว่าง (ขั้นที่ 9) และเมื่อลบความคิดเห็นหลัก คำตอบที่มี `parent_id` ชี้มายังค้างอยู่ เพราะไม่มี Foreign Key

### 3.6.15 Sequence Diagram UC-15 ตั้งและจัดการกระทู้ (Manage Topics)

```mermaid
sequenceDiagram
    autonumber
    actor U as สมาชิก
    participant P as board.js / topic.js / history.js
    participant AU as auth : AuthManager
    participant A as api : ApiClient
    participant S as server.js : Express
    participant DB as pool : mysql2 Pool

    Note over U,DB: ตั้งกระทู้ (board.js → createTopicUI())
    U->>P: กด + Create Topic
    activate P
    P->>AU: getCurrentUser()
    AU-->>P: user หรือ null
    alt user = null
        P-->>U: alert("Please login to create a topic.") แล้วไป login.html
    else ล็อกอินแล้ว
        U->>P: กรอกหัวข้อใน prompt("Enter Topic Title:")
        alt ยกเลิกหรือค่าว่าง
            P-->>U: (ไม่ทำอะไร)
        else มีหัวข้อ
            P->>A: createTopic(title, "General", user.username)
            activate A
            A->>S: fetch POST /api/topics {title, category, username}
            activate S
            S->>DB: query("INSERT INTO topics (title, author_username, category) VALUES (?, ?, ?)")
            DB-->>S: result
            S-->>A: 200 {success: true}
            deactivate S
            A-->>P: res
            deactivate A
            P-->>U: renderPublicBoard() แสดงกระทู้ใหม่
        end
    end
    deactivate P

    Note over U,DB: แก้ไขหัวข้อ (board.js / topic.js / history.js) หรือลบกระทู้ (board.js / history.js)
    U->>P: กด Edit (prompt) หรือ Delete (confirm)
    activate P
    P->>A: updateTopic(id, newTitle, username) หรือ deleteTopic(id, username)
    activate A
    A->>S: fetch PUT หรือ DELETE /api/topics/:id {username[, title]}
    activate S
    S->>DB: query("SELECT author_username FROM topics WHERE id = ?")
    DB-->>S: topics[]
    S->>DB: query("SELECT role FROM users WHERE username = ?")
    DB-->>S: users[]
    alt ไม่พบกระทู้ / ไม่พบผู้ใช้ / ไม่ใช่ผู้ตั้งและไม่ใช่ admin
        S-->>A: 404 / 401 / 403
    else ผ่าน
        S->>DB: query("UPDATE topics SET title = ? WHERE id = ?") หรือ query("DELETE FROM topics WHERE id = ?")
        DB-->>S: result (เมื่อลบ topic_comments ถูกลบตามด้วย CASCADE)
        S-->>A: 200 {success: true}
    end
    deactivate S
    A-->>P: res
    deactivate A
    P-->>U: โหลดรายการใหม่ หรือ alert("Failed: ...")
    deactivate P
```

###### ภาพที่ 3.32 Sequence Diagram UC-15 ตั้งและจัดการกระทู้ (Manage Topics)

### 3.6.16 Sequence Diagram UC-16 ตอบและจัดการคำตอบในกระทู้ (Topic Replies)

```mermaid
sequenceDiagram
    autonumber
    actor U as สมาชิก
    participant P as topic.js
    participant AU as auth : AuthManager
    participant A as api : ApiClient
    participant S as server.js : Express
    participant DB as pool : mysql2 Pool

    Note over U,DB: ตอบกระทู้
    U->>P: พิมพ์คำตอบแล้วกด Post
    activate P
    P->>AU: getCurrentUser()
    AU-->>P: user หรือ null
    alt user = null
        P-->>U: alert("Please login to comment.") แล้วไป login.html
    else ล็อกอินแล้ว
        P->>A: addTopicComment(topicId, text, user.username)
        activate A
        A->>S: fetch POST /api/topics/:id/comments {text, username}
        activate S
        S->>DB: query("INSERT INTO topic_comments (topic_id, username, text) VALUES (?, ?, ?)")
        DB-->>S: result
        S->>DB: query("UPDATE topics SET replies = replies + 1 WHERE id = ?")
        DB-->>S: result
        S-->>A: 200 {success: true}
        deactivate S
        A-->>P: res
        deactivate A
        P-->>U: โหลดคำตอบใหม่ (getTopicComments ตาม UC-06)
    end
    deactivate P

    Note over U,DB: แก้ไข หรือลบคำตอบ (ปุ่มแสดงเมื่อเป็นเจ้าของหรือ admin)
    U->>P: กด Edit (prompt) หรือ Delete (confirm)
    activate P
    P->>A: updateTopicComment(id, newText, username) หรือ deleteTopicComment(id, username)
    activate A
    A->>S: fetch PUT หรือ DELETE /api/topic-comments/:id {username[, text]}
    activate S
    S->>DB: query("SELECT username, topic_id FROM topic_comments WHERE id = ?")
    DB-->>S: comments[]
    S->>DB: query("SELECT role FROM users WHERE username = ?")
    DB-->>S: users[]
    alt ไม่พบคำตอบ / ไม่พบผู้ใช้ / ไม่ใช่เจ้าของและไม่ใช่ admin
        S-->>A: 404 / 401 / 403
    else แก้ไข
        S->>DB: query("UPDATE topic_comments SET text = ? WHERE id = ?")
        DB-->>S: result
        S-->>A: 200 {success: true}
    else ลบ
        S->>DB: query("DELETE FROM topic_comments WHERE id = ?")
        DB-->>S: result
        S->>DB: query("UPDATE topics SET replies = GREATEST(replies - 1, 0) WHERE id = ?")
        DB-->>S: result
        S-->>A: 200 {success: true}
    end
    deactivate S
    A-->>P: res
    deactivate A
    P-->>U: โหลดคำตอบใหม่ หรือ alert("Failed: ...")
    deactivate P
```

###### ภาพที่ 3.33 Sequence Diagram UC-16 ตอบและจัดการคำตอบในกระทู้ (Topic Replies)

### 3.6.17 Sequence Diagram UC-17 สร้างและจัดการกิจกรรม (Manage Events)

```mermaid
sequenceDiagram
    autonumber
    actor U as สมาชิก
    participant PC as create-event.js
    participant PL as events.js
    participant AU as auth : AuthManager
    participant A as api : ApiClient
    participant S as server.js : Express
    participant M as upload : multer
    participant DB as pool : mysql2 Pool
    participant FS as fs / uploads/

    Note over U,FS: สร้างกิจกรรมใหม่ (create-event.html)
    U->>PC: เปิด create-event.html
    activate PC
    PC->>AU: requireAuth()
    AU-->>PC: (ถ้ายังไม่ล็อกอินจะไป login.html)
    U->>PC: กรอก title, description, event_date, location, link_url, เลือกโปสเตอร์ (required) แล้วกดยืนยัน
    PC->>PC: formData = new FormData(form) และ append("username")
    PC->>A: createEvent(formData)
    activate A
    A->>S: fetch POST /api/events (multipart/form-data)
    activate S
    S->>M: upload.single("image")
    activate M
    M->>FS: บันทึก image-timestamp-random.ext
    M-->>S: req.file
    deactivate M
    alt ไม่มี req.file
        S-->>A: 400 "Event poster required"
    else มีโปสเตอร์
        S->>DB: query("SELECT id FROM users WHERE username = ?")
        DB-->>S: users[]
        alt ไม่พบผู้ใช้
            S-->>A: 401 "User not found"
        else พบผู้ใช้
            S->>DB: query("INSERT INTO events (user_id, title, description, event_date, location, image_url, link_url) VALUES (...)")
            DB-->>S: result
            S-->>A: 200 "Event created"
        end
    end
    deactivate S
    A-->>PC: res
    deactivate A
    PC-->>U: ไป events.html หรือ alert("Failed: ...")
    deactivate PC

    Note over U,FS: แก้ไขกิจกรรม (create-event.html?id=:id)
    U->>PC: กด Edit Event
    activate PC
    PC->>A: getEventById(id)
    A-->>PC: event (เติมค่าลงฟอร์ม โปสเตอร์ไม่บังคับ)
    U->>PC: แก้ข้อมูล [เลือกโปสเตอร์ใหม่] แล้วกดยืนยัน
    PC->>A: updateEvent(id, formData)
    activate A
    A->>S: fetch PUT /api/events/:id (multipart/form-data)
    activate S
    S->>M: upload.single("image")
    activate M
    opt มีโปสเตอร์ใหม่
        M->>FS: บันทึกไฟล์ใหม่ (ไฟล์เก่าไม่ถูกลบ)
    end
    M-->>S: req.file
    deactivate M
    S->>DB: query("SELECT user_id, image_url FROM events WHERE id = ?")
    DB-->>S: events[]
    S->>DB: query("SELECT id, role FROM users WHERE username = ?")
    DB-->>S: users[]
    alt ไม่พบกิจกรรม / ไม่พบผู้ใช้ / ไม่ใช่เจ้าของและไม่ใช่ admin
        S-->>A: 404 / 401 / 403
    else ผ่าน
        S->>DB: query("UPDATE events SET title = ?, description = ?, event_date = ?, location = ?, link_url = ?, image_url = ? WHERE id = ?")
        DB-->>S: result
        S-->>A: 200 "Event updated"
    end
    deactivate S
    A-->>PC: res
    deactivate A
    PC-->>U: ไป events.html หรือ alert("Failed: ...")
    deactivate PC

    Note over U,FS: ลบกิจกรรม (ปุ่ม Delete ในหน้ารายการ events.js)
    U->>PL: กด Delete และยืนยัน confirm()
    activate PL
    PL->>A: deleteEvent(id, user.username)
    activate A
    A->>S: fetch DELETE /api/events/:id {username}
    activate S
    S->>DB: query("SELECT user_id, image_url FROM events WHERE id = ?")
    DB-->>S: events[]
    S->>DB: query("SELECT id, role FROM users WHERE username = ?")
    DB-->>S: users[]
    alt ไม่พบกิจกรรม / ไม่พบผู้ใช้ / ไม่ใช่เจ้าของและไม่ใช่ admin
        S-->>A: 404 / 401 / 403
    else ผ่าน
        S->>DB: query("DELETE FROM events WHERE id = ?")
        DB-->>S: result
        S->>FS: fs.unlink(path ของโปสเตอร์)
        S-->>A: 200 "Event deleted"
    end
    deactivate S
    A-->>PL: res
    deactivate A
    PL-->>U: โหลดรายการใหม่ หรือ alert("Failed: ...")
    deactivate PL
```

###### ภาพที่ 3.34 Sequence Diagram UC-17 สร้างและจัดการกิจกรรม (Manage Events)

server ไม่ได้ตรวจว่าวันจัดกิจกรรมเป็นอดีตหรือไม่ และเมื่อแก้ไขโดยเปลี่ยนโปสเตอร์ ไฟล์เก่าไม่ถูกลบ

### 3.6.18 Sequence Diagram UC-18 ดูประวัติผลงานของตนเอง (View History)

```mermaid
sequenceDiagram
    autonumber
    actor U as สมาชิก
    participant P as history.js
    participant AU as auth : AuthManager
    participant A as api : ApiClient
    participant S as server.js : Express
    participant DB as pool : mysql2 Pool

    U->>P: เปิด history.html (renderHistory())
    activate P
    P->>AU: getCurrentUser()
    AU-->>P: user หรือ null
    alt user = null
        P-->>U: "Please login to view your history."
    else ล็อกอินแล้ว
        par Promise.all
            P->>A: getTopics(user.username)
            A->>S: fetch GET /api/topics?username=
            S->>DB: query(SELECT topics LEFT JOIN users WHERE t.author_username = ? ORDER BY created_at DESC)
            DB-->>S: topics[]
            S-->>A: 200 topics[]
            A-->>P: topics[]
        and
            P->>A: getPhotos(user.username)
            A->>S: fetch GET /api/photos?username=
            S->>DB: query(SELECT photos JOIN users WHERE u.username = ?) และ query comments ทีละภาพ
            DB-->>S: photos[]
            S-->>A: 200 photos[]
            A-->>P: photos[]
        end
        P->>P: แปลงเป็นรายการเดียวกัน (type = Topic หรือ Photo)<br/>และเรียงตาม createdAt จากใหม่ไปเก่า
        alt ไม่มีรายการ
            P-->>U: แสดงข้อความว่ายังไม่มีผลงาน
        else มีรายการ
            P-->>U: ตารางผลงาน (ประเภท, หัวข้อ/คำบรรยาย, สถิติ, ปุ่ม Edit/Delete ไปยัง UC-12 และ UC-15)
        end
    end
    deactivate P
```

###### ภาพที่ 3.35 Sequence Diagram UC-18 ดูประวัติผลงานของตนเอง (View History)

### 3.6.19 Sequence Diagram UC-19 ดูแดชบอร์ดผู้ดูแลระบบ (Admin Dashboard)

```mermaid
sequenceDiagram
    autonumber
    actor U as ผู้ดูแลระบบ
    participant P as admin.js
    participant AU as auth : AuthManager
    participant A as api : ApiClient
    participant S as server.js : Express
    participant DB as pool : mysql2 Pool

    U->>P: เปิด admin-dashboard.html
    activate P
    P->>AU: requireAuth() และ getCurrentUser()
    AU-->>P: currentUser
    alt currentUser.role ≠ "admin" (ตรวจที่ browser เท่านั้น)
        P-->>U: alert("Access Denied. Admins only.") แล้วไป index.html
    else role = admin
        par Promise.all
            P->>A: getAdminStats()
            A->>S: fetch GET /api/admin/stats (ไม่มีการตรวจสิทธิ์ที่ server)
            S->>DB: query("SELECT COUNT(*) FROM users") และ photos และ topics
            DB-->>S: จำนวน 3 ค่า
            S-->>A: 200 {userCount, photoCount, topicCount}
            A-->>P: stats
        and
            P->>A: getUsers()
            A->>S: fetch GET /api/users (ไม่มีการตรวจสิทธิ์ที่ server)
            S->>DB: query("SELECT * FROM users")
            DB-->>S: rows[]
            S-->>A: 200 users[] (ตัด password ออก)
            A-->>P: users[]
        end
        P->>P: แสดงการ์ดสถิติ 3 ใบ และตารางผู้ใช้<br/>ปุ่ม Make/Revoke Admin และ Delete: เฉพาะเมื่อ currentUser = SUPERB_ADMIN<br/>ปุ่ม Ban/Unban: ทุกคนยกเว้น SUPERB_ADMIN และตนเอง
        P-->>U: แดชบอร์ด
    end
    deactivate P
```

###### ภาพที่ 3.36 Sequence Diagram UC-19 ดูแดชบอร์ดผู้ดูแลระบบ (Admin Dashboard)

### 3.6.20 Sequence Diagram UC-20 ระงับ/ยกเลิกระงับผู้ใช้ (Ban / Unban)

```mermaid
sequenceDiagram
    autonumber
    actor U as ผู้ดูแลระบบ
    participant P as admin.js
    participant A as api : ApiClient
    participant S as server.js : Express
    participant DB as pool : mysql2 Pool

    U->>P: กด Ban หรือ Unban ที่แถวผู้ใช้ และยืนยัน confirm()
    activate P
    P->>A: banUser(username, currentUser.username)
    activate A
    A->>S: fetch PUT /api/users/:username/ban {requesterUsername}
    activate S
    S->>DB: query("SELECT role FROM users WHERE username = ?", [requesterUsername])
    DB-->>S: admins[]
    alt ไม่พบผู้ส่ง หรือ role ≠ admin
        S-->>A: 403 "Unauthorized"
    else :username = SUPERB_ADMIN
        S-->>A: 403 "Cannot ban Superb Admin."
    else ผ่าน
        S->>DB: query("SELECT is_banned FROM users WHERE username = ?", [target])
        DB-->>S: users[]
        alt ไม่พบผู้ใช้เป้าหมาย
            S-->>A: 404 "User not found"
        else พบ
            S->>S: newStatus = !is_banned
            S->>DB: query("UPDATE users SET is_banned = ? WHERE username = ?")
            DB-->>S: result
            S-->>A: 200 {message: "User banned" หรือ "User unbanned", is_banned}
        end
    end
    deactivate S
    A-->>P: res
    deactivate A
    P-->>U: โหลดแดชบอร์ดใหม่ หรือ alert("Failed: ...")
    deactivate P
```

###### ภาพที่ 3.37 Sequence Diagram UC-20 ระงับ/ยกเลิกระงับผู้ใช้ (Ban / Unban)

ค่า `is_banned` ถูกตรวจเฉพาะตอนเข้าสู่ระบบ (UC-02) ผู้ใช้ที่ล็อกอินค้างอยู่จึงยังใช้งานต่อได้หลังถูกระงับ

### 3.6.21 Sequence Diagram UC-21 ดูแลเนื้อหาของผู้อื่น (Moderate Content)

```mermaid
sequenceDiagram
    autonumber
    actor U as ผู้ดูแลระบบ
    participant P as feed.js / photo.js / board.js / topic.js / events.js
    participant AU as auth : AuthManager
    participant A as api : ApiClient
    participant S as server.js : Express
    participant DB as pool : mysql2 Pool
    participant FS as fs / uploads/

    U->>P: เปิดหน้าที่มีเนื้อหาของผู้อื่น
    activate P
    P->>AU: getCurrentUser()
    AU-->>P: user (role = admin)
    P-->>U: แสดงปุ่ม Edit/Delete บนเนื้อหาทุกชิ้น (feed.js มีปุ่ม "Delete (Admin)")
    U->>P: กด Edit หรือ Delete และยืนยัน
    P->>A: เรียก method แก้ไข/ลบตามชนิดเนื้อหา พร้อม username ของ admin
    activate A
    alt ภาพถ่าย
        A->>S: fetch PUT หรือ DELETE /api/photos/:id
    else ความคิดเห็นในภาพ
        A->>S: fetch PUT หรือ DELETE /api/comments/:id
    else กระทู้
        A->>S: fetch PUT หรือ DELETE /api/topics/:id
    else คำตอบในกระทู้
        A->>S: fetch PUT หรือ DELETE /api/topic-comments/:id
    else กิจกรรม
        A->>S: fetch PUT หรือ DELETE /api/events/:id
    end
    activate S
    S->>DB: query(SELECT เจ้าของเนื้อหา WHERE id = ?)
    DB-->>S: owner
    S->>DB: query("SELECT role FROM users WHERE username = ?")
    DB-->>S: role = admin
    S->>S: role = admin จึงผ่านการตรวจเจ้าของ
    S->>DB: query(UPDATE หรือ DELETE เนื้อหา)
    DB-->>S: result
    opt ลบภาพถ่ายหรือกิจกรรม
        S->>FS: fs.unlink(ไฟล์ภาพหรือโปสเตอร์)
    end
    S-->>A: 200 {success: true}
    deactivate S
    A-->>P: res
    deactivate A
    P-->>U: โหลดหน้าใหม่
    deactivate P
```

###### ภาพที่ 3.38 Sequence Diagram UC-21 ดูแลเนื้อหาของผู้อื่น (Moderate Content)

ระบบไม่มี API แยกสำหรับผู้ดูแลระบบ แต่ใช้ API ของ UC-12, 14, 15, 16 และ 17 ซึ่งให้ผ่านเมื่อ `role = 'admin'` (รายละเอียดการตรวจแต่ละ API ดูภาพที่ 3.29, 3.31, 3.32, 3.33 และ 3.34)

### 3.6.22 Sequence Diagram UC-22 เปลี่ยนบทบาทผู้ใช้ (Change Role)

```mermaid
sequenceDiagram
    autonumber
    actor U as ผู้ดูแลระบบสูงสุด
    participant P as admin.js
    participant A as api : ApiClient
    participant S as server.js : Express
    participant DB as pool : mysql2 Pool

    U->>P: กด Make Admin หรือ Revoke Admin และยืนยัน confirm()
    activate P
    P->>P: toggleRole(): newRole = admin ↔ user
    P->>A: updateUserRole(username, newRole, currentUser.username)
    activate A
    A->>S: fetch PUT /api/users/:username/role {role, requesterUsername}
    activate S
    alt ไม่มี requesterUsername หรือ role
        S-->>A: 400 "Missing parameters"
    else requesterUsername ≠ SUPERB_ADMIN (ค่าคงที่ในโค้ด)
        S-->>A: 403 "Only Superb Admin can change roles."
    else ตรงกับ SUPERB_ADMIN
        S->>DB: query("SELECT role FROM users WHERE username = ?", [requesterUsername])
        DB-->>S: admins[]
        alt role ≠ admin
            S-->>A: 403 "Unauthorized: Admins only"
        else ผ่าน
            S->>DB: query("UPDATE users SET role = ? WHERE username = ?")
            DB-->>S: result
            S-->>A: 200 "User promoted to role"
        end
    end
    deactivate S
    A-->>P: res
    deactivate A
    P-->>U: โหลดแดชบอร์ดใหม่ หรือ alert("Failed: ...")
    deactivate P
```

###### ภาพที่ 3.39 Sequence Diagram UC-22 เปลี่ยนบทบาทผู้ใช้ (Change Role)

server ไม่ได้ตรวจว่าบัญชีเป้าหมายเป็น Super Admin เอง (ป้องกันแค่ที่ UI ซึ่งไม่แสดงปุ่มที่แถวของตนเอง)

### 3.6.23 Sequence Diagram UC-23 ลบบัญชีผู้ใช้ (Delete User)

```mermaid
sequenceDiagram
    autonumber
    actor U as ผู้ดูแลระบบสูงสุด
    participant P as admin.js
    participant A as api : ApiClient
    participant S as server.js : Express
    participant DB as pool : mysql2 Pool

    U->>P: กด Delete ที่แถวผู้ใช้ และยืนยัน confirm("PERMANENTLY DELETE ...")
    activate P
    P->>A: deleteUser(username, currentUser.username)
    activate A
    A->>S: fetch DELETE /api/users/:username {requesterUsername}
    activate S
    alt ไม่มี requesterUsername
        S-->>A: 400 "Missing parameters"
    else requesterUsername ≠ SUPERB_ADMIN
        S-->>A: 403 "Only Superb Admin can delete users."
    else :username = SUPERB_ADMIN
        S-->>A: 400 "Cannot delete yourself."
    else ผ่าน
        S->>DB: query("DELETE FROM users WHERE username = ?")
        alt ผู้ใช้มีภาพถ่าย (photos.user_id ไม่มี ON DELETE CASCADE)
            DB-->>S: Error ER_ROW_IS_REFERENCED
            S-->>A: 500 {message: error}
        else affectedRows = 0
            DB-->>S: result
            S-->>A: 404 "User not found"
        else ลบสำเร็จ
            DB-->>S: result (events ถูกลบตามด้วย CASCADE)
            S-->>A: 200 "User deleted"
        end
    end
    deactivate S
    A-->>P: res
    deactivate A
    P-->>U: alert("User deleted successfully.") และโหลดใหม่ หรือ alert("Failed: ...")
    deactivate P
```

###### ภาพที่ 3.40 Sequence Diagram UC-23 ลบบัญชีผู้ใช้ (Delete User)

ถ้าผู้ใช้มีภาพถ่ายอยู่ การลบจะล้มเหลว (ขั้นที่ 10–11) เมื่อลบสำเร็จ ความคิดเห็น การกดถูกใจ กระทู้ และคำตอบที่อ้างด้วย username จะยังค้างอยู่ในฐานข้อมูล

---

## 3.7 Data model / Entity model (ER Diagram)

ER Diagram นี้เป็น **Physical Data Model** ที่ได้จาก `scripts/database.sql` (และ migration ใน `server.js` ฟังก์ชัน `initDB()`) ใช้สัญลักษณ์แบบ Crow's Foot

##### ตารางที่ 3.32 สัญลักษณ์ของ ER Diagram

| สัญลักษณ์ | ไวยากรณ์ Mermaid | ความหมาย |
|---|---|---|
| Entity | `ชื่อตาราง { ... }` | ตารางในฐานข้อมูล พร้อมคอลัมน์ ชนิดข้อมูล และคีย์ |
| PK / FK / UK | ระบุหลังชื่อคอลัมน์ | Primary Key / Foreign Key / Unique Key |
| `NN` ในคำอธิบายคอลัมน์ | `"NN ..."` | คอลัมน์นี้เป็น NOT NULL |
| ศูนย์หรือหนึ่ง | `\|o` | ฝั่งนี้มีได้ 0 หรือ 1 รายการ |
| ศูนย์หรือหลาย | `o{` | ฝั่งนี้มีได้ 0 ถึงหลายรายการ |
| เส้นทึบ | `--` | มี Foreign Key จริงในฐานข้อมูล |
| เส้นประ | `..` | ความสัมพันธ์เชิงตรรกะ เชื่อมด้วย username และไม่มี Foreign Key |

```mermaid
erDiagram
    users {
        int id PK "NN AUTO_INCREMENT"
        varchar username UK "NN VARCHAR(50)"
        varchar password "NN VARCHAR(255) เก็บแบบข้อความธรรมดา"
        varchar name "NN VARCHAR(100)"
        enum role "ENUM user, admin DEFAULT user"
        varchar avatar "VARCHAR(255)"
        varchar email "VARCHAR(255)"
        varchar google_id "VARCHAR(255)"
        text bio
        varchar facebook "VARCHAR(255)"
        varchar instagram "VARCHAR(255)"
        varchar camera_gear "VARCHAR(255)"
        varchar lens_gear "VARCHAR(255)"
        boolean is_open_for_work "DEFAULT FALSE"
        boolean is_banned "DEFAULT FALSE"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
    }

    photos {
        int id PK "NN AUTO_INCREMENT"
        int user_id FK "REFERENCES users(id) ไม่มี CASCADE"
        varchar url "NN VARCHAR(255)"
        text caption
        int likes "DEFAULT 0"
        varchar camera "VARCHAR(255)"
        varchar lens "VARCHAR(255)"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
    }

    comments {
        int id PK "NN AUTO_INCREMENT"
        int photo_id FK "REFERENCES photos(id) ON DELETE CASCADE"
        varchar username "VARCHAR(50) อ้าง users.username (ไม่มี FK)"
        text text
        int parent_id "อ้าง comments.id สำหรับตอบกลับ (ไม่มี FK)"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
    }

    photo_likes {
        int id PK "NN AUTO_INCREMENT"
        int photo_id FK,UK "REFERENCES photos(id) ON DELETE CASCADE"
        varchar username UK "VARCHAR(50) อ้าง users.username (ไม่มี FK)"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
    }

    topics {
        int id PK "NN AUTO_INCREMENT"
        varchar title "NN VARCHAR(255)"
        varchar author_username "VARCHAR(50) อ้าง users.username (ไม่มี FK)"
        varchar category "VARCHAR(50) ระบบกำหนด General"
        int views "DEFAULT 0"
        int replies "DEFAULT 0"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
    }

    topic_comments {
        int id PK "NN AUTO_INCREMENT"
        int topic_id FK "REFERENCES topics(id) ON DELETE CASCADE"
        varchar username "VARCHAR(50) อ้าง users.username (ไม่มี FK)"
        text text
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
    }

    events {
        int id PK "NN AUTO_INCREMENT"
        int user_id FK "REFERENCES users(id) ON DELETE CASCADE"
        varchar title "NN VARCHAR(255)"
        text description
        datetime event_date
        varchar location "VARCHAR(255)"
        varchar image_url "VARCHAR(255)"
        varchar link_url "VARCHAR(255)"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
    }

    users |o--o{ photos : "user_id"
    users |o--o{ events : "user_id (CASCADE)"
    photos |o--o{ comments : "photo_id (CASCADE)"
    photos |o--o{ photo_likes : "photo_id (CASCADE)"
    topics |o--o{ topic_comments : "topic_id (CASCADE)"
    users |o..o{ comments : "username"
    users |o..o{ photo_likes : "username"
    users |o..o{ topics : "author_username"
    users |o..o{ topic_comments : "username"
```

###### ภาพที่ 3.41 ER Diagram ของระบบ Photo Wisdom

จากภาพที่ 3.41 เส้นทึบคือ Foreign Key ที่มีจริงในฐานข้อมูล ฝั่งตารางแม่ใช้ `|o` (ศูนย์หรือหนึ่ง) เพราะคอลัมน์ FK ทุกตัวไม่ได้กำหนด NOT NULL แม้โค้ดจะใส่ค่าทุกครั้ง

เส้นประคือความสัมพันธ์ที่เชื่อมด้วยชื่อผู้ใช้ ไม่มี Foreign Key ในฐานข้อมูล เมื่อลบผู้ใช้ ข้อมูลเหล่านี้จึงไม่ถูกลบตาม

ตาราง `photo_likes` คือตารางที่แก้ความสัมพันธ์แบบหลายต่อหลาย (M:N) ระหว่างผู้ใช้กับภาพถ่าย และกำหนด `UNIQUE (photo_id, username)` เพื่อป้องกันการกดถูกใจซ้ำ

`comments.parent_id` อ้างถึงความคิดเห็นในตารางเดียวกันเพื่อรองรับการตอบกลับ (ไม่มี Foreign Key จึงไม่ได้วาดเป็นเส้น)

##### ตารางที่ 3.33 คำอธิบายตารางใน ER Diagram

| ตาราง | คำอธิบาย | ความสัมพันธ์ |
|---|---|---|
| users | บัญชีสมาชิก รหัสผ่าน บทบาท โปรไฟล์ อุปกรณ์ สถานะรับงาน สถานะการถูกระงับ และข้อมูล Google (`email`, `google_id`) | แม่ของ photos และ events (FK); ถูกอ้างด้วย username จาก comments, photo_likes, topics, topic_comments |
| photos | ภาพถ่าย ที่อยู่ไฟล์ใน `uploads/` คำบรรยาย กล้อง เลนส์ และยอดถูกใจ (เก็บไว้ในคอลัมน์ `likes` เพื่อแสดงผลเร็ว) | ลูกของ users (ไม่มี CASCADE); แม่ของ comments และ photo_likes (CASCADE) |
| comments | ความคิดเห็นในภาพ รองรับการตอบกลับผ่าน `parent_id` | ลูกของ photos (CASCADE) |
| photo_likes | บันทึกการกดถูกใจ `UNIQUE (photo_id, username)` | ลูกของ photos (CASCADE) |
| topics | กระทู้ (หัวข้อ, หมวด General) ยอดเข้าชม และจำนวนคำตอบ | แม่ของ topic_comments (CASCADE) |
| topic_comments | คำตอบในกระทู้ | ลูกของ topics (CASCADE) |
| events | กิจกรรม วันเวลา สถานที่ โปสเตอร์ และลิงก์ | ลูกของ users (CASCADE) |

> พจนานุกรมข้อมูล (ตารางที่ 3.34 – 3.40) ใช้ของเดิมได้ แต่ต้องเพิ่มคอลัมน์ `google_id VARCHAR(255)` ในตาราง users

---

## สิ่งที่พบจากการ Reverse Engineer (ควรแก้โค้ดหรือระบุเป็นข้อจำกัดในบทที่ 6)

| # | สิ่งที่พบ | ภาพที่เห็น |
|---|---|---|
| 1 | ปุ่ม Like ในหน้ารายละเอียดภาพไม่ทำงาน เพราะ `photo.js` ไม่ส่ง `username` (ได้ 401) | 3.30 |
| 2 | Google Login ใช้งานไม่ได้: ไม่มีฟังก์ชัน `handleCredentialResponse`, Client ID ยังเป็น placeholder และ route `/api/auth/google` ซ้ำ 2 ครั้ง | 3.17, ตารางที่ 3.2 |
| 3 | ลบผู้ใช้ที่มีภาพถ่ายไม่ได้ (FK ไม่มี CASCADE) และข้อมูลที่อ้างด้วย username ยังค้าง | 3.40, 3.41 |
| 4 | `GET /api/admin/stats` และ `GET /api/users` ไม่ตรวจสิทธิ์ และ `/api/users` คืนอีเมลของทุกคน | 3.26, 3.36 |
| 5 | Ban ไม่มีผลกับผู้ที่ล็อกอินค้างอยู่ | 3.37 |
| 6 | เปลี่ยนบทบาทไม่ได้ป้องกันการเปลี่ยนบทบาทของ Super Admin เองที่ server | 3.39 |
| 7 | multer บันทึกไฟล์ก่อนตรวจสิทธิ์ และไม่ตรวจชนิด/ขนาดไฟล์ ทำให้มีไฟล์ค้าง | 3.27, 3.28 |
| 8 | แก้ไขกิจกรรมแล้วไฟล์โปสเตอร์เก่าไม่ถูกลบ | 3.34 |
| 9 | อ่านกระทู้แล้วได้ค่า views ก่อนบวก และ `board.js` แสดง views ด้วยคำว่า "likes" | 3.23 |
| 10 | `GET /api/topics` query 2 ครั้งโดยครั้งแรกไม่ได้ใช้ และ `getTopicById()` ไม่ตรวจ `res.ok` | 3.23 |
| 11 | ลบความคิดเห็นหลักแล้วคำตอบที่ `parent_id` ชี้มายังค้าง | 3.31 |
| 12 | ดึงความคิดเห็นทีละภาพ (N+1 query) ทุกครั้งที่โหลดฟีด ค้นหา โปรไฟล์ และประวัติ | 3.20, 3.22, 3.26, 3.35 |
| 13 | `photo.js` มีฟังก์ชัน `enableEditMode()` ที่ไม่ถูกเรียกใช้ | 3.29 |
