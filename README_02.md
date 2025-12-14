# TeamMatch - แพลตฟอร์มจับคู่ทีมงานด้วย AI (v2 - Enhanced)

แอปพลิเคชันสำหรับค้นหาและจับคู่สมาชิกทีมงานที่เหมาะสมที่สุดด้วยระบบ AI

---

## 🆕 ฟีเจอร์ใหม่เพิ่มเติม (v2)

### 🔍 การค้นหาและกรองขั้นสูง
- **Search Box**: ค้นหาด้วยชื่อหรือบทบาท (real-time)
- **Advanced Filters**: 
  - ✅ ค้นหาตามทักษะ (skill)
  - ✅ กรองตามปีประสบการณ์ (experience range)
  - ✅ เรียงลำดับ: คะแนน / ประสบการณ์ / ชื่อ
- **Result Filtering**: ผลลัพธ์อัปเดตแบบ real-time

### ⚖️ ปรับน้ำหนักเกณฑ์ (Weights Adjustment)
- ผู้ใช้สามารถปรับน้ำหนักของ 3 เกณฑ์:
  - ทักษะทางเทคนิค (Technical Skills) - default 40%
  - บุคลิกภาพ (Personality) - default 35%
  - การทำงานร่วมกัน (Collaboration) - default 25%
- ⚠️ ระบบแจ้งเตือนเมื่อน้ำหนักรวมไม่ถึง 100%
- 🟢 สีเขียว: ถูกต้อง (100%)
- 🟡 สีเหลือง: ไม่ถึง 100%
- 🔴 สีแดง: เกิน 100%

### ♿ การปรับปรุง Accessibility
- ✅ ARIA labels สำหรับ elements สำคัญ
- ✅ Keyboard navigation (Tab, Enter, Escape)
- ✅ Focus indicators ที่ชัดเจน
- ✅ Role attributes สำหรับปุ่มและ interactive elements
- ✅ ปุ่ม Close Modal ด้วย Escape key
- ✅ Semantic HTML tags

### 🧪 Unit Tests (12 test cases)
- ✅ Compatibility score calculation
- ✅ Compatibility level determination
- ✅ Search filter by name, skill, experience
- ✅ Sort functionality (score, experience, name)
- ✅ Weight validation
- ✅ Translation function
- ✅ Pie chart data calculation
- ✅ Empty results handling

**วิธีรัน tests:**
```bash
node tests.js
```

### 🔧 Backend API Server (Optional)
- Simple Node.js/Express server
- Endpoints สำหรับ:
  - User registration & login
  - Email/phone verification
  - Team profile management
  - Match generation & storage
  - User management

**วิธีรัน server:**
```bash
npm install
npm start
```

Server จะรัน บน `http://localhost:3000`

---

## 📋 ฟีเจอร์หลัก

### หน้าที่ 1: การเข้าสู่ระบบและสมัครสมาชิก
- **เข้าสู่ระบบ**: กรอกอีเมลหรือเบอร์โทรศัพท์และรหัสผ่าน
- **สมัครสมาชิก**: 
  - กรอกชื่อจริง-นามสกุล
  - กรอกชื่อเล่นภายในระบบ
  - เลือกวิธีการยืนยันตัวตน:
    - **อีเมล**: ระบบจะส่งรหัสยืนยันไปทางอีเมล
    - **เบอร์โทร**: ระบบจะส่งรหัสยืนยันทาง SMS

### หน้าที่ 2: สร้างทีมงาน
หลังจากเข้าสู่ระบบ คุณสามารถสร้างโปรไฟล์ทีมโดยระบุ:
- **เกี่ยวกับคุณ**: ทักษะและความสามารถของคุณ
- **ทีมที่ต้องการ**:
  - ทักษะที่ต้องการในสมาชิกทีม
  - บุคลิกภาพที่เหมาะสม (ผู้นำ, สร้างสรรค์, วิเคราะห์, ร่วมมือ, นวัตกรรม, สนับสนุน)
  - บทบาทที่ต้องการในทีม
  - **ปรับน้ำหนักเกณฑ์** (ใหม่)

### หน้าที่ 3: ผลการจับคู่
ระบบจะแสดงผู้ที่เหมาะสมทั้งหมด 30 คน แบ่งเป็น 3 ระดับ:

