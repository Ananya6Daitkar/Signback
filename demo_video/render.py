"""Render SignBack's 60-second illustrative story to BGRA frames for encode.swift."""
from __future__ import annotations

import math
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parent
W, H, FPS, DURATION = 1280, 720, 20, 60
NAVY = (10, 25, 37)
WHITE = (247, 247, 241)
MINT = (101, 213, 194)
CORAL = (255, 137, 112)
MUTED = (180, 207, 207)
FONT = Path('/System/Library/Fonts/Supplemental/Arial.ttf')
BOLD = Path('/System/Library/Fonts/Supplemental/Arial Bold.ttf')
fonts = {(size, bold): ImageFont.truetype(str(BOLD if bold else FONT), size)
         for size in (17, 20, 22, 24, 25, 27, 30, 34, 38, 43, 47, 48, 52, 56, 65, 74)
         for bold in (False, True)}

def font(size, bold=False): return fonts[size, bold]
def clamp(v, lo=0, hi=1): return max(lo, min(hi, v))
def smooth(v):
    v=clamp(v); return v*v*(3-2*v)
def lerp(a,b,v): return a+(b-a)*v

def txt(draw, xy, value, size=24, fill=WHITE, bold=False, anchor=None):
    draw.text(xy, value, font=font(size,bold), fill=fill, anchor=anchor)

def rounded(draw, box, fill, radius=22, outline=None, width=1):
    draw.rounded_rectangle(tuple(int(v) for v in box), radius=radius, fill=fill, outline=outline, width=width)

def pill(draw, x, y, label, color=MINT):
    tw = draw.textlength(label, font=font(17,True))
    rounded(draw,(x,y,x+tw+28,y+32),(23,65,67),16)
    txt(draw,(x+14,y+7),label,17,color,True)

def panel(draw, box, fill=(18,43,55), border=(49,89,94)):
    rounded(draw,box,fill,22,border,2)

def arrow(draw,x1,y,x2,color=MINT,progress=1):
    end=int(lerp(x1,x2,smooth(progress)))
    draw.line((x1,y,end,y),fill=color,width=5)
    if progress>.9: draw.polygon(((end,y),(end-14,y-9),(end-14,y+9)),fill=color)

photo = Image.open(ROOT/'maya-illustrative.png').convert('RGB')
photo = photo.resize((1280,720), Image.Resampling.LANCZOS)
jordan_photo = Image.open(ROOT/'jordan-illustrative.png').convert('RGB').resize((1280,720), Image.Resampling.LANCZOS)
bg = Image.new('RGB',(W,H))
px=bg.load()
for y in range(H):
    for x in range(W):
        v=x/W; w=y/H
        glow=math.exp(-((x-1080)**2+(y-130)**2)/(2*430**2))*0.18
        px[x,y]=(int(9+12*v+11*glow),int(25+25*v+11*glow),int(37+29*v+7*glow))

def base(t, chapter):
    canvas=bg.copy()
    d=ImageDraw.Draw(canvas)
    txt(d,(68,42),'SignBack',24,WHITE,True)
    txt(d,(1210,49),chapter.upper(),17,MINT,True,'ra')
    d.line((68,668,1212,668),fill=(64,99,105),width=2)
    d.line((68,668,68+1144*clamp(t/DURATION),668),fill=MINT,width=4)
    txt(d,(68,682),'CONCEPT FILM  •  ILLUSTRATIVE STORY',17,MUTED)
    txt(d,(1212,682),f'{int(t):02d} / 60',17,MUTED,anchor='ra')
    return canvas,d

def scene_one(t):
    im=photo.copy()
    overlay=Image.new('RGBA',(W,H),(0,0,0,0)); od=ImageDraw.Draw(overlay)
    for x in range(W):
        a=int(30+205*smooth((x-420)/620))
        od.line((x,0,x,H),fill=(8,22,34,a))
    im=Image.alpha_composite(im.convert('RGBA'),overlay).convert('RGB')
    d=ImageDraw.Draw(im)
    fade=smooth(t/1.0)*smooth((8-t)/1.0)
    x=int(lerp(880,720,smooth(t/1.3)))
    txt(d,(x,160),'MEET MAYA',20,MINT,True)
    txt(d,(x,212),'She signs an',56,WHITE,True)
    txt(d,(x,278),'important update.',56,WHITE,True)
    rounded(d,(x,385,1180,466),(18,48,58),18,(75,138,140),2)
    txt(d,(x+22,403),'“Send blockers Wednesday.',27,WHITE)
    txt(d,(x+22,435),'Review Thursday.”',27,WHITE)
    txt(d,(54,645),'Illustrative signer image; no ASL meaning is represented.',17,WHITE)
    return im

