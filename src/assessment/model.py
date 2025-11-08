from ..database import get_connection, release_connection
from psycopg2.extras import RealDictCursor

def get_all_assessments(section_code=None, academic_year=None, semester=None, subject_code=None):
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
        
        if subject_code:
            query += " AND subject_code = %s"
            params.append(subject_code)
        
        query += " ORDER BY date_taken DESC"
        
        cursor.execute(query, params)
        return cursor.fetchall()
    except Exception as e:
        print(f"Error: {e}")
    finally:
        cursor.close()
        release_connection(db)

def delete_assessment_by_id(title, section_code, academic_year, semester):
    try:
        db = get_connection()
        cursor = db.cursor()
        
        query = """
            DELETE FROM assessment
            WHERE title = %s 
            AND section_code = %s 
            AND academic_year = %s
            AND semester = %s
        """
        
        cursor.execute(query, (title, section_code, academic_year, semester))
        db.commit()
        
        deleted_rows = cursor.rowcount
        
        return deleted_rows > 0
    except Exception as e:
        print(f"Error deleting assessment: {e}")
        db.rollback()
        raise
    finally:
        cursor.close()
        release_connection(db)