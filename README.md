# Tallinna troll

Liini 81 proovilõik Lille – Hipodroom – Välja – Marja – Löwenruh. Troll on Škoda 32Tr,
mida saab roolida. Paldiski maanteel sõidab see aku pealt, Mustamäe teel kontaktliiniga.

- `npm test` kontrollib sõidumudelit ja laseb automaatjuhil lõigu läbi sõita.
- `npm run build` paneb mängu kausta `dist/client`.
- `python tools/kaart.py` koostab `public/kaart.json` failidest `andmed/osm.json` ja `osm2.json`
  (päringud `andmed/q.txt`, `q2.txt`, Overpass API; vajab shapely't ja matplotlibi).
- `python tools/majad_lae.py 135`, `tools/majad.py` ja `tools/maapind.py` (selles järjekorras pärast
  `kaart.py`) lisavad Maa- ja Ruumiameti majad, maapinna toonid, puud ja poesildid.
- `python tools/varvid.py` ja `blender --background --python tools/troll3d.py -- troll3d`
  teevad trolli mudeli (juhikabiin on failis `tools/kabiin.py`); kopeeri `troll3d/troll.glb` kausta `public/troll`.

Allikad ja litsentsid: `public/credits.txt`.
