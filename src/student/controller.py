from flask import request, jsonify
from . import std_bp
from .model import *
import csv
from io import StringIO

from src.utils.general import convert_semester_value

@std_bp.route("/api/students", methods=['GET'])
def students():
  sec_code = request.args.get("sec_code")
  sub_code = request.args.get("sub_code")
  a_year = request.args.get("a_year")
  sem = convert_semester_value(request.args.get("sem"))

  student_data = get_section_students(sec_code, sub_code, a_year, sem)
  return jsonify({"students":student_data})

@std_bp.route("/api/add/student", methods=['POST'])
def add_students():
  data = request.json
  student_id = data.get("student_id")
  sec_code = request.args.get("sec_code")
  sub_code = request.args.get("sub_code")
  a_year = request.args.get("a_year")
  sem = convert_semester_value(request.args.get("sem"))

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
    student_id = data.get("student_id")
    sec_code = data.get("section_code")
    sub_code = data.get("subject_code")
    a_year = data.get("academic_year")
    sem = convert_semester_value(data.get("semester"))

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

@std_bp.route("/api/import/student", methods=["POST"])
def api_import_student():
  sec_code = request.args.get("sec_code")
  sub_code = request.args.get("sub_code")
  a_year = request.args.get("a_year")
  sem = convert_semester_value(request.args.get("sem"))

  # Check if a file was uploaded
  if "file" not in request.files:
    return jsonify({"error": "No file uploaded"}), 400

  file = request.files["file"]

  if file.filename == "":
    return jsonify({"error": "No file selected"}), 400

  if not file.filename.endswith(".csv"):
    return jsonify({"error": "File must be CSV"}), 400

  # Read CSV in memory
  file_contents = file.stream.read().decode("utf-8")
  csv_reader = csv.DictReader(StringIO(file_contents))

  # Extract student IDs
  student_ids = [row['student_id'].strip() for row in csv_reader]

  try:
    # Check viability
    viable, already_enrolled, non_existent = viable_students(
        student_ids, sec_code, sub_code, a_year, sem
    )

    # Enroll viable students
    enroll_by_import(viable, sec_code, sub_code, a_year, sem)

    return jsonify({
      "inserted": viable,
      "already_enrolled": already_enrolled,
      "non_existent": non_existent
    })

  except Exception as e:
    return jsonify({"error": str(e)}), 500