- 🟢 **สีเขียว (เหมาะสมมาก)**: คะแนนความเข้ากันได้ 85% ขึ้นไป
- 🟡 **สีเหลือง (เหมาะสมพอใช้)**: คะแนนความเข้ากันได้ 70-84%
- 🔴 **สีแดง (ไม่เหมาะสม)**: คะแนนความเข้ากันได้ต่ำกว่า 70%

**ฟีเจอร์เพิ่มเติม:**
- 🔍 Search box สำหรับค้นหา (ใหม่)
- ⚙️ Advanced filters: skill, experience, sort (ใหม่)
- 📊 Filter tabs: All, Excellent, Good, Poor

#### การคำนวณคะแนน
ระบบ AI จะวิเคราะห์และให้คะแนนจาก 3 ด้าน:
1. **คะแนนด้านทักษะ (Technical Score)**: ความตรงกับทักษะที่ต้องการ
2. **คะแนนด้านบุคลิกภาพ (Personality Score)**: ความเข้ากันได้ของบุคลิกภาพ
3. **คะแนนด้านการทำงานร่วมกัน (Collaboration Score)**: ความสามารถในการทำงานเป็นทีม

#### รายละเอียดผู้สมัคร
เมื่อคลิกที่การ์ดผู้สมัคร จะแสดง:
- เปอร์เซ็นต์ความเข้ากันได้โดยรวม (แบบวงกลม)
- แผนภูมิวงกลม (Pie Chart) แสดงสัดส่วนคะแนนทั้ง 3 ด้าน
- รายการทักษะทั้งหมด
- ประวัติการทำงาน (work history)
- ปุ่มติดต่อ

---

## 🚀 วิธีใช้งาน

### เปิดแอปพลิเคชัน

#### วิธี 1: ใช้ Live Server (แนะนำ)
```bash
# ติดตั้ง Live Server extension ใน VS Code
# จากนั้นคลิกขวาที่ index.html และเลือก "Open with Live Server"
```

#### วิธี 2: เปิดไฟล์ HTML โดยตรง
```bash
# เปิดไฟล์ index.html ด้วยเว็บเบราว์เซอร์ (Chrome, Firefox, Edge, Safari)
# หรือ
open index.html  # macOS
start index.html # Windows
```

#### วิธี 3: รันกับ Backend Server (Optional)
```bash
# ติดตั้ง dependencies
npm install

# รัน server
npm start

# เปิด http://localhost:3000 ในเบราว์เซอร์
```

### ทดสอบการใช้งาน

1. **ทดสอบการเข้าสู่ระบบ**:
   - กรอกอีเมลหรือเบอร์โทรใดๆ
   - กรอกรหัสผ่านใดๆ
   - กดเข้าสู่ระบบ

2. **ทดสอบการสมัครสมาชิก**:
   - เปลี่ยนไปที่แท็บ "สมัครสมาชิก"
   - กรอกข้อมูลทั้งหมด
   - เลือกวิธีการยืนยัน (อีเมลหรือเบอร์โทร)
   - กดส่งรหัสยืนยัน
   - กรอกรหัสยืนยันและตั้งรหัสผ่าน

3. **สร้างทีม**:
   - กดปุ่ม "สร้างทีมใหม่"
   - กรอกข้อมูลทักษะของคุณ
   - กรอกข้อมูลทีมที่ต้องการ
   - เลือกบุคลิกภาพและบทบาท
   - **ปรับน้ำหนักเกณฑ์ (คุณสามารถปรับหรือใช้ค่าเริ่มต้น)** (ใหม่)
   - กดค้นหาทีมงาน

4. **ดูผลการจับคู่**:
   - ระบบจะสร้างผู้สมัคร 30 คนพร้อมคะแนน
   - **ใช้ Search box เพื่อค้นหา** (ใหม่)
   - **ใช้ Advanced Filters เพื่อกรอง** (ใหม่)
   - กรองตามระดับความเหมาะสม
   - คลิกที่การ์ดเพื่อดูรายละเอียด

### ทดสอบ Unit Tests
```bash
node tests.js
```

**ผลลัพธ์ที่คาดหวัง:**
```
✅ Test 1: calculateCompatibilityScore should average three scores correctly
✅ Test 2: determineCompatibility should return correct level
✅ Test 3: searchMatches should filter by name correctly
...
📊 Test Results: 12 passed, 0 failed out of 12 tests
🎉 All tests passed!
```

---

## 🎨 เทคโนโลยีที่ใช้

