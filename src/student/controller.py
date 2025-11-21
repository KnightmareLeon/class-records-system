from flask import request, jsonify
from . import std_bp
from .model import *
from ..assessment.model import *
import pprint
@std_bp.route("/api/students", methods=['GET'])
def students():
  semester_map = {
      "1st Semester": 1,
      "2nd Semester": 2,
      "Summer": 3
  }
  sec_code = request.args.get("sec_code")
  sub_code = request.args.get("sub_code")
  a_year = request.args.get("a_year")
  sem = request.args.get("sem")
  if sem in semester_map:
    sem = semester_map[sem]

  student_data = get_section_students(sec_code, sub_code, a_year, sem)
  return jsonify({"students":student_data})

@std_bp.route("/api/class_record", methods=["GET"])
def api_class_record():
    semester_map = {
        "1st Semester": 1,
        "2nd Semester": 2,
        "Summer": 3
    }

    sec_code = request.args.get("section_code")
    sub_code = request.args.get("subject_code")
    a_year = request.args.get("academic_year")
    sem = request.args.get("semester")

    # convert semester string to integer if needed
    if sem in semester_map:
        sem = semester_map[sem]
    elif isinstance(sem, str) and sem.isdigit():
        sem = int(sem)
    print(sec_code, sub_code, a_year, sem)
    try:
        # Use the new single-query model
        class_record = get_class_record(sec_code, sub_code, a_year, sem)
        pprint.pprint(class_record['class_records'])
        pprint.pprint(class_record['assessments'])
        pprint.pprint(class_record['columns'])
        return jsonify(class_record)
    except Exception as e:
        return jsonify({"success": False, "error": str(e)})
    
@std_bp.route("/api/add/student", methods=['POST'])
def add_students():
  data = request.json
  student_id = data.get("student_id")
  semester_map = {
      "1st Semester": 1,
      "2nd Semester": 2,
      "Summer": 3
  }
  sec_code = request.args.get("sec_code")
  sub_code = request.args.get("sub_code")
  a_year = request.args.get("a_year")
  sem = request.args.get("sem")
  if sem in semester_map:
    sem = semester_map[sem]

  try:
    enroll_student(student_id, sec_code, sub_code, a_year, sem)
    student_data = get_student_by_id(student_id)
    return jsonify(student_data)
  except InvalidStudentIDError as e:
    return jsonify({"success": False, "error": str(e)})
  except ForeignKeyViolation:
    return jsonify({"success": False, "error": f"Student {student_id} does not exist in students table."})
  except UniqueViolation:
    return jsonify({"success": False, "error": f"Student {student_id} is already enrolled."})
  except NotNullViolation:
    return jsonify({"success": False, "error": f"Field must be filled."})
  except Exception as e: 
    return jsonify({"success": False, "error": str(e)})

@std_bp.route("/api/unenroll", methods=["POST"])
def api_unenroll_student():
    data = request.get_json()
    semester_map = {
      "1st Semester": 1,
      "2nd Semester": 2,
      "Summer": 3
    }
    student_id = data.get("student_id")
    sec_code = data.get("section_code")
    sub_code = data.get("subject_code")
    a_year = data.get("academic_year")
    sem = data.get("semester")
    if sem in semester_map:
      sem = semester_map[sem]

    try:
      unenroll_student(student_id, sec_code, sub_code, a_year, sem)
      return jsonify({"success": True})
    except Exception as e:
      return jsonify({"success": False, "error": str(e)})

@std_bp.route("/api/edit/student", methods=["POST"])
def api_edit_student():
  data = request.get_json()
  student_id = data.get("student_id")
  first_name = data.get("first_name")
  last_name = data.get("last_name")
  program_code = data.get("program_code")
  year_level = data.get("year_level")
  email = data.get("email")
  original_id = data.get("originalId")

  try:
    edit_student((student_id, first_name, last_name, year_level, program_code, email, original_id))
    return jsonify({"success": True})
  except InvalidStudentIDError as e:
    return jsonify({"success": False, "error": str(e)})
  except ForeignKeyViolation:
    return jsonify({"success": False, "error": f"Student {student_id} does not exist in students table."})
  except UniqueViolation:
    return jsonify({"success": False, "error": f"Student ID and Email must be unique."})
  except NotNullViolation:
    return jsonify({"success": False, "error": f"Field must be filled."})
  except Exception as e:
    return jsonify({"success": False, "error": str(e)})