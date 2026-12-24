# Blender kirjutab .blend-faili sisse oma salvestuskoha ja sellega arvuti kasutajanime. Fail on pakitud, nii et
# git grep seda ei leia. Siin salvestatakse ja kustutatakse see tee; muu jääb puutumata.
# Valmis failid: "<Blender>/5.2/python/bin/python" tools/nimeta.py troll3d/*.blend
import os,re,sys
def nimeta(f):
    import zstandard
    b=open(f,'rb').read();packed=b[:4]==b'\x28\xb5\x2f\xfd'
    if packed:b=zstandard.ZstdDecompressor().stream_reader(b,read_across_frames=True).read()
    b,n=re.subn(rb'(?:[A-Za-z]:[\\/]Users|/home|/Users)[\\/][^\0]*',lambda m:b'\0'*len(m[0]),b);me=os.path.basename(os.path.expanduser('~')).lower()
    assert me.encode() not in b.lower() and me.encode('utf-16-le') not in b.lower(),'kasutajanimi jäi faili '+f
    if n:open(f,'wb').write(zstandard.ZstdCompressor(level=12).compress(b) if packed else b)
    return n
def salvesta(f):
    import bpy
    bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=f);nimeta(f)
if __name__=='__main__':
    for f in sys.argv[1:]:print(f,'kustutatud teid:',nimeta(f))
