from flask import Blueprint

asmt_bp = Blueprint("assessment", __name__)

from .controller import *