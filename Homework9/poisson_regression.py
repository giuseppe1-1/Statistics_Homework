"""Poisson process simulation + parabolic regression.
Usage: python3 poisson_regression.py            (default quadratic data)
       python3 poisson_regression.py data.csv   (two columns x,y; header skipped)"""
import sys, math, random

def poisson_process(lam, n, seed=2327983):
    rng = random.Random(seed)
    taus, T, t = [], [], 0.0
    for _ in range(n):
        tau = rng.expovariate(lam)
        taus.append(tau); t += tau
        T.append(t)
    return taus, T

def parabola_fit(xs, ys):
    n = len(xs)
    def s(k):  return sum(x**k for x in xs)
    def sy(k): return sum(y * x**k for x, y in zip(xs, ys))
    A = [[n, s(1), s(2)],
         [s(1), s(2), s(3)],
         [s(2), s(3), s(4)]]
    b = [sum(ys), sy(1), sy(2)]
    def det(M):
        return (M[0][0]*(M[1][1]*M[2][2]-M[1][2]*M[2][1])
              - M[0][1]*(M[1][0]*M[2][2]-M[1][2]*M[2][0])
              + M[0][2]*(M[1][0]*M[2][1]-M[1][1]*M[2][0]))
    D = det(A)
    def repl(col, v):
        return [[v[i] if j==col else A[i][j] for j in range(3)] for i in range(3)]
    a  = det(repl(0,b))/D
    bb = det(repl(1,b))/D
    c  = det(repl(2,b))/D
    ybar = sum(ys)/n
    sse = sum((y - (a + bb*x + c*x*x))**2 for x, y in zip(xs, ys))
    sst = sum((y - ybar)**2 for y in ys)
    r2 = 1 - sse/sst
    mx = sum(xs)/n; my = ybar
    sxx = sum((x-mx)**2 for x in xs)
    syy = sst
    sxy = sum((x-mx)*(y-my) for x, y in zip(xs, ys))
    r = sxy / math.sqrt(sxx * syy)
    return dict(a=a, b=bb, c=c, R2=r2, r2_lin=r*r, SSE=sse, SST=sst)

def load(path):
    xs, ys = [], []
    for line in open(path):
        p = line.replace(";", ",").replace("\t", ",").split(",")
        try: xs.append(float(p[0])); ys.append(float(p[1]))
        except (ValueError, IndexError): pass
    return xs, ys

if __name__ == "__main__":
    # --- Exercise 1 ---
    lam, n = 1.5, 300
    taus, T = poisson_process(lam, n)
    print(f"Poisson process λ = {lam}, n = {n}")
    print(f"  E[τ] empirical = {sum(taus)/len(taus):.4f}   theoretical = {1/lam:.4f}")
    print(f"  Var[τ] empirical = {sum((t-sum(taus)/len(taus))**2 for t in taus)/len(taus):.4f}   theoretical = {1/lam**2:.4f}")
    print(f"  E[T_n] empirical = {sum(T)/len(T):.4f}   theoretical = {n/lam:.4f}")

    # --- Exercise 2 ---
    if len(sys.argv) > 1:
        xs, ys = load(sys.argv[1])
    else:
        xs = [-3,-2,-1,0,1,2,3]
        ys = [8.1,3.9,1.8,0.9,1.7,4.2,8.9]
    R = parabola_fit(xs, ys)
    print(f"\nParabola: y = {R['a']:.6f} + {R['b']:.6f} x + {R['c']:.6f} x^2")
    print(f"  R^2 (parabola) = {R['R2']:.6f}")
    print(f"  r^2 (linear)   = {R['r2_lin']:.6f}")
    if abs(R['c']) < 1e-9:
        print("  c = 0  ->  R^2 = r^2  (parabola degenerates to the line)")
    else:
        print(f"  c = {R['c']:.6f} != 0  ->  R^2 > r^2  (quadratic term improves the fit)")