from ..database import get_connection, release_connection, execute_query, FetchMode
from psycopg2.extras import RealDictCursor
from psycopg2.errors import UniqueViolation

from typing import Any

_semester_value_map : dict[str,str] = {
    '1': '1st Semester',
    '2': '2nd Semester',
    '3': 'Summer Term',
    '1st Semester': '1',
    '2nd Semester': '2',
    'Summer Term': '3'
}

def get_all_sections(user_id : int):
    try:
        db = get_connection()
        cursor = db.cursor(cursor_factory=RealDictCursor)
        query = """
            SELECT subject_code, section_code, academic_year, subject_name,
                   CASE semester
                       WHEN 1 THEN '1st Semester'
                       WHEN 2 THEN '2nd Semester'
                       WHEN 3 THEN 'Summer Term'
                   END AS semester
            FROM section 
            WHERE user_id=%s
        """
        cursor.execute(query, (user_id,))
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

def add_section_db(
        section_code : str,
        academic_year : str,
        semester : str,
        subject_code : str,
        subject_name : str,
        learning_outcomes : list[str],
        user_id : int
    ) -> tuple[str,int]:

    try:
        execute_query(
            query=(
                "INSERT INTO section (section_code,academic_year,semester,subject_code,subject_name,user_Id) "
                "VALUES (%s, %s, %s, %s, %s, %s) "
                ),
            params=(section_code,academic_year,semester,subject_code,subject_name,user_id)
        )
        param_values = []
        query_values = []
        index = 1   
        for learning_outcome in learning_outcomes:
            param_values = param_values + [str(index),section_code,academic_year,semester,subject_code,learning_outcome]
            query_values.append("(%s, %s, %s, %s, %s, %s)")
            index = index + 1
        query_values_str = ",".join(query_values)
        execute_query(
            query=(
                "INSERT INTO learning_outcome (code,section_code,academic_year,semester,subject_code,description) VALUES "
                f"{query_values_str}"
                ),
            params=tuple(param_values)
        )
        return (f"Section {subject_code} {section_code}, A.Y. {academic_year} {_semester_value_map[semester]} added successfully!", 201)
    except UniqueViolation as e:
        return (f"Section {subject_code} {section_code}, A.Y. {academic_year} {_semester_value_map[semester]} already exists!", 409)
    except Exception as e:
        return (f"Internal server error", 500)

def get_section(
        section_code : str,
        academic_year : str,
        semester : str,
        subject_code : str,
        user_id : int   
    ) -> dict[Any]:

    section_details = execute_query(
        query=(
            "SELECT subject_name FROM section "
            "WHERE "
            "section_code = %s AND "
            "subject_code = %s AND "
            "academic_year = %s AND "
            "semester = %s AND "
            "user_id = %s"
        ),
        params=(section_code,subject_code,academic_year,_semester_value_map[semester],user_id),
        fetch=FetchMode.ONE,
        as_dict=True
    )

    learning_outcomes = execute_query(
        query= (
            "SELECT description FROM learning_outcome "
            "WHERE "
            "section_code = %s AND "
            "subject_code = %s AND "
            "academic_year = %s AND "
            "semester = %s "
            "ORDER BY code ASC"
        ),
        params=(section_code,subject_code,academic_year,_semester_value_map[semester]),
        fetch=FetchMode.ALL
    )

    learning_outcomes = [l[0] for l in learning_outcomes]

    section_details["learning_outcomes"] = learning_outcomes

    return section_details

def edit_section_db(
        orig_section_code : str,
        orig_academic_year : str,
        orig_semester : str,
        orig_subject_code : str,
        section_code : str,
        academic_year : str,
        semester : str,
        subject_code : str,
        subject_name : str,
        learning_outcomes : list[str],
        user_id : str
    ) -> tuple[str,int]:
    orig_semester = _semester_value_map[orig_semester]
    try:
        execute_query(
            query=(
                "UPDATE section  "
                "SET "
                "section_code = %s, "
                "subject_code = %s, "
                "subject_name = %s, "
                "academic_year = %s, "
                "semester = %s "
                "WHERE "
                "section_code = %s AND "
                "subject_code = %s AND "
                "academic_year = %s AND "
                "semester = %s AND "
                "user_id = %s"
                ),
            params=(
                section_code,
                subject_code,
                subject_name,
                academic_year,
                semester,
                orig_section_code,
                orig_subject_code,
                orig_academic_year,
                orig_semester,
                user_id
                )
        )

        existing_lo_code = execute_query(
            query=(
                "SELECT code from learning_outcome "
                "WHERE "
                "section_code = %s AND "
                "academic_year = %s AND "
                "semester = %s AND "
                "subject_code = %s"
            ),
            params=(
                section_code,
                academic_year,
                semester,
                subject_code
            ),
            fetch=FetchMode.ALL
        )
        existing_codes = [row[0] for row in existing_lo_code]

        index = 1   
        for learning_outcome in learning_outcomes:
            if index in existing_codes:
                execute_query(
                    query=(
                        "UPDATE learning_outcome "
                        "SET "
                        "description = %s "
                        "WHERE "
                        "code = %s AND "
                        "section_code = %s AND "
                        "subject_code = %s AND "
                        "academic_year = %s AND "
                        "semester = %s"
                        ),
                    params=(
                        learning_outcome,
                        index,
                        section_code,
                        subject_code,
                        academic_year,
                        semester
                    )
                )

            else:
                execute_query(
                    query=(
                        "INSERT INTO learning_outcome (code,section_code,academic_year,semester,subject_code,description) VALUES (%s, %s, %s, %s, %s, %s)"
                    ),
                    params=(
                        index,section_code,academic_year,semester,subject_code,learning_outcome
                    )
                )

            index = index + 1
        return (f"Section {subject_code} {section_code}, A.Y. {academic_year} {_semester_value_map[semester]} updated successfully!", 200)
    except UniqueViolation as e:
        return (f"Section {subject_code} {section_code}, A.Y. {academic_year} {_semester_value_map[semester]} already exists!", 409)
    except Exception as e:
        return (f"Internal server error", 500)

