from flask import Flask, jsonify, request
from . import asmt_bp
from .model import *

@asmt_bp.route("/assessments", methods=['GET'])
def assessment():
    try:
        section_code = request.args.get('section_code')
        academic_year = request.args.get('academic_year')
        semester = request.args.get('semester')
        
        if semester:
            semester = int(semester)
        
        assessments = get_all_assessments(section_code, academic_year, semester)
        print(f"Assessments found: {len(assessments)}")
        
        return jsonify(assessments), 200
    except Exception as e:
        print(f"Error in route: {e}")
        return jsonify({'message': str(e)}), 500

@asmt_bp.route("/add-assessment", methods=['POST'])
def add_assessment():
    pass

@asmt_bp.route("/edit-assessment", methods=['POST'])
def edit_assessment():
    pass

@asmt_bp.route("/delete-assessment", methods=['POST'])
def delete_assessment():
    pass