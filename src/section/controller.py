from flask import jsonify, request
from . import sec_bp
from .model import *
from src.utils.general import get_current_user_id, convert_semester_value

@sec_bp.route("/api/section", methods=['GET'])
def section():
    subject_list = get_all_sections(get_current_user_id())
    return jsonify({"subjects":subject_list})

@sec_bp.route("/api/section/academic_years", methods=['GET'])
def academic_years():
    academic_yrs = get_academic_years()
    return jsonify({"academic_years":academic_yrs})

@sec_bp.route("/api/section", methods=["POST"])
def add_section():
    data = request.get_json()
    section_code = data['sectionCodeValue']
    subject_code = data['subjectCodeValue']
    subject_name = data['subjectNameValue']
    academic_year = data['academicYearValue']
    semester = data['semesterValue']
    learning_outcomes = data['learningOutcomeValues']
    status = add_section_db(
        section_code=section_code,
        academic_year=academic_year,
        semester=semester,
        subject_code=subject_code,
        subject_name=subject_name,
        learning_outcomes=learning_outcomes,
        user_id=get_current_user_id()#Faculty ID Placeholder
    )
    return jsonify({"message": status[0]}), status[1]

@sec_bp.route("/api/section/<orig_a_year>/<orig_sem>/<orig_sec_code>/<orig_sub_code>/duplicate", methods=["POST"])
def duplicate_section(orig_a_year, orig_sem, orig_sec_code, orig_sub_code):
    data = request.get_json()
    academic_year = data['academic_year']
    semester = data['semester']
    section_code = data['section_code']
    subject_code = data['subject_code']
    include_asmts = data['include_asmts']

    status = duplicate_section_db(
        orig_section_code=orig_sec_code,
        orig_academic_year=orig_a_year,
        orig_semester=convert_semester_value(orig_sem),
        orig_subject_code=orig_sub_code,
        section_code=section_code,
        academic_year=academic_year,
        semester=convert_semester_value(semester),
        subject_code=subject_code,
        user_id=get_current_user_id(),
        include_asmts=include_asmts
    )
    return jsonify({"message": f"{status[0]}"}), status[1]

@sec_bp.route("/api/section/details", methods=["GET"])
def section_details():
    academic_year = request.args.get("academic_year")
    semester = request.args.get("semester")
    section_code = request.args.get("section_code")
    subject_code = request.args.get("subject_code")
    section = get_section(
        section_code=section_code,
        subject_code=subject_code,
        academic_year=academic_year,
        semester=semester,
        user_id=get_current_user_id()
    )

    return jsonify(section), 200

@sec_bp.route("/api/section", methods=["PUT"])
def edit_section():
    data = request.get_json()
    orig_section_code = data['section_code']
    orig_subject_code = data['subject_code']
    orig_academic_year = data['academic_year']
    orig_semester = data['semester']
    section_code = data['sectionCodeValue']
    subject_code = data['subjectCodeValue']
    subject_name = data['subjectNameValue']
    academic_year = data['academicYearValue']
    semester = data['semesterValue']
    learning_outcomes = data['learningOutcomeValues']
    status = edit_section_db(
        orig_section_code=orig_section_code,
        orig_subject_code=orig_subject_code,
        orig_academic_year=orig_academic_year,
        orig_semester=orig_semester,
        section_code=section_code,
        subject_code=subject_code,
        subject_name=subject_name,
        academic_year=academic_year,
        semester=semester,
        learning_outcomes=learning_outcomes,
        user_id=get_current_user_id()
    )

    return jsonify({'message' : status[0]}), status[1]