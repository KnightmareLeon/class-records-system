from flask import render_template, jsonify
from . import subject_bp
from .model import *

@subject_bp.route('/addsubject')
def add_subject():
  pass