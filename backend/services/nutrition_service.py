# Database Kalori Internal Sementara (Dicocokkan dengan Prediksi AI)
# Format: {"nama makanan": kalori per porsi standar}
NUTRITION_DB = {
    "nasi putih": 130, # Kalori untuk porsi standard nasi (100-150g)
    "nasi goreng": 350,
    "telur mata sapi": 92,
    "telur dadar": 110,
    "telur rebus": 78,
    "ayam goreng": 260,
    "ayam bakar": 200,
    "tempe goreng": 50, # Per potong
    "tahu goreng": 35, # Per potong
    "sayur asem": 80,
    "sayur sop": 50,
    "rendang": 195, # Per potong
    "mie goreng": 380,
    "krupuk": 20, # Per keping
    "pisang": 90,
    "apel": 95,
    "jeruk": 60,
    "susu sapi": 150 # Per gelas
}

def get_nutrition(food_name: str, portion_description: str):
    """
    Fungsi ini dipanggil setelah Kimi mendeteksi ada makanan bernama `food_name`.
    Fungsi ini akan mencari `food_name` di database lokal kita.
    """
    lookup_name = food_name.lower().strip()
    
    # Pencarian eksak
    if lookup_name in NUTRITION_DB:
        return {
            "name": food_name.title(),
            "portion": portion_description,
            "calories": NUTRITION_DB[lookup_name]
        }
        
    # Pencarian dengan kata kunci (Fuzzy search sederhana)
    # Jika lookup_name memuat kata di dalam DB (contoh. "nasi putih anget" -> "nasi putih")
    for db_name, calories in NUTRITION_DB.items():
        if db_name in lookup_name or lookup_name in db_name:
             return {
                "name": food_name.title(),
                "portion": portion_description,
                "calories": calories
             }
             
    # Jika makanan benar-benar tidak diketahui kalori ny
    return {
        "name": food_name.title(),
        "portion": portion_description,
        "calories": 100 # Angka default MVP random jika data belum tesedia
    }
