from ..database import get_connection, release_connection
from psycopg2.extras import RealDictCursor

def get_all_assessments(section_code=None, academic_year=None, semester=None, subject_code=None):
    try:
        db = get_connection()
        cursor = db.cursor(cursor_factory=RealDictCursor)
        
        lo_query = """
            SELECT code, description
            FROM learning_outcome
            WHERE 1=1
        """
        lo_params = []
        
        if section_code:
            lo_query += " AND section_code = %s"
            lo_params.append(section_code)
        
        if academic_year:
            lo_query += " AND academic_year = %s"
            lo_params.append(academic_year)
        
        if semester:
            lo_query += " AND semester = %s"
            lo_params.append(semester)
        
        if subject_code:
            lo_query += " AND subject_code = %s"
            lo_params.append(subject_code)
        
        lo_query += " ORDER BY code"
        cursor.execute(lo_query, lo_params)
        learning_outcomes = cursor.fetchall()
        
        ag_query = """
            SELECT DISTINCT group_title, weight
            FROM assessment_group
            WHERE 1=1
        """
        ag_params = []

        if section_code:
            ag_query += " AND section_code = %s"
            ag_params.append(section_code)

        if academic_year:
            ag_query += " AND academic_year = %s"
            ag_params.append(academic_year)

        if semester:
            ag_query += " AND semester = %s"
            ag_params.append(semester)

        if subject_code:
            ag_query += " AND subject_code = %s"
            ag_params.append(subject_code)

        ag_query += " ORDER BY group_title"
        cursor.execute(ag_query, ag_params)
        assessment_groups = cursor.fetchall()
        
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
            'learning_outcomes': learning_outcomes,
            'assessment_groups': assessment_groups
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

def add_new_assessment(title, date_held, description, max_score, benchmark, type_val, 
                       group_title, section_code, academic_year, semester, subject_code):
    try:
        db = get_connection()
        cursor = db.cursor()
        
        query = """
            INSERT INTO assessment 
            (title, description, max_score, type, group_title, section_code, 
             academic_year, semester, subject_code, date_taken, benchmark)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """
        
        cursor.execute(query, (title, description, max_score, type_val, group_title, 
                              section_code, academic_year, semester, subject_code, 
                              date_held, benchmark))
        db.commit()
        
        return True
    except Exception as e:
        print(f"Error adding assessment: {e}")
        db.rollback()
        raise
    finally:
        cursor.close()
        release_connection(db)

def add_assessment_learning_outcomes(title, section_code, academic_year, 
                                     semester, subject_code, learning_outcome_codes):
    try:
        db = get_connection()
        cursor = db.cursor()
        
        for outcome_code in learning_outcome_codes:
            query = """
                INSERT INTO assessment_learning_outcome 
                (title, section_code, academic_year, semester, subject_code, learning_outcome_code)
                VALUES (%s, %s, %s, %s, %s, %s)
            """
            
            cursor.execute(query, (title, section_code, academic_year, semester, 
                                  subject_code, outcome_code))
        
        db.commit()
        return True
    except Exception as e:
        print(f"Error adding assessment learning outcomes: {e}")
        db.rollback()
        raise
    finally:
        cursor.close()
        release_connection(db)

def update_assessment(old_title, new_title, date_held, description, max_score, benchmark, 
                     type_val, group_title, section_code, academic_year, semester, 
                     subject_code, learning_outcome_codes):
    try:
        db = get_connection()
        cursor = db.cursor()
        
        # Update assessment
        query = """
            UPDATE assessment 
            SET title = %s, description = %s, max_score = %s, type = %s, 
                group_title = %s, date_taken = %s, benchmark = %s
            WHERE title = %s 
            AND section_code = %s 
            AND academic_year = %s
            AND semester = %s
            AND subject_code = %s
        """
        
        cursor.execute(query, (new_title, description, max_score, type_val, group_title, 
                              date_held, benchmark, old_title, section_code, academic_year, 
                              semester, subject_code))
        
        delete_query = """
            DELETE FROM assessment_learning_outcome
            WHERE title = %s 
            AND section_code = %s 
            AND academic_year = %s
            AND semester = %s
            AND subject_code = %s
        """
        cursor.execute(delete_query, (new_title, section_code, academic_year, semester, subject_code))
        
        for outcome_code in learning_outcome_codes:
            insert_query = """
                INSERT INTO assessment_learning_outcome 
                (title, section_code, academic_year, semester, subject_code, learning_outcome_code)
                VALUES (%s, %s, %s, %s, %s, %s)
            """
            cursor.execute(insert_query, (new_title, section_code, academic_year, semester, 
                                         subject_code, outcome_code))
        
        db.commit()
        return True
    except Exception as e:
        print(f"Error updating assessment: {e}")
        db.rollback()
        raise
    finally:
        cursor.close()
        release_connection(db)