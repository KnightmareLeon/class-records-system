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

@std_bp.route("/api/import/preview", methods=["POST"])
def api_import_preview():
  data = request.get_json()

  student_ids = data.get("students", [])
  sec_code = data.get("section_code")
  sub_code = data.get("subject_code")
  a_year = data.get("a_year")
  sem = convert_semester_value(data.get("sem"))

  if not student_ids or len(student_ids) == 0:
    return jsonify({"error": "CSV contains no student IDs"}), 400


  student_ids = [sid for sid in student_ids if sid and sid.lower() != "student_id"]

  if len(student_ids) == 0:
    return jsonify({"error": "CSV contains no valid student IDs"}), 400

  viable, already_enrolled, non_existent = viable_students(
      student_ids, sec_code, sub_code, a_year, sem
  )

  return jsonify({
      "viable_data": get_viable_students_data(viable),
      "non_viable": non_existent + already_enrolled,
      "already_enrolled": already_enrolled,
      "non_existent": non_existent
  })



@std_bp.route("/api/import/student", methods=["POST"])
def api_import_student():
  sec_code = request.args.get("sec_code")
  sub_code = request.args.get("sub_code")
  a_year = request.args.get("a_year")
  sem = convert_semester_value(request.args.get("sem"))

  if "file" not in request.files:
    return jsonify({"error": "No file uploaded"}), 400

  file = request.files["file"]

  if not file.filename.endswith(".csv"):
    return jsonify({"error": "File must be CSV"}), 400

  if file.filename == "":
    return jsonify({"error": "No file selected"}), 400

  file_contents = file.stream.read().decode("utf-8")
  csv_reader = csv.DictReader(StringIO(file_contents))

  if not csv_reader.fieldnames:
    return jsonify({"error": "CSV file is empty"}), 400

  if "student_id" not in csv_reader.fieldnames:
    return jsonify({"error": "CSV must contain a 'student_id' column"}), 400

  student_ids = []
  for row in csv_reader:
    sid = row.get("student_id", "").strip()
    if sid:
      student_ids.append(sid)

  if len(student_ids) == 0:
    return jsonify({"error": "CSV contains no student IDs"}), 400

  viable, already_enrolled, non_existent = viable_students(
      student_ids, sec_code, sub_code, a_year, sem
  )

  viable_data = get_viable_students_data(viable)

  enroll_by_import(viable, sec_code, sub_code, a_year, sem)

  return jsonify({
      "viable_data": viable_data,
      "non_viable": non_existent + already_enrolled,
      "already_enrolled": already_enrolled,
      "non_existent": non_existent
  })
