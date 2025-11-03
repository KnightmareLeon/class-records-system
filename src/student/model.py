from ..database import get_connection, release_connection
from psycopg2.extras import RealDictCursor

def get_section_students(sec_code, a_year, sem):
  try:
    db = get_connection()
    cursor = db.cursor(cursor_factory=RealDictCursor)
    query = """
            SELECT s.*  FROM students s JOIN enrolls e
            ON s.student_id = e.student_id
            WHERE e.section_code = %s
            AND e.academic_year = %s
            AND e.semester = %s
            """
    cursor.execute(query, (sec_code, a_year, sem))
    return cursor.fetchall()
  except Exception as e:
    print(f"Error: {e}")
  finally:
    cursor.close()
    release_connection(db)

def unenroll_student(student_id):
  try:
    db = get_connection()
    cursor = db.cursor()
    query = "DELETE FROM enrolls WHERE student_id = %s"
    cursor.execute(query, (student_id,))
    db.commit()
  except Exception as e:
    print(f"Error: {e}")
  finally:
    cursor.close()
    release_connection(db)