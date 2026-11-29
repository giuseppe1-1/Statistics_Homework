"""Correlation and regression: both regression lines and the check r = sign * sqrt(b * b').
Usage: python3 correlation.py            (Anscombe I)
       python3 correlation.py data.csv   (two columns x,y; an optional header line is skipped)"""
import sys
from math import sqrt

def regression(xs, ys):
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    sxx = sum((x - mx) ** 2 for x in xs)
    syy = sum((y - my) ** 2 for y in ys)
    sxy = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    b, a = sxy / sxx, my - sxy / sxx * mx          # y on x
    b2, a2 = sxy / syy, mx - sxy / syy * my        # x on y
    r = sxy / sqrt(sxx * syy)
    geo = (1 if b > 0 else -1) * sqrt(b * b2)
    return dict(n=n, a=a, b=b, a2=a2, b2=b2, r=r, geo=geo, b_times_b2=b * b2, r2=r * r)

def load(path):
    xs, ys = [], []
    for line in open(path):
        p = line.replace(";", ",").replace("\t", ",").split(",")
        try: xs.append(float(p[0])); ys.append(float(p[1]))
        except (ValueError, IndexError): pass
    return xs, ys

if __name__ == "__main__":
    if len(sys.argv) > 1: xs, ys = load(sys.argv[1])
    else:
        xs = [10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5]
        ys = [8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68]
    R = regression(xs, ys)
    print(f"n = {R['n']}")
    print(f"y on x: y = {R['a']:.6f} + {R['b']:.6f} x")
    print(f"x on y: x = {R['a2']:.6f} + {R['b2']:.6f} y")
    print(f"b*b' = {R['b_times_b2']:.6f}   r^2 = {R['r2']:.6f}")
    print(f"r = {R['r']:.6f}   sign*sqrt(b b') = {R['geo']:.6f}   |diff| = {abs(R['r'] - R['geo']):.1e}")