def scene_two(t):
    im=jordan_photo.copy().convert('RGBA')
    veil=Image.new('RGBA',(W,H)); vd=ImageDraw.Draw(veil)
    for x in range(W): vd.line((x,0,x,H),fill=(7,20,31,int(230-145*smooth((x-510)/600))))
    im=Image.alpha_composite(im,veil).convert('RGB'); d=ImageDraw.Draw(im)
    txt(d,(72,47),'SignBack',24,WHITE,True)
    txt(d,(72,138),'Jordan reads it.',48,WHITE,True)
    txt(d,(72,198),'But takes away a different action.',43,WHITE,True)
    pill(d,75,310,'JORDAN • ABOUT TO ACT',CORAL)
    bump=6*math.sin((t-8)*2.3)
    rounded(d,(72,367+bump,675,519+bump),(70,39,46),22,(193,106,96),2)
    txt(d,(99,391+bump),'“I’ll start the review',38,WHITE,True)
    txt(d,(99,443+bump),'Wednesday.”',38,WHITE,True)
    txt(d,(74,554),'One small mix-up. A team moving the wrong way.',24,CORAL,True)
    txt(d,(54,682),'CONCEPT FILM  •  ILLUSTRATIVE STORY',17,WHITE)
    return im

def scene_three(t):
    im,d=base(t,'IRIS 5 + signer review')
    txt(d,(72,116),'Maya signs. IRIS 5 drafts.',48,WHITE,True)
    txt(d,(72,174),'Maya decides what gets shared.',38,MINT,True)
    panel(d,(72,285,440,582))
    thumb=photo.crop((100,40,900,690)).resize((320,230),Image.Resampling.LANCZOS)
    im.paste(thumb,(96,309));d=ImageDraw.Draw(im)
    rounded(d,(112,494,406,542),(6,28,36),14)
    txt(d,(128,507),'00:12  •  SIGNED SOURCE',20,WHITE,True)
    arrow(d,460,430,566,MINT,(t-16)/1.8)
    panel(d,(584,285,1208,582))
    pill(d,612,310,'IRIS 5 • DRAFT')
    txt(d,(614,380),'Send blockers Wednesday.',30,WHITE,True)
    txt(d,(614,428),'Review Thursday.',30,WHITE,True)
    approve_fill=(30,101,77) if t>=20 else (38,70,75)
    rounded(d,(614,496,1164,552),approve_fill,13)
    txt(d,(889,524),'MAYA APPROVES',22,WHITE,True,'mm')
    return im

def scene_four(t):
    im,d=base(t,'Signer intent')
    txt(d,(72,116),'Before anyone acts,',48,WHITE,True)
    txt(d,(72,174),'Maya makes the decision clear.',43,MINT,True)
    panel(d,(158,278,1122,580))
    pill(d,190,304,'SIGNER-DEFINED INTENT')
    for i,(k,v) in enumerate((('ACTION','Send blockers'),('OWNER','Jordan'),('WHEN','Wednesday'))):
        if t<24.5+i*0.55: continue
        y=379+i*59
        txt(d,(192,y),k,20,MUTED,True)
        txt(d,(430,y-6),v,30,WHITE,True)
        d.line((190,y+42,1085,y+42),fill=(48,87,91),width=2)
    txt(d,(814,539),'SOURCE 00:12',20,MINT,True)
    return im

def scene_five(t):
    im,d=base(t,'The meaning gap')
    txt(d,(72,114),'Did Jordan understand?',52,WHITE,True)
    txt(d,(72,174),'SignBack asks him to say it back.',38,MINT,True)
    panel(d,(72,286,1208,581))
    txt(d,(112,320),'MAYA INTENDED',22,MINT,True)
    txt(d,(655,320),'JORDAN UNDERSTOOD',22,CORAL,True)
    for i,(left,right,wrong) in enumerate((('Send blockers','Start review',True),('Jordan','Jordan',False),('Wednesday','Wednesday',False))):
        if t<32+i*0.6: continue
        y=380+i*60
        if wrong:
            glow=int(10+10*(1+math.sin((t-31)*3)))
            rounded(d,(103,y-13,1175,y+46),(73+glow,44,48),12)
        txt(d,(115,y),left,30,WHITE,True)
        txt(d,(670,y),right,30,CORAL if wrong else WHITE,True)
        txt(d,(1129,y+1),'!' if wrong else 'OK',24,CORAL if wrong else MINT,True)
    return im

