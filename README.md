# Matopeli

Web pohjainen matopeli, jossa on flask palvelin sekä HTML/CSS/JS käyttöliittymä.

Pelaaja ohjaa matoa 40x30 ruudukolla nuolinäppäimillä tai WASD, ja kerää roskia pisteiden keräämiseksi ja väistää seiniä sekä häntäänsä. Pelin voi pysäyttää (ESC tai P), ajastin ja pisteet päivittyvät reealiajassa, ja tulos lähetetään palvelimelle (POST /api/score).  Kirjautuneen käyttäjän nimi näytetään selaimen localStorage-muistista, ja käyttäjätiedot tallennetaan users.json-tiedostoon.

## Structure

```
.
├── static/
│   ├── howtoplay/
│   │   └── howtoplay.html     # Peliohjeet
│   ├── images/
│   │   └── controls.png       # Ohjainkuva ohjesivulle
│   ├── index/
│   │   └── index.html         # Etusivu
│   ├── leaderboard/
│   │   ├── leaderboard.html   # Tulostaulukkosivu
│   │   └── script.js          # Tulostaulukon logiikka ja haku
│   ├── login/
│   │   ├── login.html         # Kirjautumissivu
│   │   ├── script.js          # Kirjautumislogiikka
│   │   └── style.css          # Kirjautumissivun tyylit
│   ├── play/
│   │   ├── play.html          # Pelisivu
│   │   └── script.js          # Matopelin logiikka
│   └── style.css              # Yhteiset tyylit
├── .prettierrc                # Koodin muotoiluasetukset
├── app.py                     # Flask-palvelin ja reitit
├── README.md
├── requirements.txt           # Tarvittavat Python-paketit
└── users.json                 # Käyttäjätiedot (ja mahdolliset tulokset)
```

## Running locally

Aja komennot projektin root folderissa (`Matopeli`).

```bash
python3 -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt

python app.py
```

Avaa selaimessa `http://127.0.0.1:3000`.

## How it works

### Client

Flask serves the files in `client/`, so the browser only needs the server address.

## Running locally

Aja komennot projektin juurikansiossa (`Matopeli`).

```bash
python3 -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt

python app.py
```

Avaa selaimessa `http://127.0.0.1:3000` (tai osoite, jonka Flask tulostaa terminaaliin).

## How it works

### Client

* **Pelialue:** `static/play/script.js` piirtää matopelin HTML5 `<canvas>`-elementille (`40 × 30` ruutua, ja `20 px` per ruutu) ja pelin tila päivittyy `100 ms` välein.
* **Ohjaus ja tauko:** Matoa voidaan ohjata nuolinäppäimillä tai WASD (täyskäännös estetty). Pelin voi pysäyttää `Esc`- ja `P`-näppäimellä tai pelin näytöllä olevasta napista..
* **Pisteet ja aika:** Jokainen kerätty roska kasvattaa matoa ja lisää pisteen. Ajastin (`MM:SS`) juoksee, kun peli ei ole tauolla tai ohi.
* **Pelin päättyminen:** Törmäys seinään tai omaan häntään pysäyttää pelin, näyttää lopputuloksen ja lähettää pisteet palvelimelle (`POST /api/score`, `{ "score": ... }`). Uuden kierroksen voi aloittaa restart-painikkeesta.
* **Kirjautunut käyttäjä:** Pelisivu lukee käyttäjänimen selaimen `localStorage`-muistista (`username`) ja näyttää sen ruudulla.

### Server

`app.py`  määrittelee sivujen ja rajapinnan reitit. Käyttäjätiedot (ja mahdolliset tulokset) tallennetaan `users.json`-tiedostoon.

| Route | Method | Description |
| :--- | :--- | :--- |
| `/` | GET | Palauttaa etusivun (`static/index/index.html`) |
| `/<path:filename>` | GET | Palauttaa sivun polusta `static/<filename>/<filename>.html` |
| `/api/login` | POST | Tarkistaa tunnukset (`username`, `password`) ja tallentaa `session["username"]` |
| `/api/register` | POST | Luo uuden käyttäjän (`points: 0`) ja tallentaa sen `users.json`-tiedostoon |
| `/api/leaderboard` | GET | Palauttaa listan `{ "name", "points" }` laskevassa järjestyksessä |
| `/api/score` | POST | Päivittää kirjautuneen käyttäjän `points`-arvon, jos `{ "score" }` ylittää ennätyksen |

Virhe- ja hylkäysvastaukset palautetaan JSON-muodossa `{ "success": false, "message": "..." }`: `/api/score` palauttaa statuskoodin `401`, jos käyttäjä ei ole kirjautunut, ja `404`, jos käyttäjää ei löydy `users.json`-tiedostosta. Epäonnistunut kirjautuminen, varattu käyttäjänimi ja ennätystä pienempi tulos palautetaan statuskoodilla `200`.

### Pelisäännöt ja tallennus

* **Liikkuminen:** Mato liikkuu `40 × 30` ruudun alueella. Vastakkaiseen suuntaan ei voi kääntyä suoraan.
* **Pisteet:** Jokainen syöty roska kasvattaa matoa yhdellä palalla ja lisää yhden pisteen.
* **Pelin päättyminen:** Peli päättyy seinään tai häntään törmätessä.
* **Uusi kierros:** Sivua ei tarvitse ladata uudelleen — restart-painike nollaa madon, pisteet ja ajastimen.
* **Kirjautuminen:** Palvelin pitää kirjautumisen Flaskin `session`-evästeessä (`session["username"]`). Pelisivu näyttää nimen erikseen selaimen `localStorage`-muistista (`username`).
* **Ennätykset:** `POST /api/score` tallentaa tuloksen vain, jos se on suurempi kuin käyttäjän aiempi `points`-arvo.

### Käyttäjätiedot (`users.json`)

`users.json` tallentaa käyttäjät avain–arvo-pareina käyttäjänimen mukaan:

```json
{
  "pelaaja1": {
    "password": "salasana",
    "points": 12
  }
}
```

`points` on käyttäjän paras tallennettu pistemäärä (aluksi `0`). Uusi tulos korvaa sen vain, jos se on aiempaa suurempi. Pelin asetuksia (`tileSize`, `width`, `height` ja `100 ms` päivitysväli) voi muuttaa `static/play/script.js`-tiedostosta.
