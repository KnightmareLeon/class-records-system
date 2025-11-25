from ..database import get_connection, release_connection
from psycopg2.extras import RealDictCursor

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
            "JOIN takes AS t ON t.student_id = s.student_id \n"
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