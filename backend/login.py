import json
import os
import hashlib
from http.server import HTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse
from datetime import datetime

PORT = 5000
# Ensure users directory is stored in a separate folder named 'users' inside 'backend'
USERS_DIR = os.path.join(os.path.dirname(__file__), 'users')

if not os.path.exists(USERS_DIR):
    os.makedirs(USERS_DIR)

def hash_password(password):
    return hashlib.sha256(password.encode('utf-8')).hexdigest()

class AuthHandler(BaseHTTPRequestHandler):
    def end_headers(self):
        # Enable CORS for frontend connection from other ports/domains
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def do_POST(self):
        parsed_path = urlparse(self.path)
        content_length = int(self.headers.get('Content-Length', 0))
        post_data = self.rfile.read(content_length).decode('utf-8')
        
        try:
            data = json.loads(post_data) if post_data else {}
        except json.JSONDecodeError:
            self.send_json_response(400, {"success": False, "message": "Invalid JSON format"})
            return

        if parsed_path.path == '/api/signup':
            self.handle_signup(data)
        elif parsed_path.path == '/api/login':
            self.handle_login(data)
        elif parsed_path.path == '/api/google-login':
            self.handle_google_login(data)
        else:
            self.send_json_response(404, {"success": False, "message": "Endpoint not found"})

    def send_json_response(self, status, response_data):
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        self.wfile.write(json.dumps(response_data).encode('utf-8'))

    def handle_signup(self, data):
        username = data.get('username', '').strip()
        email = data.get('email', '').strip().lower()
        password = data.get('password', '')

        if not username or not email or not password:
            self.send_json_response(400, {"success": False, "message": "Username, email, and password are required"})
            return

        # Sanitize email for filename
        safe_email = "".join(x for x in email if x.isalnum() or x in '@.-_')
        user_file = os.path.join(USERS_DIR, f"{safe_email}.json")

        if os.path.exists(user_file):
            self.send_json_response(409, {"success": False, "message": "User with this email already exists"})
            return

        user_data = {
            "username": username,
            "email": email,
            "password_hash": hash_password(password),
            "auth_provider": "local",
            "created_at": datetime.utcnow().isoformat()
        }

        with open(user_file, 'w') as f:
            json.dump(user_data, f, indent=4)

        self.send_json_response(201, {
            "success": True, 
            "message": "Registration successful!", 
            "user": {"username": username, "email": email}
        })

    def handle_login(self, data):
        email = data.get('email', '').strip().lower()
        password = data.get('password', '')

        if not email or not password:
            self.send_json_response(400, {"success": False, "message": "Email and password are required"})
            return

        safe_email = "".join(x for x in email if x.isalnum() or x in '@.-_')
        user_file = os.path.join(USERS_DIR, f"{safe_email}.json")

        if not os.path.exists(user_file):
            self.send_json_response(401, {"success": False, "message": "Invalid email or password"})
            return

        with open(user_file, 'r') as f:
            user_data = json.load(f)

        if user_data.get('auth_provider') != 'local':
            self.send_json_response(400, {"success": False, "message": f"This account is registered via {user_data.get('auth_provider')}. Please log in using Google."})
            return

        if user_data.get('password_hash') != hash_password(password):
            self.send_json_response(401, {"success": False, "message": "Invalid email or password"})
            return

        self.send_json_response(200, {
            "success": True, 
            "message": "Login successful!", 
            "user": {
                "username": user_data.get('username'),
                "email": user_data.get('email')
            }
        })

    def handle_google_login(self, data):
        email = data.get('email', '').strip().lower()
        name = data.get('name', '').strip()
        google_id = data.get('googleId', '').strip()
        profile_pic = data.get('imageUrl', '').strip()

        if not email or not google_id:
            self.send_json_response(400, {"success": False, "message": "Google authentication details missing"})
            return

        safe_email = "".join(x for x in email if x.isalnum() or x in '@.-_')
        user_file = os.path.join(USERS_DIR, f"{safe_email}.json")

        # Create Google user if they don't exist
        if not os.path.exists(user_file):
            user_data = {
                "username": name or email.split('@')[0],
                "email": email,
                "google_id": google_id,
                "auth_provider": "google",
                "profile_pic": profile_pic,
                "created_at": datetime.utcnow().isoformat()
            }
            with open(user_file, 'w') as f:
                json.dump(user_data, f, indent=4)
        else:
            with open(user_file, 'r') as f:
                user_data = json.load(f)
            
            # If user already registered with username/password, link Google login
            if user_data.get('auth_provider') == 'local':
                user_data['auth_provider'] = 'google'
                user_data['google_id'] = google_id
                if profile_pic:
                    user_data['profile_pic'] = profile_pic
                with open(user_file, 'w') as f:
                    json.dump(user_data, f, indent=4)

        self.send_json_response(200, {
            "success": True,
            "message": "Google Login successful!",
            "user": {
                "username": user_data.get('username'),
                "email": user_data.get('email'),
                "profile_pic": user_data.get('profile_pic', '')
            }
        })

def run(server_class=HTTPServer, handler_class=AuthHandler):
    server_address = ('', PORT)
    httpd = server_class(server_address, handler_class)
    print(f"Backend Server running on http://localhost:{PORT}")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        httpd.server_close()
        print("Server stopped.")

if __name__ == '__main__':
    run()
