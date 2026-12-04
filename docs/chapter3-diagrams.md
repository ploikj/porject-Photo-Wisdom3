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
| ตารางที่ 3.3 – 3.25 | Use Case Description ของ UC-01 – UC-23 | – (ต้องเขียนใหม่ให้ตรงกับตารางที่ 3.2) |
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
