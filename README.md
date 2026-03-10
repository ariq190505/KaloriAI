# 🥗 KaloriAI - Food Calorie Scanner Web 📸

<div align="center">
  <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python"/>
  <img src="https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi" alt="FastAPI"/>
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS"/>
  <img src="https://img.shields.io/badge/AI_Vision-FF6F00?style=for-the-badge&logo=artificial-intelligence&logoColor=white" alt="AI Vision"/>
</div>

<br>

**KaloriAI** adalah aplikasi berbasis web cerdas yang dirancang untuk membantu Anda melakukan **defisit kalori** dengan mudah! Cukup unggah foto makanan Anda, dan AI kami akan mendeteksi jenis makanan serta memperkirakan jumlah kalori dan nutrisinya secara instan. Tidak perlu lagi pusing menghitung manual! 🚀

---

## ✨ Fitur Utama

### 📸 Smart Food Scanner
Cukup unggah gambar makanan, AI kami akan:
- Mendeteksi jenis makanan
- Memperkirakan porsi makanan
- Menghitung estimasi kalori secara otomatis

### 📊 Tracker Kalori Harian
- Menyimpan histori makanan yang sudah di-scan
- Menggabungkan total kalori harian Anda dengan mudah

### 🎯 Target & Goals
- Tentukan batas kalori harian Anda
- Pantau sisa kalori yang bisa dikonsumsi agar tetap *on-track* dengan target defisit Anda!

---

## 🛠️ Teknologi yang Digunakan

* **Frontend:** HTML5, TailwindCSS, JavaScript
* **Backend:** Python, FastAPI, Uvicorn
* **AI Model:** Vision Models (OpenAI Vision / Gemini / Qwen / LLaVA)
* **API Nutrisi:** Integrasi dengan USDA / Nutritionix / Edamam
* **Database:** SQLite

---

## 🚀 Cara Menjalankan Project (Instalasi)

### 1. Clone Repository 
```bash
git clone https://github.com/ariq190505/KaloriAI.git
cd KaloriAI
```

### 2. Setup Backend
Masuk ke folder backend, buat *virtual environment*, dan jalankan server FASTAPI:
```bash
cd backend
python -m venv .venv

# Di Windows:
.venv\Scripts\activate
# Di Mac/Linux:
# source .venv/bin/activate

pip install -r ../requirements.txt

# Menjalankan server (contoh)
# uvicorn main:app --reload
```

### 3. Setup Frontend
Buka folder `frontend/` dan jalankan `index.html` di browser favorit Anda. Anda juga bisa menggunakan ekstensi **Live Server** di VS Code untuk pengalaman development yang lebih baik.

---

## 🗺️ Roadmap Pengembangan

- [ ] **Fase 1 (MVP):** Sistem Upload gambar & AI deteksi kalori dasar.
- [ ] **Fase 2:** Sistem login, tracker harian, dan riwayat makanan.
- [ ] **Fase 3:** Rekomendasi makanan dari AI & Dashboard interaktif.
- [ ] **Fitur Masa Depan:** Scan Barcode makanan, Meal Planner, AI Diet Coach.

---

## 👥 Cocok Untuk Siapa?
Aplikasi ini dibuat khusus untuk:
* ✅ Pejuang Diet & Defisit Kalori
* ✅ Fitness Enthusiast
* ✅ Siapapun yang ingin mulai mengatur pola makan dengan lebih sehat 🥗

---

💡 *Dibuat dengan ❤️ untuk membantu Anda mencapai tubuh sehat dan ideal!*
