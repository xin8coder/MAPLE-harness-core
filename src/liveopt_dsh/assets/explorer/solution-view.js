(function (root) {
  "use strict";
  const record = (value) =>
    value && typeof value === "object" && !Array.isArray(value);

  function presentSolution(raw = {}) {
    // Some generated packing schedules use elapsed *_time instead of *_hour.
    // Accept that alias only when the elapsed-hour fields agree with the schema.
    if (Array.isArray(raw.orders) && !raw.order_plan && raw.orders.length &&
        raw.orders.every(r => record(r) && r.order_id != null && r.crew_id != null &&
          [r.start_time,r.pack_finish_time,r.arrival_time,r.lateness_hours].every(Number.isFinite) &&
          r.start_time <= r.pack_finish_time && r.pack_finish_time <= r.arrival_time &&
          r.start_hour == null && r.finish_hour == null)) {
      raw = { ...raw, orders: raw.orders.map(({ start_time, pack_finish_time, arrival_time, crew_id, zone_id, box_count, ...row }) => ({
        ...row, start_hour: start_time, finish_hour: pack_finish_time, arrival_hour: arrival_time,
        team: crew_id, warehouse: zone_id, cartons: box_count,
      })) }
    }
    const result = { ...raw };
    // A style-level production plan carries the same timing and quantity data
    // as an order plan. Keep the solver payload intact for raw downloads.
    if (raw.order_plan == null && raw.outsourced == null &&
        Number.isFinite(raw.total_outsource_qty) && Array.isArray(raw.style_plans) &&
        raw.style_plans.length && raw.style_plans.every(row => record(row) &&
          row.style_id != null && row.line_id != null &&
          [row.start_hour, row.finish_hour, row.overdue_hours, row.inhouse_qty,
            row.outsource_qty, row.ship_deadline_hour, row.outsource_cost].every(Number.isFinite) &&
          row.start_hour <= row.finish_hour)) {
      result.order_plan = raw.style_plans.map(({style_id, style_name, line_id,
        inhouse_qty, outsource_qty, overdue_hours, ship_deadline_hour, outsource_cost, ...row}) => ({
          ...row, order_id: style_id, style: style_name, team: line_id, in_house: inhouse_qty,
          outsourced: outsource_qty, late_hours: overdue_hours, due_hour: ship_deadline_hour,
          premium: outsource_cost,
      }))
      result.outsourced = raw.total_outsource_qty
      delete result.style_plans
      delete result.total_outsource_qty
    }
    if (!raw.worker_shifts && !raw.teams && Array.isArray(raw.crews) &&
        raw.crews.every(r => r?.crew_id != null && Number.isFinite(r.worker_count))) {
      result.worker_shifts = raw.crews.map(({crew_id, worker_count, ...row}) =>
        ({...row, team:crew_id, workers:worker_count}))
      delete result.crews
    }
    if (!raw.warehouse_plan && !raw.zones && !raw.warehouses && Array.isArray(raw.warehouse_zones) &&
        raw.warehouse_zones.every(r => r?.zone_id != null && Number.isFinite(r.capacity_boxes) && Number.isFinite(r.used_boxes))) {
      result.warehouse_plan = raw.warehouse_zones.map(({zone_id, capacity_boxes, used_boxes, ...row}) =>
        ({...row, warehouse:zone_id, capacity:capacity_boxes, used:used_boxes}))
      delete result.warehouse_zones
    }
    // Preserve original downloads. These aliases only adapt explicit result
    // fields for the charts; no schedules or business values are inferred.
    if (
      !Array.isArray(raw.order_plan) &&
      Array.isArray(raw.orders) &&
      raw.orders.length &&
      raw.orders.every(
        (row) =>
          record(row) &&
          (row.id != null || row.order_id != null) &&
          Number.isFinite(row.start_hour) &&
          Number.isFinite(row.finish_hour ?? row.pack_finish_hour),
      )
    ) {
      result.order_plan = raw.orders.map((row) => {
        const out = { ...row, order_id: row.order_id ?? row.id,
          finish_hour: row.finish_hour ?? row.pack_finish_hour };
        const arrival =
          row.arrival_hour ?? row.delivery_hour ?? row.arrive_hour;
        const late = row.late_hours ?? row.lateness_hours ?? row.overdue_hours ?? row.tardiness_hours;
        if (row.team_id != null && out.team == null) out.team = row.team_id;
        if (row.assigned_zone != null && out.warehouse == null) out.warehouse = row.assigned_zone;
        if (row.carton_count != null && out.cartons == null) out.cartons = row.carton_count;
        if (arrival != null) out.arrival_hour = arrival;
        if (late != null) out.late_hours = late;
        delete out.id;
        delete out.delivery_hour;
        delete out.arrive_hour;
        delete out.lateness_hours;
        delete out.pack_finish_hour;
        delete out.overdue_hours;
        delete out.tardiness_hours;
        delete out.team_id;
        delete out.assigned_zone;
        delete out.carton_count;
        return out;
      });
      delete result.orders;
    }
    const teamRows = Array.isArray(raw.teams)
      ? raw.teams.map((row) => [row?.team ?? row?.team_id, row])
      : record(raw.teams) ? Object.entries(raw.teams) : [];
    if (
      !Array.isArray(raw.worker_shifts) &&
      teamRows.length &&
      teamRows.every(
        ([id, row]) => id != null && record(row) && Number.isFinite(row.workers ?? row.headcount),
      )
    ) {
      result.worker_shifts = teamRows.map(([id, row]) => ({
        ...row,
        team: row.team ?? id,
        workers: row.workers ?? row.headcount,
        ...(Number.isFinite(row.overtime_hours ?? row.team_overtime_hours)
          ? { overtime_hours: row.overtime_hours ?? row.team_overtime_hours } : {}),
      }));
      delete result.teams;
    }
    const warehouses = raw.warehouses ?? raw.zones;
    const warehouseRows = Array.isArray(warehouses)
      ? warehouses.map((row) => [row?.warehouse ?? row?.zone_id, row])
      : record(warehouses) ? Object.entries(warehouses) : [];
    if (
      !Array.isArray(raw.warehouse_plan) &&
      warehouseRows.length &&
      warehouseRows.every(
        ([id, row]) =>
          id != null && record(row) &&
          Number.isFinite(row.capacity ?? row.capacity_cartons) &&
          Number.isFinite(row.used ?? row.cartons ?? row.used_cartons),
      )
    ) {
      result.warehouse_plan = warehouseRows.map(
        ([id, row]) => {
          const out = {
            ...row,
            warehouse: row.warehouse ?? id,
            used: row.used ?? row.cartons ?? row.used_cartons,
            capacity: row.capacity ?? row.capacity_cartons,
          };
          delete out.cartons;
          delete out.used_cartons;
          delete out.zone_id;
          delete out.capacity_cartons;
          return out;
        },
      );
      delete result.warehouses;
      delete result.zones;
    }
    return result;
  }

  if (typeof module === "object" && module.exports)
    module.exports = { presentSolution };
  else root.MAPLESolutionView = { presentSolution };
})(typeof globalThis !== "undefined" ? globalThis : this);
