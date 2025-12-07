from flask import Flask
from .utils.email_service import EmailService

email_service = EmailService()

def start_server() -> Flask:
    server = Flask(__name__, static_folder="client/dist", static_url_path="/")
    email_service.init_app(server)

    from .assessment import asmt_bp
    from .section import sec_bp
    from .student import std_bp
    from .auth import auth_bp
    from .class_record import cls_rcd_bp

    server.register_blueprint(asmt_bp)
    server.register_blueprint(sec_bp)
    server.register_blueprint(std_bp)
    server.register_blueprint(auth_bp)
    server.register_blueprint(cls_rcd_bp)

    return server