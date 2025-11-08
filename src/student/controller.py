from flask import Flask, jsonify
from . import std_bp
from .model import *

@std_bp.route("/get_students/<sec_code>/<a_year>/<int:sem>", methods=['GET'])
def students(sec_code, a_year, sem):
  student_data = get_section_students(sec_code, a_year, sem)
  return jsonify({"students":student_data})