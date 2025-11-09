from ..database import get_connection, release_connection
from psycopg2.extras import RealDictCursor
from psycopg2.errors import ForeignKeyViolation, UniqueViolation, NotNullViolation
import re

# Custom exception
class InvalidStudentIDError(Exception):
    """Raised when the student ID is invalid."""
    pass

def validate_student_id(student_id):
    # YYYY-NNNN pattern
    pattern = r"^\d{4}-\d{4}$"
    if not re.match(pattern, student_id):
        raise InvalidStudentIDError(f"Invalid student ID: {student_id}. Must be YYYY-NNNN.")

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
  except InvalidStudentIDError:
    raise
  except ForeignKeyViolation:
    raise ValueError("Student does not exist in the database.")
  except UniqueViolation:
    raise ValueError("Student already enrolled")
  except NotNullViolation:
    raise ValueError("Field must be filled.")
  except Exception as e:
    print(f"Error: {e}")
  finally:
    cursor.close()
    release_connection(db)

#Will edit the student in the student table
#Pass List as an argument
def edit_student(student):
  student_id, first_name, last_name, program_code, year_level, email, original_id = student

  if not student_id.strip():
    raise InvalidStudentIDError("Student ID cannot be empty")
  if not first_name.strip():
    raise ValueError("First name cannot be empty")
  if not last_name.strip():
    raise ValueError("Last name cannot be empty")
  if not str(year_level).strip():
    raise ValueError("Year level cannot be empty")
  if not email.strip():
    raise ValueError("Email cannot be empty")
  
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
  except InvalidStudentIDError:
    raise
  except ForeignKeyViolation:
    raise ValueError("Student does not exist in the database.")
  except UniqueViolation:
    raise ValueError("Student ID and Email must be unique")
  except NotNullViolation:
    raise ValueError("Field must be filled.")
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
