from ..database import get_connection, release_connection, execute_query, FetchMode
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

def get_academic_years() -> list[str]:
    """
    Function to get the academic years from the offering_schedule table.
    Mainly used for the section form. Returns a list of strings.
    """
    academic_yrs = execute_query(
        "SELECT DISTINCT academic_year AS ay FROM offering_schedule ORDER BY ay DESC",
        fetch=FetchMode.ALL
        )
    cleaned_academic_yrs = [year[0] for year in academic_yrs]
    return cleaned_academic_yrs

def get_semesters(academic_year : str) -> list[int]:

    return execute_query(
        "SELECT semester AS sem FROM offering_schedule WHERE academic_year = %s",
        params=(academic_year,),
        fetch=FetchMode.ALL
        )