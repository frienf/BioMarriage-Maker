def lum(hexs):
    r,g,b=[int(hexs[i:i+2],16)/255 for i in (1,3,5)]
    f=lambda v: v/12.92 if v<=0.03928 else ((v+0.055)/1.055)**2.4
    return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b)
def contrast(a,b):
    la,lb=lum(a),lum(b)
    hi,lo=max(la,lb),min(la,lb)
    return (hi+0.05)/(lo+0.05)
papers=['#EDDAB2','#E7D3AB','#E1C99B','#DCC49A','#D6B584','#D2B07C']
accents=['#9A5A20','#8A5A20','#7A5A1E','#7A5218','#6B4A14','#654410','#5E3F10','#82622D','#796230']
inks=['#2B2116','#3A2814','#4A3218','#796230']
print('paper',papers)
for a in accents:
    print(a, [round(contrast(a,p),2) for p in papers])
print('inks')
for a in inks:
    print(a, [round(contrast(a,p),2) for p in papers])
