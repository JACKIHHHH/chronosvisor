#!/usr/bin/env python3
"""Cartas de la campaña: recorta costa, ríos y lagos de Natural Earth 1:10m (dominio público) alrededor de cada misión → web/cartas_data.js
Uso: python3 tools/gen_cartas.py <carpeta con land.json, ne_10m_lakes.geojson y ne_10m_rivers_lake_centerlines.geojson>   (pip install shapely)"""
import json,sys,os
from math import cos,radians
from shapely.geometry import shape,box
from shapely.ops import unary_union
from shapely.strtree import STRtree
D=sys.argv[1];R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# misión: lon, lat del centro y media anchura en grados de longitud
V=dict(m1=(-3.5,40.6,7.5),m2=(28,39.3,4.2),m3=(-3.9,37.0,1.5),m4=(-6.2,36.3,.9),m5=(-3.2,41.2,5.2),m6=(2.6,50,1.7),m7=(-84,31,12),m8=(124,30,17),m9=(146,-24,24),
 v1=(-1.7,55.5,2.3),v2=(1.6,49.1,2.1),v3=(-.6,53.6,2.6),n1=(-3.6,37.05,.9),n2=(-3.75,37.25,.75),n3=(-4.3,36.85,.62),g1=(108,48.3,8),g2=(66.4,39.8,3.2),g3=(20.3,47.7,2.7))
SIN=('m1','m3','m5','n1','n2','n3','g2')  # sus lagos son embalses modernos (el Aidarkul es de 1969)
def load(f):
    g=[shape(x['geometry']) for x in json.load(open(D+'/'+f))['features'] if x['geometry']]
    o=[]
    for x in g:o+=list(getattr(x,'geoms',[x]))
    o=[x for x in o if not(x.geom_type=='Polygon' and x.bounds[2]-x.bounds[0]>350 and x.bounds[3]-x.bounds[1]<10)]  # islas partidas por el antimeridiano
    return [x if x.is_valid else x.buffer(0) for x in o]
land,lake,riv=load('land.json'),load('ne_10m_lakes.geojson'),load('ne_10m_rivers_lake_centerlines.geojson')
T=[(a,STRtree(a)) for a in(land,lake,riv)]
def enc(c,x0,y0,k):
    p=[(round((x-x0)*k),round((y-y0)*k)) for x,y in c];o=[p[0][0],p[0][1]];a=p[0]
    for q in p[1:]:
        if q!=a:o+=[q[0]-a[0],q[1]-a[1]];a=q
    return ' '.join(map(str,o)) if len(o)>=4 else None
out={}
for m,(lo,la,s) in V.items():
    h=2.3*s*cos(radians(la));bb=box(lo-2.3*s,la-h,lo+2.3*s,la+h);k=2000/s;r=[]
    for (a,t),kind in zip(T,'PPL'):
        L=[]
        if a is lake and m in SIN:r.append('');continue
        for i in t.query(bb):
            g=a[i].intersection(bb).simplify(s/420)
            for x in getattr(g,'geoms',[g]):
                if x.is_empty:continue
                if kind=='P' and x.geom_type=='Polygon':
                    if x.area<(s/90)**2:continue
                    for c in [x.exterior]+[i for i in x.interiors]:
                        e=enc(c.coords,lo,la,k)
                        if e:L.append(e)
                if kind=='L' and x.geom_type=='LineString' and x.length>s/25:
                    e=enc(x.coords,lo,la,k)
                    if e:L.append(e)
        r.append('|'.join(L))
    out[m]=dict(c=[lo,la],s=s,t=r[0],a=r[1],r=r[2])
js='// Generado por tools/gen_cartas.py. Costa, lagos y ríos: Natural Earth 1:10m (dominio público). No editar a mano.\nwindow.CHRONO_CARTAS='+json.dumps(out,separators=(',',':'))+';\n'
open(R+'/web/cartas_data.js','w').write(js);print(len(js),{k:sum(len(v[x]) for x in'tar') for k,v in out.items()})
