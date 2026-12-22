# Kesklinna ala, kus troll saab liinilt kõrvale keerata: Kaubamaja tagant Liivalaiani ja Tõnismäelt Tornimäeni.
# Andmed: andmed/q_kesk.txt → osm_kesk.json (teed, majad, puud) ja osm_keskd.json (majad, mis on kaardil relatsioonid).
from shapely.geometry import Polygon
def kesk(no):return Polygon([(1300,-40),(1300,-760),(2560,-760),(2560,330),(2330,470),(1960,470),(1900,150),(1650,20)]) if no=='81' else Polygon()
# Toompea ja vanalinn: taustaks kõigile liinidele, mis mäe juurest mööduvad (tools/toompea.py).
TOOMPEA=Polygon([(925,215),(985,190),(1060,160),(1255,150),(1310,195),(1500,140),(1700,190),(1700,640),(1640,960),(1420,960),(1240,830),(1215,640),(1130,640),(1020,560),(925,430)])
