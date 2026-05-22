import math

# Coordinates (Latitude, Longitude) for major agricultural districts in Maharashtra, Gujarat, and Uttar Pradesh.
DISTRICT_COORDS = {
    # Maharashtra
    "nashik": (20.0018, 73.7898),
    "pune": (18.5204, 73.8567),
    "mumbai": (19.0760, 72.8777),
    "nagpur": (21.1458, 79.0882),
    "jalgaon": (21.0074, 75.5626),
    "ahmednagar": (19.0948, 74.7480),
    
    # Gujarat
    "anand": (22.5645, 72.9289),
    "ahmedabad": (23.0225, 72.5714),
    "surat": (21.1702, 72.8311),
    "rajkot": (22.3039, 70.8022),
    "gondal": (21.9625, 70.7936),
    "vadodara": (22.3072, 73.1812),
    
    # Uttar Pradesh
    "agra": (27.1767, 78.0081),
    "kanpur": (26.4499, 80.3319),
    "lucknow": (26.8467, 80.9462),
    "varanasi": (25.3176, 82.9739),
    "hapur": (28.7306, 77.7758),
    "prayagraj": (25.4358, 81.8463)
}

# Coordinate mapping for active APMC Mandis
MANDI_COORDS = {
    # Maharashtra
    "lasalgaon apmc": (20.1444, 74.2250),   # Onion Capital (Nashik district)
    "nashik apmc": (19.9975, 73.7968),
    "pune apmc": (18.4965, 73.8645),
    "nagpur apmc": (21.1394, 79.1172),
    "mumbai (vashi) apmc": (19.0664, 73.0011),
    "jalgaon apmc": (21.0090, 75.5710),
    
    # Gujarat
    "gondal apmc": (21.9587, 70.8005),      # Cotton & Onion Giant (Rajkot district)
    "anand apmc": (22.5510, 72.9390),
    "ahmedabad apmc": (22.9972, 72.5985),
    "rajkot apmc": (22.3160, 70.8122),
    "surat apmc": (21.1980, 72.8432),
    "vadodara apmc": (22.3125, 73.1990),
    
    # Uttar Pradesh
    "agra apmc": (27.1650, 77.9890),        # Potato Giant
    "kanpur apmc": (26.4710, 80.3120),
    "lucknow apmc": (26.8720, 80.9130),
    "varanasi apmc": (25.3310, 82.9540),
    "hapur apmc": (28.7280, 77.7840),
    "prayagraj apmc": (25.4210, 81.8290)
}

# Map mandis to the districts they serve / are physically located in
MANDI_DISTRICTS = {
    "lasalgaon apmc": "nashik",
    "nashik apmc": "nashik",
    "pune apmc": "pune",
    "nagpur apmc": "nagpur",
    "mumbai (vashi) apmc": "mumbai",
    "jalgaon apmc": "jalgaon",
    "gondal apmc": "gondal",
    "anand apmc": "anand",
    "ahmedabad apmc": "ahmedabad",
    "rajkot apmc": "rajkot",
    "surat apmc": "surat",
    "vadodara apmc": "vadodara",
    "agra apmc": "agra",
    "kanpur apmc": "kanpur",
    "lucknow apmc": "lucknow",
    "varanasi apmc": "varanasi",
    "hapur apmc": "hapur",
    "prayagraj apmc": "prayraj"
}

def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate the great-circle distance between two points on the Earth's surface
    using the Haversine formula. Returns distance in kilometers.
    """
    # Earth radius in kilometers
    R = 6371.0
    
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)
    
    a = math.sin(delta_phi / 2.0) ** 2 + \
        math.cos(phi1) * math.cos(phi2) * \
        math.sin(delta_lambda / 2.0) ** 2
        
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    
    distance = R * c
    return round(distance, 1)

def get_distance_to_mandi(district_name: str, mandi_name: str) -> float:
    """
    Returns distance (in km) between the center of a district and a specific mandi.
    If either is not found, returns a default distance based on regional averages.
    """
    district_clean = district_name.strip().lower()
    mandi_clean = mandi_name.strip().lower()
    
    if district_clean in DISTRICT_COORDS and mandi_clean in MANDI_COORDS:
        dist_lat, dist_lon = DISTRICT_COORDS[district_clean]
        mandi_lat, mandi_lon = MANDI_COORDS[mandi_clean]
        return haversine_distance(dist_lat, dist_lon, mandi_lat, mandi_lon)
    
    # Realistic default fallbacks if exact lat-longs are missing
    if mandi_clean in MANDI_DISTRICTS:
        mandi_home_district = MANDI_DISTRICTS[mandi_clean]
        if mandi_home_district == district_clean:
            return 15.0  # Locally within the same district
        
    return 45.0  # Typical inter-district average distance in km
