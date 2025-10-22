from flask import render_template
from . import auth_bp
from .model import *

@auth_bp.route('/signout')
def signout():
  pass