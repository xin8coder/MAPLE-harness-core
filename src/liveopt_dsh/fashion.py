"""Deterministic e-commerce order example. Uses the deployed typed NSGA-II driver."""
from math import exp
from evo2.core.template_optimizer import EvolutionConfig, FitnessResult, SegmentSpec, run_evolution

from .app_settings import DEFAULT_POPULATION_SIZE

# SKU, line, item, units, pieces per hour, setup minutes, dispatch deadline (h),
# subcontracting limit, base premium per piece, progressive surcharge.
LOTS = [
    ("A1","A","条纹短袖",860,150,20,5,380,2.1,2.4),
    ("A2","A","直播基础白T",1180,160,15,10,600,1.7,2.0),
    ("A3","A","罗纹背心",720,135,25,15,300,2.0,2.5),
    ("A4","A","印花短袖",980,148,30,20,420,2.3,2.7),
    ("B1","B","亚麻衬衫",510,82,25,5,220,3.1,2.7),
    ("B2","B","通勤衬衫",630,95,20,11,300,2.8,3.1),
    ("B3","B","防晒开衫",580,90,25,16,250,3.5,3.9),
    ("B4","B","牛仔衬衫",490,80,30,20,210,3.8,4.1),
    ("C1","C","直筒长裤",640,100,25,5,280,2.7,3.3),
    ("C2","C","运动短裤",950,130,15,10,460,2.3,3.0),
    ("C3","C","阔腿裤",680,106,25,15,340,2.9,3.1),
    ("C4","C","工装短裤",810,115,30,21,360,2.8,3.6),
]
ITEMS = ["Striped tee","Live-sale tee","Ribbed tank","Printed tee","Linen shirt","Office shirt","Light cardigan","Denim shirt","Straight trousers","Gym shorts","Wide-leg pants","Cargo shorts"]
NAMES = ["增量生产成本（元）", "满意度损失（分）"]
POPULATION = DEFAULT_POPULATION_SIZE
LIMIT = 3000

def lots_for(turn):
    lots = LOTS.copy()
    if turn:
        lots[1] = (*lots[1][:3], 1600, *lots[1][4:6], 8, *lots[1][7:])
    return lots

def plan(lots, counts, english=False):
    clock = dict.fromkeys("ABC",0.0)
    cost = lost = 0.0
    units = sum(row[3] for row in lots)
    orders = []
    for i, (row, q) in enumerate(zip(lots, counts, strict=True)):
        sku,line,style,qty,rate,setup,due,cap,base,rush = row
        start = clock[line]
        finish = start + setup/60 + (qty-q)/rate
        clock[line] = finish
        extra = q*(base + rush*q/cap)
        cost += extra
        late = max(0., finish-due)
        # A livestream promise is more time-sensitive. Partner units ship on time.
        tolerance = 2 if sku == "A2" else 4
        satisfaction = 100 * exp(-((late / tolerance) ** 1.5))
        lost += (100-satisfaction)*(qty-q)
        orders.append(dict(order_id=sku,style=ITEMS[i] if english else style, team=line,
            pieces=qty, outsourced=q, in_house=qty-q, start_hour=start, finish_hour=finish,
            due_hour=due,late_hours=late, premium=extra,
            style_satisfaction=(satisfaction*(qty-q)+100*q)/qty))
    overtime = [max(t-18,0) for t in clock.values()]
    labor = sum(130*h+16*h*h for h in overtime)
    loss = lost/units
    excess = sum(counts) - LIMIT
    return FitnessResult.with_penalty(cost+labor, {"excess":excess} if excess > 0 else {},
        objectives=[cost+labor,loss],solution={"order_plan":orders,"outsourced":sum(counts),
        "partner_cost":cost,"overtime_cost":labor,"satisfaction":100-loss})

def solve(turn, generations, english=False, seeds=None, population_size=POPULATION):
    lots=lots_for(turn)
    segment=SegmentSpec("outsourced","int_vector",length=len(lots),lower=0,upper=[lot[7] for lot in lots])
    return run_evolution([segment],lambda genome, _:plan(lots,genome["outsourced"],english),
        config=EvolutionConfig(population_size=population_size, generations=generations, seed=731+turn,
            archive_limit=100,selection_mode="moea"), initial_genomes=seeds)

