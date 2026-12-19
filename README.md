# DropRoom — Instant Cross-Device File & Text Sharing

**DropRoom** คือเว็บแอปพลิเคชันสำหรับส่งไฟล์ รูปภาพ ลิงก์ และข้อความข้ามอุปกรณ์ (PC ↔ มือถือ) ทันทีโดย **ไม่ต้องล็อกอิน** ปกป้องความเป็นส่วนตัวขณะประชุมหรือแชร์หน้าจอ เก็บไฟล์อย่างปลอดภัยบน **Google Drive API v3** ฝั่งเซิร์ฟเวอร์ และรีเซ็ตรายการในห้องอัตโนมัติทุกเที่ยงคืน `00:00 (UTC+7)`

---

## ฟีเจอร์หลัก (Key Features)

- **No Login / 1-Click Room:** สร้างห้องรหัส 6 ตัวอักษร (เช่น `S07P1J`) หรือเข้าห้องสาธารณะ (`/room/public`) ได้ทันที
- **Google Drive API v3 Backend:** อัปโหลดไฟล์สูงสุด 50MB/ไฟล์ เข้าโฟลเดอร์ Google Drive แยกตามรหัสห้อง และดาวน์โหลดผ่าน Proxy โดยผู้ใช้ไม่ต้องมีสิทธิ์เข้า Drive
- **Real-time Sync:** อัปเดตรายการอัตโนมัติทุก 3 วินาที พร้อมสถานะ `Connected` และสลับมุมมอง Grid / List ได้
- **QR Code Card:** แสดง QR Code สแกนเข้าห้องทันที พร้อมปุ่มดาวน์โหลดการ์ด QR เป็นไฟล์ PNG
- **Auto-Expiry (00:00 UTC+7):** นับถอยหลังและเคลียร์รายการในห้องทุกเที่ยงคืนเวลาประเทศไทย โดยไฟล์ต้นฉบับยังถูกเก็บไว้อย่างปลอดภัยใน Google Drive
- **Dark Cyber-Glass UI & Bilingual (`TH | EN`):** ธีมมืดกระจกใส รองรับภาษาไทย/อังกฤษทันที

---

## ขั้นตอนการตั้งค่า Google Drive API v3

### 1. เปิดใช้งาน Google Drive API
1. ไปที่ [Google Cloud Console](https://console.cloud.google.com/) และสร้างโปรเจกต์ใหม่ (หรือเลือกโปรเจกต์ที่มีอยู่)
2. ไปที่ **APIs & Services → Library**
3. ค้นหา **Google Drive API** แล้วคลิก **Enable**

### 2. สร้าง Service Account และคีย์ JSON
1. ไปที่ **IAM & Admin → Service Accounts** → คลิก **Create Service Account**
2. ตั้งชื่อ เช่น `droproom-uploader` แล้วกดสร้าง
3. คลิกเข้า Service Account ที่สร้าง → แท็บ **Keys** → **Add Key → Create new key → JSON**
4. เปิดไฟล์ JSON ที่ดาวน์โหลดมา แล้วนำค่าเหล่านี้ไปใส่ใน `.env.local`:
   - `client_email` → `GOOGLE_SERVICE_ACCOUNT_EMAIL`
   - `private_key` → `GOOGLE_PRIVATE_KEY` (เก็บ `\n` ไว้ในเครื่องหมายคำพูด `"..."`)

### 3. แชร์โฟลเดอร์ Google Drive ให้ Service Account
1. เปิด Google Drive สร้างโฟลเดอร์ใหม่ เช่น `DropRoom Uploads` (แนะนำใช้ **Shared Drive** หากใช้ Google Workspace)
2. คลิกขวาที่โฟลเดอร์ → **Share** → วางอีเมล `GOOGLE_SERVICE_ACCOUNT_EMAIL` และตั้งสิทธิ์เป็น **Editor (ผู้มีสิทธิ์แก้ไข)**
3. คัดลอก **Folder ID** จาก URL (`https://drive.google.com/drive/folders/<FOLDER_ID>`) ไปใส่ใน `GOOGLE_DRIVE_FOLDER_ID`

> **หมายเหตุสำหรับบัญชี Gmail ส่วนตัว:** บัญชี Service Account อาจติดโควต้าพื้นที่ 0GB บน My Drive ส่วนตัว คุณสามารถใช้ **Option B (OAuth2 Refresh Token)** ใน `.env.example` แทนได้ทันที โดยระบบจะตรวจจับให้อัตโนมัติ

---

## ขั้นตอนการตั้งค่า Upstash Redis (สำหรับ Production)

1. สมัครใช้งานฟรีที่ [Upstash Console](https://console.upstash.com/) และสร้าง Redis Database (เลือก Region ใกล้ไทย เช่น Singapore)
2. คัดลอก **REST URL** และ **REST TOKEN** ไปใส่ใน:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`

*(หากยังไม่ตั้งค่าในเครื่อง Local ระบบจะสลับเป็น Local Fallback ในโฟลเดอร์ `.droproom-local/` ให้ทดสอบใช้งานได้ทันที)*

---

## การรันทดสอบบนเครื่อง (Local Development)

```bash
# 1. ติดตั้ง Dependencies
npm install

# 2. คัดลอกไฟล์ตั้งค่า (ถ้าต้องการเชื่อม Google Drive / Redis)
cp .env.example .env.local

# 3. รันโหมดพัฒนา
npm run dev
```

เปิดเบราว์เซอร์ไปที่ `http://localhost:3000`

---

## การ Deploy ขึ้น Vercel

1. Push โค้ดขึ้น GitHub / GitLab / Bitbucket
2. นำเข้าโปรเจกต์ที่ [Vercel](https://vercel.com/new)
3. ไปที่ **Settings → Environment Variables** แล้วเพิ่มตัวแปรทั้งหมดจาก `.env.example`:
   - `GOOGLE_DRIVE_FOLDER_ID`
   - `GOOGLE_SERVICE_ACCOUNT_EMAIL`
   - `GOOGLE_PRIVATE_KEY`
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
   - `CRON_SECRET`
4. กด **Deploy** — ไฟล์ `vercel.json` จะตั้งค่า Cron Job อัตโนมัติให้เคลียร์ห้องทุกเวลา `00:00 UTC+7` (`17:00 UTC`) ควบคู่กับ Redis TTL
