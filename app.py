from flask import Flask, send_from_directory, request, jsonify, session
import os
import json

app = Flask(__name__)
app.secret_key = "Supersecretkey"

users = "users.json"


#Lataa käyttäjätiedot tiedostosta
def load_users():
    with open(users, "r") as f:
        return json.load(f)

#Tallentaa käyttäjätiedot tiedostoon
def save_users(user):
    with open(users, "w") as f:
        json.dump(user, f)


@app.route("/")
def home():
    return send_from_directory("static/index", "index.html")

@app.route("/<path:filename>")
def serve_static(filename):
    return send_from_directory(f"static/{filename}", f"{filename}.html")



@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json()
    #Käyttäjänimi ja salasana pyynnöstä
    username = data.get("username").strip()
    password = data.get("password").strip()

    #Haetaan kaikki käytäjät users.json tiedostosta
    users = load_users()

    # tarkistaa onko käyttäjä olemassa ja onko salasana oikein
    user = users.get(username)
    if not user or user.get("password") != password:
        return jsonify({"success": False, "message": "Väärä käyttäjänimi tai salasana"})
    #jos ok tekee session ja palauttaa ok
    session["username"] = username
    return jsonify({"success": True, "message": "Login successful"})
    


@app.route("/api/register", methods=["POST"])
def register():
    data = request.get_json()
    username = data.get("username").strip()
    password = data.get("password").strip()

    # Haetaan kaikki käyttäjät users.json tiedostosta
    users = load_users()

    #Onko käyttäjänimi jo olemassa
    if username in users:
        return jsonify({"success": False, "message": "Käyttäjänimi on jo olemassa"})

    # Lisätään uusi käyttäjä ja tallennetaan tiedostoon
    users[username] = {"password": password, "points": 0}
    save_users(users)
    session["username"] = username

    return jsonify({"success": True, "message": "Rekisteröinti onnistui"})

@app.route("/api/leaderboard", methods=["GET"])
def get_leaderboard():
    users = load_users()
    leaderboard = []

    #Käy käyttäjät läpi ja lisää listaan
    for username, info in users.items():
        points = info.get("points", 0)
        leaderboard.append({"name": username, "points": points})

    # Järjestetään leaderboard pisteiden mukaan
    leaderboard.sort(key=lambda x: x["points"], reverse=True)
    return jsonify(leaderboard)



#update score
@app.route('/api/score', methods=['POST'])
def update_score():
    data = request.get_json()
    score = data.get('score')
    username = session.get('username')
    if not username:
        return jsonify({'success': False, 'message': 'User not logged in'}), 401
    users = load_users()
    if username in users:
        old_score = users[username].get("points", 0)
        if score > old_score:
            users[username]["points"] = score
            save_users(users)
            return jsonify({'success': True, 'message': 'Score updated'})
        return jsonify({'success': False, 'message': 'Score is not higher than the previous one'})
    return jsonify({'success': False, 'message': 'User not found'}), 404
@app.after_request
def set_referrer_policy(response):
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response

if __name__ == "__main__":
    app.run(use_reloader=True, host="127.0.0.1", port=3000)
