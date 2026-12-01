from flask import Flask, send_from_directory, request, jsonify, session
import os
import json

app = Flask(__name__)
app.secret_key = 'Supersecretkey'

USERS_FILE = 'users.json'


def load_users():
    if os.path.exists(USERS_FILE):
        with open(USERS_FILE, 'r') as f:
            return json.load(f)
    return {}

def save_users(users):
    with open(USERS_FILE, 'w') as f:
        json.dump(users, f)

@app.route('/')
def home():
    return send_from_directory('static/index', 'index.html')

@app.route('/<path:filename>')
def serve_static(filename):
    return send_from_directory(f'static/{filename}', f'{filename}.html')



@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()

    username = data.get('username', '').strip()
    password = data.get('password', '').strip()

    users = load_users()

    if username not in users or users[username]["password"] != password:
        return jsonify({'success': False, 'message': 'Invalid username or password'}), 401

    session['username'] = username
    return jsonify({'success': True, 'message': 'Login successful'})

@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()

    users = load_users()
    if username in users:
        return jsonify({'success': False, 'message': 'Username already exists'}), 400

    users[username] = {
        "password": password,
        "score": 0
    }
    save_users(users)

    return jsonify({'success': True, 'message': users})

@app.route("/api/leaderboard", methods=["GET"])
def get_leaderboard():
    users = load_users()
    leaderboard = []

    for username, info in users.items():
        score = info.get("score", 0) if isinstance(info, dict) else 0
        leaderboard.append({"name": username, "score": score})

    leaderboard.sort(key=lambda x: x["score"], reverse=True)
    return jsonify(leaderboard)

@app.route("/api/route", method=["POST"])
def update_score():
    if "username" not in session:
        return jsonify({"success": False, "message": "not logged in"}), 401

    data = request.get_json()
    new_score = data.get("score", 0)
    username = session["username"]

    users = load_users()
    if username in users and isinstance(users[username], dict):
        if new_score > users[username].get("score", 0):
            users[username]["score"] = new_score
            save_users(users)

    return jsonify({"success": True})

if __name__ == '__main__':
    app.run(use_reloader=True, host='127.0.0.1', port=3000)