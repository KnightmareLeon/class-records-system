from flask import render_template
from . import user_bp
from .model import *


@user_bp.route('/profile')
def profile():
  pass