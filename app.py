from flask import Flask, send_from_directory, request, jsonify, session
import os
import json

app = Flask(__name__)
app.secret_key = 'Supersecretkey'

users = 'users.json'


# Lataa käyttäjätiedot tiedostosta
def load_users():
    with open(users, 'r') as f:
        return json.load(f)

# Tallentaa käyttäjätiedot tiedostoon
def save_users(user):
    with open(users, 'w') as f:
        json.dump(user, f)


@app.route('/')
def home():
    return send_from_directory('static/index', 'index.html')

@app.route('/<path:filename>')
def serve_static(filename):
    return send_from_directory(f'static/{filename}', f'{filename}.html')



@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    # Hakee käyttäjänimen ja salasanan pyynnöstä
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()

    #Haetaan kaikki käytäjät users.json tiedostosta
    users = load_users()

    # Tarkistetaan, onko käyttäjä olemassa ja onko salasana oikein
    user = users.get(username)
    if not user or user.get('password') != password:
        return jsonify({'success': False, 'message': 'Väärä käyttäjänimi tai salasana'}), 400
    # Käyttäjä on olemassa ja salasana on oikein
    session['username'] = username
    return jsonify({'success': True, 'message': 'Login successful'})
    


@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()

    # Haetaan kaikki käyttäjät users.json tiedostosta
    users = load_users()

    # Tarkistetaan, onko käyttäjänimi jo olemassa
    if username in users:
        return jsonify({'success': False, 'message': 'Käyttäjänimi on jo olemassa'}), 400

    # Lisätään uusi käyttäjä ja tallennetaan tiedostoon
    users[username] = {'password': password, 'points': 0}
    save_users(users)

    return jsonify({'success': True, 'message': 'Rekisteröinti onnistui'})

@app.route("/api/leaderboard", methods=["GET"])
def get_leaderboard():
    users = load_users()
    leaderboard = []

    #käydään läpi kaikki käyttäjät ja lisätään heidän pisteensä leaderboardiin
    for username, info in users.items():
        points = info.get("points", 0)
        leaderboard.append({"name": username, "points": points})

    # Järjestetään leaderboard pisteiden mukaan laskevassa järjestyksessä
    leaderboard.sort(key=lambda x: x["points"], reverse=True)
    return jsonify(leaderboard)


if __name__ == '__main__':
    app.run(use_reloader=True, host='127.0.0.1', port=3000)