from flask import render_template, jsonify
from . import subject_bp
from .model import *

@subject_bp.route('/addsubject')
def add_subject():
  pass

# DUMMY DATA
@subject_bp.route("/get_subjects", methods=['GET'])
def get_subjects():
  return jsonify(
      {
          "subjects": [
              {
                  "course_code": "CSC101",
                  "section_code": "CS1",
                  "academic_year": "2025-2026",
                  "semester": "1st Semester",
              },
              {
                  "course_code": "CSC102",
                  "section_code": "CS2",
                  "academic_year": "2025-2026",
                  "semester": "1st Semester",
              },
              {
                  "course_code": "CSC103",
                  "section_code": "CS4",
                  "academic_year": "2025-2026",
                  "semester": "2nd Semester",
              },
              {
                  "course_code": "CSC104",
                  "section_code": "CS2",
                  "academic_year": "2024-2025",
                  "semester": "2nd Semester",
              },
              {
                  "course_code": "CSC102",
                  "section_code": "CS2",
                  "academic_year": "2024-2025",
                  "semester": "1st Semester",
              },
              {
                  "course_code": "CSC103",
                  "section_code": "CS4",
                  "academic_year": "2023-2024",
                  "semester": "2nd Semester",
              },
              {
                  "course_code": "CSC104",
                  "section_code": "CS2",
                  "academic_year": "2022-2023",
                  "semester": "Summer Term",
              },
              {
                  "course_code": "CSC103",
                  "section_code": "CS4",
                  "academic_year": "2023-2024",
                  "semester": "2nd Semester",
              },
              {
                  "course_code": "CSC103",
                  "section_code": "CS4",
                  "academic_year": "2023-2024",
                  "semester": "Summer Term",
              }
              
          ]
      }
  )