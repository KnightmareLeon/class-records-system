from flask import Blueprint

std_bp = Blueprint("student", __name__)

from . import controller