from flask import Blueprint

subject_bp = Blueprint("subject", __name__)

from . import controller