from fastapi import FastAPI, UploadFile, File, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from services.ai_detection import detect_food_with_kimi

# Inisialisasi pengaman Rate Limiter (Batasi akses per IP Komputer)
limiter = Limiter(key_func=get_remote_address)

app = FastAPI(title="Web Kalori Backend", description="Food Calorie Scanner API MVP")

# Mendaftarkan Limiter Handler ke API kita
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Izinkan Frontend menghubungkan ke Backend (CORS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Server Web Kalori Aktif! Let's go!"}

@app.post("/api/scan-food")
@limiter.limit("5/minute")
async def scan_food(request: Request, image: UploadFile = File(...)):
    print(f"Gambar diterima: {image.filename}")
    
    # 1. Lindungi Server dari File Raksasa (Maks 5 MB)
    MAX_FILE_SIZE = 5 * 1024 * 1024 # 5 MB dalam Byte
    
    # 2. Baca data gambar
    image_bytes = await image.read()
    
    if not image_bytes:
         raise HTTPException(status_code=400, detail="Tidak ada gambar yang diupload.")
         
    if len(image_bytes) > MAX_FILE_SIZE:
         raise HTTPException(status_code=413, detail="Ukuran foto terlalu raksasa (Maksimal 5 MB). Kasihan servernya!")
    
    
    # 2. Kirim gambar ke AI Kimi
    try:
        food_detections = await detect_food_with_kimi(image_bytes)
        
        # 3. Hitung kalori dan makronutrisi dari prediksi
        food_results = []
        total_calories = 0
        total_protein = 0
        total_carbs = 0
        total_fat = 0
        
        for item in food_detections:
            # Pastikan kunci balikan AI aman meskipun typo
            name = item.get("name", "Tidak Dikenal")
            portion = item.get("portion", "1 porsi")
            calories_val = item.get("calories", 0)
            
            # Penguraian Makronutrisi
            protein_val = item.get("protein", 0)
            carbs_val = item.get("carbs", 0)
            fat_val = item.get("fat", 0)
            
            # Pastikan format berupa angka
            try:
                calories = int(calories_val)
                protein = int(protein_val)
                carbs = int(carbs_val)
                fat = int(fat_val)
            except ValueError:
                calories = 0
                protein = 0
                carbs = 0
                fat = 0
            
            nutrition = {
                "name": name.title(),
                "portion": portion,
                "calories": calories,
                "protein": protein,
                "carbs": carbs,
                "fat": fat
            }
            food_results.append(nutrition)
            total_calories += calories
            total_protein += protein
            total_carbs += carbs
            total_fat += fat
            
        print("Selesai deteksi!")
        return {
            "status": "success",
            "foods": food_results,
            "total_calories": total_calories,
            "total_protein": total_protein,
            "total_carbs": total_carbs,
            "total_fat": total_fat
        }
    
    except Exception as e:
        print("Error saat memproses Kimi AI:", e)
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    # Jalankan server jika pakai: python -m api.main (atau via VSCode run)
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
