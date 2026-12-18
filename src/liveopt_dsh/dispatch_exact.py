"""Exact Pareto frontier for the four-warehouse garment example only.

All labels are (fen, late piece-minutes, assignment). Neither an initial
population nor any evolutionary search output is used.
"""
from collections import defaultdict
from itertools import combinations

from . import redispatch as model


def _front(rows):
    # One witness per distinct objective pair, ordered by fee.
    best = {}
    for cost, delay, plan in rows:
        if cost not in best or delay < best[cost][0]:
            best[cost] = (delay, plan)
    lowest = float("inf")
    kept = []
    for cost, (delay, plan) in sorted(best.items()):
        if delay < lowest:
            kept.append((cost, delay, plan))
            lowest = delay
    return kept


def _verify_decomposition():
    # Both regions have as many destinations as slots. Cross-region moves
    # therefore occur in opposing pairs. Swap the batches, leaving the rush
    # flags on the warehouse slots: fixed fees cancel and both unit prices
    # and travel times decrease. No such pair belongs to an efficient plan.
    for region in (0, 1):
        if sum(b[2] // 2 == region for b in model.BATCHES) != 2 * model.SLOTS:
            raise ValueError("Unbalanced regional capacities")
    for hub in range(4):
        near, far = [], []
        for w in range(4):
            for fast in (0, 1):
                target = near if w // 2 == hub // 2 else far
                target.append((model.TRANSFER[w][hub] + fast * model.FAST_UNIT[w],
                               model.TRANSIT[w][hub] - fast * model.SAVED_MINUTES[w]))
        if any(max(local) >= min(distant) for local, distant in zip(zip(*near), zip(*far))):
            raise ValueError("Local swap dominance does not hold")


def _region(region):
    ids = [i for i, b in enumerate(model.BATCHES) if b[2] // 2 == region]
    # After j batches, the load of the second warehouse is j - first.
    # Only labels with the same remaining capacity may dominate one another.
    states = {(0, 0, 0): [(0, 0, ())]}
    for j, i in enumerate(ids):
        updated = defaultdict(list)
        for side, rush in ((0, 0), (0, 1), (1, 0), (1, 1)):
            w = 2 * region + side
            fee, delay = model.LANES[i][w][rush]
            for (first, a, b), labels in states.items():
                if (first, j - first)[side] >= model.SLOTS:
                    continue
                if (a, b)[side] + rush > model.RUSH_LIMITS[w]:
                    continue
                state = (first + (side == 0), a + (rush if not side else 0), b + rush * side)
                updated[state].extend((x + fee, y + delay, plan + ((i, w, rush),))
                                      for x, y, plan in labels)
        states = {k: _front(rows) for k, rows in updated.items()}
    return _front(row for labels in states.values() for row in labels)


def frontier():
    _verify_decomposition()
    east, south = map(_region, (0, 1))
    return _front((x + a, y + b, tuple(sorted(p + q)))
                  for x, y, p in east for a, b, q in south)


def locked_frontier():
    """Same destinations, rates and deadlines, but the old shipper is binding."""
    result = [(0, 0, ())]
    for w, cap in enumerate(model.RUSH_LIMITS):
        ids = [i for i, row in enumerate(model.BATCHES) if row[1] == w]
        if len(ids) != model.SLOTS:
            raise ValueError("Original bookings do not match the available slots")
        labels = []
        for k in range(cap + 1):
            for fast in combinations(ids, k):
                plan = tuple((i, w, int(i in fast)) for i in ids)
                fees, delays = zip(*(model.LANES[i][w][rush] for i, w, rush in plan))
                labels.append((sum(fees), sum(delays), plan))
        options = _front(labels)
        result = _front((x + a, y + b, tuple(sorted(p + q)))
                        for x, y, p in result for a, b, q in options)
    return result

