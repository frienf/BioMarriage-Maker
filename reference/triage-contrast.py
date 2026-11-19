def lum(hexstr):
    h = hexstr.lstrip('#')
    r, g, b = (int(h[i:i+2], 16) / 255 for i in (0, 2, 4))
    f = lambda v: v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = f(r), f(g), f(b)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b

def cr(a, b):
    la, lb = lum(a), lum(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)

paper = '#292E2F'
print('paper', paper, 'lum', round(lum(paper), 4))
candidates = {
    'ink #F5F1E8 (sudarshana ink)': '#F5F1E8',
    'ink #EFE8D6 (vaibhav-lakshmi ink)': '#EFE8D6',
    'accent #E4CF98 (sudarshana accent)': '#E4CF98',
    'accent #D9B866 (vaibhav-lakshmi accent)': '#D9B866',
    'accent #EDD8AE (brightest sampled gold)': '#EDD8AE',
    'accent #D9BC7A': '#D9BC7A',
    'rule #B8964A (catalog gold)': '#B8964A',
    'rule #C2A25A': '#C2A25A',
    'watermark darkest line #3E4041': '#3E4041',
    'deep gold sample #AF7E58': '#AF7E58',
    'panel #E3E8E9': '#E3E8E9',
}
for name, c in candidates.items():
    print(f'{name:55} {cr(c, paper):.2f}:1')
print()
print('#F5F1E8 on #3E4041 (ink over darkest watermark):', round(cr('#F5F1E8', '#3E4041'), 2))
print('#F5F1E8 on #AF7E58 (ink over deep gold line):', round(cr('#F5F1E8', '#AF7E58'), 2))
print('#E4CF98 on #3E4041:', round(cr('#E4CF98', '#3E4041'), 2))
print('#E4CF98 on #AF7E58:', round(cr('#E4CF98', '#AF7E58'), 2))
print('#D9B866 on #3E4041:', round(cr('#D9B866', '#3E4041'), 2))
