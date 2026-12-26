from pathlib import Path
s=Path('../tmp/sculpt_before.py').read_text().replace('Elsefall','NOMEN')
s=s[:s.index('def contour')] + '''
# Smooth, continuous cartoon profile. Rest surface in +Z, eye sockets and lips are
# recorded for projecting the facial ink back onto the same contours on the rig.
profile=[(-1.385,.05,.08,.666),(-1.355,.266,.26,.55),(-1.235,.492,.573,.32),(-1.036,.72,.827,.133),(-.775,.947,.952,.071),(-.384,1.161,1.057,.023),(-.144,1.194,1.078,.012),(.13,1.225,1.108,0),(.491,1.222,1.147,-.022),(.841,1.14,1.14,-.08),(1.157,.945,.985,-.145),(1.428,.534,.679,-.204),(1.527,.152,.231,-.237)]
def gauss(x,y,a,b,sx,sy):return math.exp(-((x-a)/sx)**2-((y-b)/sy)**2)
def features(x,y,z,t):
    if z<=0:return x,y,z
    u=abs(x)
    vox=.087*gauss(u,y,.65,-.335,.342,.245)-.075*gauss(u,y,.473,-.02,.281,.23)
    vox+=.042*gauss(u,y,.446,.301,.41,.118)+.038*gauss(x,y,0,-.638,.458,.178)
    vox+=.263*gauss(x,y,0,-.331,.148,.114)+.165*gauss(x,y,0,-.178,.127,.317)+.114*gauss(u,y,.138,-.374,.11,.075)
    return x,y,z+vox*max(0,cos(t))
def interp(k,f):
    a,b,c,d=[profile[min(len(profile)-1,max(0,k+i))] for i in (-1,0,1,2)]
    return tuple(.5*(2*j+(l-i)*f+(2*i-5*j+4*l-o)*f*f+(3*(j-l)+o-i)*f*f*f) for i,j,l,o in zip(a,b,c,d))
def facegrid(key,n=86):
    # Sample more densely at the tip of the nose and around the eyelids.
    verts=[]
    rows=[interp(i,k/d) for i in range(len(profile)-1) for d in [6 if i in (4,5,6) else 3] for k in range(d)]
    rows.append(profile[-1]); rows.insert(0,profile[0])
    for y,rx,rz,cz in rows:
        for j in range(n):
            a=2*pi*j/n
            t=a-.634*sin(a)
            verts.append(features(rx*sin(t),y,cz+rz*cos(t),t))
    fs=[(a+j,a+(j+1)%n,a+(j+1)%n+n,a+j+n) for a in range(0,len(verts)-n,n) for j in range(n)]
    fs.extend([list(reversed(range(n))),list(range(len(verts)-n,len(verts)))])
    save(key,verts,fs,0)
facegrid('portrait')
facegrid('portraitLite',46)
lathe('forearm',[(-.03,.221,.24,0,0),(.14,.285,.287,0,0),(.36,.255,.261,0,0),(.79,.159,.191,0,0),(1.05,.164,.18,0,0)],12)
lathe('pump',[(-4.5,.16,.312,.946,.36),(-4.494,.284,.569,.947,.36),(-4.42,.481,.801,.901,.36),(-4.301,.496,.942,.765,.36),(-4.21,.44,.931,.571,.36),(-4.08,.334,.696,.296,.36),(-3.88,.366,.4,.007,.36),(-3.774,.358,.374,-.031,.36),(-3.725,.292,.337,-.031,.36)],16)
lathe('heel',[(-4.55,.085,.088,-.241,.36),(-4.476,.107,.112,-.241,.36),(-4.237,.104,.121,-.199,.36),(-4.021,.174,.21,-.161,.36),(-3.943,.307,.21,-.077,.36)],12)
lathe('tongue',[(-1,.041,.103,.147,.172),(-.78,.453,.4,.171,.142),(-.564,.746,.814,.213,.013),(-.347,.944,.946,.135,0),(.1,1,1,0,0),(.379,.853,.862,-.08,0),(.642,.672,.691,-.151,0),(.918,.325,.352,-.19,0),(1,.056,.048,-.231,0)],12)
lathe('foot',[(-4.32,.432,.71,.362,.36),(-4.24,.481,.892,.371,.36),(-4.156,.475,.947,.423,.36),(-4.048,.399,.836,.37,.36),(-4.027,.334,.642,.293,.36),(-3.92,.274,.361,.031,.36),(-3.474,.258,.312,-.031,.36)],14)
lathe('cuff',[(-.29,.961,1,0,0),(-.27,1.008,1.023,0,0),(-.242,1.04,1.036,0,0),(.036,1.018,1.01,0,0),(.226,.967,.975,0,0),(.264,.899,.921,0,0)],14)
lathe('leggy',[(-4,.286,.325,-.03,.36),(-3.71,.291,.331,-.013,.363),(-3.2,.352,.389,-.051,.351),(-2.85,.411,.525,-.087,.307),(-2.452,.396,.46,-.018,.274),(-2.241,.333,.348,.061,.233),(-2.154,.358,.414,.13,.21),(-2.048,.377,.459,.153,.202),(-1.931,.385,.438,.127,.19),(-1.057,.588,.583,.062,.109),(-.447,.637,.638,.036,.056),(.03,.637,.64,.012,.033),(.289,.492,.547,0,0)],12)
''' + s[s.index("lathe('coat'"):]
s=s.replace('rows.append(profile[-1]); rows.insert(0,profile[0])','rows.append(profile[-1])')
s=s.replace('p=[round(x,4)','p=[round(x,5)')
Path('atelier/sculpt.py').write_text(s)
