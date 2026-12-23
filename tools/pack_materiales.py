#!/usr/bin/env python3
"""Materiales fotografiados (Poly Haven, CC0) → web/materiales_data.js: color, relieve (normal) y rugosidad a 512 px, en WebP.
Uso: python3 tools/pack_materiales.py <carpeta con {id}_d.jpg, {id}_n.jpg y {id}_r.jpg a 1K>   (requiere Pillow y numpy)"""
import sys,os,io,base64,json
import numpy as np
from PIL import Image
S=sys.argv[1];R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# clave: (id, repeticiones por unidad, giro 90°, color medio buscado o None, intensidad del relieve, rugosidad mínima)
SEL={
 'thatch':('reed_roof_04',.8,0,(158,132,90),1.3),'tiles':('clay_roof_tiles_02',.75,0,(152,84,56),1.2),'slate':('grey_roof_tiles_02',.9,0,(88,96,108),1.1),
 'planks':('old_planks_02',.9,0,(132,104,74),1.),'timber':('dark_wooden_planks',.9,1,(74,56,40),1.),'stone':('rustic_stone_wall',.7,0,(150,140,120),1.2),
 'plaster':('white_plaster_rough_01',.6,0,(216,203,174),.9),'cobble':('cobblestone_floor_08',.9,0,(136,128,116),1.2),'soil':('farm_furrows',.55,0,(92,68,46),1.4),
 'bark':('pine_bark',1.,0,(92,74,58),1.2),'dirt':('dry_ground_rocks',.7,0,(150,120,84),1.1),
 'brick':('factory_brick',.8,0,(176,116,94),1.),'marble':('marble_01',.6,0,(222,216,202),.6),'zinc':('corrugated_iron',.8,0,(150,157,163),1.),'rust':('worn_corrugated_iron',.8,0,(134,122,112),1.),
 'concrete':('concrete_wall_008',.6,0,(156,152,143),1.),'asphalt':('asphalt_02',.6,0,(76,76,78),1.),
 # suelo del mapa
 'gRock':('aerial_rocks_02',1.,0,(124,118,104),1.),'gSand':('aerial_beach_01',1.,0,(196,180,150),1.),'gDirt':('dry_ground_rocks',1.,0,(142,114,80),1.)}
def enc(im,q):
    b=io.BytesIO();im.save(b,'WEBP',quality=q,method=6);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
CORTE={'thatch':(0,.1,1,1),'soil':(.17,.02,.8,.98)};DESAT={'plaster':.65,'gRock':.82,'tiles':.14,'bark':.4,'stone':.25,'gSand':.2}
def costura(x,b=48):
    # tras recortar, funde los bordes para que la textura siga repitiéndose sin junta
    for ax in(0,1):
        y=np.moveaxis(x,ax,0).copy();t=np.linspace(0,1,b,dtype=np.float32).reshape(-1,1,1);n=len(y);y[:b]=y[:b]*t+y[n-b:][:b]*(1-t);x=np.moveaxis(y[:n-b],0,ax)
    return x
out={}
for k,(a,rep,rot,mean,ns) in SEL.items():
    g=k.startswith('g');N=512
    d=Image.open(f'{S}/{a}_d.jpg').convert('RGB').resize((N,N),Image.LANCZOS);n=Image.open(f'{S}/{a}_n.jpg').convert('RGB').resize((N,N),Image.LANCZOS)
    r=Image.open(f'{S}/{a}_r.jpg').convert('L').resize((256,256),Image.LANCZOS)
    if k in CORTE:
        q=[int(v*N) for v in CORTE[k]]
        d,n=[Image.fromarray(np.clip(costura(np.asarray(i.crop(q),np.float32)),0,255).astype(np.uint8)).resize((N,N),Image.LANCZOS) for i in(d,n)]
    x=np.asarray(d,np.float32)
    if k in DESAT:x=x+(x@np.array([.3,.59,.11],np.float32)[:,None]-x)*DESAT[k]
    if mean:
        m=x.reshape(-1,3).mean(0);x=x*(np.array(mean,np.float32)/m)
        # acerca los extremos quemados al recorrido visible sin aplanar el contraste
        x=np.where(x>235,235+(x-235)*.25,x)
    nx=np.asarray(n,np.float32)
    if rot:x=np.rot90(x);r=r.rotate(90);nx=np.rot90(nx).copy();u=nx[...,0].copy();nx[...,0]=255-nx[...,1];nx[...,1]=u
    e={'c':enc(Image.fromarray(np.clip(x,0,255).astype(np.uint8)),82),'rep':rep,'ns':ns}
    if k!='gDirt':e['n']=enc(Image.fromarray(nx.astype(np.uint8)),80)
    if not g:e['r']=enc(r.convert('RGB'),70)
    out[k]=e
js='// Generado por tools/pack_materiales.py. Texturas de Poly Haven (CC0). No editar a mano.\nwindow.CHRONO_MATERIALES='+json.dumps(out,separators=(',',':'))+';\n'
open(R+'/web/materiales_data.js','w').write(js);print(round(len(js)/1e6,2),'MB')
