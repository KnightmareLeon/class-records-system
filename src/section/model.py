from ..database import get_connection, release_connection
from psycopg2.extras import RealDictCursor

def get_all_sections(faculty_id):
    try:
        db = get_connection()
        cursor = db.cursor(cursor_factory=RealDictCursor)
        query = """
            SELECT subject_code, section_code, academic_year, 
                   CASE semester
                       WHEN 1 THEN '1st Semester'
                       WHEN 2 THEN '2nd Semester'
                       WHEN 3 THEN 'Summer Term'
                   END AS semester
            FROM section 
            WHERE faculty_id=%s
        """
        cursor.execute(query, (faculty_id,))
        return cursor.fetchall()
    except Exception as e:
        print(f"Error: {e}")
    finally:
        cursor.close()
        release_connection(db)

