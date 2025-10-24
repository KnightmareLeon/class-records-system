from flask import Blueprint

auth_bp = Blueprint("authenticate", __name__)

from . import controller