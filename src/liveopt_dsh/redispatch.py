"""Cross-region garment fulfilment after a marketplace changes its receiving hubs.

Synthetic dispatch data. All times are minutes from release, all prices in fen.
A cage contains one intact batch; each warehouse has eight loading positions.
"""
from evo2.core.template_optimizer import Candidate, EvolutionConfig, FitnessResult, SegmentSpec, run_evolution

from .app_settings import DEFAULT_GENERATIONS, DEFAULT_POPULATION_SIZE

WAREHOUSES = ("嘉兴仓", "常熟仓", "东莞仓", "佛山仓")
HUBS = ("杭州", "苏州", "深圳", "广州")
EN_WAREHOUSES = ("Jiaxing", "Changshu", "Dongguan", "Foshan")
EN_HUBS = ("Hangzhou", "Suzhou", "Shenzhen", "Guangzhou")
NAMES = ["仓配附加费（元）", "累计超时（件·小时）"]
EN_NAMES = ["Fulfilment surcharge (CNY)", "Late unit-hours"]
SLOTS = 8
RUSH_LIMITS = (4, 3, 4, 3)
# Warehouse -> hub. Long-haul legs need a cross-region transfer.
TRANSFER = (
    (0, 36, 565, 532),
    (44, 0, 635, 588),
    (536, 605, 0, 35),
    (581, 648, 39, 0),
)
TRANSIT = (
    (410, 540, 1530, 1590),
    (545, 430, 1700, 1660),
    (1580, 1710, 435, 510),
    (1610, 1680, 550, 450),
)
HANDLING = (1800, 2000, 1600, 2000)
FAST_PICKUP = (2500, 2200, 2800, 2000)
FAST_UNIT = (12, 14, 11, 13)
SAVED_MINUTES = (135, 105, 120, 135)

# Pieces, original hub (also the original sending warehouse), new hub, new deadline.
BATCHES = (
    (270, 3, 2, 460),
    (330, 0, 3, 400),
    (410, 3, 0, 410),
    (200, 1, 3, 440),
    (300, 1, 3, 410),
    (200, 3, 0, 470),
    (310, 2, 3, 370),
    (200, 0, 2, 340),
    (220, 3, 3, 470),
    (280, 0, 0, 430),
    (450, 1, 1, 360),
    (270, 3, 3, 400),
    (380, 2, 0, 360),
    (410, 3, 1, 470),
    (370, 1, 2, 430),
    (200, 2, 0, 430),
    (190, 0, 3, 420),
    (280, 0, 2, 410),
    (230, 3, 1, 370),
    (310, 1, 0, 470),
    (220, 2, 0, 340),
    (180, 3, 0, 390),
    (220, 0, 3, 450),
    (320, 0, 1, 410),
    (200, 2, 0, 340),
    (290, 2, 2, 360),
    (450, 1, 1, 370),
    (250, 1, 3, 400),
    (430, 2, 2, 440),
    (230, 0, 0, 430),
    (280, 1, 3, 360),
    (270, 2, 1, 430),
)


def lane(i, source, rush):
    """Total surcharge and late piece-minutes for one unsplit batch."""
    qty, _, hub, due = BATCHES[i]
    fee = HANDLING[source] + TRANSFER[source][hub] * qty
    minutes = TRANSIT[source][hub]
    if rush:
        fee += FAST_PICKUP[source] + qty * FAST_UNIT[source]
        minutes -= SAVED_MINUTES[source]
    return fee, qty * max(0, minutes - due)


LANES = tuple(tuple(tuple(lane(i, s, rush) for rush in (0, 1))
                    for s in range(len(WAREHOUSES))) for i in range(len(BATCHES)))


def original():
    return {
        "loads": [i for source in range(4) for i, row in enumerate(BATCHES) if row[1] == source],
        "priority": [0] * 4,
    }


def allocations(genome):
    for pos, i in enumerate(genome["loads"]):
        source, slot = divmod(pos, SLOTS)
        yield i, source, int(slot < genome["priority"][source])


