"""Fixed two-objective example. Solve efficient portfolios without an LLM or a GA."""
from pathlib import Path

def efficient_plans(stage, english=False):
    import numpy as np
    from openpyxl import load_workbook
    from scipy.optimize import linprog, minimize, Bounds, LinearConstraint
    from evo2.core.template_optimizer import Candidate, FitnessResult

    book = load_workbook(Path(__file__).parent/"assets/finance.xlsx",read_only=True,data_only=True)
    try:
        assets = list(book["资产池"].values)[1:]
        corr = list(book["相关系数"].values)
    finally:
        book.close()
    labels = [r[0] for r in assets]
    if labels!=list(corr[0][1:]) or labels!=[r[0] for r in corr[1:]]:
        raise ValueError("asset order mismatch")
    mu, sigma, lower, upper = np.array([a[3:] for a in assets],float).T
    if stage:
        usd = labels.index("美元货基")
        lower[usd],mu[usd],sigma[labels.index("恒生科技ETF")] = 20,3.9,32
    lower /= 100
    upper /= 100
    equity = np.array([a[2]=="权益类" for a in assets],float)
    cov = np.array([r[1:] for r in corr[1:]]) * np.outer(sigma,sigma)
    if not np.allclose(cov,cov.T) or np.min(np.linalg.eigvalsh(cov)) <= 0:
        raise ValueError("invalid covariance")
    unit = np.ones(len(mu))
    bounds = Bounds(lower,upper)
    def lp(c,floor=None):
        A,b = ([equity],[.35]) if floor is None else ([equity,-mu],[.35,-floor])
        opt = linprog(c,A_ub=A,b_ub=b,A_eq=[unit],b_eq=[1],bounds=list(zip(lower,upper)),method="highs")
        if not opt.success:
            raise RuntimeError("infeasible portfolio")
        return opt.x
    # Check first-order optimality independently via a linear minimization oracle.
    def qp(x0, floor=None):
        constraints=[LinearConstraint(unit,1,1),LinearConstraint(equity,-np.inf,.35)]
        if floor is not None:
            constraints.append(LinearConstraint(mu,floor,np.inf))
        opt = minimize(lambda x:x@cov@x/100, x0, jac=lambda x:2*cov@x/100,method="SLSQP",
                       bounds=bounds, constraints=constraints, options={"ftol":1e-12,"maxiter":300})
        x = opt.x
        if not (opt.success and np.isfinite(x).all() and abs(x.sum()-1)<1e-7 and
                equity@x<=.3500001 and np.all(x>=lower-1e-8) and np.all(x<=upper+1e-8)
                and (floor is None or mu@x>=floor-1e-7)):
            raise RuntimeError("failed portfolio feasibility check: "+opt.message)
        gradient = 2*cov@x
        if gradient@(x-lp(gradient,floor))>0.001:
            raise RuntimeError("portfolio optimality residual is too large")
        return x
    top = lp(-mu)
    base = qp(top)
    en_names = ["USD money market","Treasury ETF","Policy bank ETF","Credit fund","CSI 300 ETF","CSI 500 ETF","Hang Seng Tech ETF","Gold ETF"]
    front=[]
    for i,a in enumerate(np.linspace(0.,1.,41)):
        start = (1-a)*base+a*top
        x = qp(start,mu@start) if i else base
        ret,risk = float(mu@x),float(np.sqrt(x@cov@x))
        # Round for settlement only, assigning spare cents by largest remainder.
        raw = np.maximum(0,x)*30000000
        cents = np.floor(raw).astype(int)
        cents[np.argsort(cents-raw)[:30000000-int(cents.sum())]] += 1
        allocation=[{"fund":name,"weight_pct":float(w*100),"amount_cny":int(v)/100}
                    for name,w,v in zip(en_names if english else labels,x,cents)]
        solution={"allocation":allocation,"equity_pct":float(equity@x*100),"yield_pct":ret,"volatility_pct":risk}
        front.append(Candidate(genome={"weights":x.tolist()},result=FitnessResult.with_penalty(
            risk,{},objectives=[-ret,risk],solution=solution)))
    return front
