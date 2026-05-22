import sqlite3
import os
from typing import List, Dict, Any

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "agrimandi.db")

def get_db_connection():
    """Returns a connection to the SQLite database with dictionary-like row factory."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initializes the database and creates the mandi_prices table if it doesn't exist."""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Create the daily prices table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS mandi_prices (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT NOT NULL,          -- YYYY-MM-DD
            state TEXT NOT NULL,
            district TEXT NOT NULL,
            mandi_name TEXT NOT NULL,
            commodity TEXT NOT NULL,     -- Standardized English name (e.g. Potato, Tomato, Onion)
            variety TEXT,
            arrival_volume REAL,         -- In metric tonnes
            min_price REAL,              -- Rs per quintal (100 kg)
            max_price REAL,              -- Rs per quintal
            modal_price REAL NOT NULL,    -- Most common market price (used for forecast/ranking)
            UNIQUE(date, mandi_name, commodity, variety) ON CONFLICT REPLACE
        )
    """)
    
    # Create indexes for rapid querying
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_query ON mandi_prices (commodity, district)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_historical ON mandi_prices (commodity, mandi_name, date)")
    
    conn.commit()
    conn.close()
    print(f"Database initialized at: {DB_PATH}")

def insert_prices(prices: List[Dict[str, Any]]):
    """Inserts a batch of price records into the database."""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.executemany("""
        INSERT INTO mandi_prices (date, state, district, mandi_name, commodity, variety, arrival_volume, min_price, max_price, modal_price)
        VALUES (:date, :state, :district, :mandi_name, :commodity, :variety, :arrival_volume, :min_price, :max_price, :modal_price)
    """, prices)
    
    conn.commit()
    conn.close()

def get_today_prices(commodity: str, district: str) -> List[Dict[str, Any]]:
    """
    Retrieves the most recent prices for a commodity in a given district or surrounding districts.
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Find the most recent date available in the database for this commodity to simulate "today's live data"
    cursor.execute("""
        SELECT MAX(date) FROM mandi_prices 
        WHERE commodity = ? AND (district = ? OR state IN (
            SELECT state FROM mandi_prices WHERE district = ? LIMIT 1
        ))
    """, (commodity, district, district))
    
    latest_date_row = cursor.fetchone()
    if not latest_date_row or latest_date_row[0] is None:
        conn.close()
        return []
    
    latest_date = latest_date_row[0]
    
    # First, query mandis inside the user's specific district
    cursor.execute("""
        SELECT date, state, district, mandi_name, commodity, variety, arrival_volume, min_price, max_price, modal_price
        FROM mandi_prices
        WHERE commodity = ? AND district = ? AND date = ?
        ORDER BY modal_price ASC
    """, (commodity, district, latest_date))
    
    results = [dict(row) for row in cursor.fetchall()]
    
    # If we have fewer than 3 mandis in this district, fetch from neighboring mandis in the same state
    if len(results) < 3:
        cursor.execute("""
            SELECT state FROM mandi_prices WHERE district = ? LIMIT 1
        """, (district,))
        state_row = cursor.fetchone()
        if state_row:
            state = state_row[0]
            cursor.execute("""
                SELECT date, state, district, mandi_name, commodity, variety, arrival_volume, min_price, max_price, modal_price
                FROM mandi_prices
                WHERE commodity = ? AND state = ? AND district != ? AND date = ?
                ORDER BY modal_price ASC
                LIMIT ?
            """, (commodity, state, district, latest_date, 5 - len(results)))
            
            results.extend([dict(row) for row in cursor.fetchall()])
            
    conn.close()
    return results

def get_historical_prices(commodity: str, mandi_name: str, limit: int = 180) -> List[Dict[str, Any]]:
    """
    Retrieves historical price records for a crop and mandi sorted chronologically.
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT date, arrival_volume, min_price, max_price, modal_price
        FROM mandi_prices
        WHERE commodity = ? AND mandi_name = ?
        ORDER BY date ASC
    """, (commodity, mandi_name))
    
    rows = cursor.fetchall()
    conn.close()
    
    # If the limit is active, take the latest `limit` elements but preserve chronological order
    if len(rows) > limit:
        rows = rows[-limit:]
        
    return [dict(row) for row in rows]
