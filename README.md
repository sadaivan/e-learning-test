# E Learning TEST – EduBot AI 🎓

Platform chatbot AI untuk belajar berbasis **Gemini AI**, lengkap dengan fitur chat multi-turn, analisis dokumen, dan generator soal latihan.

## Fitur
- 💬 **Chat EduBot** – Tanya jawab pelajaran dengan AI
- 📄 **Analisis Dokumen** – Upload gambar/PDF untuk dianalisis
- 📝 **Generator Soal** – Buat soal latihan otomatis per mata pelajaran

## Teknologi
- **Backend**: Node.js + Express
- **AI**: Google Gemini 2.5 Flash API
- **Frontend**: HTML, CSS, Vanilla JS

## Cara Menjalankan

### 1. Clone repo
```bash
git clone https://github.com/USERNAME/REPO_NAME.git
cd REPO_NAME
```

### 2. Install dependencies
```bash
npm install
```

### 3. Buat file `.env`
```bash
cp .env.example .env
```
Isi file `.env` dengan API key Gemini Anda:
```
GEMINI_API_KEY=your_api_key_here
```

> Dapatkan API key gratis di: https://aistudio.google.com/

### 4. Jalankan server
```bash
node index.js
```

### 5. Buka di browser
```
http://localhost:3000
```

## Struktur Folder
```
server/
├── index.js          # Backend Express + Gemini API
├── .env              # API key (tidak di-push ke GitHub)
├── .env.example      # Template .env
├── package.json
└── starter/          # Frontend (HTML, CSS, JS)
    ├── index.html
    ├── style.css
    └── script.js
```
