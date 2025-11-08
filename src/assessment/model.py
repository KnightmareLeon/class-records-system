from ..database import get_connection, release_connection
from psycopg2.extras import RealDictCursor

def get_all_assessments(section_code=None, academic_year=None, semester=None, subject_code=None):
    try:
        db = get_connection()
        cursor = db.cursor(cursor_factory=RealDictCursor)
        
        # First, get all unique learning outcomes for this section/subject
        lo_query = """
            SELECT DISTINCT lo.code
            FROM learning_outcome lo
            WHERE 1=1
        """
        lo_params = []
        
        if section_code:
            lo_query += " AND lo.section_code = %s"
            lo_params.append(section_code)
        
        if academic_year:
            lo_query += " AND lo.academic_year = %s"
            lo_params.append(academic_year)
        
        if semester:
            lo_query += " AND lo.semester = %s"
            lo_params.append(semester)
        
        if subject_code:
            lo_query += " AND lo.subject_code = %s"
            lo_params.append(subject_code)
        
        lo_query += " ORDER BY lo.code"
        cursor.execute(lo_query, lo_params)
        learning_outcomes = [row['code'] for row in cursor.fetchall()]
        
        # Now get assessments with their linked learning outcomes
        query = """
            SELECT 
                a.*,
                ARRAY_AGG(DISTINCT alo.learning_outcome_code) FILTER (WHERE alo.learning_outcome_code IS NOT NULL) as linked_outcomes
            FROM assessment a
            LEFT JOIN assessment_learning_outcome alo 
                ON a.title = alo.title 
                AND a.section_code = alo.section_code 
                AND a.academic_year = alo.academic_year 
                AND a.semester = alo.semester
                AND a.subject_code = alo.subject_code
            WHERE 1=1
        """
        
        params = []
        
        if section_code:
            query += " AND a.section_code = %s"
            params.append(section_code)
        
        if academic_year:
            query += " AND a.academic_year = %s"
            params.append(academic_year)
        
        if semester:
            query += " AND a.semester = %s"
            params.append(semester)
        
        if subject_code:
            query += " AND a.subject_code = %s"
            params.append(subject_code)
        
        query += " GROUP BY a.title, a.section_code, a.academic_year, a.semester, a.subject_code ORDER BY a.date_taken DESC"
        
        cursor.execute(query, params)
        assessments = cursor.fetchall()
        
        return {
            'assessments': assessments,
            'learning_outcomes': learning_outcomes
        }
    except Exception as e:
        print(f"Error: {e}")
        raise
    finally:
        cursor.close()
        release_connection(db)

def delete_assessment_by_id(title, section_code, academic_year, semester, subject_code):
    try:
        db = get_connection()
        cursor = db.cursor()
        
        query = """
            DELETE FROM assessment
            WHERE title = %s 
            AND section_code = %s 
            AND academic_year = %s
            AND semester = %s
            AND subject_code = %s
        """
        
        cursor.execute(query, (title, section_code, academic_year, semester, subject_code))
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