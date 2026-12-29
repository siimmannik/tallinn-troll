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
# Ühine südalinn: siin saab iga liin ka teiste liinide tänavad, majad ja puud (tools/kesklinn.py).
# Kalamaja raudteest mereni koos Telliskivi ja Noblessneriga. Osa ühisest südalinnast, majad on oma alas.
KALAMAJA=Polygon([(500,427),(330,330),(60,300),(50,520),(330,790),(420,900),(140,1120),(20,1290),(40,1560),(60,2095),(620,2095),(1000,2020),(1340,1860),(1500,1650),(1640,1353),(1391,1300),(1318,1045),(936,773),(718,464)])
SUDALINN=Polygon([(500,427),(718,464),(936,773),(1318,1045),(1391,1300),(1809,1391),(2136,1373),(2373,1300),(2373,1064),(2300,809),(2482,736),(2555,518),(2991,645),(2991,-136),(2627,-191),(2445,-500),(2227,-736),(1864,-918),(1300,-882),(1300,-1090),(1175,-1185),(965,-1295),(890,-1290),(640,-1110),(480,-930),(385,-740),(409,-227),(500,155)])
# Vanasadam Linnahallist Reidi teeni ja Narva maanteeni. Osa ühisest südalinnast, majad on oma alas. Serv ei lähe mööda tänavat, muidu katkeb see poole pealt.
SADAM=Polygon([(1640,1353),(1500,1650),(1340,1860),(1700,2050),(2960,2050),(3200,1840),(3300,1600),(3560,1330),(3700,1260),(4000,1190),(4000,1030),(3880,900),(3700,800),(3480,715),(3300,665),(3150,610),(2991,570),(2991,645),(2555,518),(2482,736),(2300,809),(2373,1064),(2373,1300),(2136,1373),(1809,1391)]).difference(SUDALINN).difference(KALAMAJA)
# Juhkentali Liivalaiast ja Tartu maanteest Tehnika tänavani, koos Kalevi staadioni, Magasini kandi ja Pille tänavaga Pärnu maanteeni. Osa ühisest südalinnast, majad on oma alas.
JUHKENTALI=Polygon([(1300,-850),(1864,-900),(2227,-700),(2445,-480),(2627,-170),(2991,-100),(3040,-290),(3205,-480),(3340,-580),(3480,-718),(3645,-870),(3690,-930),(3600,-985),(3300,-1040),(3000,-1085),(2900,-1100),(2900,-1340),(2560,-1390),(2100,-1520),(1850,-1640),(1700,-1690),(1560,-1690),(1360,-1640),(1200,-1540),(1190,-1380),(1175,-1150),(1300,-1060)]).difference(SUDALINN)
KESKLINN=SUDALINN.union(KALAMAJA).union(SADAM).union(JUHKENTALI).buffer(.01)
# Südalinna majad, mida ükski liin seni fotoga ei näidanud (vanalinn ja kvartalite sisemus): majad_lae.py, majad.py, korgus.py ja ruudud.py nimega keskus.
# Vanalinn all-linnas: seal on tänava ja maja vahel sillutis, mitte muru.
VANALINN=TOOMPEA.difference(Polygon([(900,200),(985,170),(1205,170),(1235,360),(1305,540),(1305,650),(1130,650),(1010,570),(900,430)]))
# Uus Maailm: Suur-Ameerika tänavast Tehnika tänavani. Osa ühisest südalinnast, aga majad on oma alas, et vana "keskus" jääks puutumata.
UUSMAAILM=Polygon([(1300,-640),(1300,-1090),(1175,-1185),(965,-1295),(890,-1290),(640,-1110),(480,-930),(385,-740),(400,-620),(640,-560),(860,-590),(1100,-650)])
ALAD['keskus']=(SUDALINN.difference(UUSMAAILM),'24');ALAD['kalamaja']=(KALAMAJA,'73');ALAD['sadam']=(SADAM,'34');ALAD['juhkentali']=(JUHKENTALI,'2');ALAD['uusmaailm']=(UUSMAAILM,'36')
