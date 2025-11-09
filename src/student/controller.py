from flask import request, jsonify
from . import std_bp
from .model import *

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

  enroll_student(student_id, sec_code, sub_code, a_year, sem)
  student_data = get_student_by_id(student_id)
  return jsonify(student_data)