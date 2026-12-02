import http.server
import socketserver
import socket
import os
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
ROOT_DIR = os.path.dirname(os.path.abspath(__file__))

class GameHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".woff2": "font/woff2",
        ".webmanifest": "application/manifest+json",
        ".svg": "image/svg+xml",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def log_message(self, format, *args):
        pass

def get_lan_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"

if __name__ == "__main__":
    socketserver.TCPServer.allow_reuse_address = True
    try:
        # Lắng nghe trên 0.0.0.0 để cả Laptop, iPad và Smartphone cùng mạng Wi-Fi đều truy cập được!
        with socketserver.TCPServer(("0.0.0.0", PORT), GameHTTPRequestHandler) as httpd:
            print(f"Laptop: http://localhost:{PORT}")
            print(f"iPad / Smartphone (cung Wi-Fi): http://{get_lan_ip()}:{PORT}")
            httpd.serve_forever()
    except OSError:
        print(f"Server already running on port {PORT}.")
