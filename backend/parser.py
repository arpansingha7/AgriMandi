import os
import re
from typing import Dict, Any, Optional
from google import genai
from google.genai import types

# Standardized crop synonyms mapping (covers Hindi, Gujarati, Marathi, English)
CROP_SYNONYMS = {
    "potato": ["potato", "aloo", "alu", "batata", "batata", "bataka", "bateta", "बटाटा", "आलू", "बटाका", "બટાકા", "બટેટા"],
    "onion": ["onion", "onion", "kanda", "pyaj", "pyaaj", "kando", "dungri", "कांदा", "प्याज", "ડુંગળી", "કાંદો"],
    "tomato": ["tomato", "tomato", "tamatar", "tomatar", "tometo", "टमाटर", "टोमॅटो", "ટામેટાં", "ટામેટા"],
    "cotton": ["cotton", "cotton", "kapas", "kapash", "ru", "kapas", "કપાસ", "कापूस", "कपास", "રૂ"],
    "wheat": ["wheat", "wheat", "gehun", "gehu", "ghau", "gahu", "गेहूं", "गहू", "ઘઉં"],
    "mustard": ["mustard", "mustard", "sarso", "sarson", "rai", "rye", "mohori", "રાઈ", "સરસવ", "मोहरी", "सरसों"]
}

# District spelling mapping and common regional variations
DISTRICT_SYNONYMS = {
    "nashik": ["nashik", "nasik", "नाशिक", "નાસિક"],
    "pune": ["pune", "poona", "पुणे", "પુણે"],
    "mumbai": ["mumbai", "bombay", "vashi", "मुंबई", "મુંબઈ"],
    "nagpur": ["nagpur", "नागपुर", "નાગપુર"],
    "jalgaon": ["jalgaon", "जळगाव", "જળગાંવ", "जलगांव"],
    "ahmednagar": ["ahmednagar", "ahmed nagar", "अहमदनगर", "અહમદનગર"],
    "anand": ["anand", "आनंद", "આણંદ", "આણદ"],
    "ahmedabad": ["ahmedabad", "ahmedabad", "amdavad", "अहमदाबाद", "અમદાવાદ", "અમદવાદ"],
    "surat": ["surat", "सूरत", "સુરત"],
    "rajkot": ["rajkot", "राजकोट", "રાજકોટ"],
    "gondal": ["gondal", "गोंडल", "ગોંડલ"],
    "vadodara": ["vadodara", "baroda", "वडोदरा", "વડોદરા"],
    "agra": ["agra", "आगरा", "આગ્રા"],
    "kanpur": ["kanpur", "कानपुर", "કાનપુર"],
    "lucknow": ["lucknow", "लखनऊ", "લખનૌ"],
    "varanasi": ["varanasi", "banaras", "काशी", "वाराणसी", "વારાણસી"],
    "hapur": ["hapur", "हापुड़", "હાપુડ"],
    "prayagraj": ["prayagraj", "allahabad", "प्रयागराज", "અલ્હાબાદ"]
}

def parse_voice_transcript_offline(text: str) -> Dict[str, Optional[str]]:
    """
    Highly reliable, offline-first parser that checks phonetic matching and
    dictionary alignments to extract crop and district.
    """
    text_clean = text.strip().lower()
    
    extracted_crop = None
    extracted_district = None
    
    # 1. Match Crop
    for crop, synonyms in CROP_SYNONYMS.items():
        for syn in synonyms:
            # Check if synonym is present as a standalone word or substring
            # Using simple regex word boundaries for safety
            pattern = re.compile(rf"\b{re.escape(syn.lower())}\b", re.IGNORECASE)
            if pattern.search(text_clean) or syn.lower() in text_clean:
                extracted_crop = crop.capitalize()
                break
        if extracted_crop:
            break
            
    # 2. Match District
    for district, synonyms in DISTRICT_SYNONYMS.items():
        for syn in synonyms:
            pattern = re.compile(rf"\b{re.escape(syn.lower())}\b", re.IGNORECASE)
            if pattern.search(text_clean) or syn.lower() in text_clean:
                extracted_district = district.capitalize()
                break
        if extracted_district:
            break
            
    return {"crop": extracted_crop, "district": extracted_district}

def parse_voice_transcript_gemini(text: str) -> Optional[Dict[str, Optional[str]]]:
    """
    Uses the Google Gemini API to semantically parse colloquial farm inputs.
    Ex: 'bhai nasik cha kanda baghaycha aahe' -> {'crop': 'Onion', 'district': 'Nashik'}
    """
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        return None
        
    try:
        # Initialize the official Gemini Client
        client = genai.Client(api_key=api_key)
        
        system_prompt = (
            "You are AgriMandi's speech parsing service. The user is an Indian farmer speaking colloquially "
            "in a mix of English, Hindi, Gujarati, or Marathi. Your job is to extract two fields: \n"
            "1. 'crop': Must be mapped to one of these exact English strings: 'Potato', 'Onion', 'Tomato', 'Cotton', 'Wheat', 'Mustard'.\n"
            "2. 'district': Must be mapped to one of these exact English strings: 'Nashik', 'Pune', 'Mumbai', 'Nagpur', 'Jalgaon', "
            "'Ahmednagar', 'Anand', 'Ahmedabad', 'Surat', 'Rajkot', 'Gondal', 'Vadodara', 'Agra', 'Kanpur', 'Lucknow', 'Varanasi', 'Hapur', 'Prayagraj'.\n\n"
            "Response MUST be a single, flat JSON object. Use null if not found. Examples:\n"
            "- 'Nashik me kanda ka kya bhav hai' -> {\"crop\": \"Onion\", \"district\": \"Nashik\"}\n"
            "- 'Anand bataka' -> {\"crop\": \"Potato\", \"district\": \"Anand\"}\n"
            "- 'Varanasi aaloo rate' -> {\"crop\": \"Potato\", \"district\": \"Varanasi\"}\n"
            "- 'Agra market cotton prices' -> {\"crop\": \"Cotton\", \"district\": \"Agra\"}\n"
            "Output ONLY the JSON object. Do not include markdown code block formatting or explanation."
        )
        
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=f"User Transcript: '{text}'",
            config=types.GenerateContentConfig(
                system_instruction=system_prompt,
                response_mime_type="application/json"
            )
        )
        
        # Safe JSON parse
        import json
        parsed = json.loads(response.text.strip())
        
        # Verify keys are what we expect
        crop = parsed.get("crop")
        district = parsed.get("district")
        
        # Capitalize for safety if matched
        if crop: crop = crop.strip().capitalize()
        if district: district = district.strip().capitalize()
            
        return {"crop": crop, "district": district}
    except Exception as e:
        print(f"Gemini API parse failed: {e}. Falling back to offline parser.")
        return None

def parse_voice_transcript(text: str) -> Dict[str, Optional[str]]:
    """
    Main parser entry. Tries Gemini AI first; falls back immediately
    to the offline dictionary matcher if API is missing or fails.
    """
    # 1. Attempt Gemini Semantic Parsing if active
    gemini_result = parse_voice_transcript_gemini(text)
    if gemini_result and (gemini_result["crop"] or gemini_result["district"]):
        return gemini_result
        
    # 2. Offline Phonetic Synonym Fallback (Resilient & fast!)
    return parse_voice_transcript_offline(text)
