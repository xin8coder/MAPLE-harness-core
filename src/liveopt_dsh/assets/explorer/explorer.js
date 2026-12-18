"use strict";
const $ = (id) => document.getElementById(id);
const query = new URLSearchParams(location.search);
const base = location.pathname.includes("/liveopt-api/") ? "/liveopt-api" : "";
let language = query.get("lang") === "en" ? "en" : "zh";
const words = {
  allocation: ["资产配置","Allocation"], fund:["资产","Asset"], weight_pct:["比例（%）","Weight (%)"],
  amount_cny:["金额（元）","Amount (CNY)"],equity_pct:["权益类合计（%）","Equity (%)"],
  yield_pct:["预期年化收益率（%）","Expected return (%)"],volatility_pct:["年化波动率（%）","Volatility (%)"],
  higher:["越高越好","Higher is better"],style_satisfaction:["该款满意度（分）","Style satisfaction"],
  satisfaction:["总体满意度（分）","Overall satisfaction"],partner_cost:["外协费用（元）","Outsourcing (CNY)"],
  overtime_cost:["加班费用（元）","Overtime (CNY)"],
  brand: ["MAPLE Harness", "MAPLE Harness"],
  explorer: ["方案选择", "Solution explorer"],
  initial: ["初始方案", "Initial plans"],
  updated: ["调整", "Update"],
  shortlist: ["方案速选", "Compare plans"],
  compromise: ["均衡取舍", "Balanced"],
  how: ["按本轮帕累托方案的各目标范围归一化，选择最大相对差距最小的方案。", "Minimizes the largest normalized gap from the best value on the current Pareto front."],
  versus: ["对比已保存方案", "Compared with saved plan"],
  downloadTable: ["导出明细", "Export table"],
  currentChoice: ["本轮已保存", "Saved this turn"],
  turn: ["优化批次", "Optimization turn"],
  refresh: ["刷新", "Refresh"],
  reset: ["重置视图", "Reset view"],
  request: ["本轮需求", "Current requirement"],
  retained: ["保留候选", "Retained candidates"],
  feasible: ["可行方案", "Feasible"],
  pareto: ["帕累托方案", "Pareto"],
  preference: ["已保存偏好", "Saved preference"],
  distribution: ["方案分布", "Objective space"],
  x: ["横轴", "X axis"],
  y: ["纵轴", "Y axis"],
  other: ["其他可行方案", "Other feasible"],
  infeasible: ["不可行方案", "Infeasible"],
  selected: ["当前选中", "Selected"],
  candidates: ["候选方案", "Candidates"],
  search: ["搜索方案或明细", "Search candidates"],
  onlyPareto: ["仅帕累托", "Pareto only"],
  exportAll: ["导出全部方案 CSV", "Export all candidates CSV"],
  exportSelected: ["导出所选方案 JSON", "Export selected JSON"],
  previous: ["上一页", "Previous"],
  next: ["下一页", "Next"],
  detail: ["方案详情", "Selected plan"],
  choose: ["选择一个方案", "Select a candidate"],
  save: ["保存为偏好方案", "Save preference"],
  saved: [
    "已保存本轮偏好。",
    "Saved independently of optimizer history.",
  ],
  saving: ["保存中…", "Saving…"],
  scope: [
    "展示本轮保留的最终种群与归档，不包含搜索中已丢弃的候选解。",
    "Retained final population and archive, not candidates discarded during search.",
  ],
  saveScope: [
    "偏好单独保存，不改变求解状态。",
    "Preferences do not change the solver state.",
  ],
  partial: [
    "此历史批次只保留了部分归档，最终种群不可用。",
    "This historical turn retains only an archive; the population is unavailable.",
  ],
  demo: [
    "模拟业务数据 · 本地数值求解演示，未调用语言模型",
    "Simulated business data · local numerical demo, no language-model calls",
  ],
  demoLive: [
    "模拟业务数据 · DeepSeek Flash 真实生成与求解",
    "Simulated business data · generated and solved with DeepSeek Flash",
  ],
  validationFailed: [
    "这批结果未通过业务规则核验，不能保存为偏好方案。",
    "These results failed business-rule validation and cannot be saved as preferences.",
  ],
  empty: ["本轮没有保留候选方案。", "No candidates retained for this turn."],
  missing: [
    "链接缺少会话编号。请从对话结果或“方案”打开。",
    "No session in the link. Open this window from a result or Solutions.",
  ],
  id: ["方案", "Plan"],
  status: ["状态", "Status"],
  index: ["方案序号", "Candidate index"],
  lower: ["越低越好", "Lower is better"],
  min: ["最小", "Min"],
  max: ["最大", "Max"],
  paretoExplanation: [
    "在本轮已保存的可行方案中，没有另一个方案在所有目标上都不差且至少一个目标更好。",
    "No retained feasible candidate is at least as good on every objective and better on one.",
  ],
  dominated: [
    "本轮存在同时不差且至少一个目标更好的可行方案。",
    "Another retained feasible plan is at least as good on every objective and better on one.",
  ],
  invalidExplanation: [
    "该方案违反约束，不能保存为偏好方案。",
    "This candidate violates constraints and cannot be saved as a preference.",
  ],
  near: [
    "与各目标最佳值的差距",
    "Gap to each best feasible value",
  ],
  solution: ["方案明细", "Plan details"],
  genome: ["编码与约束", "Encoding and constraints"],
  noSolution: [
    "该记录没有保留业务方案明细。",
    "No decoded plan details were retained.",
  ],
  execution: ["所选方案执行安排", "Selected execution plan"],
  arrival_hour: ["到港（小时）", "Port arrival (h)"],
  hours: ["时间（小时）", "Time (hours)"],
  usedCapacity: ["仓区箱位占用", "Warehouse usage"],
  remaining: ["剩余箱位", "Remaining capacity"],
  cost_cny: ["总成本（元）", "Total cost (CNY)"],
  late_carton_hours: ["逾期箱小时", "Late carton-hours"],
  overtime_worker_hours: ["加班工时", "Overtime worker-hours"],
  order_plan: ["订单安排", "Order plan"],
  productionLine: ["产线", "Line"],
  styleId: ["款号", "Style ID"],
  total_inhouse_qty: ["自产总件数", "Total in-house units"],
  style: ["款名","Style"],
  pieces: ["订单件数","Pieces"],
  outsourced: ["外协件数","Outsourced"],
  in_house: ["自产件数","In-house"],
  premium: ["增量成本（元）","Extra cost (CNY)"],
  worker_shifts: ["工人排班", "Worker shifts"],
  warehouse_plan: ["仓储安排", "Warehouse plan"],
  order_id: ["订单", "Order"],
  customer: ["客户", "Customer"],
  team: ["班组", "Team"],
  warehouse: ["仓区", "Warehouse"],
  start_hour: ["开始（小时）", "Start (h)"],
  finish_hour: ["完成（小时）", "Finish (h)"],
  due_hour: ["截单（小时）", "Cut-off (h)"],
  late_hours: ["逾期（小时）", "Late (h)"],
  cartons: ["箱数", "Cartons"],
  overtime_hours: ["加班（小时）", "Overtime (h)"],
  workers: ["人数", "Workers"],
  capacity: ["容量", "Capacity"],
  used: ["占用", "Used"],
  shift: ["班次", "Shift"],
  total_cost_cny: ["总成本（元）", "Total cost (CNY)"],
  total_cost: ["总成本", "Total cost"],
  overdue_carton_hours: ["逾期箱小时", "Late carton-hours"],
  tardiness: ["逾期量", "Tardiness"],
  total_hours: ["总工时", "Total hours"],
  total_work_hours: ["总工时", "Total hours"],
  shuttle_cost: ["短驳费", "Transfer cost"],
  costs: ["费用明细", "Costs"],
  sequence: ["顺序", "Sequence"],
  tardiness_box_hours: ["逾期箱小时", "Late box-hours"],
  labor_cost: ["人工费", "Labor cost"],
  warehouse_cost: ["仓储与短驳费", "Storage and transfer cost"],
  storage_cost: ["仓储费", "Storage cost"],
  shipping_cost: ["短驳费", "Transfer cost"],
  regular_paid_hours: ["正常计费工时", "Regular paid hours"],
  transfer_hours: ["短驳小时数", "Transfer hours"],
  orders: ["订单", "Orders"],
  name: ["名称", "Name"],
  late_by_order: ["各订单逾期小时", "Late hours by order"],
  tardy_orders: ["逾期订单数", "Late order count"],
  allocation: ["执行明细", "Decisions"],
  solver_values: ["决策变量", "Decision variables"],
  included: ["选用", "Selected"],
  excluded: ["不选用", "Not selected"],
  optimal: ["已证明最优", "Optimal"],
  limitReached: ["达到时限，已有可行方案，未证明最优。", "Time limit reached. Feasible, optimality not proven."],
  bestOfRun: ["本轮最佳", "Best in this run"],
  showBest: ["只看最佳", "Best only"],
  item: ["项目", "Item"],
  amount: ["决策值", "Value"],
  cost_breakdown: ["成本明细", "Cost breakdown"],
  labor_cny: ["人工（元）", "Labor (CNY)"],
  warehouse_cny: ["仓储（元）", "Storage (CNY)"],
  shipping_cny: ["运输（元）", "Shipping (CNY)"],
  setup_cny: ["换单（元）", "Changeovers (CNY)"],
};
const tr = (key, path = "") => {
  if(data?.objective_names?.length===1){
    if(key==='pareto')key='bestOfRun'
    if(key==='onlyPareto')key='showBest'
  }
  const localized = data?.localization;
  const labels = localized?.language === language ? localized.labels || {} : {};
  const text = labels[`${path ? path + "." : ""}${key}`] || labels[key]
    || words[key]?.[language === "zh" ? 0 : 1] || key.replaceAll("_", " ");
  return language === 'zh' ? text.replace(/(分钟|小时|秒)（\1）$/, '时间（$1）') : text;
};
const fmt = (value) =>
  typeof value === "number"
    ? new Intl.NumberFormat(language === "zh" ? "zh-CN" : "en-US", {
        ...(Math.abs(value)>0&&Math.abs(value)<0.01?{maximumSignificantDigits:3}:{maximumFractionDigits:2}),
      }).format(value)
    : String(value ?? "–");
