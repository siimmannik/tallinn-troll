# Toompea paekallas ja bastionide müürid 1 m kõrgusmudelist (andmed/korgus/63843_1m.tif, kaardileht 63843 samalt lehelt mis tools/korgus.py).
import os,numpy as np
from PIL import Image
from pyproj import Transformer
from scipy.ndimage import map_coordinates,distance_transform_edt,gaussian_filter,label
from scipy.spatial import cKDTree
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));to=Transformer.from_crs(4326,3301,always_xy=True)
im=Image.open(os.path.join(ROOT,'andmed','korgus','63843_1m.tif'));t=im.tag_v2[33922];dem=np.asarray(im).astype(float)
def ground(x,y,a=dem):
    X,Y=to.transform(24.72+np.atleast_1d(np.asarray(x,float))/56750,59.433+np.atleast_1d(np.asarray(y,float))/111400);return map_coordinates(a,[(t[4]-Y)-.5,(X-t[3])-.5],order=1,mode='nearest')
# Ala, kus maapind on 4 m täpsusega; liinide ligidal (alla 70 m) jääb kõik nii, nagu oli.
AX0,AY0,AX1,AY1=840,0,1440,760
x1=np.arange(AX0,AX1+1);y1=np.arange(AY0,AY1+1);X1,Y1=np.meshgrid(x1,y1);z1=ground(X1,Y1).reshape(X1.shape)
def weight(x,y,roads):
    d=cKDTree(roads).query(np.stack([np.ravel(x),np.ravel(y)],1),workers=8)[0].reshape(np.shape(x));w=np.clip((d-70)/45,0,1);e=np.clip(np.minimum(np.minimum(x-AX0,AX1-x),np.minimum(y-AY0,AY1-y))/40,0,1);return w*w*(3-2*w)*e*e*(3-2*e)
def cliffs(roads):
    gy,gx=np.gradient(z1);S=(np.hypot(gx,gy)>1.05)&(weight(X1,Y1,roads)>.93);L,n=label(S,np.ones((3,3)));c=np.bincount(L.ravel());ok=c>60;ok[0]=False;return ok[L]
