# Päris väljumised Tallinna avaandmetest (GTFS): python tools/soiduplaan.py gtfs.zip
# Andmed: https://transport.tallinn.ee/data/gtfs.zip. Tulemus on public/soiduplaan.json:
# iga suuna kohta päevaliik -> [väljumine minutites, profiili number]; profiil = minutid igas peatuses.
import zipfile,csv,io,collections,json,sys,re
sys.stdout.reconfigure(encoding='utf8')
z=zipfile.ZipFile(sys.argv[1]);rd=lambda n:csv.DictReader(io.TextIOWrapper(z.open(n),'utf-8-sig'))
stops={s['stop_id']:s['stop_name'].replace('Viru keskus 5','Viru keskus').replace('Viru keskus 2','Viru keskus') for s in rd('stops.txt')};# Trollid (route_type 800 või 11) ja linna bussid (3 või 700): number peab täpselt klappima, sest 24 ja 24A on eri liinid.
route={r['route_id']:r for r in rd('routes.txt') if r['route_id'].startswith('tallinna-lin_')};TRAM={'T3','T4','T2','T1','T5','T6'};BUS={'24','5','2','16','36','63','11','73','40','34','10','42','44'};OUT={'5':'0','2':'0','73':'0','T3':'0','40':'0','34':'0','T4':'0','10':'0','T2':'0','T1':'0','T5':'0','T6':'0','44':'0'} # 5v on Metsakooli tee suund, avaandmetes 0
tr={t['trip_id']:t for t in rd('trips.txt') if t['route_id'] in route and (route[t['route_id']]['route_type'] in('3','700') and route[t['route_id']]['route_short_name'] in BUS or t['route_id'].startswith('tallinna-lin_trol_') or route[t['route_id']]['route_type']=='900' and route[t['route_id']]['route_short_name'] in TRAM)}
cal={c['service_id']:c for c in rd('calendar.txt')};ex=collections.defaultdict(dict)
for c in rd('calendar_dates.txt'):ex[c['service_id']][c['date']]=c['exception_type']
st=collections.defaultdict(list)
for s in rd('stop_times.txt'):
    if s['trip_id'] in tr:h,m,x=map(int,s['departure_time'].split(':'));st[s['trip_id']].append((int(s['stop_sequence']),stops[s['stop_id']],h*60+m+x/60))
game={}
for f in('kaart','kaart84','kaart83','kaart72','kaart24','kaart5','kaart2','kaart16','kaart36','kaart63','kaart11','kaart73','kaartT3','kaart40','kaart34','kaartT4','kaart10','kaart42','kaartT2','kaartT1','kaartT5','kaartT6','kaart44'):game.update(json.load(open('public/'+f+'.json',encoding='utf8'))['stops'])
norm=lambda n:re.sub(r'[\s.]','',n).lower()
def kind(c):return 'T' if c['monday']=='1' else 'L' if c['saturday']=='1' else 'P'
out={'since':max(c['start_date'] for c in(cal[t['service_id']] for t in tr.values() if route[t['route_id']]['route_type']!='900')),'runs':{},'days':{}}
for sid in {t['service_id'] for t in tr.values()}:
    for d,e in ex[sid].items():
        if e=='1':out['days'][d]=kind(cal[sid])
for run,l in game.items():
    if not l:continue # trammiliini kõrval olev tänav on ilma peatusteta
    no=run[:-1];way=OUT.get(no,'1');way=way if run[-1]=='v' else '01'[way=='0'];prof=[];days=collections.defaultdict(list);odd=set();part=0
    for t,q in st.items():
        T=tr[t]
        if route[T['route_id']]['route_short_name']!=no or T['direction_id']!=way:continue
        q.sort();k=0;at=[]
        # Hommikused ja õhtused poolikud sõidud (ainult Viruni või Virust) jäävad liinidel 5, 2, 16 ja 63 välja.
        if no in('5','2','16','63','73','T3','40','34','T4','10','42','T2','T1','T5','T6','44') and not(norm(q[0][1])==norm(l[0][0]) and norm(q[-1][1])==norm(l[-1][0])):part+=1;continue
        for i,(name,*_) in enumerate(l):
            j=next((j for j in range(k,len(q)) if norm(q[j][1])==norm(name)),None)
            if j is None:at.append(None);odd.add(name);continue
            # Liin 36 jõuab Virule ühte peatusesse ja väljub teisest: sõit algab väljumise peatusest.
            while no=='36' and i==0 and norm(q[j+1][1])==norm(name):j+=1
            if i==len(l)-1 and no!='2':j=max(x for x in range(len(q)) if norm(q[x][1])==norm(name))
            at.append(q[j][2]);k=j+1
        # Kus liin on muutunud: alguses ja lõpus päris sõidu otsad, vahepeal keskmine.
        if at[0] is None:m=next(i for i,v in enumerate(at) if v is not None);nx=next(j for j,v in enumerate(q) if norm(v[1])==norm(l[m][0]));at[0]=q[max(0,nx-1)][2]
        if at[-1] is None:at[-1]=q[-1][2]
        for i,v in enumerate(at):
            if v is None:b=next(j for j in range(i,len(at)) if at[j] is not None);a=i-1;at[i]=at[a]+(at[b]-at[a])*(l[i][1]-l[a][1])/(l[b][1]-l[a][1])
        p=[round(v-at[0],2) for v in at]
        if p not in prof:prof.append(p)
        days[kind(cal[T['service_id']])].append([round(at[0]),prof.index(p)])
    for d in days.values():d.sort()
    out['runs'][run]={'p':prof,**days};print(run,len(prof),'profiili',{k:len(v) for k,v in days.items()},'kestus',min(p[-1] for p in prof),max(p[-1] for p in prof),'kaardil muu:',odd or '-',*(['poolikuid välja',part] if part else []))
json.dump(out,open('public/soiduplaan.json','w',encoding='utf8'),separators=(',',':'));print(out['days'],out['since'])