def scene_six(t):
    im=photo.copy().convert('RGBA')
    veil=Image.new('RGBA',(W,H));vd=ImageDraw.Draw(veil)
    for x in range(W):vd.line((x,0,x,H),fill=(7,20,31,int(78+165*smooth((x-290)/600))))
    im=Image.alpha_composite(im,veil).convert('RGB');d=ImageDraw.Draw(im)
    txt(d,(72,47),'SignBack',24,WHITE,True)
    txt(d,(593,125),'Maya catches it.',48,WHITE,True)
    txt(d,(594,190),'And gets the final say.',38,MINT,True)
    rounded(d,(594,287,1192,423),(36,82,72),20,(83,157,133),2)
    pill(d,615,303,'MAYA • CLARIFIES')
    txt(d,(618,357),'“Blockers Wednesday.',30,WHITE,True)
    txt(d,(618,393),'Review Thursday.”',30,WHITE,True)
    if t>=45:
        rounded(d,(594,464,1192,578),(19,50,60),20,(72,119,121),2)
        pill(d,615,475,'JORDAN • REVISES')
        txt(d,(618,529),'“I’ll send blockers Wednesday.”',27,WHITE,True)
    txt(d,(54,682),'CONCEPT FILM  •  ILLUSTRATIVE STORY',17,WHITE)
    return im

def scene_seven(t):
    im,d=base(t,'Confirmed understanding')
    txt(d,(72,119),'Now they mean the same thing.',47,WHITE,True)
    panel(d,(116,253,1164,564),(20,65,62),(77,162,138))
    rounded(d,(159,293,238,372),(36,135,112),39)
    if t>=52:
        d.line((180,331,195,346,220,312),fill=WHITE,width=7,joint='curve')
        txt(d,(264,304),'UNDERSTANDING CONFIRMED',30,MINT,True)
    else: txt(d,(264,304),'AWAITING SIGNER...',30,MINT,True)
    txt(d,(263,357),'Action  ·  Owner  ·  When',24,WHITE)
    d.line((161,415,1110,415),fill=(80,143,134),width=2)
    txt(d,(162,458),'Source-linked receipt',30,WHITE,True)
    txt(d,(162,506),'Replay Maya’s signed moment  00:12',25,MUTED)
    return im

def scene_eight(t):
    im,d=base(t,'SignBack')
    rounded(d,(596,187,684,275),(35,133,115),24)
    txt(d,(640,231),'SB',43,WHITE,True,'mm')
    txt(d,(640,314),'SignBack',74,WHITE,True,'mm')
    txt(d,(640,405),'From translation to shared understanding.',30,MINT,True,'mm')
    txt(d,(640,479),'ASL-first updates. Signer-approved decisions.',24,WHITE,False,'mm')
    return im

SCENES=[(0,8,scene_one),(8,16,scene_two),(16,24,scene_three),(24,31,scene_four),
        (31,41,scene_five),(41,50,scene_six),(50,57,scene_seven),(57,60,scene_eight)]

def render(t):
    for start,end,fun in SCENES:
        if t<end:
            im=fun(t)
            progress=clamp((t-start)/(end-start))
            zoom=1+0.017*progress
            zw,zh=int(W*zoom),int(H*zoom)
            im=im.resize((zw,zh),Image.Resampling.BILINEAR)
            im=im.crop(((zw-W)//2,(zh-H)//2,(zw+W)//2,(zh+H)//2))
            # Short dip to navy at scene boundaries gives the story a film rhythm.
            edge=min(t-start,end-t)
            alpha=1-smooth(edge/0.45)
            if alpha>0:
                shade=Image.new('RGB',(W,H),NAVY)
                im=Image.blend(im,shade,alpha*0.65)
            return im
    return scene_eight(t)

if __name__=='__main__':
    if '--stills' in sys.argv:
        for second in (3,11,20,27,36,45,53,58): render(second).save(ROOT/f'still-{second:02}.jpg',quality=88)
        print('stills rendered',file=sys.stderr)
    else:
        out=sys.stdout.buffer
        for frame in range(FPS*DURATION):
            im=render(frame/FPS).convert('RGBA')
            out.write(im.tobytes('raw','BGRA'))
        out.flush()