- **HTML5**: โครงสร้างหน้าเว็บ (Semantic HTML)
- **CSS3**: การออกแบบและ Animation
  - CSS Variables สำหรับ Design System
  - Gradient และ Glassmorphism
  - Smooth Animations และ Transitions
  - Range Sliders สำหรับ weights
- **JavaScript (Vanilla)**: Logic และ Interactivity
  - State Management
  - Dynamic Content Generation
  - SVG Pie Chart Drawing
  - Modal System
  - Search & Filter Algorithm
  - Weight Adjustment UI
- **Accessibility (WCAG 2.1)**:
  - ARIA attributes
  - Keyboard navigation
  - Focus management
  - Semantic HTML
- **Backend (Optional)**:
  - Node.js + Express.js
  - CORS middleware
  - RESTful API endpoints

---

## 🎯 ฟีเจอร์พิเศษ

- ✅ Dark Theme สวยงามด้วย Gradient สีม่วง-น้ำเงิน
- ✅ Animations ที่ลื่นไหล
- ✅ Responsive Design (Desktop, Tablet, Mobile)
- ✅ ระบบการแจ้งเตือน (Toast Notifications)
- ✅ แผนภูมิวงกลมแบบ Interactive (SVG)
- ✅ Progress Circle Animation
- ✅ Search & Filter ขั้นสูง (ใหม่)
- ✅ Weight Adjustment Sliders (ใหม่)
- ✅ Accessibility Improvements (ใหม่)
- ✅ Keyboard Navigation (ใหม่)
- ✅ Escape to close modal (ใหม่)
- ✅ Unit Tests (ใหม่)
- ✅ Backend API Server (ใหม่)

---

## 📱 Responsive

แอปพลิเคชันรองรับการแสดงผลบนหน้าจอทุกขนาด:
- Desktop (1920px+)
- Laptop (1366px+)
- Tablet (768px+)
- Mobile (320px+)

---

## 📁 ไฟล์ในโปรเจค

```
team-match-app/
├── index.html          # หน้าเว็บหลัก (เพิ่ม search/filter UI)
├── styles.css          # ไฟล์ CSS ทั้งหมด (เพิ่ม styles สำหรับ weights/filters)
├── script.js           # JavaScript Logic (เพิ่ม search/filter/weights logic)
├── tests.js            # Unit Tests (12 test cases) ✨ NEW
├── server.js           # Backend API Server ✨ NEW
├── package.json        # Node.js dependencies ✨ NEW
└── README_v2.md        # เอกสารนี้ (updated)
```

---

## ⚡ Quick Start

### ตัวเลือก 1: ใช้งานเลยโดยไม่ติดตั้ง
```bash
# เปิดไฟล์ index.html ในเบราว์เซอร์
# ทุกฟีเจอร์ใช้งานได้เลย (search, filter, weights, accessibility)
```

### ตัวเลือก 2: ทดสอบ Unit Tests
```bash
node tests.js
```

### ตัวเลือก 3: รันกับ Backend Server
```bash
npm install
npm start
# เปิด http://localhost:3000
```

---

## 🔮 การพัฒนาต่อ

ในเวอร์ชันจริง สามารถเพิ่มฟีเจอร์:
- ✅ Search/Filter API integration
- ✅ Weights persistence (localStorage / API)
- ✅ Better accessibility (a11y)
- ✅ Unit tests ✅
- ✅ Backend API ✅
- เชื่อมต่อกับ Backend Database (PostgreSQL, MongoDB)
- ระบบ Authentication จริง (OAuth, JWT)
- ฐานข้อมูลสำหรับเก็บข้อมูลผู้ใช้
- AI/ML Model สำหรับการจับคู่ที่แม่นยำ
- ระบบแชทแบบ Real-time (WebSocket)
- การแจ้งเตือนแบบ Push Notification
- ระบบรีวิวและให้คะแนน
- Admin Dashboard

---

## 📊 ตัวเลข & สถิติ

- **Code Lines**: ~2000+ (HTML) + ~1500+ (JS) + ~1500+ (CSS)
- **Test Cases**: 12 unit tests
- **API Endpoints**: 8 endpoints
- **Supported Languages**: Thai (ไทย) & English
- **Accessibility Level**: WCAG 2.1 AA (partial)
- **Browser Support**: All modern browsers (Chrome, Firefox, Edge, Safari)

---

## 📄 License

MIT License

---

**สร้างโดย Antigravity AI 🚀 v2 (Enhanced)**
**Last Updated: December 5, 2025**
