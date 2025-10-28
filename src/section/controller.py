from flask import Flask, jsonify
from . import sec_bp
from .model import *

# DUMMY DATA
@sec_bp.route("/get_subjects", methods=['GET'])
def subjects():
    subject_list = get_all_sections('2022-0001')
    return jsonify({"subjects":subject_list})
