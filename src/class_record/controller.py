from flask import request, jsonify
from . import cls_rcd_bp
from .model import *
from src.utils.send_grades import *

from src.utils.general import convert_semester_value

@cls_rcd_bp.route("/api/class_record", methods=["GET"])
def api_class_record():
    sec_code = request.args.get("section_code")
    sub_code = request.args.get("subject_code")
    a_year = request.args.get("academic_year")
    sem = convert_semester_value(request.args.get("semester"))

    try:
        class_record = get_class_record(sec_code, sub_code, a_year, sem)
        return jsonify(class_record)
    except Exception as e:
        return jsonify({"success": False, "error": str(e)})

@cls_rcd_bp.route("/api/class_record", methods=["PUT"])
def save_class_records():
    data = request.json
    sec_code = data.get("section_code")
    sub_code = data.get("subject_code")
    a_year = data.get("academic_year")
    sem = convert_semester_value(data.get("semester"))
    data_list = data.get("data")
    try:
        update_class_record(
            section_code=sec_code,
            subject_code=sub_code,
            academic_year=a_year,
            semester=sem,
            data_list=data_list
        )
        return jsonify({"message":"Data successfully saved!"}), 200
    except Exception as e:
        return jsonify({"message":"ERROR"}), 500
    
@cls_rcd_bp.route("/api/class_record/send-grades", methods=["POST"])
def send_grades():
    data = request.json
    
    # Validate input
    if not data:
        return jsonify({"error": "No data provided"}), 400
    
    # Ensure data is always a list
    if isinstance(data, dict):
        data = [data]
    
    # Validate each email data has required fields
    for email_data in data:
        if not all(key in email_data for key in ['to', 'subject', 'html']):
            return jsonify({
                "error": "Each email must have 'to', 'subject', and 'html' fields"
            }), 400
    
    try:
        results = send_emails_batch(data)
        return jsonify(results)
    except Exception as e:
        return jsonify({
            "error": f"Failed to send emails: {str(e)}"
        }), 500