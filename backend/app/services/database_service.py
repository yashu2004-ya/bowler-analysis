import sqlite3
import json
from typing import Optional, Dict, Any, List
from app.core.config import settings

def get_db_connection():
    conn = sqlite3.connect(settings.DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS analyses (
        analysis_id TEXT PRIMARY KEY,
        bowler_name TEXT,
        age INTEGER,
        bowling_arm TEXT,
        camera_angle TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        status TEXT,
        progress INTEGER DEFAULT 0,
        data_json TEXT
    );
    """)
    conn.commit()
    conn.close()

def save_analysis(analysis_id: str, data: Dict[str, Any]):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT OR REPLACE INTO analyses (analysis_id, bowler_name, age, bowling_arm, camera_angle, status, progress, data_json)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        analysis_id,
        data.get("bowler_name", "Bowler"),
        data.get("age"),
        data.get("bowling_arm", "Right"),
        data.get("camera_angle", "Side View"),
        data.get("status", "completed"),
        data.get("progress", 100),
        json.dumps(data)
    ))
    conn.commit()
    conn.close()

def get_analysis(analysis_id: str) -> Optional[Dict[str, Any]]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT data_json FROM analyses WHERE analysis_id = ?", (analysis_id,))
    row = cursor.fetchone()
    conn.close()
    if row and row["data_json"]:
        return json.loads(row["data_json"])
    return None

def list_analyses() -> List[Dict[str, Any]]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT analysis_id, bowler_name, created_at, status FROM analyses ORDER BY created_at DESC")
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

def delete_analysis(analysis_id: str) -> bool:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM analyses WHERE analysis_id = ?", (analysis_id,))
    deleted = cursor.rowcount > 0
    conn.commit()
    conn.close()
    return deleted
