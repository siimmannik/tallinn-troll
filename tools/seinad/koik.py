# Mends all sheets, several at a time: koik.py <out-dir> <processes> [sheet,sheet,...]. Writes a<i>.webp for every sheet that changed and a line in logi.txt; goes on where it stopped.
# koik.py <out-dir> <processes> kindel [other-list.json]: only the walls in kindel.json, as it says there; run once on the sheets it was written for.
import sys,os,glob,re,io,time;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('OMP_NUM_THREADS','1')
def one(a):
    i,out,only=a;t=time.time()
    try:
        import cv2;cv2.setNumThreads(1)
        from tee import sheet,Image,S,np
        im,new,rows=sheet(i,only=only);rows=[r for r in rows if r.bad.any()];src=S+'a%d.webp'%i;n0=os.path.getsize(src);area=sum(r.bad.sum()/r.k**2 for r in rows)
        if area<6 or np.abs(new.astype(int)-im).max()<12:return i,0,0,n0,n0,time.time()-t,''
        h=Image.open(src);a0=h.getchannel('A') if h.mode=='RGBA' else None;g=Image.fromarray(new)
        if a0:g.putalpha(a0)
        for q in(78,72,66,62,56):
            b=io.BytesIO();g.save(b,'WEBP',quality=q,method=5)
            if b.tell()<n0*1.03:break
        open(out+'/a%d.webp'%i,'wb').write(b.getvalue());return i,len(rows),round(area),n0,b.tell(),time.time()-t,''
    except Exception as e:
        import traceback;return i,-1,0,0,0,time.time()-t,traceback.format_exc()[-400:].replace('\n',' | ')
if __name__=='__main__':
    out=sys.argv[1];os.makedirs(out,exist_ok=True);log=out+'/logi.txt'
    import json;L=json.load(open(sys.argv[4] if len(sys.argv)>4 else 'tools/seinad/kindel.json')) if sys.argv[3:4]==['kindel'] else {};sure={int(i):{int(t):w for t,w in d.items()} for i,d in L.items()}
    ids=sorted(sure) if sure else [int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else sorted(int(re.findall(r'a(\d+)\.bin',f)[0]) for f in glob.glob('public/majad/a*.bin'))
    if len(sys.argv)<4 and os.path.exists(log):have={int(l.split()[0]) for l in open(log) if l.split()[1]!='-1'};ids=[i for i in ids if i not in have]
    from multiprocessing import Pool
    with Pool(int(sys.argv[2]),maxtasksperchild=20) as p,open(log,'a') as L:
        for r in p.imap_unordered(one,[(i,out,sure.get(i)) for i in ids]):L.write('%d %d %d %d %d %.1f %s\n'%r);L.flush()
