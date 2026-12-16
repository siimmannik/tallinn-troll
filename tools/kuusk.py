# Lõhnakuuse piirjoon: kasutavad nii tekstuuri joonistaja (varvid.py) kui ka mudel (kabiin.py).
# Laius -1..1, kõrgus 0 (tüve alumine serv) .. 1 (ladva tipp).
def bez(a,b,c,n=7):return [((1-t)**2*a[0]+2*t*(1-t)*b[0]+t*t*c[0],(1-t)**2*a[1]+2*t*(1-t)*b[1]+t*t*c[1]) for t in (i/n for i in range(1,n+1))]
# Oksakorrused ülalt alla: oksa tipu laius ja kõrgus, sisselõike laius ja kõrgus
KORRUSED=((.40,.735,.17,.765),(.66,.515,.29,.555),(.87,.315,.40,.355),(1.0,.125,.19,.165))
LADV=(.055,.985)
def pool():
    p=[(0,1.0),(.035,.997),LADV]
    for w,z,iw,iz in KORRUSED:
        a=p[-1];p+=bez(a,(a[0]+(w-a[0])*.22,z+(a[1]-z)*.30),(w,z+.012));p+=bez(p[-1],(w+.035,z-.018),(w-.05,z-.022),4);p+=bez(p[-1],((w+iw)/2,z-.004),(iw,iz),5)
    return p+[(.17,.15),(.17,.02),(.15,0)]
def piir():
    r=pool();return r+[(-x,z) for x,z in reversed(r) if x>0]
