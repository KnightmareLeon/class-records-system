from src import start_server
from flask import send_from_directory
from config import DEBUG
import os

server = start_server()

@server.route("/", defaults={"path": ""})
@server.route("/<path:path>")
def serve_react(path):
    if path != "" and os.path.exists(os.path.join(server.static_folder, path)):
        return send_from_directory(server.static_folder, path)
    else:
        return send_from_directory(server.static_folder, "index.html")
if __name__ == "__main__":
    server.run(debug=DEBUG)