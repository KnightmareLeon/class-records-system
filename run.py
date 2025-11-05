from src import start_server
from config import DEBUG
import os

server = start_server()

@server.route("/", defaults={"path": ""})
@server.route("/<path:path>")
@server.errorhandler(404)
def serve_react(path):
    return server.send_static_file('index.html')
if __name__ == "__main__":
    server.run(debug=DEBUG)