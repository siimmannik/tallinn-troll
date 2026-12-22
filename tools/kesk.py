# Kesklinna ala, kus troll saab liinilt kõrvale keerata: Kaubamaja tagant Liivalaiani ja Tõnismäelt Tornimäeni.
# Andmed: andmed/q_kesk.txt → osm_kesk.json (teed, majad, puud) ja osm_keskd.json (majad, mis on kaardil relatsioonid).
from shapely.geometry import Polygon
def kesk(no):return Polygon([(1300,-40),(1300,-760),(2560,-760),(2560,330),(2330,470),(1960,470),(1900,150),(1650,20)]) if no=='81' else Polygon()
# Narva maantee põhjakülg ja kõrghooned: paistavad liini algusest kaugele (tools/tornid.py).
TORNID=Polygon([(1850,470),(1850,660),(2430,660),(2430,470),(2560,330),(2560,-420),(1960,-420),(1960,470)])
# Toompea ja vanalinn: taustaks kõigile liinidele, mis mäe juurest mööduvad (tools/toompea.py).
TOOMPEA=Polygon([(925,215),(985,190),(1060,160),(1255,150),(1310,195),(1500,140),(1700,190),(1700,640),(1640,960),(1420,960),(1240,830),(1215,640),(1130,640),(1020,560),(925,430)])
# Liinist kõrvale jäävad kõrvaltänavad, mille päris majad tulevad siis, kui troll on lähedal (tools/korval.py): ala ja liin, mille kaarti kasutada.
ALAD={'hariduse':(Polygon([(1165,-190),(1300,-175),(1420,-230),(1420,-400),(1345,-440),(1165,-420)]),'24')}
