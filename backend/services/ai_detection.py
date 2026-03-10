import os
import httpx
import base64
import json
from dotenv import load_dotenv

async def detect_food_with_kimi(image_bytes: bytes):
    load_dotenv()
    # Bersihkan quote & spaces in case ada typo kopi-paste
    KIMI_API_KEY = os.getenv("KIMI_API_KEY", "").strip().strip('"').strip("'")

    if not KIMI_API_KEY or KIMI_API_KEY == "ISI_API_KEY_KIMI_ANDA_DISINI":
        raise Exception("KIMI_API_KEY belum di-set di file .env")

    base64_image = base64.b64encode(image_bytes).decode('utf-8')
    
    # Header khusus untuk Anthropic (Claude Code) API mode dari Kimi
    headers = {
        "x-api-key": KIMI_API_KEY,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
        "user-agent": "Claude/1.0.0 (Macintosh; Intel Mac OS X 10_15_7)" # Header ini diperlukan Kimi untuk mode Coding.
    }
    
    prompt = """
    Kamu adalah ahli gizi profesional sedunia. Analisis gambar makanan ini dan berikan daftar nama spesifik makanan yang ada di dalamnya beserta estimasi porsinya (seperti '1 mangkuk', '1 potong'). 
    SELAIN ITU, taksir secara logis ESTIMASI KALORINYA berdasarkan referensi gizi global. Angka kalori wajib berupa integer (bilangan bulat).
    TAMBAHAN: Taksir juga kandungan MAKRONUTRISI utama: Protein, Karbohidrat, dan Lemak dalam satuan gram (harus integer).
    
    KEMBALIKAN JAWABAN HANYA BERUPA ARRAY JSON SEPERTI CONTOH DI BAWAH INI, TANPA TEKS LAIN ATAU KUTIPAN MARKDOWN SAMA SEKALI:
    [
        {"name": "Nasi Goreng Kampung", "portion": "1 porsi sedang", "calories": 450, "protein": 12, "carbs": 50, "fat": 15},
        {"name": "Telur Mata Sapi", "portion": "1 butir", "calories": 92, "protein": 6, "carbs": 1, "fat": 7}
    ]
    """

    # Format Request style Anthropic/Claude
    payload = {
        "model": "kimi-k2.5", # Model utama Kimi
        "max_tokens": 1024,
        "messages": [
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": prompt},
                    {
                        "type": "image",
                        "source": {
                            "type": "base64",
                            "media_type": "image/jpeg",
                            "data": base64_image
                        }
                    }
                ]
            }
        ]
    }
    
    async with httpx.AsyncClient(timeout=45.0) as client:
        # Endpoint khusus Kimi yang support format Anthropic Messages
        response = await client.post("https://api.kimi.com/coding/v1/messages", headers=headers, json=payload)
        
        if response.status_code != 200:
            raise Exception(f"Kimi API Error: {response.text}")
            
        result = response.json()
        
        # Mengekstrak output json dari response log object Anthropic format
        content = result['content'][0]['text']
        
        clean_content = content.replace("```json", "").replace("```", "").strip()
        
        try:
            food_list = json.loads(clean_content)
            return food_list
        except json.JSONDecodeError:
            raise Exception("Kimi merespons dengan format yang tidak valid. Coba lagi.")