const node = (tag, text, cls) => {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (cls) el.className = cls;
  return el;
};
let data,
  chosen,
  chart,
  scheduleChart,
  storageChart,
  page = 0,
  sortColumn = -1,
  sortDirection = 1,
  requestId = 0;
const pageSize = 12;
function localize() {
  document.documentElement.lang = language;
  document.title = `${tr("brand")} | ${tr("explorer")}`;
  $("brand").alt = tr("brand");
  document
    .querySelectorAll("[data-i18n]")
    .forEach((el) => (el.textContent = tr(el.dataset.i18n)));
  document.querySelectorAll("[data-tip]").forEach((el) => {
    el.title = tr(el.dataset.tip);
    el.setAttribute("aria-label", el.title);
  });
  document
    .querySelectorAll("[data-placeholder]")
    .forEach((el) => (el.placeholder = tr(el.dataset.placeholder)));
  $("language").value = language;
  lucide.createIcons();
}
async function api(path, options) {
  const response = await fetch(base + path, options);
  const value = await response.json();
  if (!response.ok) throw new Error(value.error || `HTTP ${response.status}`);
  return value;
}
function error(message) {
  $("error").hidden = !message;
  $("error").textContent = message || "";
}
// Display directions are independent of the minimization convention used for ranking.
function maximize(i) {return data.objective_directions?.[i]==='max'}
function representatives(payload) {
  const front = payload.candidates.filter(row => row.selectable && row.pareto)
  if (front.length < 2 || payload.objective_names.length < 2) return []
  const ranges = payload.objective_names.map((name, i) => {
    const values = front.map(row => maximize(i)?-row.objectives[i]:row.objectives[i])
    const lo = Math.min(...values)
    return { name, i, lo, span: Math.max(...values) - lo }
  }).filter(({span}) => span > 0)
  if (ranges.length < 2) return []
  const gap = row => Math.max(...ranges.map(({i, lo, span}) => ((maximize(i)?-row.objectives[i]:row.objectives[i])-lo)/span))
  const balanced = front.reduce((a,b) => gap(a) <= gap(b) ? a : b)
  const picks = ranges.map(({name,i,lo}) => ({
    name, row: front.find(r => (maximize(i)?-r.objectives[i]:r.objectives[i]) === lo)
  }))
  if (!picks.some(p => p.row.id === balanced.id)) picks.splice(1,0,{ row:balanced })
  return picks.filter((p,i) => picks.findIndex(q => p.row.id === q.row.id) === i)
}
function renderShortlist() {
  const target = $("shortlist")
  const picks = representatives(data)
  target.hidden = !picks.length
  target.setAttribute("aria-label",tr("shortlist"))
  target.replaceChildren(...picks.map(({row,name}) => {
    const btn = node("button")
    btn.type = "button"
    const title = !name ? tr("compromise") : language === "zh" ? tr(name)+"优先" : (maximize(data.objective_names.indexOf(name))?"Highest ":"Lowest ")+tr(name)
    btn.title = name ? title : tr("how")
    btn.setAttribute("aria-pressed",String(row.id === chosen?.id))
    const top = node("span",undefined,"short-heading")
    top.append(node("b",title),node("span",row.label))
    btn.append(top)
    data.objective_names.forEach((key,i) => {
      const metric = node("span",undefined,"short-value")
      metric.append(node("span",tr(key)),node("strong",fmt(row.objectives[i])))
      btn.append(metric)
    })
    btn.onclick = () => choose(row.id)
    return btn
  }))
}
function expandDispatch(payload) {
  const catalog = payload.demo?.lane_table
  if (payload.demo?.mode !== 'redispatch' || !catalog) return
  for (const row of payload.candidates) {
    const rows = row.solution.choices.map((choice, i) => {
      const route = catalog.options[i][choice]
      return Object.fromEntries(catalog.columns.map((name, k) => [name, route[k]]))
    })
    row.solution = { [language === 'zh' ? '批次发货明细' : 'Dispatch by batch']: rows }
    row.localized_solution = row.solution
  }
}

