from flask import request, jsonify
from . import cls_rcd_bp
from .model import *
from src.utils.email_service import *

from src.utils.general import convert_semester_value
from src.__init__ import email_service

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

@cls_rcd_bp.route("/api/class_record/send_email", methods=["POST"])
def send_class_record_email():
    data = request.json

    if not data:
        return jsonify({"message":"No data provided"}), 400

    to_email = data.get("to") or "francis+test1@gmail.com"
    subject = data.get("subject")
    html_content = data.get("html_content")
    text_content = data.get("text_content")

    if not subject or (not html_content and not text_content):
        return jsonify({"message": "Missing subject or email content"}), 400

    try:
        from src.__init__ import email_service

        email_service.send_email(
            to="delivered@resend.dev",
            subject=subject,
            html_content=html_content,
            text_content=text_content
        )
        return jsonify({"message":"Email sent successfully!"}), 200
    except Exception as e:
        return jsonify({"message":"ERROR", "error": str(e)}), 500

@cls_rcd_bp.route("/api/class_record/send_email_batch", methods=["POST"])
def send_class_record_email_batch():
    data = request.json

    if not data:
        return jsonify({"message":"No data provided"}), 400

    emails_data = data.get("emails")

    if not isinstance(emails_data, list) or not emails_data:
        return jsonify({"message": "'emails' must be a non-empty list"}), 400
    
    if not email_service:
        return jsonify({"message":"Email service not initialized"}), 500

    try:
        email_service.send_emails_batch(
            emails_data=emails_data
        )
        return jsonify({"message":"Batch emails sent successfully!"}), 200
    except Exception as e:
        return jsonify({"message":"ERROR", "error": str(e)}), 500