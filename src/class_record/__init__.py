from flask import Blueprint

cls_rcd_bp = Blueprint("class_record", __name__)

from . import controller