def evaluate(genome, _=None):
    cost = late = 0
    for i, source, priority in allocations(genome):
        c, d = LANES[i][source][priority]
        cost += c
        late += d
    return FitnessResult(scalar=cost/100, objectives=[cost/100, late/60])


def encode(plan):
    """Convert (batch, warehouse, rush) rows to the regular trial representation."""
    ordered = sorted(plan, key=lambda p: (p[1], -p[2], p[0]))
    genome = {"loads": [i for i, _, _ in ordered],
              "priority": [sum(r for _, s, r in ordered if s == w) for w in range(4)]}
    if list(allocations(genome)) != ordered:
        raise ValueError("Invalid warehouse assignment")
    return genome


def checked(candidate):
    genome = candidate.genome
    if (sorted(genome["loads"]) != list(range(len(BATCHES))) or len(genome["priority"]) != 4 or
            any(type(n) is not int or not 0 <= n <= cap
                for n, cap in zip(genome["priority"], RUSH_LIMITS))):
        raise ValueError("Incomplete batch list or rush limit exceeded")
    fitness = evaluate(genome)
    if candidate.result is None or fitness.objectives != candidate.result.objectives:
        raise ValueError("Batch totals do not match reported objectives")
    # Index a shared 32 x 8 table instead of sending identical route details
    # for every alternative in the frontier.
    choices = [2 * s + fast for _, s, fast in sorted(allocations(genome))]
    fitness.solution = {"choices": choices}
    return Candidate(genome, fitness, candidate.rank, candidate.crowding_distance)


def exact_candidates(*, locked=False):
    from .dispatch_exact import frontier, locked_frontier
    for cost, late, plan in (locked_frontier() if locked else frontier()):
        fit = FitnessResult(scalar=cost/100, objectives=[cost/100, late/60])
        yield Candidate(encode(plan), fit, rank=0)


def lane_table(en=False):
    hubs, warehouses = (EN_HUBS, EN_WAREHOUSES) if en else (HUBS, WAREHOUSES)
    columns = (["Batch", "Units", "Old warehouse", "Warehouse", "Receiving hub", "Service",
                "Due (min)", "Transit (min)", "Late (min)", "Surcharge (CNY)", "Late unit-hours"]
               if en else ["批次", "件数", "原发货仓", "新发货仓", "新收货点", "班次",
                           "时限（分钟）", "全程（分钟）", "超时（分钟）", "附加费（元）", "超时（件·小时）"])
    speeds = ("Standard", "Express") if en else ("普通", "加急")
    options = []
    for i, (units, old, hub, due) in enumerate(BATCHES):
        choices = []
        for s, warehouse in enumerate(warehouses):
            for fast, speed in enumerate(speeds):
                cost, late = LANES[i][s][fast]
                minutes = TRANSIT[s][hub] - fast * SAVED_MINUTES[s]
                choices.append([f"B{i+1:02d}", units, warehouses[old], warehouse, hubs[hub], speed,
                                due, minutes, max(0, minutes-due), cost/100, late/60])
        options.append(choices)
    return {"columns": columns, "options": options}


def run(generations=DEFAULT_GENERATIONS, population_size=DEFAULT_POPULATION_SIZE, seed=731, recorder=None):
    segments = [
        SegmentSpec("loads", "permutation", values=list(range(len(BATCHES)))),
        SegmentSpec("priority", "int_vector", length=4, lower=0, upper=list(RUSH_LIMITS)),
    ]
    # A position is a reserved warehouse slot. Frequent order crossover breaks
    # good regional blocks, so this example favours within-plan swap mutations.
    config = EvolutionConfig(population_size=population_size, generations=generations, seed=seed,
                             crossover_rate=0.25,
                             archive_limit=120, selection_mode="moea",
                             record_metric_history=bool(recorder), history_metric_recorder=recorder)
    return run_evolution(segments, evaluate, config=config, initial_genomes=[original()])

