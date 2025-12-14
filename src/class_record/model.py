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
            "GROUP BY s.student_id ORDER BY s.last_name ASC"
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
            columns.append({"title": f"{a['title']} ({a['max_score']}) ({int(a['weight'] * 100)}%)", "key": a['key']})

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

def update_class_record_v2(
    section_code: str,
    subject_code: str,
    academic_year: str,
    semester: str,
    asmt_title: str,
    asmt_score: float,
    percentage: float,
    student_id: str
    ):

    try:
        db = get_connection()
        cursor = db.cursor(cursor_factory=RealDictCursor)

        asmt_update_query = (
                    "UPDATE takes SET "
                    "score = %s "
                    "WHERE "
                    "section_code = %s AND "
                    "subject_code = %s AND "
                    "academic_year = %s AND "
                    "semester = %s AND "
                    "student_id = %s AND "
                    "title = %s"
                    )
        cursor.execute(
            asmt_update_query,
            (
            asmt_score,
            section_code,
            subject_code,
            academic_year,
            semester,
            student_id,
            asmt_title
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
                percentage,
                section_code,
                subject_code,
                academic_year,
                semester,
                student_id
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

def get_clo(section_code, subject_code, academic_year, semester):
    try:
        db = get_connection()
        cursor = db.cursor(cursor_factory=RealDictCursor)

        query = ("SELECT * FROM learning_outcome WHERE "
                 "section_code = %s AND "
                 "subject_code = %s AND "
                 "academic_year = %s AND "
                 "semester = %s"
                 )
        cursor.execute(query, (section_code, subject_code, academic_year, semester))
        return cursor.fetchall()
    except Exception as e:
        print(f"Error: {e}")
        raise e
    finally:
        cursor.close()
        release_connection(db)

def get_data_for_achievement(section_code, subject_code, academic_year, semester):
    try:
        db = get_connection()
        cursor = db.cursor(cursor_factory=RealDictCursor)

        query = """
            WITH current_takes AS (
                SELECT *
                FROM takes
                WHERE section_code = %s
                  AND academic_year = %s
                  AND semester = %s
                  AND subject_code = %s
            ),
            clo_agg AS (
                SELECT
                    alo.learning_outcome_code,
                    ct.student_id,
                    JSON_AGG(
                        JSON_BUILD_OBJECT(
                            'title', ct.title,
                            'score', ct.score,
                            'max_score', a.max_score,
                            'normalized', (ct.score / a.max_score) * 100
                        )
                    ) AS assessments,
                    AVG((ct.score / a.max_score) * 100) AS avg_normalized
                FROM assessment_learning_outcome alo
                JOIN current_takes ct
                    ON ct.title = alo.title
                    AND ct.section_code = alo.section_code
                    AND ct.academic_year = alo.academic_year
                    AND ct.semester = alo.semester
                    AND ct.subject_code = alo.subject_code
                JOIN assessment a
                    ON a.title = ct.title
                    AND a.section_code = ct.section_code
                    AND a.academic_year = ct.academic_year
                    AND a.semester = ct.semester
                    AND a.subject_code = ct.subject_code
                GROUP BY alo.learning_outcome_code, ct.student_id
            )
            SELECT
                st.student_id,
                st.first_name,
                st.last_name,
                COALESCE(en.total_students, 0) AS total_students,
                COALESCE(JSON_AGG(
                    JSON_BUILD_OBJECT(
                        'learning_outcome_code', c.learning_outcome_code,
                        'average_normalized', c.avg_normalized,
                        'assessments', c.assessments
                    )
                ) FILTER (WHERE c.learning_outcome_code IS NOT NULL), '[]') AS clo_info
            FROM students st
            JOIN current_takes t ON st.student_id = t.student_id
            LEFT JOIN clo_agg c ON c.student_id = st.student_id
            LEFT JOIN (
                SELECT section_code, academic_year, semester, subject_code, COUNT(*) AS total_students
                FROM enrolls
                GROUP BY section_code, academic_year, semester, subject_code
            ) en
                ON en.section_code = %s
                AND en.academic_year = %s
                AND en.semester = %s
                AND en.subject_code = %s
            GROUP BY st.student_id, st.first_name, st.last_name, en.total_students
            ORDER BY st.last_name, st.first_name;
        """

        params = (section_code, academic_year, semester, subject_code,
                  section_code, academic_year, semester, subject_code)

        cursor.execute(query, params)
        rows = cursor.fetchall()

        result = []
        for row in rows:
            result.append({
                "student_id": row["student_id"],
                "first_name": row["first_name"],
                "last_name": row["last_name"],
                "total_students": row["total_students"],
                "clo_info": row["clo_info"]
            })

        return result

    except Exception as e:
        print(f"Error in get_data_for_achievement: {e}")
        raise e
    finally:
        if cursor:
            cursor.close()
        release_connection(db)
