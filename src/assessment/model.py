from ..database import get_connection, release_connection
from psycopg2.extras import RealDictCursor

def get_all_assessments(section_code=None, academic_year=None, semester=None):
    try:
        db = get_connection()
        cursor = db.cursor(cursor_factory=RealDictCursor)
        query = """
            SELECT 
                *
            FROM assessment
            WHERE 1=1
        """
        
        params = []
        
        if section_code:
            query += " AND section_code = %s"
            params.append(section_code)
        
        if academic_year:
            query += " AND academic_year = %s"
            params.append(academic_year)
        
        if semester:
            query += " AND semester = %s"
            params.append(semester)
        
        query += " ORDER BY date_taken DESC"
        
        cursor.execute(query, params)
        return cursor.fetchall()
    except Exception as e:
        print(f"Error: {e}")
    finally:
        cursor.close()
        release_connection(db)
