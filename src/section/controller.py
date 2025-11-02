from flask import Flask, jsonify
from . import sec_bp
from .model import *

# Please modify this to include the users/faculty entity
@sec_bp.route("/get_subjects", methods=['GET'])
def subjects():
    subject_list = get_all_sections('2022-0001') # Please modify to use the faculty_id param
    return jsonify({"subjects":subject_list})
