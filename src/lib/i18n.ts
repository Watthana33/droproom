import type { Language } from "@/types/room";

export const translations = {
  th: {
    // Landing
    subtitle:
      "ส่งไฟล์และข้อความข้ามอุปกรณ์ทันที ไม่ต้องล็อกอิน ปลอดภัยต่อความเป็นส่วนตัว",
    createRoom: "สร้างห้องแชร์",
    orJoinWithCode: "หรือเข้าร่วมห้องด้วยรหัส",
    roomCodePlaceholder: "กรอกรหัสห้อง เช่น S07P1J",
    joinRoom: "เข้าร่วมห้อง",
    invalidCodeError: "กรุณากรอกรหัสห้อง 4–12 ตัวอักษร (A-Z, 0-9)",
    enterPublicRoom: "เข้าห้องสาธารณะ",
    publicRoomHint: "แชร์ด่วนกับทุกคนในห้องกลาง",

    // Features
    feature1Title: "แชร์ข้อมูลทันที",
    feature1Desc:
      "ส่งไฟล์ รูปภาพ ลิงก์ และข้อความระหว่าง PC กับมือถือในไม่กี่วินาที ผ่านรหัส ลิงก์ หรือ QR Code",
    feature2Title: "ไม่ใช้บัญชี ไม่ต้องล็อกอิน",
    feature2Desc:
      "ไม่ต้องเข้าสู่ระบบ LINE หรือ Google Drive บนเครื่องสาธารณะ ปกป้องแชทและข้อมูลส่วนตัวขณะแชร์หน้าจอ",
    feature3Title: "หมดอายุอัตโนมัติ",
    feature3Desc:
      "เคลียร์รายการในห้องอัตโนมัติทุกเที่ยงคืน (00:00 UTC+7) โดยไฟล์ต้นฉบับยังถูกเก็บไว้อย่างปลอดภัยบน Google Drive",

    // Room Header
    leaveRoom: "ออกจากห้อง",
    roomCodeLabel: "รหัสห้อง",
    clickToCopyCode: "คลิกเพื่อคัดลอกรหัสห้อง",
    codeCopied: "คัดลอกรหัสแล้ว!",
    copyShareLink: "คัดลอกลิงก์แชร์",
    copied: "คัดลอกแล้ว!",
    qrCode: "QR Code",
    publicBadge: "PUBLIC",
    publicWarningTitle: "ห้องสาธารณะ (Public Room)",
    publicWarningDesc:
      "ทุกคนที่เข้าลิงก์นี้สามารถเห็นและดาวน์โหลดข้อมูลได้ กรุณาหลีกเลี่ยงการแชร์รหัสผ่าน ข้อมูลส่วนตัว หรือไฟล์ความลับ",

    // Input Grid
    shareTextTitle: "แชร์ข้อความ / ลิงก์",
    paste: "วางข้อความ",
    textPlaceholder: "วางลิงก์ โน้ต หรือข้อความที่ต้องการส่งข้ามอุปกรณ์... (กด Ctrl+Enter เพื่อส่ง)",
    shareSnippet: "แชร์ข้อความ",
    sharing: "กำลังแชร์...",
    fileDropTitle: "อัปโหลดไฟล์",
    fileDropHeadline: "ลากไฟล์มาวางที่นี่ หรือคลิกเพื่อเลือกไฟล์",
    fileDropSub: "รองรับหลายไฟล์พร้อมกัน สูงสุด 50MB ต่อไฟล์",
    uploadingFiles: "กำลังอัปโหลดไฟล์...",
    dropAnywhereTitle: "วางไฟล์เพื่ออัปโหลดทันที",
    dropAnywhereSub: "ปล่อยเมาส์เพื่อส่งไฟล์เข้าห้องนี้ (สูงสุด 50MB/ไฟล์)",
    fileTooLarge: "ไฟล์มีขนาดเกิน 50MB:",
    uploadFailed: "อัปโหลดไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
    pasteFailed: "ไม่สามารถเข้าถึงคลิปบอร์ดได้ กรุณากด Ctrl+V",

    // Shared Items
    sharedItems: "รายการที่แชร์",
    resetsIn: "รีเซ็ตใน",
    connected: "Connected",
    reconnecting: "Reconnecting...",
    gridView: "มุมมองตาราง",
    listView: "มุมมองรายการ",
    textBadge: "ข้อความ",
    copy: "คัดลอก",
    download: "ดาวน์โหลด",
    delete: "ลบ",
    confirmDelete: "ยืนยันลบ?",
    cancel: "ยกเลิก",
    openLink: "เปิดลิงก์",
    emptyTitle: "ยังไม่มีรายการที่แชร์ในห้องนี้",
    emptyDesc:
      "เริ่มต้นด้วยการอัปโหลดไฟล์ ลากไฟล์มาวาง หรือพิมพ์ข้อความที่ต้องการส่งข้ามอุปกรณ์",
    quickUpload: "อัปโหลดไฟล์",
    quickText: "พิมพ์ข้อความ",
    localModeNotice:
      "โหมดทดสอบในเครื่อง (Local Fallback) — ตั้งค่า Google Drive ใน .env เพื่อเก็บไฟล์บนคลาวด์",

    // QR Modal
    qrModalTitle: "สแกนเพื่อเข้าร่วมห้อง",
    qrStep1: "1. เปิดกล้องมือถือหรือแอปสแกน QR",
    qrStep2: "2. สแกนรหัส QR ด้านบนเพื่อเปิดห้องนี้ทันที",
    qrStep3: "3. ส่งไฟล์และข้อความข้ามอุปกรณ์ได้โดยไม่ต้องล็อกอิน",
    qrMidnightNote:
      "รายการในห้องจะถูกรีเซ็ตอัตโนมัติเวลา 00:00 น. (UTC+7)",
    downloadQrCard: "ดาวน์โหลดการ์ด QR",
    close: "ปิด",

    // Credit Footer & Theme
    themeLabel: "ธีมสี",
    developedBy: "พัฒนาระบบโดย",
    creditDepartment: "แผนกวิชาเทคโนโลยีคอมพิวเตอร์",
    creditCollege: "วิทยาลัยเทคนิคอุดรธานี",
  },
  en: {
    // Landing
    subtitle:
      "Instant cross-device file & text sharing with zero login. Keep your personal accounts private.",
    createRoom: "Create Shared Room",
    orJoinWithCode: "or join with room code",
    roomCodePlaceholder: "Enter room code e.g. S07P1J",
    joinRoom: "Join Room",
    invalidCodeError: "Please enter a 4–12 character code (A-Z, 0-9)",
    enterPublicRoom: "Enter Public Room",
    publicRoomHint: "Quick drop in the open public lobby",

    // Features
    feature1Title: "Instant Sharing",
    feature1Desc:
      "Transfer files, images, links, and snippets between PC and mobile in seconds via code, link, or QR Code.",
    feature2Title: "No Accounts, No Login",
    feature2Desc:
      "Never sign into LINE or Google Drive on shared computers. Protect your chats and privacy while screen-sharing.",
    feature3Title: "Auto-Expiry",
    feature3Desc:
      "Room entries automatically reset daily at 00:00 UTC+7 while original uploaded files remain safely archived in Google Drive.",

    // Room Header
    leaveRoom: "Leave Room",
    roomCodeLabel: "Room Code",
    clickToCopyCode: "Click to copy room code",
    codeCopied: "Code Copied!",
    copyShareLink: "Copy Share Link",
    copied: "Copied!",
    qrCode: "QR Code",
    publicBadge: "PUBLIC",
    publicWarningTitle: "Public Room",
    publicWarningDesc:
      "Anyone with access to this room can view and download shared items. Do not share passwords, personal data, or confidential files.",

    // Input Grid
    shareTextTitle: "Share Text Snippet",
    paste: "Paste",
    textPlaceholder: "Paste links, notes, or text to send across devices... (Ctrl+Enter to share)",
    shareSnippet: "Share Snippet",
    sharing: "Sharing...",
    fileDropTitle: "Upload Files",
    fileDropHeadline: "Drag & drop files here, or click to browse",
    fileDropSub: "Multiple files supported, up to 50MB per file",
    uploadingFiles: "Uploading files...",
    dropAnywhereTitle: "Drop files anywhere to upload",
    dropAnywhereSub: "Release to instantly upload to this room (up to 50MB/file)",
    fileTooLarge: "File exceeds 50MB limit:",
    uploadFailed: "Upload failed. Please try again.",
    pasteFailed: "Clipboard access denied. Please press Ctrl+V.",

    // Shared Items
    sharedItems: "Shared Items",
    resetsIn: "Resets in",
    connected: "Connected",
    reconnecting: "Reconnecting...",
    gridView: "Grid View",
    listView: "List View",
    textBadge: "Text",
    copy: "Copy",
    download: "Download",
    delete: "Delete",
    confirmDelete: "Delete?",
    cancel: "Cancel",
    openLink: "Open Link",
    emptyTitle: "No shared items yet",
    emptyDesc:
      "Start by dropping files here, uploading from your device, or sharing a text snippet.",
    quickUpload: "Upload Files",
    quickText: "Write Text",
    localModeNotice:
      "Local Dev Fallback Mode — Configure Google Drive in .env for cloud storage",

    // QR Modal
    qrModalTitle: "Scan to Join Room",
    qrStep1: "1. Open your phone camera or QR scanner",
    qrStep2: "2. Scan the QR code above to open this room",
    qrStep3: "3. Drop files & text across devices with zero login",
    qrMidnightNote:
      "Room entries automatically reset daily at 00:00 (UTC+7)",
    downloadQrCard: "Download QR Card",
    close: "Close",

    // Credit Footer & Theme
    themeLabel: "Theme",
    developedBy: "Developed by",
    creditDepartment: "Computer Technology Department",
    creditCollege: "Udon Thani Technical College",
  },
} as const;

export type TranslationKeys = keyof (typeof translations)["th"];

export function getTranslations(lang: Language) {
  return translations[lang];
}
