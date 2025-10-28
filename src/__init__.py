from flask import Flask

def start_server() -> Flask:
    server = Flask(__name__, static_folder="client/dist", static_url_path="/")

    from .subject import subject_bp
    from .assessment import asmt_bp
    from .section import sec_bp
    from .student import std_bp
    from .auth import auth_bp

    # server.register_blueprint(subject_bp)
    server.register_blueprint(asmt_bp)
    server.register_blueprint(sec_bp)
    server.register_blueprint(std_bp)
    server.register_blueprint(auth_bp)
    
    return server