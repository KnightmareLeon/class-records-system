from flask import Flask, jsonify, request
from . import asmt_bp
from .model import *

@asmt_bp.route("/api/section/assessments", methods=['GET'])
def assessment():
    try:
        section_code = request.args.get('section_code')
        academic_year = request.args.get('academic_year')
        semester = request.args.get('semester')
        subject_code = request.args.get('subject_code')
        
        if semester:
            semester = int(semester)
        
        result = get_assessments(section_code, academic_year, semester, subject_code)
        
        for assessment in result['assessments']:
            if assessment.get('date_taken'):
                assessment['date_taken'] = assessment['date_taken'].isoformat()
        
        return jsonify(result), 200
    except Exception as e:
        print(f"Error in route: {e}")
        return jsonify({'message': str(e)}), 500

@asmt_bp.route("/api/section/assessments/add", methods=['POST'])
def add_assessment():
    try:
        data = request.get_json()
        title = data.get('title').title().strip()
        date_held = data.get('date_held')
        description = data.get('description').capitalize().strip()
        max_score = data.get('max_score')
        benchmark = float(data.get('benchmark')) / 100
        assessment_type = data.get('type').title().strip()
        group_title = data.get('group_title')
        section_code = data.get('section_code')
        academic_year = data.get('academic_year')
        semester = data.get('semester')
        subject_code = data.get('subject_code')
        selected_outcomes = data.get('selectedOutcomes', [])
        
        result = add_assessment_db(title, date_held, description, max_score, 
                                   benchmark, assessment_type, group_title, 
                                   section_code, academic_year, semester, subject_code)
        
        if result and selected_outcomes:
            add_assessment_learning_outcomes(title, section_code, academic_year, 
                                            semester, subject_code, selected_outcomes)
        
        return jsonify({'message': 'Assessment added successfully'}), 200
    except Exception as e:
        print(f"Error in add assessment route: {e}")
        return jsonify({'message': str(e)}), 500

@asmt_bp.route("/api/section/assessments/edit", methods=['PUT'])
def edit_assessment():
    try:
        data = request.get_json()
        old_title = data.get('old_title').title().strip()
        new_title = data.get('title').title().strip()
        date_held = data.get('date_held')
        description = data.get('description').capitalize().strip()
        max_score = data.get('max_score')
        benchmark = float(data.get('benchmark')) / 100
        assessment_type = data.get('type').title().strip()
        group_title = data.get('group_title')
        section_code = data.get('section_code')
        academic_year = data.get('academic_year')
        semester = data.get('semester')
        subject_code = data.get('subject_code')
        selected_outcomes = data.get('selectedOutcomes', [])
        
        result = edit_assessment_db(old_title, new_title, date_held, description, max_score, 
                                  benchmark, assessment_type, group_title, section_code, 
                                  academic_year, semester, subject_code, selected_outcomes)
        
        if result:
            return jsonify({'message': 'Assessment updated successfully'}), 200
        else:
            return jsonify({'message': 'Assessment not found'}), 404
    except Exception as e:
        print(f"Error in edit assessment route: {e}")
        return jsonify({'message': str(e)}), 500

@asmt_bp.route("/api/section/assessments/delete", methods=['DELETE'])
def delete_assessment():
    try:
        data = request.get_json()
        title = data.get('title')
        section_code = data.get('section_code')
        academic_year = data.get('academic_year')
        semester = data.get('semester')
        subject_code = data.get('subject_code')
        
        if not all([title, section_code, academic_year, semester, subject_code]):
            return jsonify({'message': 'Missing required fields'}), 400
        
        result = delete_assessment_db(title, section_code, academic_year, semester, subject_code)
        
        if result:
            return jsonify({'message': 'Assessment deleted successfully'}), 200
        else:
            return jsonify({'message': 'Assessment not found'}), 404
    except Exception as e:
        print(f"Error in delete route: {e}")
        return jsonify({'message': str(e)}), 500