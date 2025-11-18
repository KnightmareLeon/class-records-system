from flask import jsonify, request
from . import sec_bp
from .model import *
from src.utils.general import get_current_user_id

# Please modify this to include the users/faculty entity
@sec_bp.route("/api/section", methods=['GET'])
def section():
    subject_list = get_all_sections(get_current_user_id()) # Please modify to use the faculty_id param
    return jsonify({"subjects":subject_list})

@sec_bp.route("/api/section/academic_years", methods=['GET'])
def academic_years():
    academic_yrs = get_academic_years()
    return jsonify({"academic_years":academic_yrs})

@sec_bp.route("/api/section/add", methods=["POST"])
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
        faculty_id=get_current_user_id()#Faculty ID Placeholder
    )
    return jsonify({"message": status[0]}), status[1]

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
        faculty_id=get_current_user_id()
    )

    return jsonify(section), 200

@sec_bp.route("/api/section/edit", methods=["PUT"])
def edit_section():
    data = request.get_json()
    print(data)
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
        faculty_id=get_current_user_id()
    )

    return jsonify({'message' : status[0]}), status[1]