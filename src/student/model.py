from ..database import get_connection, release_connection
from psycopg2.extras import RealDictCursor

def get_section_students(sec_code, subject_code, a_year, sem):
  try:
    db = get_connection()
    cursor = db.cursor(cursor_factory=RealDictCursor)
    query = """
            SELECT s.*  FROM students s JOIN enrolls e
            ON s.student_id = e.student_id
            WHERE e.section_code = %s
            AND e.subject_code = %s
            AND e.academic_year = %s
            AND e.semester = %s
            """
    cursor.execute(query, (sec_code, subject_code, a_year, sem))
    return cursor.fetchall()
  except Exception as e:
    print(f"Error: {e}")
  finally:
    cursor.close()
    release_connection(db)

#Basically Delete student from section
#Will not delete student from student table
def unenroll_student(student_id, sec_code, subject_code, a_year, sem):
  try:
    db = get_connection()
    cursor = db.cursor()
    query = """
            DELETE FROM enrolls 
            WHERE student_id = %s AND
            section_code = %s AND
            subject_code = %s AND
            academic_year = %s AND
            semester = %s
            """
    cursor.execute(query, (student_id, sec_code, subject_code, a_year, sem))
    db.commit()
  except Exception as e:
    print(f"Error: {e}")
  finally:
    cursor.close()
    release_connection(db)

#Add student to current section
#Will not add student to the student Table
def enroll_student(student_id, section_code, subject_code, a_year, sem, grade=5):
  try:
    db = get_connection()
    cursor = db.cursor()
    query = "INSERT INTO enrolls VALUES (%s, %s, %s, %s, %s, %s)"
    cursor.execute(query, (student_id, section_code, subject_code, a_year, sem, grade))
    db.commit()
  except Exception as e:
    print(f"Error: {e}")
  finally:
    cursor.close()
    release_connection(db)

#Will edit the student in the student table
#Pass List as an argument
def edit_student(student):
  try:
    db = get_connection()
    cursor = db.cursor()
    query = """
            UPDATE students SET 
            student_id = %s,
            first_name = %s,
            last_name = %s,
            year_level = %s,
            program_code = %s,
            email = %s
            WHERE student_id = %s
            """
    cursor.execute(query, student)
    db.commit()
  except Exception as e:
    print(f"Error: {e}")
  finally:
    cursor.close()
    release_connection(db)

def get_student_by_id(student_id):
  try:
    db = get_connection()
    cursor = db.cursor(cursor_factory=RealDictCursor)
    
    query = "SELECT * FROM students WHERE student_id = %s"
    cursor.execute(query, (student_id,))
    student = cursor.fetchone()
  except Exception as e:
    print(f"Error: {e}")
  finally:
    cursor.close()
    release_connection(db)
  return student
