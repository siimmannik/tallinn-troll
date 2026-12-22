# Kesklinna ala, kus troll saab liinilt kõrvale keerata: Kaubamaja tagant Liivalaiani ja Tõnismäelt Tornimäeni.
# Andmed: andmed/q_kesk.txt → osm_kesk.json (teed, majad, puud) ja osm_keskd.json (majad, mis on kaardil relatsioonid).
from shapely.geometry import Polygon
def kesk(no):return Polygon([(1300,-40),(1300,-760),(2560,-760),(2560,330),(2330,470),(1960,470),(1900,150),(1650,20)]) if no=='81' else Polygon()
# Narva maantee põhjakülg ja kõrghooned: paistavad liini algusest kaugele (tools/tornid.py).
TORNID=Polygon([(1850,470),(1850,660),(2430,660),(2430,470),(2560,330),(2560,-420),(1960,-420),(1960,470)])
