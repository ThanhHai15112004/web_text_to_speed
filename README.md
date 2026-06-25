# 🎙️ PTH AI - Speech Studio

> **Ứng dụng web chuyển đổi Văn bản ↔ Giọng nói bằng AI** — Phát triển bởi **Nguyễn Thanh Hải**

[![Python](https://img.shields.io/badge/Python-3.9+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

---

## 📖 Giới thiệu

**PTH AI Speech Studio** là một ứng dụng web đa chức năng cho phép người dùng chuyển đổi qua lại giữa văn bản và giọng nói sử dụng các công nghệ AI tiên tiến. Ứng dụng hỗ trợ **hàng trăm giọng đọc** từ nhiều ngôn ngữ khác nhau trên toàn thế giới, bao gồm cả **tiếng Việt** với chất lượng tự nhiên cao.

### ✨ Tính năng chính

| Tính năng | Mô tả |
|-----------|--------|
| 🔤 **Text-to-Speech (TTS)** | Chuyển văn bản thành giọng nói tự nhiên với nhiều tùy chọn giọng đọc, tốc độ, cao độ và âm lượng |
| 🎤 **Speech-to-Text (STT)** | Nhận diện giọng nói từ file âm thanh và chuyển thành văn bản |
| 🔄 **Voice-to-Voice (V2V)** | Chuyển đổi giọng nói — tải lên file âm thanh, hệ thống sẽ nhận diện nội dung và đọc lại bằng giọng AI mới |

---

## 🛠️ Công nghệ sử dụng

### Backend
- **[FastAPI](https://fastapi.tiangolo.com/)** — Framework Python hiệu năng cao cho API
- **[Edge-TTS](https://github.com/rany2/edge-tts)** — Engine chuyển văn bản thành giọng nói từ Microsoft Edge (hỗ trợ 400+ giọng đọc)
- **[gTTS](https://github.com/pndurette/gTTS)** — Google Text-to-Speech (hỗ trợ bổ sung)
- **[SpeechRecognition](https://github.com/Uberi/speech_recognition)** — Thư viện nhận diện giọng nói (Google Speech API)
- **[Pydub](https://github.com/jiaaro/pydub)** — Xử lý và chuyển đổi định dạng âm thanh
- **[Uvicorn](https://www.uvicorn.org/)** — ASGI server cho FastAPI

### Frontend
- **HTML5** — Cấu trúc giao diện
- **CSS3** — Thiết kế giao diện hiện đại với hiệu ứng glassmorphism, gradient, animations
- **JavaScript (Vanilla)** — Logic xử lý phía client
- **Google Fonts (Outfit)** — Typography hiện đại
- **Material Icons** — Bộ icon Google Material Design

### Deployment
- **[Vercel](https://vercel.com/)** — Nền tảng deploy serverless

---

## 📁 Cấu trúc dự án

```
web_text_to_speed/
├── api/
│   └── index.py              # Entry point cho Vercel serverless functions
├── backend/
│   ├── __init__.py            # Package init
│   ├── main.py                # FastAPI app chính (API endpoints + logic)
│   └── requirements.txt       # Dependencies cho backend
├── frontend/
│   ├── index.html             # Giao diện chính của ứng dụng
│   ├── style.css              # Stylesheet (dark theme, glassmorphism)
│   └── app.js                 # Logic JavaScript (gọi API, xử lý UI)
├── .gitignore                 # Git ignore rules
├── .vercelignore              # Vercel ignore rules
├── requirements.txt           # Dependencies (root level cho Vercel)
├── run.bat                    # Script khởi chạy nhanh trên Windows
├── vercel.json                # Cấu hình routing cho Vercel
└── README.md                  # File này
```

---

## 🚀 Hướng dẫn cài đặt & chạy

### Yêu cầu hệ thống

- **Python** 3.9 trở lên
- **pip** (trình quản lý package Python)
- **ffmpeg** *(khuyến nghị)* — Cần thiết cho tính năng STT/V2V với các file âm thanh không phải `.wav`

### Cách 1: Chạy nhanh bằng `run.bat` (Windows)

```bash
# Chỉ cần double-click file run.bat hoặc chạy trong terminal:
.\run.bat
```

Script sẽ tự động:
1. ✅ Kiểm tra Python đã cài đặt chưa
2. ✅ Tạo virtual environment (`venv`)
3. ✅ Cài đặt tất cả dependencies
4. ✅ Mở trình duyệt tại `http://localhost:8000`
5. ✅ Khởi chạy FastAPI server

### Cách 2: Cài đặt thủ công

```bash
# 1. Clone repository
git clone https://github.com/ThanhHai15112004/web_text_to_speed.git
cd web_text_to_speed

# 2. Tạo virtual environment
python -m venv venv

# 3. Kích hoạt virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# 4. Cài đặt dependencies
pip install -r requirements.txt

# 5. Chạy server
cd backend
uvicorn main:app --host 127.0.0.1 --port 8000

# 6. Mở trình duyệt tại:
# http://localhost:8000
```

---

## 📡 API Endpoints

| Method | Endpoint | Mô tả | Request Body |
|--------|----------|--------|--------------|
| `GET` | `/api/voices` | Lấy danh sách tất cả giọng đọc khả dụng | — |
| `POST` | `/api/tts` | Chuyển văn bản → giọng nói | `{ text, voice, rate, pitch, volume }` |
| `POST` | `/api/stt` | Chuyển giọng nói → văn bản | `multipart/form-data` (file audio) |
| `POST` | `/api/v2v` | Chuyển đổi giọng nói (Voice-to-Voice) | `multipart/form-data` (file + voice params) |

### Ví dụ sử dụng API

#### Text-to-Speech
```bash
curl -X POST http://localhost:8000/api/tts \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Xin chào, tôi là PTH AI",
    "voice": "vi-VN-HoaiMyNeural",
    "rate": "+0%",
    "pitch": "+0Hz",
    "volume": "+0%"
  }' \
  --output speech.mp3
```

#### Speech-to-Text
```bash
curl -X POST http://localhost:8000/api/stt \
  -F "file=@audio.wav"
```

---

## 🌐 Deploy lên Vercel

Dự án đã được cấu hình sẵn cho Vercel:

```bash
# 1. Cài Vercel CLI
npm i -g vercel

# 2. Deploy
vercel --prod
```

Cấu hình routing trong `vercel.json`:
- `/api/*` → Chuyển đến serverless function (`api/index.py`)
- `/*` → Phục vụ file tĩnh từ `frontend/`

---

## 🎨 Giao diện

Ứng dụng được thiết kế với phong cách **hiện đại và cao cấp**:

- 🌙 **Dark theme** mặc định với tông màu tím-xanh gradient
- 💎 **Glassmorphism** — Hiệu ứng kính mờ cho các thẻ UI
- ✨ **Micro-animations** — Hiệu ứng chuyển động mượt mà
- 📱 **Responsive design** — Tương thích mọi kích thước màn hình
- 🎯 **Tab navigation** — Chuyển đổi dễ dàng giữa TTS / STT / V2V

---

## 🤝 Đóng góp

Mọi đóng góp đều được hoan nghênh! Hãy:

1. **Fork** repository này
2. Tạo **branch** mới (`git checkout -b feature/tinh-nang-moi`)
3. **Commit** thay đổi (`git commit -m "Thêm tính năng mới"`)
4. **Push** lên branch (`git push origin feature/tinh-nang-moi`)
5. Tạo **Pull Request**

---

## 📄 Giấy phép

Dự án này được phân phối dưới giấy phép **MIT**. Xem file [LICENSE](LICENSE) để biết thêm chi tiết.

---

## 👤 Tác giả

**Nguyễn Thanh Hải**

- 🔗 GitHub: [@ThanhHai15112004](https://github.com/ThanhHai15112004)

---

<p align="center">
  <b>⭐ Nếu bạn thấy dự án hữu ích, hãy cho một Star trên GitHub nhé! ⭐</b>
</p>