def duplicate_section_db(
        orig_section_code : str,
        orig_academic_year : str,
        orig_semester : str,
        orig_subject_code : str,
        section_code : str,
        academic_year : str,
        semester : str,
        subject_code : str,
        user_id: int,
        include_asmts: bool
    ) -> tuple[str]:
        try:
            db = get_connection()
            cursor = db.cursor(cursor_factory=RealDictCursor)

            cursor.execute(
                (
                    "SELECT subject_name FROM section "
                    "WHERE "
                    "section_code = %s AND "
                    "subject_code = %s AND "
                    "academic_year = %s AND "
                    "semester = %s AND "
                    "user_id = %s"
                ),
                (orig_section_code,orig_subject_code,orig_academic_year,orig_semester,user_id)
            )

            subject_name = cursor.fetchone()['subject_name']

            cursor.execute(
                (
                    "SELECT code, description FROM learning_outcome "
                    "WHERE "
                    "section_code = %s AND "
                    "subject_code = %s AND "
                    "academic_year = %s AND "
                    "semester = %s "
                    "ORDER BY code ASC"
                ),
                (orig_section_code,orig_subject_code,orig_academic_year,orig_semester)
            )

            learning_outcomes = cursor.fetchall()

            cursor.execute(
                (
                    "INSERT INTO section (section_code,academic_year,semester,subject_code,subject_name,user_id) "
                    "VALUES (%s, %s, %s, %s, %s, %s) "
                ),
                (section_code,academic_year,semester,subject_code,subject_name,user_id)
            )
            db.commit()

            param_values = []
            query_values = []
            for learning_outcome in learning_outcomes:
                param_values = param_values + [learning_outcome['code'],section_code,academic_year,
                                                semester,subject_code,learning_outcome['description']]
                query_values.append("(%s, %s, %s, %s, %s, %s)")
            query_values_str = ",".join(query_values)

            cursor.execute(
                (
                    "INSERT INTO learning_outcome (code,section_code,academic_year,semester,subject_code,description) VALUES "
                    f"{query_values_str}"
                ),
                tuple(param_values)
            )
            db.commit()

            if include_asmts:
                cursor.execute(
                    (
                        "SELECT title, max_score, date_taken, benchmark, description, type, weight FROM assessment WHERE "
                        "section_code = %s AND "
                        "subject_code = %s AND "
                        "academic_year = %s AND "
                        "semester = %s "
                    ),
                    (orig_section_code,orig_subject_code,orig_academic_year,orig_semester)
                )

                assessments = cursor.fetchall()

                cursor.execute(
                    (
                        "SELECT title, learning_outcome_code FROM assessment_learning_outcome WHERE "
                        "section_code = %s AND "
                        "subject_code = %s AND "
                        "academic_year = %s AND "
                        "semester = %s "
                    ),
                    (orig_section_code,orig_subject_code,orig_academic_year,orig_semester)
                )

                asmt_map_loc = cursor.fetchall()

                for asmt in assessments:
                    cursor.execute(
                        (
                            "INSERT INTO assessment (title, max_score, date_taken, benchmark, description, type, weight, "
                            "section_code, academic_year, semester, subject_code) "
                            "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)"
                        ),
                        (asmt['title'],asmt['max_score'],asmt['date_taken'],asmt['benchmark'],asmt['description'],asmt['type'],asmt['weight'],
                        section_code,academic_year,semester,subject_code)
                    )
                    db.commit()

                for asmt_loc in asmt_map_loc:
                    cursor.execute(
                        (
                            "INSERT INTO assessment_learning_outcome (title, learning_outcome_code, "
                            "section_code, academic_year, semester, subject_code) "
                            "VALUES (%s, %s, %s, %s, %s, %s)"
                        ),
                        (asmt_loc['title'],asmt_loc['learning_outcome_code'],
                        section_code,academic_year,semester,subject_code)
                    )
                    db.commit()

            return ((
                f"Section {subject_code} {section_code}, A.Y. {academic_year} {semester} duplicated successfully from "
                f"section {orig_subject_code} {orig_section_code}, A.Y. {orig_academic_year} {orig_semester}"
                )   
                , 200
            )
        except UniqueViolation as e:
            print(f"Error: {e}")
            return (f"Section {subject_code} {section_code}, A.Y. {academic_year} {_semester_value_map[semester]} already exists!", 409)
        except Exception as e:
            print(f"Error: {e}")
            return (f"Internal server error", 500)
        finally:
            cursor.close()
            release_connection(db)