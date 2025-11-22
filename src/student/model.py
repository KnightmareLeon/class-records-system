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
def enroll_student(student_id, section_code, subject_code, a_year, sem, grade=0):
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

def get_class_record(section_code, subject_code, academic_year, semester):
  try:
    db = get_connection()
    cursor = db.cursor(cursor_factory=RealDictCursor)

    asmt_query: str = (
      "SELECT title, replace(title, ' ', '_') AS key, weight, max_score FROM assessment WHERE \n"
      "section_code = %s AND "
      "subject_code = %s AND "
      "academic_year = %s AND "
      "semester = %s ORDER BY date_taken"
    )

    cursor.execute(asmt_query, (section_code, subject_code, academic_year, semester))
    asmts = cursor.fetchall()

    if len(asmts) < 1:
      return  {
        'class_records': None,
        'assessments': None,
        'columns': None
      }
    asmt_pivoted_colums : str = ','.join(
      f'MAX(score) FILTER (WHERE title = \'{asmt['title']}\') AS \"{asmt['key']}\"'
      for asmt in asmts
    )

    c_records_query: str = (
      "SELECT "
      "s.student_id, "
	    "s.first_name, "
	    "s.last_name,  "
      f"{asmt_pivoted_colums}, "
	    "s.email "
      "FROM students AS s \n"
      "JOIN takes AS t ON t.student_id = s.student_id "
      "WHERE "
      "t.section_code = %s AND t.subject_code = %s AND\n"
      "t.academic_year = %s AND t.semester = %s\n"
      "GROUP BY s.student_id ORDER BY s.student_id ASC"
    )

    cursor.execute(
      c_records_query, 
      (section_code, subject_code, academic_year, semester)
    )
    cls_records = cursor.fetchall()

    columns = [
      {'title' : 'STUDENT ID', 'key' : 'student_id'},
      {'title' : 'FIRST NAME', 'key' : 'first_name'},
      {'title' : 'LAST NAME', 'key' : 'last_name'}
    ]
    for a in asmts:
      columns.append({"title": a['title'], "key": a['key']})

    columns += [
      {'title' : 'PERCENTAGE', 'key' : 'percentage'},
      {'title' : 'GWA', 'key' : 'gwa'},
      {'title' : 'EMAIL', 'key' : 'email'},
    ]

    #Mapping assessment keys to their weight
    asmt_map: dict[str, int] = {
      a['key']: 
        {
          'weight':a['weight'],
          'max_score':a['max_score']
        } 
      for a in asmts
      }

    return {
        'class_records': cls_records if len(cls_records) > 0 else None,
        'assessments': asmt_map,
        'columns': columns
    }
  except Exception as e:
    print(f"Error: {e}")
  finally:
    cursor.close()
    release_connection(db)

def update_class_record(
    section_code: str,
    subject_code: str,
    academic_year: str,
    semester: str,
    data_list: list[dict[str, str | int]]):

    non_assessment_cols: list[str] = [
      "student_id",
      "first_name",
      "last_name",
      "percentage",
      "gwa",
      "email"
    ]
    cols = list(data_list[0].keys())
    asmts: list[dict[str,str]] = []
    for key in cols:
      if key not in non_assessment_cols:
        asmts.append({
          'key': key,
          'title': key.replace("_"," ")
        })
    try:
      db = get_connection()
      cursor = db.cursor(cursor_factory=RealDictCursor)
      for data in data_list:
        for asmt in asmts:
          asmt_update_query = (
              "UPDATE takes SET "
              "score = %s "
              "WHERE "
              "section_code = %s AND "
              "subject_code = %s AND "
              "academic_year = %s AND "
              "semester = %s AND "
              "student_id = %s AND "
              f"title = \'{asmt['title']}\'"
          )
          cursor.execute(
            asmt_update_query,
            (
              data[asmt['key']],
              section_code,
              subject_code,
              academic_year,
              semester,
              data['student_id']
            )
          )
          db.commit()

        grade_update_query = (
          "UPDATE enrolls SET "
          "grade = %s "
          "WHERE "
          "section_code = %s AND "
          "subject_code = %s AND "
          "academic_year = %s AND "
          "semester = %s AND "
          "student_id = %s"
        )
        cursor.execute(
          grade_update_query,
          (
            data['percentage'],
            section_code,
            subject_code,
            academic_year,
            semester,
            data['student_id']
          )
        )
        db.commit()
    except Exception as e:
      print(f"Error: {e}")
      db.rollback()
      raise e
    finally:
      cursor.close()
      release_connection(db)