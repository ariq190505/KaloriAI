# 🥗 Food Calorie Scanner Web – Project Planning

## 1. Project Overview

Web ini bertujuan membantu pengguna melakukan **defisit kalori** dengan cara:

* Mengunggah foto makanan
* AI mengenali jenis makanan
* Sistem memperkirakan kalori dan nutrisi
* Menyimpan konsumsi kalori harian pengguna

Target utama:
Membantu pengguna mengetahui **perkiraan kalori makanan tanpa harus menghitung manual**.

---

# 2. Core Features (MVP)

## 📸 Food Image Scanner

Pengguna dapat mengunggah gambar makanan.

Fungsi:

* Deteksi jenis makanan
* Estimasi porsi
* Estimasi kalori

Output contoh:

```
Detected Food:
- White Rice (150g)
- Fried Chicken (100g)

Calories:
Rice: 195 kcal
Chicken: 250 kcal

Total: 445 kcal
```

---

## 📊 Daily Calorie Tracker

Fungsi:

* Menyimpan makanan yang sudah discan
* Menjumlahkan kalori harian

Contoh:

```
Breakfast : 400 kcal
Lunch : 600 kcal
Dinner : 500 kcal

Total : 1500 kcal
Remaining : 300 kcal
```

---

## 🎯 Calorie Goal

User dapat menentukan:

* Target kalori harian
* Target defisit kalori

Contoh:

```
Daily Target : 1800 kcal
Consumed : 1500 kcal
Remaining : 300 kcal
```

---

# 3. System Architecture

```
User
 │
 ▼
Frontend (Web UI)
 │
 ▼
Backend API (FastAPI)
 │
 ├── Image Recognition AI
 │
 ├── Food Detection
 │
 └── Nutrition API
 │
 ▼
Database
```

---

# 4. Tech Stack

## Frontend

* HTML
* TailwindCSS
* JavaScript / React (optional)

## Backend

* Python
* FastAPI
* Uvicorn

## AI Vision Model

Beberapa opsi:

* OpenAI Vision
* Gemini Vision
* Qwen VL
* LLaVA

## Nutrition Data API

Beberapa sumber data nutrisi:

* USDA FoodData Central
* Nutritionix
* Edamam

---

# 5. Project Structure

```
food-calorie-scanner
│
├── backend
│   ├── main.py
│   ├── routes
│   │   └── scan_food.py
│   ├── services
│   │   ├── ai_detection.py
│   │   └── nutrition_service.py
│   └── models
│       └── food_model.py
│
├── frontend
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── database
│   └── db.sqlite
│
└── README.md
```

---

# 6. API Design

## Upload Food Image

POST

```
/api/scan-food
```

Request:

```
multipart/form-data
image: file
```

Response:

```
{
  "foods": [
    {
      "name": "white rice",
      "portion": "150g",
      "calories": 195
    },
    {
      "name": "fried chicken",
      "portion": "100g",
      "calories": 250
    }
  ],
  "total_calories": 445
}
```

---

# 7. Development Phases

## Phase 1 — Basic MVP

Tujuan: membuat sistem minimal yang sudah bisa digunakan.

Fitur:

* Upload gambar makanan
* AI mengenali makanan
* Estimasi kalori
* Tampilkan hasil

Estimasi waktu:
1–2 hari

---

## Phase 2 — Food Log System

Fitur tambahan:

* Simpan riwayat makanan
* Kalkulasi kalori harian
* Target kalori user

Estimasi waktu:
2–3 hari

---

## Phase 3 — Smart Features

Fitur lanjutan:

* AI rekomendasi makanan
* AI estimasi porsi lebih akurat
* Grafik kalori
* Dashboard

Estimasi waktu:
3–5 hari

---

# 8. Potential Challenges

## Estimasi Porsi

AI sulit menentukan berat makanan hanya dari gambar.

Solusi:

* Minta user memilih estimasi porsi.

Contoh:

```
Small
Medium
Large
```

---

## Makanan Campuran

Contoh:

* Nasi goreng
* Gado-gado
* Soto

Solusi:
AI mendeteksi beberapa komponen makanan.

---

# 9. Future Features

Beberapa fitur lanjutan:

* Barcode scanner makanan
* Meal planner
* AI diet coach
* Weight progress tracker
* Mobile app version

---

# 10. Success Metrics

Indikator keberhasilan:

* Akurasi deteksi makanan
* Akurasi estimasi kalori
* Kemudahan penggunaan
* Jumlah makanan yang berhasil discan

---

# 11. Target Users

Target pengguna:

* Orang yang sedang diet
* Fitness enthusiast
* Orang yang ingin menjaga pola makan
* Pengguna yang ingin defisit kalori

---

# 12. Project Goal

Membuat web sederhana yang dapat:

* mengenali makanan dari gambar
* memperkirakan kalori
* membantu pengguna mencapai target defisit kalori
