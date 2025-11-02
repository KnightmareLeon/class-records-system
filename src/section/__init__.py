from flask import Blueprint

sec_bp = Blueprint("section", __name__)

from . import controller