function scenario(record) {
  if (!/^trial-[a-f0-9]{16}$/.test(record?.session_id)) return null
  const names = record.demo?.mode === 'redispatch'
    ? (language === 'zh' ? ['原仓发货','允许换仓'] : ['Locked warehouses','Flexible warehouses'])
    : record.demo?.mode === 'finance_qp'
    ? (language === 'zh' ? ['初始配置','付款调整'] : ['Initial portfolio','Supplier payment'])
    : record.demo?.mode === 'fashion'
    ? (language === 'zh' ? ['初始排产','直播追单'] : ['Initial plan','Rush order']) : null
  const stage = record.demo?.stage
  return names && (stage === 0 || stage === 1) ? {names,stage} : null
}

function trialId(value) {
  return /^trial-[a-f0-9]{16}$/.test(value) ? value : null
}

async function load(turn, session = query.get('session')) {
  const current = ++requestId;
  const changingScenario = session !== query.get('session')
  const other = trialId(changingScenario ? query.get('session') : query.get('compare'))
  $("workspace").setAttribute("aria-busy", "true");
  error("");
  try {
    if (!session) throw new Error(tr("missing"));
    const payload = await api(
      `/solution-options/${encodeURIComponent(session)}${turn == null ? "" : `?turn=${turn}`}`,
    );
    if (current !== requestId) return;
    expandDispatch(payload)
    const trial = scenario(payload)
    if (changingScenario && (!trial || !scenario(data) || payload.demo.mode !== data.demo.mode
      || trial.stage === data.demo.stage)) throw new Error(tr('missing'))
    const sameTurn = data?.session_id === payload.session_id && data.turn === payload.turn
    const keep = sameTurn ? chosen?.id : null
    if (!sameTurn) {
      $("search").value = ""
      $("only-pareto").checked = false
      sortColumn = -1
      sortDirection = 1
    }
    data = payload;
    document.body.dataset.dispatch=String(data.demo?.mode==='redispatch')
    document.body.dataset.one=String(data.candidates.length===1)
    document.body.dataset.scalar=String(data.objective_names.length===1)
    $("one-plan").hidden=data.candidates.length!==1
    $("comparison").hidden=data.candidates.length===1
    localize()
    chosen =
      data.candidates.find(row => row.id === keep) ||
      data.candidates.find(row => row.id === data.preference?.candidate_id && query.get('point') === JSON.stringify(row.objectives)) ||
      data.candidates.find(row => row.selectable && query.get("point") === JSON.stringify(row.objectives)) ||
      data.candidates.find((row) => row.id === data.preference?.candidate_id) ||
      representatives(data).find(pick => !pick.name)?.row ||
      data.candidates.find((row) => row.pareto) ||
      data.candidates.find(row => row.selectable) ||
      data.candidates[0];
    page = 0;
    $("title").textContent = data.title && data.title !== data.session_id && !/^(?:liveopt|task|maple)[_-]|[_-][0-9a-f]{6,}$/i.test(data.title)
      ? data.title : data.objective_names.map(name => tr(name)).join(' · ') || tr('explorer');
    $("session").textContent = data.session_id;
    $("requirement").textContent = data.requirement?.replace(/\[LiveOpt upload: ([^\r\n]+?); id=[0-9a-f]{24}\]/g, '$1') || "–";
    if (trial) {
      // Trial stages are independent, immutable runs. Each has storage turn
      // zero even when displayed as the second scenario.
      const linked = other && other !== session
      const stages = linked ? [0,1] : [trial.stage]
      $("turn").replaceChildren(...stages.map(i => new Option(trial.names[i],i)))
      $("turn").value = trial.stage
      $("turn").disabled = !linked
      if (linked) query.set("compare",other)
      else query.delete("compare")
    } else {
      $("turn").replaceChildren(...Array.from(
        { length: data.latest_turn + 1 },
        (_, i) => new Option(i ? `${tr("updated")} ${i}` : tr("initial"), i),
      ))
      $("turn").value = data.turn
      $("turn").disabled = data.latest_turn === 0
    }
    query.set("session",session)
    for (const id of ["x", "y"]) {
      $(id).replaceChildren(
        ...data.objective_names.map((name, i) => new Option(tr(name), i)),
      );
    }
    $("x").value = 0;
    $("y").value = data.objective_names.length > 1 ? 1 : 0;
    $("y").disabled = data.objective_names.length < 2;
    for (const key of ["total", "feasible", "pareto"])
      $(key).textContent = fmt(data.counts[key]);
    $("preferred").textContent = data.preference?.label || "–";
    $("notice").textContent = [
      data.demo?.mode==='redispatch'?(language==='zh'?'模拟数据 · 按新收货点和新时限重算':'Simulated data · Updated hubs and deadlines'):
      data.solver_info?.method&&data.demo?.mode!=='finance_qp'? (language==='zh'?'实际求解 · ':'Solver · ')+data.solver_info.method:'',
      data.solver_info?.status==='time_limit_feasible'?tr('limitReached'):'',
      data.demo?.mode === 'finance_qp' ? (language==='zh'?'模拟数据 · 二次规划 · 不构成投资建议':'Simulation · Quadratic programming · Not investment advice') : '',
      data.coverage === "retained_archive_only" ? tr("partial") : "",
      data.demo?.mode === "offline_numerical" ? tr("demo") : "",
      data.demo?.mode === "real_api_simulated_business_data"
        ? tr("demoLive")
        : "",
    ]
      .filter(Boolean)
      .join(" · ");
    $("save-status").textContent = "";
    syncPage()
    render();
    if (data.demo?.validation === "failed") error(tr("validationFailed"));
    query.set("turn", String(data.turn));
    query.delete("point");
    query.set("lang", language);
    history.replaceState(null, "", `?${query}`);
    if (!data.candidates.length) error(tr("empty"));
  } catch (reason) {
    if (current === requestId) {
      error(reason.message);
      if (data) $("turn").value = scenario(data)?.stage ?? data.turn;
    }
  } finally {
    if (current === requestId)
      $("workspace").setAttribute("aria-busy", "false");
  }
}
function plot() {
  if (!data || data.candidates.length===1) return;
  const x = Number($("x").value),
    y = Number($("y").value),
    single = data.objective_names.length < 2;
  const trace = !!(data.bands?.length && data.objective_names.length===2 && chosen?.plottable)
  $("lc-comparison").classList.toggle("with-trace",trace)
  $("lc-ranges").hidden = $("band-caption").hidden = !trace
  $("band-caption").textContent = language==='zh'?'实线：种群均值 · 虚线：当代最佳 · 阴影：可行范围 · 橙点：选中方案':'Mean (solid) · Generation best (dashed) · Range · Selected plan'
  if (trace) paintBands()
  // Multiple schedules can project onto the same pair of displayed values.
  const projected = row => JSON.stringify([fmt(row.objectives[x]),fmt(row.objectives[y])])
  const points = data.candidates.filter(row => row.plottable)
  const positions = new Set(points.map(projected)).size
  $("plot-summary").textContent = single || positions === points.length ? "" :
    language === "zh" ? `${points.length} 个候选 · 按显示精度共 ${positions} 组目标值` :
    `${points.length} candidates · ${positions} value pairs at displayed precision`
  const point = (row) => ({
    value: [
      single ? data.candidates.indexOf(row) + 1 : row.objectives[x],
      row.objectives[y],
    ],
    id: row.id,
    name: row.label,
  });
  chart.setOption(
    {
      animation: false,
      textStyle: {
        fontFamily: "Inter, Microsoft YaHei, sans-serif",
        fontSize: 12,
        color: "#62727a",
      },
      grid: trace?{left:62,right:24,top:22,bottom:64,containLabel:false}:{ left: 16, right: 20, top: 24, bottom: 64, containLabel: true },
      tooltip: {
        trigger: "item",
        renderMode: "richText",
        formatter: (params) => {
          const row = data.candidates.find((r) => r.id === params.data.id);
          if (!row) return "";
          const overlap = data.candidates.filter(
            (r) =>
              r.plottable &&
              projected(r) === projected(row),
          ).length;
          return [
            row.label,
            ...data.objective_names.map(
              (name, i) => `${tr(name)}: ${fmt(row.objectives[i])}`,
            ),
            ...(!single && overlap > 1
              ? [
                  language === "zh"
                    ? `有 ${overlap} 个方案的显示值相同`
                    : `${overlap} plans share the displayed values`,
                ]
              : []),
          ].join("\n");
        },
      },
      xAxis: {
        type: "value",
        scale: true,
        name: single ? tr("index") : tr(data.objective_names[x]),
        nameLocation: "middle",
        nameGap: 31,
        splitLine: { lineStyle: { color: "#eef1f4" } },
        axisLabel: { formatter: fmt },
      },
      yAxis: {
        type: "value",
        scale: true,
        splitLine: { lineStyle: { color: "#eef1f4" } },
        axisLabel: { formatter: fmt },
      },
      dataZoom: [
        { type: "inside", xAxisIndex: 0 },
        { type: "inside", yAxisIndex: 0 },
        {
          type: "slider",
          height: 15,
          bottom: 4,
          borderColor: "#e2e8eb",
          fillerColor: "#deede9",
          showDetail: false,
        },
      ],
      series: [
        {
          type: "scatter",
          name: tr("other"),
          symbolSize: 8,
          itemStyle: { color: "#bbc7d5", opacity: 0.8 },
          data: data.candidates
            .filter((r) => r.plottable && r.feasible && !r.pareto)
            .map(point),
        },
        {
          type: "scatter",
          name: tr("infeasible"),
          symbol: "triangle",
          symbolSize: 7,
          itemStyle: { color: "#d37871", opacity: 0.7 },
          data: data.candidates
            .filter((r) => r.plottable && !r.feasible)
            .map(point),
        },
        {
          type: "scatter",
          name: tr("pareto"),
          symbolSize: 10,
          itemStyle: { color: "#15877d", borderColor: "white", borderWidth: 1 },
          data: data.candidates.filter((r) => r.pareto).map(point),
        },
        {
          type: "scatter",
          name: tr("selected"),
          symbolSize: 18,
          z: 10,
          itemStyle: {
            color: "#d39731",
            borderColor: "#80521b",
            borderWidth: 2,
          },
          data: chosen?.plottable ? [point(chosen)] : [],
        },
      ],
    },
    true,
  );
}
function syncPage() {
  const pos = filtered().findIndex(row => row.id === chosen?.id)
  if (pos >= 0) page = Math.floor(pos / pageSize)
}
function choose(id) {
  chosen = data.candidates.find((row) => row.id === id);
  if (!chosen) return
  if (!filtered().some(row => row.id === id)) {
    $("search").value = ""
    $("only-pareto").checked = false
  }
  syncPage()
  $("save-status").textContent = "";
  render();
}
function filtered() {
  const term = $("search").value.toLowerCase();
  return data.candidates
    .filter(
      (row) =>
        (!$("only-pareto").checked || row.pareto) &&
        (!term ||
          `${row.label} ${JSON.stringify(row.solution)}`
            .toLowerCase()
            .includes(term)),
    )
    .sort(
      (a, b) =>
        sortDirection *
        (sortColumn < 0
          ? a.label.localeCompare(b.label)
          : (a.objectives[sortColumn] ?? Infinity) -
            (b.objectives[sortColumn] ?? Infinity)),
    );
}
function table() {
  const head = node("tr");
  [tr("id"), ...data.objective_names.map((name) => tr(name)), tr("status")].forEach(
    (name, index) => {
      const th = node("th");
      const button = node(
        "button",
        `${name}${sortColumn === index - 1 ? (sortDirection === 1 ? " ↑" : " ↓") : ""}`,
      );
      button.type = "button";
      button.onclick = () => {
        sortDirection = sortColumn === index - 1 ? -sortDirection : 1;
        sortColumn = index - 1;
        page = 0
        table();
      };
      if (index > data.objective_names.length) th.textContent = name
      else th.append(button);
      head.append(th);
    },
  );
  $("candidate-table").tHead.replaceChildren(head);
  const rows = filtered();
  page = Math.min(page, Math.max(0, Math.ceil(rows.length / pageSize) - 1));
  const body = rows.slice(page * pageSize, (page + 1) * pageSize).map((row) => {
    const el = node("tr");
    el.setAttribute("aria-selected", String(row.id === chosen?.id));
    el.dataset.id = row.id;
    el.onclick = () => choose(row.id);
    const first = node("td");
    const button = node("button", row.label);
    button.type = "button";
    first.append(button);
    el.append(first);
    row.objectives.forEach((value) => el.append(node("td", fmt(value))));
    const status = node("td");
    status.append(
      node(
        "span",
        tr(row.pareto ? "pareto" : row.feasible ? "feasible" : "infeasible"),
        `badge${row.feasible ? "" : " invalid"}`,
      ),
    );
    el.append(status);
    return el;
  });
  $("candidate-table").tBodies[0].replaceChildren(...body);
  $("row-count").textContent =
    language === "zh" ? `${rows.length} 个方案` : `${rows.length} candidates`;
  $("page").textContent =
    `${page + 1} / ${Math.max(1, Math.ceil(rows.length / pageSize))}`;
  $("prev").disabled = page === 0;
  $("next").disabled = (page + 1) * pageSize >= rows.length;
}
function showDecisions(values){
  const rows=Object.entries(values)
  if(!rows.length||!rows.every(([,v])=>Number.isFinite(v)))return false
  const names=new Set(data.binary_variables||[])
  const maximum=rows.reduce((m,[,v])=>Math.max(m,Math.abs(v)),0)
  for(const [key,value] of rows){
    const binary=names.has(key)
    const row=node('div',undefined,'plan-entry')
    const column=node('span',undefined,'plan-bar')
    const bar=node('b',undefined,value<0?'negative':'')
    bar.style.width=(binary?Math.round(value)*100:maximum?Math.abs(value)*100/maximum:0)+'%'
    column.append(bar)
    const tag=binary?(Math.round(value)?'included':'excluded'):''
    const label=node('strong',tag?tr(tag):fmt(value),tag)
    label.title=String(value)
    row.append(node('span',tr(key,'solver_values')),column,label)
    $("plan-values").append(row)
  }
  $("save-values").hidden=false
  $("save-values").textContent=tr('downloadTable')+' CSV'
  $("save-values").onclick=()=>{
    const out=[[tr('item'),tr('amount')],...rows]
    download('\ufeff'+out.map(r=>r.map(csvCell).join(',')).join('\r\n'),'t'+data.turn+'-plan.csv','text/csv;charset=utf-8')
  }
  return true
}
function detail() {
  const one=data.candidates.length===1
  const scalar=data.objective_names.length===1
  $("plan-details").replaceChildren()
  $("plan-values").replaceChildren()
  $("save-values").hidden=true
  $("objective-values").replaceChildren();
  $("tradeoff").replaceChildren();
  $("solution-detail").replaceChildren();
  $("selection-badge").textContent = ""
  if (!chosen) {
    $("selected-label").textContent = tr("choose");
    $("save").disabled = true;
    $("download").disabled = true;
    return;
  }
  $("selected-label").textContent = chosen.label;
  $("selection-badge").classList.toggle("invalid", !chosen.feasible)
  $("selection-badge").textContent = tr(
    !chosen.feasible ? "infeasible" : one&&String(data.solver_info?.status)==='0'?'optimal':
    one ? "feasible" : chosen.pareto ? "pareto" : "feasible",
  );
  const feasible = data.candidates.filter((row) => row.selectable);
  data.objective_names.forEach((name, i) => {
    const values = feasible.map((row) => row.objectives[i]),
      min = values.length ? Math.min(...values) : 0,
      max = values.length ? Math.max(...values) : 0;
    const item = node("div", undefined, "objective"),
      heading = node("div", undefined, "objective-head");
    heading.append(
      node("span", tr(name)),
      node("strong", fmt(chosen.objectives[i])),
    );
    item.append(heading);
    if(one){
      item.append(node("small",tr(maximize(i)?"higher":"lower"),"range-labels"))
      $("objective-values").append(item)
      return
    }
    const range = node("div", undefined, "range"),
      mark = node("i");
    const pos =
      max === min ? 50 : (100 * (chosen.objectives[i] - min)) / (max - min);
    mark.style.left = `calc(${Math.min(100, Math.max(0, pos))}% - 5px)`;
    range.append(mark);
    item.append(range);
    const labels = node("div", undefined, "range-labels");
    labels.append(
      node("span", `${tr("min")} ${fmt(min)}`),
      node("span", tr(maximize(i)?"higher":"lower")),
      node("span", `${tr("max")} ${fmt(max)}`),
    );
    item.append(labels);
    $("objective-values").append(item);
  });
  if(!one&&!scalar)$("tradeoff").append(
    node(
      "p",
      tr(
        !chosen.feasible
          ? "invalidExplanation"
          : chosen.pareto
            ? "paretoExplanation"
            : "dominated",
      ),
    ),
  );
  const saved = feasible.find(row => row.id === data.preference?.candidate_id)
  if (chosen.selectable && saved && saved.id !== chosen.id) {
    const deltas = data.objective_names.map((name,i) => {
      const delta = chosen.objectives[i] - saved.objectives[i]
      return tr(name) + ' ' + (delta > 0 ? '+' : '') + fmt(delta)
    })
    $("tradeoff").prepend(node("p",tr("versus")+' '+saved.label+' · '+deltas.join(' / '),'difference'))
  } else if (!one&&!scalar&&chosen.selectable && feasible.length) {
    const deltas = data.objective_names.map(
      (name, i) =>
        `${tr(name)} +${fmt(Math.max(0, maximize(i)?Math.max(...feasible.map(row=>row.objectives[i]))-chosen.objectives[i]:chosen.objectives[i] - Math.min(...feasible.map((row) => row.objectives[i]))))}`,
    );
    $("tradeoff").append(node("p", `${tr("near")}: ${deltas.join(" / ")}`));
  }
  $("save").disabled = saving || !chosen.selectable || data.demo?.validation === "failed";
  $("save").querySelector("span").textContent = saved?.id === chosen.id ? tr("currentChoice") : tr("save")
  $("download").disabled = false;
  const solution = MAPLESolutionView.presentSolution(chosen.solution);
  if (data.demo?.mode === 'redispatch') {
    const shipments = Object.values(chosen.solution)[0]
    const assigned = shipments.map(row => Object.values(row))
    const moved = assigned.filter(r => r[2] !== r[3]).length
    const rush = assigned.filter(r => r[5] === '加急' || r[5] === 'Express').length
    const onTime = assigned.reduce((n,r) => n + (r[8] === 0 ? r[1] : 0), 0)
    const summary = language === 'zh'
      ? `${moved} 批调整发货仓，${rush} 批加急，${fmt(onTime)} 件按时送达。`
      : `${moved} batches rerouted, ${rush} expedited, ${fmt(onTime)} pieces on time.`
    $("tradeoff").prepend(node("p", summary))
  }
  if (
    Array.isArray(solution.order_plan) &&
    solution.order_plan.length &&
    solution.order_plan.every(
      (row) => Number.isFinite(row.late_hours) && row.team != null,
    )
  ) {
    const late = solution.order_plan.filter(
        (row) => Number(row.late_hours) > 0,
      ),
      teams = new Set(solution.order_plan.map((row) => row.team));
    const overtime =
      Array.isArray(solution.worker_shifts) &&
      solution.worker_shifts.every(
        (row) =>
          Number.isFinite(row.overtime_hours) && Number.isFinite(row.workers),
      )
        ? solution.worker_shifts.reduce(
            (sum, row) =>
              sum + Number(row.overtime_hours || 0) * Number(row.workers || 0),
            0,
          )
        : null;
    const summary =
      language === "zh"
        ? `${solution.order_plan.length} 批订单由 ${teams.size} 个班组执行。${late.length ? `逾期订单：${late.map((row) => row.order_id).join("、")}。` : "所有订单均可在截单前到港。"}${overtime === null ? "" : `合计加班 ${fmt(overtime)} 人时。`}`
        : `${solution.order_plan.length} orders across ${teams.size} teams. ${late.length ? `Late orders: ${late.map((row) => row.order_id).join(", ")}.` : "All orders reach port before cut-off."}${overtime === null ? "" : ` Overtime: ${fmt(overtime)} worker-hours.`}`;
    if (Number.isFinite(solution.outsourced) && solution.order_plan.every(r=>Number.isFinite(r.in_house))) {
      const total=solution.order_plan.reduce((n,r)=>n+r.in_house,0)
      $("tradeoff").prepend(node("p",language === "zh"
        ? `自产 ${fmt(total)} 件，外协 ${fmt(solution.outsourced)} 件。${late.length ? "逾期款号："+late.map(r=>r.order_id).join("、") : "全部按时发货"}。`
        : `${fmt(total)} in-house, ${fmt(solution.outsourced)} outsourced. ${late.length} late styles.`))
    } else $("tradeoff").prepend(node("p", summary));
  }
  if (!Object.keys(solution).length)
    $(one?"plan-details":"solution-detail").append(node("p", tr("noSolution")));
  const sections = Object.entries(solution).sort(([a],[b]) => Number(b === "order_plan") - Number(a === "order_plan"))
  for (const [key, value] of sections) {
    if(one&&key==="solver_values"&&value&&typeof value==="object"&&showDecisions(value))continue
    const section = node("details", undefined, "detail-section");
    section.open = true;
    section.append(node("summary", tr(key)));
    if (
      Array.isArray(value) &&
      value.length &&
      value.every((v) => v && typeof v === "object" && !Array.isArray(v))
    ) {
      const preferred = [
        "fund","weight_pct","amount_cny",
        "order_id",
        "style",
        "outsourced",
        "in_house",
        "job_id",
        "id",
        "name",
        "customer",
        "team",
        "warehouse",
        "workers",
        "start_hour",
        "finish_hour",
        "arrival_hour",
        "due_hour",
        "late_hours",
        "cartons",
        "used",
        "capacity",
      ];
      const keys = [...new Set(value.flatMap(Object.keys))].sort(
          (a, b) =>
            (preferred.includes(a) ? preferred.indexOf(a) : 100) -
            (preferred.includes(b) ? preferred.indexOf(b) : 100),
        ),
        table = node("table"),
        thead = node("thead"),
        heading = node("tr");
      const apparel = key === "order_plan" && value.every(r => r.style && Number.isFinite(r.outsourced))
      const fieldLabel = k => apparel && k === "team" ? tr("productionLine") :
        apparel && k === "order_id" ? tr("styleId") : tr(k, key)
      keys.forEach(k => heading.append(node("th", fieldLabel(k))))
      thead.append(heading);
      table.append(thead);
      const tbody = node("tbody");
      value.forEach((record) => {
        const row = node("tr");
        keys.forEach((k) =>
          row.append(
            node(
              "td",
              typeof record[k] === "object"
                ? JSON.stringify(record[k])
                : fmt(record[k]),
            ),
          ),
        );
        tbody.append(row);
      });
      table.append(tbody);
      const scroll = node("div", undefined, "table-scroll");
      scroll.append(table);
      section.append(scroll);
      const csv = node('button',tr("downloadTable")+' CSV','save-table')
      csv.onclick = () => {
        const rows = [keys.map(fieldLabel),...value.map(rec => keys.map(k =>
          rec[k] && typeof rec[k] === 'object' ? JSON.stringify(rec[k]) : rec[k]))]
        download('\ufeff'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n'),
          `t${data.turn}-${chosen.label}-${tr(key)}.csv`, 'text/csv;charset=utf-8')
      }
      section.append(csv)
    } else if (
      value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      Object.values(value).every((v) => typeof v !== "object")
    ) {
      const dl = node("dl");
      Object.entries(value).forEach(([k, v]) =>
        dl.append(node("dt", tr(k, key)), node("dd", fmt(v))),
      );
      section.append(dl);
    } else
      section.append(
        node(
          "pre",
          typeof value === "object"
            ? JSON.stringify(value, null, 2)
            : fmt(value),
        ),
      );
    $(one?"plan-details":"solution-detail").append(section);
  }
  const raw = node("details", undefined, "detail-section");
  raw.append(
    node("summary", tr("genome")),
    node(
      "pre",
      JSON.stringify(
        { genome: chosen.genome, violations: chosen.violations },
        null,
        2,
      ),
    ),
  );
  $("solution-detail").append(raw);
}
function planVisuals() {
  const solution = MAPLESolutionView.presentSolution(chosen?.solution);
  const schedule = solution.order_plan,
    warehouses = solution.warehouse_plan;
  const hasSchedule =
    Array.isArray(schedule) &&
    schedule.length &&
    schedule.every(
      (row) =>
        Number.isFinite(row.start_hour) && Number.isFinite(row.finish_hour),
    );
  const hasStorage =
    Array.isArray(warehouses) &&
    warehouses.length &&
    warehouses.every(
      (row) => Number.isFinite(row.used) && Number.isFinite(row.capacity),
    );
  $("plan-visuals").hidden = !hasSchedule && !hasStorage;
  $("schedule-chart").hidden = !hasSchedule;
  $("storage-chart").hidden = !hasStorage;
  $("plan-label").textContent = chosen?.label || "";
  if (hasSchedule) {
    if (!scheduleChart) {
      scheduleChart = echarts.init($("schedule-chart"));
      new ResizeObserver(() => scheduleChart.resize()).observe(
        $("schedule-chart"),
      );
    }
    const rows = [...schedule].sort(
      (a, b) =>
        String(a.team).localeCompare(String(b.team)) ||
        a.start_hour - b.start_hour,
    );
    const teams = [...new Set(rows.map((row) => row.team))],
      colors = ["#2e8f83", "#628ab9", "#c49950", "#9470a6"];
    scheduleChart.setOption(
      {
        animation: false,
        textStyle: {
          fontFamily: "Microsoft YaHei, sans-serif",
          fontSize: 11,
          color: "#62727a",
        },
        grid: { top: 22, bottom: 45, left: 4, right: 24, containLabel: true },
        tooltip: {
          trigger: "item",
          renderMode: "richText",
          formatter: (p) => {
            const row = rows[p.dataIndex];
            const unit = row.style && Number.isFinite(row.outsourced) ? "productionLine" : "team"
            return `${row.order_id} · ${tr(unit)} ${row.team}\n${tr("start_hour")}: ${fmt(row.start_hour)}\n${tr("finish_hour")}: ${fmt(row.finish_hour)}\n${tr("late_hours")}: ${fmt(row.late_hours)}`;
          },
        },
        xAxis: {
          type: "value",
          name: tr("hours"),
          nameLocation: "middle",
          nameGap: 25,
          splitLine: { lineStyle: { color: "#eef1f4" } },
        },
        yAxis: {
          type: "category",
          inverse: true,
          data: rows.map((row) => `${row.order_id} / ${row.team}`),
        },
        series: [
          {
            type: "bar",
            stack: "schedule",
            silent: true,
            itemStyle: { color: "transparent" },
            data: rows.map((row) => row.start_hour),
          },
          {
            type: "bar",
            stack: "schedule",
            barWidth: 17,
            data: rows.map((row) => ({
              value: row.finish_hour - row.start_hour,
              itemStyle: {
                color: colors[teams.indexOf(row.team) % colors.length],
              },
            })),
          },
        ],
      },
      true,
    );
    scheduleChart.resize();
  }
  if (hasStorage) {
    if (!storageChart) {
      storageChart = echarts.init($("storage-chart"));
      new ResizeObserver(() => storageChart.resize()).observe(
        $("storage-chart"),
      );
    }
    storageChart.setOption(
      {
        animation: false,
        textStyle: {
          fontFamily: "Microsoft YaHei, sans-serif",
          fontSize: 11,
          color: "#62727a",
        },
        title: {
          text: tr("usedCapacity"),
          left: 0,
          top: 4,
          textStyle: { fontSize: 13, fontWeight: 500 },
        },
        grid: { top: 65, bottom: 20, left: 4, right: 24, containLabel: true },
        tooltip: { trigger: "axis", renderMode: "richText" },
        legend: { top: 30, right: 0 },
        xAxis: {
          type: "value",
          splitLine: { lineStyle: { color: "#eef1f4" } },
        },
        yAxis: {
          type: "category",
          data: warehouses.map((row) => row.warehouse),
        },
        series: [
          {
            name: tr("used"),
            type: "bar",
            stack: "capacity",
            barWidth: 20,
            itemStyle: { color: "#628ab9" },
            data: warehouses.map((row) => row.used),
          },
          {
            name: tr("remaining"),
            type: "bar",
            stack: "capacity",
            itemStyle: { color: "#e2e9ef" },
            data: warehouses.map((row) => Math.max(0, row.capacity - row.used)),
          },
        ],
      },
      true,
    );
    storageChart.resize();
  }
}
function render() {
  renderShortlist()
  if(data.candidates.length!==1){
    plot();
    table();
  }
  detail();
  planVisuals();
}
function download(content, name, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = node("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function csvCell(value) {
  let text = String(value ?? "");
  if (/^[=+@\-\t\r]/.test(text) && typeof value !== "number") text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}
$("brand").src = `${base}/brand/maple-logo.png`;
$("favicon").href = $("brand").src;
$("turn").onchange = () => {
  const stage = scenario(data)?.stage
  const value = Number($("turn").value)
  if (stage == null) return load(value)
  const other = trialId(query.get("compare"))
  if (other && stage !== value) load(0,other)
  else load(0)
};
$("refresh").onclick = () => load(data?.turn);
$("language").onchange = () => {
  language = $("language").value;
  localize();
  if (data) load(data.turn);
};
function changeDimension(id){
  const other=$(id==='x'?'y':'x')
  if(other.value===$(id).value&&data.objective_names.length>1)other.value=String((Number(other.value)+1)%data.objective_names.length)
  plot()
}
$("x").onchange = ()=>changeDimension("x");
$("y").onchange = ()=>changeDimension("y");
$("reset").onclick = plot;
$("search").oninput = () => {
  page = 0;
  if (data) table();
};
$("only-pareto").onchange = () => {
  page = 0;
  if (data) table();
};
$("prev").onclick = () => {
  page--;
  table();
};
$("next").onclick = () => {
  page++;
  table();
};
let saving = false
$("save").onclick = async () => {
  if (saving || !chosen?.selectable) return
  saving = true
  const row = chosen,
    turn = data.turn, session = data.session_id;
  $("save").disabled = true;
  $("save-status").textContent = tr("saving");
  try {
    const preference = await api(
      `/solution-preferences/${encodeURIComponent(session)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ turn, candidate_id: row.id }),
      },
    );
    if (data.turn === turn && data.session_id === session) {
      data.preference = preference;
      $("preferred").textContent = preference.label;
      $("save-status").textContent = preference.label + ' · ' + tr("saved");
      try{
        const channel=new BroadcastChannel("maple-preference")
        channel.postMessage({sessionId:session,turn})
        channel.close()
      }catch{}
      detail()
    }
  } catch (reason) {
    if (data.turn === turn && data.session_id === session) error(reason.message);
  } finally {
    saving = false
    $("save").disabled =
      !chosen?.selectable || data.demo?.validation === "failed";
  }
};
$("download").onclick = () => {
  if (chosen)
    download(
      JSON.stringify(
        {
          session_id: data.session_id,
          turn: data.turn,
          objective_names: data.objective_names,
          ...chosen,
        },
        null,
        2,
      ),
      `${data.session_id}-t${data.turn}-${chosen.label}.json`,
      "application/json",
    );
};
$("download-all").onclick = () => {
  if (!data) return;
  const rows = [
    [tr("id"), tr("pareto"), tr("feasible"), ...data.objective_names.map((name) => tr(name)), tr("solution")],
    ...data.candidates.map((row) => [
      row.label,
      row.pareto,
      row.feasible,
      ...row.objectives,
      JSON.stringify(data.localization?.language === language ? row.localized_solution : row.solution),
    ]),
  ];
  download(
    "\ufeff" + rows.map((row) => row.map(csvCell).join(",")).join("\r\n"),
    `${data.session_id}-t${data.turn}-candidates.csv`,
    "text/csv;charset=utf-8",
  );
};
localize();
chart = echarts.init($("chart"));
chart.on("click", (event) => {
  if (event.data?.id) choose(event.data.id);
});
function paintBands(){
  if(!$("lc-ranges").hidden && data?.bands?.length)drawBands($('lc-ranges'),data.bands,data.bands.length-1,
    data.objective_names.map(name=>tr(name)),chosen.objectives,language==='zh',[Number($('x').value),Number($('y').value)])
}
new ResizeObserver(paintBands).observe($("lc-ranges"))
new ResizeObserver(() => chart.resize()).observe($("chart"));
load(query.has("turn") ? Number(query.get("turn")) : undefined);

// The plot and explorer both use the unsampled feasible-population history.
// A missing generation zero is unknown, not the earliest later feasible row.
function frontBands(frames){
  return frames.flatMap(frame=>frame.series||[])
}

function meanReadout(host,name,initial,current,generation,zh){
  if(!host)return
  const lang=zh?'zh':'en'
  const values=[initial?.[1],current?.[1],initial?.[0],current?.[0]]
  const reset=host.lang!==lang||host.title!==name||host.childElementCount!==5
  if(reset){
    host.replaceChildren()
    host.lang=lang
    host.title=name
    const heading=document.createElement('div')
    heading.className='lc-obj-name'
    heading.textContent=name
    host.append(heading)
    const captions=zh?['初始均值','当前均值','初代最佳','当代最佳']:['Initial mean','Current mean','Initial best','Gen. best']
    captions.forEach((label,j)=>{
      const row=document.createElement('div')
      row.className='lc-stat '+['lc-origin','lc-now','lc-origin-best','lc-best'][j]
      const caption=document.createElement('span'),number=document.createElement('span')
      caption.textContent=label
      caption.dataset.short=['Start avg.','Now avg.','Start best','Gen. best'][j]
      caption.dataset.more=['初始种群均值','当前种群均值','初代最佳','当代最佳'][j]
      number.className='lc-value'
      row.append(caption,number)
      host.append(row)
    })
  }
  const changed=!reset&&host.dataset.generation!==String(generation)
  host.dataset.generation=String(generation)
  for(let i=0;i<values.length;i++){
    const value=values[i],row=host.children[i+1],cell=row.lastElementChild
    const valid=Number.isFinite(value)
    const raw=valid?String(value):''
    if(cell.dataset.value===raw)continue
    const previous=cell.firstElementChild?.textContent
    cell.dataset.value=raw
    const magnitude=Math.abs(value)
    const str=!valid?'—':magnitude>=1e8||magnitude>0&&magnitude<.001?
      value.toExponential(2):value.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:magnitude>0&&magnitude<.1?5:2})
    cell.title=valid?value.toLocaleString('en-US',{maximumSignificantDigits:13}):zh?'无可行种群记录':'No feasible population'
    if(previous===str)continue
    cell.dataset.size=str.length>11?'small':str.length>9?'medium':'normal'
    const digit=document.createElement('span')
    digit.className='lc-digit'
    digit.textContent=str
    cell.replaceChildren(digit)
    // Move the two observed values, never interpolate fictitious fitness data.
    if(i===1&&changed&&valid&&previous&&previous!=='—'&&digit.animate&&
       !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      digit.dataset.previous=previous
      const slide=digit.animate([{transform:'translateY(100%)'},{transform:'translateY(0)'}],
        {duration:108,easing:'cubic-bezier(.22,.65,.3,1)'})
      slide.onfinish=()=>{delete digit.dataset.previous}
    }
  }
}

function drawBands(host,bands,index,names,chosen,zh,dimensions=[0,1],frames=null,total=0){
  if(!chosen||!host)return
  if(frames)index=bands.findIndex(row=>row[0]===frames[index]?.g)
  const first=bands?.[0]?.[0]===0?bands[0]:null
  const selected=bands?.[index]
  const fmt=v=>Number(v).toLocaleString('en-US',{maximumFractionDigits:Math.abs(v)<.01?5:2})
  host.querySelectorAll('canvas').forEach((el,j)=>{
    const dim=dimensions[j],name='F'+(dim+1)+'  '+names[dim],salient=chosen[dim]
    const {width:w,height:h}=el.getBoundingClientRect()
    const now=selected?.[dim+1]
    meanReadout(el.nextElementSibling,name,first?.[dim+1],now,selected?.[0]??'',zh)
    if(!w||!h)return
    const ctx=el.getContext('2d'),dpr=Math.min(devicePixelRatio||1,2)
    if(el.width!==Math.round(w*dpr)||el.height!==Math.round(h*dpr)){
      el.width=Math.round(w*dpr);el.height=Math.round(h*dpr)
    }
    ctx.setTransform(dpr,0,0,dpr,0,0)
    ctx.clearRect(0,0,w,h)
    if(!now||!now.every(Number.isFinite)||!Number.isFinite(salient)){
      const label=zh?'暂无可行种群数据':'Population unavailable'
      el.title=label;el.setAttribute('aria-label',label);el.pickIndex=null
      ctx.font='12px system-ui';ctx.fillStyle='#617477';ctx.fillText(label,6,h/2,w-12)
      return
    }
    const [low,mid,high]=now
    const pct=high===low?null:Math.round(100*(salient-low)/(high-low))
    const spot=salient<low||salient>high?(zh?'区间外':'Outside'):pct===null?(zh?'单值':'Single'):pct+'%'
    const label=name+(zh?' · 当代最佳 ':' · Generation best ')+fmt(low)+(zh?' · 均值 ':' · Mean ')+fmt(mid)+
      (zh?' · 选中方案 ':' · Selection ')+fmt(salient)+(zh?' · 可行种群范围 ':' · Feasible range ')+fmt(low)+' – '+fmt(high)+
      (zh?' · 区间位置 ':' · Position ')+spot
    el.setAttribute('aria-label',label)
    el.title=label
    const col=j?'#416ba9':'#007c72',accent='#b94b16',grey='#5c7176'
    const side=Math.min(w,h)-(w<176?46:55)
    if(side<44)return
    const left=w-side-10,right=left+side,top=(h-side)/2,base=top+side
    const text=(s,x,y,color,align='left',size=11,limit=w,bold=false)=>{
      ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle'
      ctx.font=(bold?'600 ':'')+size+'px system-ui,sans-serif'
      ctx.fillText(s,x,y,limit)
    }
    text('F'+(dim+1),2,10,col,'left',12,19,true)
    text((zh?'选中 ':'Pick ')+fmt(salient)+ (zh?' · 区间':' · ')+spot,w-5,10,accent,'right',w>=191?12:11,w-31,true)
    const maxG=Math.max(total||0,bands.at(-1)[0],1)
    let lo=salient,hi=salient
    for(const row of bands){
      const col=row[dim+1]
      if(col?.every(Number.isFinite)){lo=Math.min(lo,col[0]);hi=Math.max(hi,col[2])}
    }
    if(lo===hi){const pad=Math.abs(lo)*.05||1;hi+=pad;lo-=pad}
    const x=g=>left+g/maxG*side
    const y=v=>base-3-(side-6)*(v-lo)/(hi-lo)
    const line=(x0,y0,x1,y1,color,dash=[])=>{
      ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.strokeStyle=color
      ctx.lineWidth=1;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])
    }
    const tick=v=>Math.abs(v)>=1e6||Math.abs(v)>0&&Math.abs(v)<.001?v.toExponential(1):
      Math.abs(v)>=1000?Number((v/1000).toPrecision(3))+'k':Number(v.toPrecision(3)).toString()
    for(const v of [lo,(hi+lo)/2,hi]){
      line(left,y(v),right,y(v),'#dfe8e9')
      text(tick(v),left-4,y(v),grey,'right',10,left-6)
    }
    for(const g of [0,maxG/2,maxG])line(x(g),top,x(g),base,'#edf2f3')
    // During playback only reveal the prefix up to the displayed generation.
    const trace=(key,backwards=false)=>{
      for(let i=0;i<=index;i++){
        const row=bands[backwards?index-i:i]
        if(Number.isFinite(row?.[dim+1]?.[key]))ctx.lineTo(x(row[0]),y(row[dim+1][key]))
      }
    }
    ctx.beginPath();trace(0);trace(2,true);ctx.closePath();ctx.fillStyle=col+'18';ctx.fill()
    ctx.beginPath();trace(0);ctx.setLineDash([4,3]);ctx.strokeStyle='#8852a7';ctx.lineWidth=1.5;ctx.stroke();ctx.setLineDash([])
    ctx.beginPath();trace(1);ctx.strokeStyle=col;ctx.lineWidth=1.9;ctx.stroke()
    const g=selected[0],px=x(g),py=y(salient)
    line(px,top,px,base,'#d7774a',[3,3]);line(left,py,px,py,'#d7774a',[3,3])
    const dot=(v,c,r)=>{
      ctx.beginPath();ctx.arc(px,y(v),r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()
      ctx.strokeStyle='white';ctx.lineWidth=1;ctx.stroke()
    }
    dot(mid,col,2.8);dot(low,'#8852a7',2.6);dot(salient,'#ed6b2d',4)
    text('0',left,h-9,grey,'center',10)
    text((zh?'第 '+g+' 代':'Gen. '+g),(right+left)/2,h-9,accent,'center',10,side-40)
    text(String(maxG),right+5,h-9,grey,'right',10)
    if(frames)el.pickIndex=px=>frames.reduce((k,row,i)=>Math.abs(x(row.g)-px)<Math.abs(x(frames[k].g)-px)?i:k,0)
  })
}
