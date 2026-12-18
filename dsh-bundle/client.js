// Runs when the plugin script loads, before any plugin activates.
;(() => {
  if (typeof window === 'undefined') return
  // DSH calls structuredClone (Chrome 98+, Safari 15.4+). Older engines, still common in
  // vendor browsers on Chrome 97 and below, otherwise fail to save settings or pick a workspace.
  if (typeof globalThis.structuredClone !== 'function') {
    const copy = (value, seen) => {
      if (value === null || typeof value !== 'object') return value
      if (seen.has(value)) return seen.get(value)
      let out
      if (value instanceof Date) out = new Date(value.getTime())
      else if (value instanceof RegExp) out = new RegExp(value.source, value.flags)
      else if (value instanceof ArrayBuffer) out = value.slice(0)
      else if (ArrayBuffer.isView(value)) out = new value.constructor(value.buffer.slice(0), value.byteOffset, value.byteLength / (value.BYTES_PER_ELEMENT || 1))
      else if (value instanceof Map) {
        out = new Map()
        seen.set(value, out)
        value.forEach((item, key) => out.set(copy(key, seen), copy(item, seen)))
        return out
      } else if (value instanceof Set) {
        out = new Set()
        seen.set(value, out)
        value.forEach((item) => out.add(copy(item, seen)))
        return out
      } else {
        out = Array.isArray(value) ? [] : {}
        seen.set(value, out)
        for (const key of Object.keys(value)) out[key] = copy(value[key], seen)
        return out
      }
      seen.set(value, out)
      return out
    }
    globalThis.structuredClone = (value) => copy(value, new Map())
  }
})()

window.__ModuleLoader__.load({
  id: 'liveopt-dsh-bundle',
  factory: (require) => {
    const module = { exports: {} }
    const React = require('react')
    // Lucide icon nodes from the bundled distribution (ISC, see LUCIDE-LICENSE).
    const glyphs = {"Shirt":[["path",{"d":"M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"}]],"ChartPie":[["path",{"d":"M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z"}],["path",{"d":"M21.21 15.89A10 10 0 1 1 8 2.83"}]],"FileSpreadsheet":[["path",{"d":"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"}],["path",{"d":"M14 2v5a1 1 0 0 0 1 1h5"}],["path",{"d":"M8 13h2"}],["path",{"d":"M14 13h2"}],["path",{"d":"M8 17h2"}],["path",{"d":"M14 17h2"}]],"Paperclip":[["path",{"d":"m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551"}]],"BookOpen":[["path",{"d":"M12 5v16"}],["path",{"d":"M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z"}]],"ArrowRight":[["path",{"d":"M5 12h14"}],["path",{"d":"m12 5 7 7-7 7"}]],"X":[["path",{"d":"M18 6 6 18"}],["path",{"d":"m6 6 12 12"}]],"FileText":[["path",{"d":"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"}],["path",{"d":"M14 2v5a1 1 0 0 0 1 1h5"}],["path",{"d":"M10 9H8"}],["path",{"d":"M16 13H8"}],["path",{"d":"M16 17H8"}]]}
    Object.assign(glyphs,{"Factory":[["path",{"d":"M12 16h.01"}],["path",{"d":"M16 16h.01"}],["path",{"d":"M3 19a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5a.5.5 0 0 0-.769-.422l-4.462 2.844A.5.5 0 0 1 15 10.5v-2a.5.5 0 0 0-.769-.422L9.77 10.922A.5.5 0 0 1 9 10.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z"}],["path",{"d":"M8 16h.01"}]],"Play":[["path",{"d":"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"}]],"Pause":[["rect",{"x":"14","y":"3","width":"5","height":"18","rx":"1"}],["rect",{"x":"5","y":"3","width":"5","height":"18","rx":"1"}]],"Maximize2":[["path",{"d":"M15 3h6v6"}],["path",{"d":"m21 3-7 7"}],["path",{"d":"m3 21 7-7"}],["path",{"d":"M9 21H3v-6"}]],"X":[["path",{"d":"M18 6 6 18"}],["path",{"d":"m6 6 12 12"}]],"ChartSpline":[["path",{"d":"M3 3v16a2 2 0 0 0 2 2h16"}],["path",{"d":"M7 16c.5-2 1.5-7 4-7 2 0 2 3 4 3 2.5 0 4.5-5 5-7"}]]})
    Object.assign(glyphs,{"SlidersHorizontal":[["path",{"d":"M10 5H3"}],["path",{"d":"M12 19H3"}],["path",{"d":"M14 3v4"}],["path",{"d":"M16 17v4"}],["path",{"d":"M21 12h-9"}],["path",{"d":"M21 19h-5"}],["path",{"d":"M21 5h-7"}],["path",{"d":"M8 10v4"}],["path",{"d":"M8 12H3"}]],"Route":[["circle",{"cx":"6","cy":"19","r":"3"}],["path",{"d":"M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"}],["circle",{"cx":"18","cy":"5","r":"3"}]],"Calculator":[["rect",{"width":"16","height":"20","x":"4","y":"2","rx":"2"}],["line",{"x1":"8","x2":"16","y1":"6","y2":"6"}],["line",{"x1":"16","x2":"16","y1":"14","y2":"18"}],["path",{"d":"M16 10h.01"}],["path",{"d":"M12 10h.01"}],["path",{"d":"M8 10h.01"}],["path",{"d":"M12 14h.01"}],["path",{"d":"M8 14h.01"}],["path",{"d":"M12 18h.01"}],["path",{"d":"M8 18h.01"}]],"Waypoints":[["path",{"d":"m10.586 5.414-5.172 5.172"}],["path",{"d":"m18.586 13.414-5.172 5.172"}],["path",{"d":"M6 12h12"}],["circle",{"cx":"12","cy":"20","r":"2"}],["circle",{"cx":"12","cy":"4","r":"2"}],["circle",{"cx":"20","cy":"12","r":"2"}],["circle",{"cx":"4","cy":"12","r":"2"}]],"ListChecks":[["path",{"d":"M13 5h8"}],["path",{"d":"M13 12h8"}],["path",{"d":"M13 19h8"}],["path",{"d":"m3 17 2 2 4-4"}],["path",{"d":"m3 7 2 2 4-4"}]],"CircleCheck":[["circle",{"cx":"12","cy":"12","r":"10"}],["path",{"d":"m16 9-5.5 5.5L8 12"}]],"RotateCcw":[["path",{"d":"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{"d":"M3 3v5h5"}]],"Settings2":[["path",{"d":"M14 17H5"}],["path",{"d":"M19 7h-9"}],["circle",{"cx":"17","cy":"17","r":"3"}],["circle",{"cx":"7","cy":"7","r":"3"}]],"Info":[["circle",{"cx":"12","cy":"12","r":"10"}],["path",{"d":"M12 16v-4"}],["path",{"d":"M12 8h.01"}]],"RefreshCw":[["path",{"d":"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"}],["path",{"d":"M21 3v5h-5"}],["path",{"d":"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"}],["path",{"d":"M8 16H3v5"}]]})
    Object.assign(glyphs,{"Coffee":[["path",{"d":"M10 2v2"}],["path",{"d":"M14 2v2"}],["path",{"d":"M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"}],["path",{"d":"M6 2v2"}]],"Thermometer":[["path",{"d":"M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"}]]})
    function Glyph({ name, size = 16 }) {
      return React.createElement('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        (glyphs[name]||glyphs.FileSpreadsheet).map(([tag, props], key) => React.createElement(tag, { ...props, key })))
    }

    const css = `
.lc-picked{display:flex;align-items:center;flex-wrap:wrap;font-size:13px;line-height:1.5;gap:6px 15px;font-variant-numeric:tabular-nums;color:#315455;overflow-wrap:anywhere}
.lc-picked:not(:empty){margin:0 16px 14px;border-top:1px dashed #dce6e4;padding-top:11px}
.lc-picked strong{display:inline-flex;align-items:center;gap:6px;font-weight:600;color:#0b7369}
.lc-outcome{margin:12px 0 8px;width:100%;box-sizing:border-box;border:1px solid #d7e6e3;border-radius:8px;background:white;min-width:0;color:#1b3439;font-size:14px;letter-spacing:0;line-height:1.5;container-type:inline-size}
.lc-outcome-head,.lc-outcome-actions{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px}
.lc-outcome-head{padding:13px 16px 0}
.lc-outcome-head strong{font-weight:620;font-size:14px}
.lc-outcome .lc-receipt{margin:0}
.lc-outcome-head small{font-size:12px;color:#637d80;margin-left:9px}
.lc-outcome-values{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,165px),1fr));gap:12px;padding:14px 16px}
.lc-outcome-values small{font-size:12.5px;line-height:1.45;color:#526d73;display:block;overflow-wrap:anywhere}
.lc-outcome-values strong{color:#172f33;font:600 19px/1.5 system-ui,sans-serif;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
.lc-outcome-actions{padding:10px 16px;background:#f6f9f9;border-top:1px solid #e2ecea;border-radius:0 0 8px 8px}
.lc-outcome-actions .maple-decision,.lc-outcome-actions .liveopt-downloads{padding:0;margin:0}
.lc-outcome-actions .maple-decision a,.lc-outcome-actions .liveopt-download{font-size:13px;line-height:18px;padding:8px 12px;border-radius:6px}
.lc-outcome-actions .liveopt-download{border-color:transparent;background:transparent;color:#306660;cursor:pointer}
.lc-outcome-actions .liveopt-download:hover{background:#e4f0ed}
.lc-outcome .lc-note{display:flex;gap:10px;line-height:1.55;padding:12px 16px;color:#50666c;font-size:13px;align-items:flex-start}
.lc-outcome .lc-note svg{flex:none;margin-top:2px}
@container(max-width:435px){.lc-outcome-actions{gap:7px 8px}.lc-outcome-values,.lc-outcome-head,.lc-outcome-actions{padding-left:12px;padding-right:12px}.lc-outcome-values strong{font-size:17px}.lc-outcome-actions .liveopt-download{padding:4px}.lc-outcome-actions .maple-decision a{padding:7px 10px}}
.lc-strategy,.lc-review,.lc-receipt{box-sizing:border-box;letter-spacing:0;font:14px/1.5 system-ui,"PingFang SC","Microsoft YaHei",sans-serif;color:#172e36;min-width:0;text-align:left}
.lc-strategy *,.lc-review *{box-sizing:border-box;letter-spacing:0}
.lc-focus.lc-confirm{width:min(568px,calc(100vw - 26px));padding:0;max-height:min(92dvh,840px);border:1px solid #d5e2df;border-radius:12px;overflow:auto;overscroll-behavior:contain;box-shadow:0 18px 80px #0b2f391f}
.lc-confirm::backdrop{background:rgb(17 38 44 / 35%);backdrop-filter:blur(2px)}
.lc-confirm .lc-dialog-head{padding:18px 22px 13px;border-bottom:1px solid #e5eceb;position:sticky;top:0;background:white;z-index:2}
.lc-confirm .lc-dialog-head strong{font-size:17px;font-weight:650}
.lc-confirm .lc-strategy{padding:18px 22px 20px}
.lc-strategy{width:100%;container-type:inline-size}
.lc-strategy .lc-question{margin:0 0 15px;display:flex;align-items:flex-start;gap:9px;font-size:13px;line-height:1.65;overflow-wrap:anywhere;color:#475d65}
.lc-evidence{display:flex;align-items:center;gap:7px;color:#567275;font-size:12.5px;line-height:20px;margin:-5px 0 14px}
.lc-question .lc-dot{width:4px;border-radius:2px;background:#adcac4;align-self:stretch;flex:none}
.lc-question div{max-height:94px;overflow:auto}
.lc-strategy h3,.lc-strategy legend{font:600 13px/20px system-ui,sans-serif;display:flex;gap:7px;align-items:center;color:#253b41;letter-spacing:0;margin:0 0 10px;padding:0}
.lc-strategy fieldset{padding:0;border:none;min-width:0;margin:0}
.lc-routes{display:grid;gap:8px}
.lc-route{cursor:pointer;border:1px solid #dce4e4;background:#fff;padding:11px 13px;border-radius:8px;display:flex;gap:11px;align-items:flex-start}
.lc-route[data-only=true]{cursor:default}
.lc-route:hover{border-color:#92b8b2}
.lc-route[data-on=true]{background:#f2faf8;border-color:#198579;box-shadow:inset 0 0 0 .4px #198579}
.lc-route:focus-within,.lc-strategy :is(button,input[type=number]):focus-visible,.lc-review button:focus-visible{outline:2px solid #1168a6;outline-offset:3px}
.lc-route>input{accent-color:#08756c;flex:none;appearance:auto;width:16px;height:16px;margin:3px 0 0;padding:0}
.lc-route>svg,.lc-review>svg{flex:none;margin-top:2px;color:#117d73}
.lc-route b{font-size:14px;line-height:22px;font-weight:620}
.lc-route .lc-method{font-size:12px;color:#536975;white-space:nowrap;font-variant-numeric:tabular-nums}
.lc-route small,.lc-budget-copy,.lc-receipt,.lc-review small,.lc-strategy .lc-output{font-size:12.5px;line-height:1.6;color:#51676e}
.lc-route small,.lc-review small{display:block;margin:2px 0 0;white-space:normal;overflow-wrap:anywhere}
.lc-route-title{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.lc-route .lc-recommend{align-self:center;font-size:11px;font-weight:600;color:#096d63;border-radius:4px;line-height:18px;background:#d6f0e9;padding:0 6px}
.lc-strategy .lc-output{display:flex;align-items:flex-start;gap:6px;margin-top:10px}
.lc-strategy .lc-output svg{flex:none;margin-top:3px;color:#198579}
.lc-budget-fields{margin-top:18px;padding-top:14px;border-top:1px solid #e6edeb}
.lc-numbers{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.lc-numbers label{font-size:13px;line-height:18px;font-weight:560;display:flex;flex-direction:column;gap:6px}
.lc-numbers input{font:500 15px/22px system-ui,sans-serif;font-variant-numeric:tabular-nums;border:1px solid #ccd9d8;border-radius:6px;padding:7px 10px;width:100%;min-width:0;background:#fff;color:#1b3c45;appearance:auto}
.lc-numbers input[aria-invalid=true]{border-color:#c74c34}
.lc-budget-copy{margin-top:7px}
.lc-strategy [role=alert]{margin-top:9px;color:#ad3b25;font-size:13px}
.lc-strategy-actions{margin-top:18px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:flex-end}
.lc-strategy-actions button,.lc-review button,.lc-toolbar .lc-review-again{font:570 13px/20px system-ui,sans-serif;display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:8px 15px;border:1px solid #d5dfdf;border-radius:7px;cursor:pointer;background:#fff;color:#315058;white-space:nowrap}
.lc-strategy-actions button:hover,.lc-toolbar .lc-review-again:hover{background:#f5f8f7}
.lc-strategy-actions .lc-run,.lc-review button{background:#08786d;border-color:#08786d;color:white}
.lc-strategy-actions .lc-run:hover,.lc-review button:hover{background:#075f57}
.lc-strategy-actions button:disabled{cursor:default;opacity:.55}
.lc-strategy-actions .lc-action-note{margin-right:auto;font-size:12px;color:#61767a}
.lc-review{margin:8px 0;padding:14px;border:1px solid #afdad3;border-radius:8px;background:#f4fbfa;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.lc-review>div{flex:1 1 180px}
.lc-review button{padding:7px 12px}
.lc-review strong{font-weight:630;font-size:14px}
.lc-receipt{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:9px 0 5px;font-variant-numeric:tabular-nums}
.lc-receipt svg{flex:none;color:#0a7c71}
.lc-receipt b{font-size:13px;font-weight:620;color:#126b63}
.lc-receipt .lc-limit{color:#975712}
.lc-focus.lc-trial-plan{width:min(610px,calc(100vw - 26px));padding:19px 24px}
.lc-trial-plan .lc-toolbar{margin-bottom:16px}
.lc-trial-plan .lc-strategy{margin-top:16px}
.lc-trial-plan .lc-question{margin-top:8px}
.lc-strategy .lc-plan-mark{color:#08776d;display:inline-flex;align-items:center}
.lc-trial-plan p.lc-trial-foot{font-size:12.5px;margin:15px 0 0}
.lc-confirm .lc-symbol{margin-left:auto}
@media(max-width:540px){.lc-confirm .lc-strategy,.lc-focus.lc-trial-plan{padding:15px}.lc-confirm .lc-dialog-head{padding:13px 15px 10px}.lc-strategy-actions .lc-action-note{flex-basis:100%}.lc-strategy-actions button{padding:8px 12px}.lc-route{padding:10px;gap:9px}.lc-review>svg{display:none}.lc-receipt{gap:5px}}
@container(max-width:280px){.lc-numbers{grid-template-columns:1fr;gap:10px}.lc-strategy-actions button{flex:1}}
.lc-reuse{display:flex;align-items:flex-start;gap:8px;font-size:13px;color:#3d6268;line-height:20px;cursor:pointer}
.lc-reuse input{width:16px;height:16px;flex:none;appearance:auto;accent-color:#08756c;margin:2px 0 0}
.lc-strategy .lc-method{font-size:12px;color:#536975;font-weight:500}
      .liveopt-key-notice{position:fixed;left:50%;top:calc(12px + env(safe-area-inset-top));transform:translateX(-50%);z-index:60;display:flex;align-items:center;gap:12px;max-width:min(640px,calc(100vw - 32px));padding:10px 10px 10px 16px;border-radius:14px;background:#17211f;color:#e6efec;font-size:13px;line-height:1.5;box-shadow:0 18px 40px -18px rgba(23,33,31,.55),0 0 0 1px rgba(255,255,255,.06);animation:liveopt-rise .28s cubic-bezier(.2,.8,.2,1)}
      .liveopt-key-notice a{flex:none;color:#8fd3c7;font-weight:600;text-decoration:none;white-space:nowrap}
      .liveopt-key-notice a:hover{text-decoration:underline}
      .liveopt-key-notice button{flex:none;width:28px;height:28px;border:0;border-radius:8px;background:rgba(255,255,255,.08);color:#e6efec;font-size:16px;line-height:1;cursor:pointer}
      .liveopt-key-notice button:hover{background:rgba(255,255,255,.16)}
      @keyframes liveopt-rise{from{opacity:0;transform:translate(-50%,8px)}to{opacity:1;transform:translate(-50%,0)}}
      @media (prefers-reduced-motion:reduce){.liveopt-key-notice{animation:none}}
      .liveopt-card{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);border-radius:6px;margin:4px 0;padding:10px 12px;color:var(--dsw-alias-label-primary);font-size:13px;line-height:18px}
      .liveopt-head{display:flex;align-items:center;gap:7px;min-width:0}
      .liveopt-dot{width:8px;height:8px;border-radius:50%;background:#139b8e;flex:none}
      .liveopt-dot[data-state=failed]{background:var(--dsw-alias-state-error-primary)}
      .liveopt-dot[data-state=queued]{background:var(--dsw-alias-label-caption)}
      .liveopt-title{font-weight:600;white-space:nowrap}
      .liveopt-phase{color:var(--dsw-alias-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .liveopt-elapsed{margin-left:auto;color:var(--dsw-alias-label-caption);font-variant-numeric:tabular-nums;white-space:nowrap}
      .liveopt-track{height:6px;background:var(--dsw-alias-border-l2);border-radius:3px;margin-top:9px;overflow:hidden}
      .liveopt-fill{height:100%;background:#139b8e;border-radius:3px;transition:width .2s ease}
      .liveopt-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:9px}
      .liveopt-metric{min-width:0}
      .liveopt-value{display:block;font-weight:600;font-variant-numeric:tabular-nums;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .liveopt-label{display:block;color:var(--dsw-alias-label-caption);font-size:11px;line-height:15px;white-space:nowrap}
      .liveopt-message{color:var(--dsw-alias-label-secondary);margin-top:7px}
      .liveopt-section{margin-top:10px;padding-top:9px;border-top:1px solid var(--dsw-alias-border-l2)}
      .liveopt-section-title{font-weight:600;margin-bottom:6px}
      .liveopt-table-wrap{overflow:auto;max-height:240px;border:1px solid var(--dsw-alias-border-l2);border-radius:4px}
      .liveopt-table{width:100%;border-collapse:collapse;font-size:12px;white-space:nowrap}
      .liveopt-table th,.liveopt-table td{text-align:left;padding:5px 7px;border-bottom:1px solid var(--dsw-alias-border-l2);font-variant-numeric:tabular-nums}
      .liveopt-table th{background:var(--dsw-alias-bg-layer-1);font-weight:600;position:sticky;top:0}
      .liveopt-table tr:last-child td{border-bottom:0}
      .liveopt-downloads{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px}
      .liveopt-download{display:inline-flex;align-items:center;min-height:28px;padding:0 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:4px;color:var(--dsw-alias-label-primary);text-decoration:none;background:var(--dsw-alias-bg-layer-1);font:inherit;cursor:pointer}
      .liveopt-download:hover:not(:disabled){border-color:#139b8e;color:#087d73}
      .liveopt-download:disabled{cursor:wait;opacity:.65}
      .liveopt-download-error{width:100%;color:var(--dsw-alias-state-error-primary);font-size:11px;line-height:16px}
      .liveopt-chart-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px}
      .liveopt-chart-panel{min-width:0}
      .liveopt-chart-name{font-size:11px;color:var(--dsw-alias-label-secondary);margin:0 0 3px 2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .liveopt-chart{display:block;width:100%;height:164px;border:1px solid var(--dsw-alias-border-l2);border-radius:4px;background:var(--dsw-alias-bg-base)}
      .liveopt-chart-line{fill:none;stroke-width:2;vector-effect:non-scaling-stroke}
      .liveopt-chart-band{stroke:none;opacity:.12}
      .liveopt-chart-mean{fill:none;stroke-width:1.9;opacity:1;vector-effect:non-scaling-stroke}
      .liveopt-chart-axis{stroke:var(--dsw-alias-border-l1);stroke-width:1;vector-effect:non-scaling-stroke}
      .liveopt-chart-text{fill:var(--dsw-alias-label-caption);font-size:9px}
      .liveopt-chart-pop{fill:var(--dsw-alias-label-caption);opacity:.48}
      .liveopt-chart-pareto{fill:#139b8e;stroke:var(--dsw-alias-bg-base);stroke-width:1;opacity:.95}
      .liveopt-legend{display:flex;flex-wrap:wrap;gap:10px;margin-top:5px;color:var(--dsw-alias-label-caption);font-size:11px}
      .liveopt-legend-item{display:inline-flex;align-items:center;gap:4px}
      .liveopt-swatch{width:9px;height:9px;border-radius:50%;background:var(--dsw-alias-label-caption);opacity:.55}
      .liveopt-swatch[data-kind=pareto]{background:#139b8e;opacity:1}
      .liveopt-upload-button{height:28px;display:inline-flex;align-items:center;gap:5px;border:0;border-radius:6px;padding:0 8px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font:inherit;white-space:nowrap}
      .liveopt-upload-button:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
      .liveopt-upload-button:disabled{cursor:default;opacity:.5}
      .liveopt-upload-button[data-state=error]{color:var(--dsw-alias-state-error-primary)}
      .liveopt-upload-glyph{font-size:17px;line-height:1;font-weight:400}
      .liveopt-brand-mark{display:block;object-fit:contain;flex:none}
      .liveopt-brand-name{display:inline-flex;align-items:center;height:24px;color:var(--dsw-alias-label-primary);font-size:18px;font-weight:650;line-height:24px;letter-spacing:0;white-space:nowrap}
      .liveopt-about-trigger{box-sizing:border-box;width:100%;height:36px;display:flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:8px;padding:0 10px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font:inherit}
      .liveopt-about-trigger:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
      .liveopt-about-trigger[data-wide=false]{width:36px;padding:0;border-radius:50%}
      .liveopt-about-icon{width:18px;height:18px;display:inline-flex;align-items:center;justify-content:center;border:1.5px solid currentColor;border-radius:50%;font-size:12px;font-weight:700;line-height:1;flex:none}
      .liveopt-about-overlay{position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(9,18,31,.42);backdrop-filter:blur(2px)}
      .liveopt-about-dialog{box-sizing:border-box;width:min(440px,100%);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:22px;background:var(--dsw-alias-bg-base);box-shadow:0 18px 60px rgba(9,18,31,.24);color:var(--dsw-alias-label-primary)}
      .liveopt-about-head{display:flex;align-items:center;gap:12px}
      .liveopt-about-heading{font-size:21px;font-weight:650;line-height:26px}
      .liveopt-about-subtitle{margin-top:1px;color:var(--dsw-alias-label-secondary);font-size:13px}
      .liveopt-about-close{margin-left:auto;width:30px;height:30px;border:0;border-radius:50%;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font-size:22px;line-height:30px}
      .liveopt-about-close:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
      .liveopt-about-copy{margin:17px 0 0;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:19px}
      .liveopt-about-meta{display:grid;grid-template-columns:auto 1fr;gap:7px 14px;margin:17px 0 0;padding-top:14px;border-top:1px solid var(--dsw-alias-border-l2);font-size:12px;line-height:18px}
      .liveopt-about-meta dt{color:var(--dsw-alias-label-caption)}
      .liveopt-about-meta dd{margin:0;color:var(--dsw-alias-label-primary)}
      .liveopt-about-link{color:#087d73;text-decoration:none}
      .liveopt-about-link:hover{text-decoration:underline}
      .liveopt-settings{box-sizing:border-box;max-width:720px;color:var(--dsw-alias-label-primary);display:flex;flex-direction:column;gap:18px}
      .liveopt-settings h2{margin:0;font-size:18px;line-height:26px;font-weight:600}
      .liveopt-settings-intro{margin:-8px 0 0;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px}
      .liveopt-settings-group{display:flex;flex-direction:column;gap:12px;padding:16px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-base)}
      .liveopt-settings-group h3{margin:0;font-size:14px;line-height:22px;font-weight:600}
      .liveopt-settings-field{display:grid;grid-template-columns:minmax(150px,200px) minmax(0,1fr);align-items:center;gap:12px}
      .liveopt-settings-label{color:var(--dsw-alias-label-secondary);font-size:13px}
      .liveopt-settings-input{box-sizing:border-box;width:100%;height:36px;border:1px solid var(--dsw-alias-border-l2);border-radius:6px;padding:0 10px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit}
      .liveopt-settings-input:focus{outline:2px solid rgba(19,155,142,.22);border-color:#139b8e}
      .liveopt-settings-readonly{color:var(--dsw-alias-label-secondary);font-size:13px;overflow-wrap:anywhere}
      .liveopt-settings-status{min-height:18px;color:var(--dsw-alias-label-secondary);font-size:12px}
      .liveopt-settings-status[data-state=error]{color:var(--dsw-alias-state-error-primary)}
      .liveopt-settings-actions{display:flex;justify-content:flex-end}
      .liveopt-primary-button,.liveopt-secondary-button{box-sizing:border-box;height:34px;border:0;border-radius:6px;padding:0 14px;font:inherit;cursor:pointer}
      .liveopt-primary-button{background:#087d73;color:white}
      .liveopt-primary-button:hover:not(:disabled){background:#066b63}
      .liveopt-secondary-button{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary)}
      .liveopt-primary-button:disabled,.liveopt-secondary-button:disabled{opacity:.5;cursor:default}
      .liveopt-solutions-view{box-sizing:border-box;height:100%;overflow:auto;padding:18px 24px 40px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary)}
      .liveopt-solutions-inner{width:min(1040px,100%);margin:0 auto}
      .liveopt-solutions-toolbar{display:flex;align-items:center;gap:10px;margin-bottom:16px}
      .liveopt-solutions-heading{font-size:18px;font-weight:600;white-space:nowrap}
      .liveopt-solutions-toolbar .liveopt-secondary-button{margin-left:auto}
      .liveopt-solutions-empty{padding:48px 16px;text-align:center;color:var(--dsw-alias-label-secondary)}
      .liveopt-session-meta{display:flex;flex-wrap:wrap;gap:8px 16px;margin:0 0 12px;color:var(--dsw-alias-label-secondary);font-size:12px}
      .liveopt-session-meta .lc-plan-title{flex:1 0 100%;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;font-size:14px;line-height:1.55;overflow-wrap:anywhere;color:var(--dsw-alias-label-primary)}
      .liveopt-turn-body .lc-picked:not(:empty){margin:4px 0 12px}
      .liveopt-turn{border:1px solid var(--dsw-alias-border-l2);border-radius:8px;margin:0 0 12px;background:var(--dsw-alias-bg-base);overflow:hidden}
      .liveopt-turn-summary{display:flex;align-items:center;gap:10px;min-height:46px;padding:0 14px;cursor:pointer;list-style:none;background:var(--dsw-alias-bg-layer-1)}
      .liveopt-turn-summary::-webkit-details-marker{display:none}
      .liveopt-turn-summary:before{content:'›';font-size:20px;color:var(--dsw-alias-label-secondary);transform:rotate(0deg);transition:transform .12s}
      .liveopt-turn[open]>.liveopt-turn-summary:before{transform:rotate(90deg)}
      .liveopt-turn-name{font-weight:600}
      .liveopt-turn-kind{color:var(--dsw-alias-label-secondary);font-size:12px}
      .liveopt-turn-summary-metric{margin-left:auto;color:var(--dsw-alias-label-secondary);font-size:12px;white-space:nowrap}
      .liveopt-turn-body{padding:14px}
      .liveopt-requirement{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--dsw-alias-label-primary);font-family:inherit;font-size:13px;line-height:20px}
      .liveopt-conclusion{margin:0;padding:10px 12px;border-left:3px solid #139b8e;background:rgba(19,155,142,.07);color:var(--dsw-alias-label-secondary);font-size:13px;line-height:19px}
      .liveopt-details{margin-top:8px;border-top:1px solid var(--dsw-alias-border-l2);padding-top:8px}
      .liveopt-details>summary{cursor:pointer;color:var(--dsw-alias-label-secondary);font-size:12px;font-weight:600}
      .liveopt-code{max-height:340px;overflow:auto;margin:8px 0 0;padding:10px;border:1px solid var(--dsw-alias-border-l2);border-radius:4px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);white-space:pre;tab-size:2;font:11px/17px var(--ds-font-family-code,monospace)}
      [data-liveopt-hidden=true]{display:none!important}
      html body [class*="_scrollBody"]:has(.liveopt-guide:not(.lc-picker-body)){justify-content:safe center!important}
      [class*=_heroWorkspaceRow]:has(.liveopt-guide:not(.lc-picker-body)){flex-wrap:wrap;row-gap:16px}
      [class*=_heroOptions]:has(.liveopt-guide:not(.lc-picker-body)){flex:1 0 100%;justify-content:center;order:5}
      .liveopt-guide{box-sizing:border-box;width:100%;margin:2px auto 0;display:flex;flex-direction:column;gap:12px;color:var(--dsw-alias-label-primary);text-align:left}
      .liveopt-guide-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap}
      .liveopt-guide-title{font-size:15px;font-weight:650;line-height:22px}
      .liveopt-guide-sub{color:var(--dsw-alias-label-caption);font-size:12px}
      .liveopt-guide-steps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
      .liveopt-guide-steps li{display:flex;flex-direction:column;gap:5px;padding:10px 10px 11px;border-radius:10px;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l2);min-width:0}
      .liveopt-guide-step-no{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:#139b8e;color:#fff!important;font-size:12px!important;font-weight:700;line-height:22px!important}
      .liveopt-guide-steps strong{font-size:12.5px;line-height:18px}
      .liveopt-guide-steps span{color:var(--dsw-alias-label-secondary);font-size:11.5px;line-height:17px}
      .liveopt-examples{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
      .liveopt-example{display:flex;flex-direction:column;gap:8px;padding:14px;border-radius:12px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);box-shadow:0 1px 2px rgba(9,18,31,.04),0 8px 22px -16px rgba(9,18,31,.25);transition:border-color .15s,box-shadow .15s,transform .15s}
      .liveopt-example:hover{border-color:#139b8e;box-shadow:0 1px 2px rgba(9,18,31,.05),0 12px 26px -16px rgba(19,155,142,.45);transform:translateY(-1px)}
      .liveopt-example-head{display:flex;align-items:center;gap:10px}
      .liveopt-example-icon{width:34px;height:34px;border-radius:9px;display:grid;place-items:center;font-size:18px;flex:none;color:#fff;background:linear-gradient(150deg,#39857d,#334b60)}
      .liveopt-example[data-kind=finance] .liveopt-example-icon{background:linear-gradient(150deg,#b28a4c,#334b60)}
      .liveopt-example-name{font-size:14px;font-weight:650;line-height:20px}
      .liveopt-example-tags{display:flex;gap:5px;flex-wrap:wrap;margin-top:1px}
      .liveopt-example-tag{font-size:10.5px;line-height:16px;padding:0 7px;border-radius:999px;background:rgba(19,155,142,.1);color:#087d73}
      .liveopt-example[data-kind=finance] .liveopt-example-tag{background:rgba(148,116,67,.12);color:#7a5c2e}
      .liveopt-example-desc{margin:0;color:var(--dsw-alias-label-secondary);font-size:12.5px;line-height:19px}
      .liveopt-example-facts{display:flex;flex-wrap:wrap;gap:6px 12px;color:var(--dsw-alias-label-caption);font-size:11.5px}
      .liveopt-example-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:auto}
      .liveopt-example-actions .liveopt-primary-button{height:32px;padding:0 12px;font-size:12.5px}
      .liveopt-example-actions .liveopt-secondary-button{height:32px;padding:0 10px;font-size:12px}
      .liveopt-example-status{font-size:11.5px;color:var(--dsw-alias-label-caption)}
      .liveopt-example-status[data-state=ready]{color:#087d73}
      .liveopt-example-status[data-state=error]{color:var(--dsw-alias-state-error-primary)}
      .liveopt-guide-note{margin:0;color:var(--dsw-alias-label-caption);font-size:11.5px;line-height:17px}
      .liveopt-example-menu{position:relative}
      .liveopt-example-popover{position:absolute;bottom:34px;left:0;z-index:20;width:260px;padding:6px;border-radius:10px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);box-shadow:0 18px 40px -12px rgba(9,18,31,.3)}
      .liveopt-example-popover button{display:block;width:100%;text-align:left;border:0;border-radius:7px;padding:7px 9px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12.5px;cursor:pointer}
      .liveopt-example-popover button:hover{background:var(--dsw-alias-interactive-bg-hover)}
      .liveopt-example-popover small{display:block;color:var(--dsw-alias-label-caption);font-size:11px}
      .liveopt-lang{box-sizing:border-box;flex:none;height:36px;display:flex;align-items:center;gap:6px;padding:0 4px 0 8px;color:var(--dsw-alias-label-secondary);font-size:13px}
      .liveopt-lang>svg{flex:none}
      .liveopt-lang+.liveopt-about-trigger,.liveopt-lang~*{min-width:0;white-space:nowrap}
      .liveopt-lang-seg{display:inline-flex;gap:2px;padding:2px;border-radius:999px;background:var(--dsw-alias-interactive-bg-hover)}
      .liveopt-lang-seg button{height:24px;min-width:40px;padding:0 9px;border:0;border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;font-weight:600;cursor:pointer}
      .liveopt-lang-seg button:hover{color:var(--dsw-alias-label-primary)}
      .liveopt-lang-seg button[aria-pressed=true]{background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);box-shadow:0 1px 3px rgba(9,18,31,.14)}
      .liveopt-lang-mini{width:36px;height:36px;border:0;border-radius:50%;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;font-weight:700;cursor:pointer}
      .liveopt-lang-mini:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
      @media(max-width:760px){.liveopt-guide-steps{grid-template-columns:repeat(2,minmax(0,1fr))}.liveopt-examples{grid-template-columns:1fr}}
      @media(max-width:620px){.liveopt-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}}
      @media(max-width:620px){.liveopt-settings-field{grid-template-columns:1fr;gap:5px}.liveopt-solutions-view{padding:12px}.liveopt-solutions-toolbar{align-items:stretch;flex-direction:column}.liveopt-turn-summary-metric{display:none}}
      @media(max-width:620px){[role=dialog]:has(.liveopt-settings){flex-direction:column}[role=dialog]:has(.liveopt-settings)>nav{width:100%;gap:8px;padding:14px 12px 0}[role=dialog]:has(.liveopt-settings)>nav>div:last-child{flex-direction:row}[role=dialog]:has(.liveopt-settings)>div{min-height:0}.liveopt-settings-group{padding:12px}.liveopt-settings h2{font-size:17px}}
      .maple-file,[contenteditable=true] [title$=".xlsx"],[contenteditable=true] [title$=".csv"]{display:inline-flex;align-items:center;vertical-align:middle;gap:5px;color:#07685b;background:#e6f5f0;border-radius:6px;padding:3px 8px;font-size:13px;line-height:20px;max-width:100%;overflow-wrap:anywhere}
      .maple-file svg{flex-shrink:0}
      .liveopt-guide-steps{margin-top:10px}
      .maple-help summary{cursor:pointer;font-size:13px;color:#4f6465;list-style:none;display:flex;align-items:center;gap:6px;width:fit-content}
      .maple-help summary::after{content:'+'}
      .maple-help[open] summary::after{content:'−'}
      .liveopt-example{padding:17px;border-radius:8px;box-shadow:none;gap:10px}
      .liveopt-example-icon,.liveopt-example[data-kind=finance] .liveopt-example-icon{color:#0c7369;background:#e4f4ef;border-radius:8px;width:38px;height:38px}
      .liveopt-example[data-kind=finance] .liveopt-example-icon{color:#8a5c1f;background:#fff1da}
      .liveopt-example-desc{font-size:13px;line-height:1.65;color:#405154}
      .liveopt-example-facts,.liveopt-guide-sub,.liveopt-guide-note{color:#5c7073}
      .liveopt-example-actions{justify-content:space-between}
      .liveopt-example-actions a{display:flex;align-items:center;gap:5px;color:#256961;text-decoration:none;font-size:12px}
      .liveopt-example-actions a:hover{text-decoration:underline}
      .liveopt-example-status{flex-basis:100%}
      .liveopt-example-tag{font-size:11px}
      .maple-decision{display:flex;align-items:center;flex-wrap:wrap;gap:12px;padding:12px 0}
      .maple-decision a{display:inline-flex;align-items:center;gap:7px;text-decoration:none;color:white;background:#08796d;padding:9px 14px;border-radius:6px;font-weight:600}
      .maple-decision a:hover{background:#055d56}
      .maple-decision div{display:grid;gap:4px;border-left:2px solid #91cbbf;padding:0 14px 0 10px}
      .maple-decision small{color:#516267;font-size:12px}
      .maple-decision strong{font-variant-numeric:tabular-nums;font-size:15px}
      .liveopt-solutions-inner{max-width:940px;padding-bottom:145px}
      .liveopt-turn-summary{background:#f5f9f8;padding:14px 18px}
      .liveopt-turn-body{padding:12px 18px 18px}
      .liveopt-turn-body .liveopt-metrics{display:flex;gap:12px 24px;padding:12px 0;flex-wrap:wrap}
      .liveopt-turn-body .liveopt-label{color:#55706b}
      .liveopt-turn-body .liveopt-chart{height:250px;max-height:35vh}
      .liveopt-chart-text{fill:#526b6a}
      .liveopt-legend{color:#4c6665}
      .liveopt-turn-body .liveopt-conclusion{margin-top:10px}
      .liveopt-downloads{align-items:center}
      .liveopt-downloads>.liveopt-details{margin:0;padding:0;border:none}
      .liveopt-downloads .liveopt-download{font-size:13px;min-height:32px;padding:0 10px;border-radius:6px}
      .liveopt-details>summary{color:#435c5b;font-size:13px}
      @media(prefers-reduced-motion:reduce){.liveopt-fill{transition:none}}
      html[data-maple-lock="1"] [data-slot="sidebar.workspaces"] button[aria-label="Add workspace"],html[data-maple-lock="1"] [data-slot="sidebar.workspaces"] button[aria-label="添加工作区"]{display:none}
      html[data-maple-lock="1"] [class*="_heroWorkspaceRow"]>button[aria-haspopup="menu"]:first-child{pointer-events:none;cursor:default}
      html[data-maple-lock="1"] [class*="_heroWorkspaceRow"]>button[aria-haspopup="menu"]:first-child>svg:last-child{display:none}
      html[data-maple-lock="1"] [class*="_viewOptionsMenu"] [class*="_viewport"]>:nth-child(-n+5){display:none}
    `
    if (typeof document !== 'undefined' && !document.querySelector('style[data-plugin-css="liveopt"]')) {
      const style = document.createElement('style')
      style.dataset.plugin = 'liveopt-dsh-bundle'
      style.dataset.pluginCss = 'liveopt'
      style.textContent = css + `
.lc-focus{width:min(1210px,94vw);max-width:none;max-height:94dvh;border-radius:10px;border:1px solid #d7e5e4;background:white;color:#19383e;padding:24px 32px;box-sizing:border-box;font:14px/1.6 system-ui,sans-serif;box-shadow:0 25px 90px #14292921;overflow-y:auto;margin:auto}
.lc-focus::backdrop{background:#14383959}
.lc-line{display:flex;align-items:center;gap:12px;flex-wrap:wrap;line-height:1.6;font-variant-numeric:tabular-nums}
.lc-line strong{font-size:16px}
.lc-line .lc-right{margin-left:auto}
.lc-symbol{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;cursor:pointer;color:#226761;background:white;border:1px solid #d6e5e4;border-radius:6px}
.lc-dialog-head{justify-content:space-between;padding-bottom:16px;border-bottom:1px solid #ddeae8;flex-wrap:nowrap}
.lc-dialog-head .lc-symbol{flex:none}
.lc-dialog-head strong{font-size:19px;min-width:0;overflow-wrap:anywhere;line-height:1.35}
@media(max-width:500px){.lc-dialog-head strong{font-size:16px}.lc-toolbar .lc-right{margin-left:0}}
.lc-toolbar{margin:16px 0 8px}
.lc-budget,.lc-toolbar button{font-size:13px;border:1px solid #cfdfdd;background:white;color:#274f4c;border-radius:6px;padding:6px 12px;line-height:20px;cursor:pointer}
.lc-toolbar button[aria-pressed=true],.lc-symbol:hover{color:#056f69;background:#e7f5f2;border-color:#b7d7d2}
.lc-toolbar .lc-run,.lc-run,.lc-run:hover{background:#05776d;color:white;border-color:transparent}
.lc-toolbar button:disabled{cursor:default;opacity:.72}
.lc-focus p,.lc-trial-foot{color:#526a6f;font-size:14px;margin:14px 0}
.lc-focus p[role=alert]{color:#ae3a20}
.lc-trial-foot{font-size:13px;margin:10px 0 0;padding-top:14px;border-top:1px solid #dee8e6}
.lc-plot{min-width:0;color:#22454b;margin:12px 0 4px;padding-top:12px;border-top:1px solid #e2edec}
.lc-panels,#lc-comparison.with-trace {
  --lc-edge:min(47cqw, clamp(344px, 51dvh, 510px));
  --lc-tile:calc((var(--lc-edge) - 12px) / 2);
  display:grid;
  grid-template-columns:var(--lc-edge) minmax(0,1fr);
  align-items:center;
  gap:clamp(10px,2cqw,24px);
  min-width:0;
  width:100%;
  max-width:1130px;
  margin:8px auto;
  font-variant-numeric:tabular-nums;
}
.lc-panels > canvas,#lc-comparison.with-trace #chart {
  display:block;aspect-ratio:1;width:100%;height:auto;min-width:0;cursor:crosshair;
}
.lc-traces,#lc-ranges:not([hidden]) {
  min-width:0;display:grid;gap:12px;
}
.lc-objective {
  display:grid;grid-template-columns:var(--lc-tile) minmax(0,1fr);
  align-items:center;min-width:0;gap:clamp(8px,1.55cqw,20px);
  --lc-series:#087568;
}
.lc-objective + .lc-objective {--lc-series:#3d63aa}
.lc-objective canvas {
  width:100%;height:auto;aspect-ratio:1;display:block;min-width:0;min-height:0;
}
.lc-traces .lc-objective canvas {cursor:crosshair}
.lc-readout {
  box-sizing:border-box;min-width:0;height:100%;border-left:1px solid #dfe9ea;
  padding:3px 0 3px clamp(10px,1.7cqw,24px);display:flex;flex-direction:column;
  justify-content:center;gap:6px;container-type:inline-size;
  font:12px/1.3 system-ui,sans-serif;font-variant-numeric:tabular-nums;
}
.lc-readout > .lc-obj-name {
  color:var(--lc-series);font-size:14px;font-weight:650;overflow:hidden;
  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere;line-height:1.23;margin:0 0 4px;
}
.lc-readout > .lc-stat {
  display:flex;align-items:center;justify-content:space-between;gap:5px;
  min-width:0;white-space:nowrap;color:#52686a;
}
.lc-stat > span:first-child {flex:none;min-width:0;overflow:hidden;text-overflow:ellipsis}
.lc-stat > .lc-value {
  color:#141b21;font-weight:650;font-size:21px;line-height:1.23;
  flex:1;min-width:0;overflow:hidden;text-align:right;
}
.lc-stat.lc-now > .lc-value {color:#cb2835}
.lc-stat.lc-origin-best {
  border-top:1px solid #e5eeee;padding-top:8px;margin-top:3px;
}
.lc-stat.lc-origin-best > .lc-value,.lc-stat.lc-best > .lc-value {
  font-size:14px;font-weight:600;color:#324550;
}
.lc-value > .lc-digit {display:block;position:relative}
.lc-digit[data-previous]::before {
  position:absolute;content:attr(data-previous);bottom:100%;right:0;
}
.lc-readout:lang(zh) .lc-stat > span:first-child {font-size:0}
.lc-readout:lang(zh) .lc-stat > span:first-child::after {content:attr(data-more);font-size:12px}
.lc-readout .lc-stat .lc-value[data-size=medium] {font-size:16px}
.lc-readout .lc-stat .lc-value[data-size=small] {font-size:13px}
@container (max-width:226px){
  .lc-readout:lang(zh) .lc-stat > span:first-child {font-size:12px}
  .lc-readout:lang(zh) .lc-stat > span:first-child::after{content:none}
  .lc-stat > .lc-value {font-size:17px}
  .lc-readout:lang(en) .lc-stat > span:first-child {font-size:0}
  .lc-readout:lang(en) .lc-stat > span:first-child::after {content:attr(data-short);font-size:11px}
  .lc-readout > .lc-obj-name {font-size:13px;margin-bottom:1px}
  .lc-stat.lc-origin-best > .lc-value,.lc-stat.lc-best > .lc-value {font-size:13px}
}
@container (max-width:171px){
  .lc-readout > .lc-stat {font-size:11px;gap:3px}
  .lc-stat > .lc-value {font-size:15px}
  .lc-stat.lc-origin-best > .lc-value,.lc-stat.lc-best > .lc-value {font-size:12px}
  .lc-readout > .lc-obj-name {font-size:12px}
  .lc-readout .lc-stat .lc-value[data-size=medium] {font-size:13px}
}
@container (max-width:152px){
  .lc-readout .lc-stat .lc-value[data-size=medium] {font-size:12px}
  .lc-readout .lc-stat .lc-value[data-size=small] {font-size:11px}
  .lc-readout:lang(en) .lc-stat > .lc-value {font-size:13px}
  .lc-readout:lang(en) .lc-stat > span:first-child::after{font-size:10px}
}
@container (max-width:665px) {
  .lc-panels,#lc-comparison.with-trace {
    --lc-edge:min(100cqw,366px);--lc-tile:min(46cqw,203px);
    grid-template-columns:minmax(0,1fr);gap:16px;
  }
  .lc-panels > canvas,#lc-comparison.with-trace #chart {width:var(--lc-edge);margin-inline:auto}
  .lc-readout {padding-left:8px;gap:3px}
}
@container (max-width:308px) {
  .lc-panels,#lc-comparison.with-trace {--lc-tile: min(100cqw,232px)}
  .lc-objective {grid-template-columns:minmax(0,1fr);justify-items:center}
  .lc-objective canvas {width:var(--lc-tile)}
  .lc-readout {padding:0;border:0;width:100%;max-width:280px}
}
.lc-legend{display:flex;gap:8px 14px;flex-wrap:wrap;font:12px/1.4 system-ui,sans-serif;color:#496769;margin:5px 0}
.lc-legend span{display:inline-flex;gap:5px;align-items:center}
.lc-legend span:before{content:'';width:14px;border-top:2px dashed #90a7ae}
.lc-legend span:nth-child(2):before{border:0;width:7px;height:7px;border-radius:50%;background:#7da4d1}
.lc-legend span:nth-child(3):before{border-top:solid #0a857d}
.lc-legend span:nth-child(4):before{border-top:3px solid #577c9e;box-shadow:0 0 0 3px #dae9f0}
.lc-legend span:nth-child(5):before{border-top:2px dashed #8852a7}.lc-legend span:nth-child(6):before{border:0;width:8px;height:8px;border-radius:50%;background:#e86c36}
.lc-qpres{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px;padding:16px 0}
.lc-qpres>div{background:#eff7f6;padding:12px;line-height:1.9;border-radius:6px}
.liveopt-example[data-kind=finance] .liveopt-example-actions{flex-wrap:wrap;gap:7px}
.lc-focus{padding:18px 24px}
.lc-focus .lc-toolbar{margin:9px 0}
.lc-focus p{margin:6px 0}
.lc-plot{container-type:inline-size}

.lc-values{font-size:13px;color:#536867;margin:8px 0}
.lc-values span{color:#a84821}
.lc-values b{color:#19383e}
.lc-plot input[type=range]{flex:1;min-width:75px;cursor:pointer;accent-color:#087a70;height:18px}
.lc-latest{background:none;border:0;color:#096c66;cursor:pointer;font-weight:600;font-size:13px}
.lc-tag{background:#e4f5f1;color:#09645c;padding:1px 7px;border-radius:4px;font-size:12px}
.lc-feature{gap:7px}
.lc-feature .liveopt-example-head{flex-wrap:wrap}
.lc-feature .liveopt-example-tags{display:none}
.lc-feature .lc-budget{margin-left:auto}
.lc-feature .liveopt-example-actions a{margin-right:auto}
.lc-feature .liveopt-example-actions{gap:10px;flex-wrap:wrap}
.lc-trial{display:inline-flex;align-items:center;gap:6px;background:#fff;color:#08665f;border:1px solid #b1ceca;padding:5px 10px;border-radius:6px;cursor:pointer;font-size:13px}
.liveopt-example-popover{max-height:min(430px,62vh);overflow:auto}
.liveopt-guide .liveopt-example:not(.lc-feature) .liveopt-example-facts{display:none}
.liveopt-guide .liveopt-example:not(.lc-feature){padding:12px 16px;gap:6px}
.liveopt-guide .liveopt-example{border-radius:8px}
.liveopt-example[data-kind=dispatch] .liveopt-example-icon{background:#e5effe;color:#315e9c!important}
.liveopt-example[data-kind=dispatch] .liveopt-example-tag{background:#ebf2fd;color:#325782}
.liveopt-guide-head{align-items:center}
.lc-focus.lc-picker{width:min(986px,96vw);max-height:92dvh;border-radius:8px}
.lc-picker .lc-dialog-head{padding-bottom:10px}
.lc-picker .liveopt-guide{margin-top:12px;white-space:normal;line-height:1.5;color:#19383e}
.lc-picker .liveopt-example{min-width:0;background:white;border:1px solid #d9e4e4}
.lc-picker .liveopt-example-name{font-size:15px}
.lc-picker .liveopt-example-tags{margin-top:3px}
.lc-picker .liveopt-example-desc{margin:3px 0}
.lc-picker .liveopt-example-actions{flex-wrap:wrap;margin-top:auto}
.lc-picker .liveopt-example-actions button{white-space:nowrap}
.lc-picker-update{padding:5px 8px;border:0;border-radius:6px;background:#f1f6f5;color:#226760;cursor:pointer;font-size:13px}
.lc-picker-update:hover{background:#e3f0ed}
.lc-picker .liveopt-guide-note{font-size:12px;color:#5c7073;margin:0}
.lc-picker .liveopt-example-status{flex-basis:100%;font-size:12px}
.lc-picker .lc-switch{flex-shrink:0}
@media(max-width:560px){.lc-picker .liveopt-guide-head{gap:4px}.lc-picker .liveopt-guide-title{font-size:13px}.lc-picker .lc-switch button{padding-inline:6px}}
.liveopt-example[data-kind=coffee] .liveopt-example-icon{color:#9e4727;background:#fceddf}
.liveopt-example[data-kind=coffee] .liveopt-example-tag{color:#92401e;background:#fef1e7}
.liveopt-example[data-kind=hall] .liveopt-example-icon{color:#305997;background:#e8f0ff}
.liveopt-example[data-kind=hall] .liveopt-example-tag{color:#345991;background:#edf3fe}
.liveopt-guide .lc-feature .liveopt-example-facts{display:none}
.liveopt-guide .liveopt-example-actions{gap:6px}
.liveopt-guide .liveopt-example-actions a{margin-right:auto}
.liveopt-guide .liveopt-example-actions .lc-trial{padding:5px 8px}
@media(max-width:560px){
 .liveopt-guide .liveopt-guide-sub,.liveopt-guide .liveopt-example-tags{display:none}
 .liveopt-guide .liveopt-example,.liveopt-guide .liveopt-example:not(.lc-feature){padding:12px;gap:6px}
 .liveopt-guide .liveopt-example-actions{row-gap:10px}
 .liveopt-guide .liveopt-example-actions .liveopt-primary-button{padding-inline:9px}
}
.lc-dispatch .lc-toolbar{color:#4e696b;font-size:13px}
.lc-dispatch .lc-toolbar b{color:#245150}
.lc-dispatch .lc-plot{padding-top:8px;margin-top:6px}
.lc-dispatch .lc-trial-foot{margin-top:9px;padding-top:10px;font-size:12px}
.lc-dispatch .lc-result-key{gap:8px;margin-top:8px;color:#537072;font-size:12px}
.lc-plot[data-focus=true] .lc-legend span:first-child,.lc-plot[data-scale=front] .lc-legend span:nth-child(2){display:none}
.lc-switch{display:inline-flex;align-items:center;border:1px solid #dce5e4;border-radius:6px;overflow:hidden}
.lc-switch button{border:0;background:white;padding:4px 10px;font:500 12px/1.5 system-ui,sans-serif;cursor:pointer;color:#516469}
.lc-switch button[aria-pressed=true]{background:#e1f3ee;color:#085c54;font-weight:650}
.lc-switch button:focus-visible{outline:2px solid #07675e;outline-offset:-2px}
.lc-switch button:hover,.lc-exact-choices button:hover{background:#f1f8f6}
.lc-impact{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:24px;row-gap:8px;margin:10px 0 12px;font-variant-numeric:tabular-nums}
.lc-impact-title{color:#466564;font-size:12px}
.lc-impact-numbers{display:flex;align-items:center;gap:8px;flex-wrap:wrap;color:#587376}
.lc-impact-numbers b{font-size:20px;line-height:1.4;color:#183b3e}
.lc-impact-numbers small{color:#9b4c24;font-weight:600;font-size:13px;margin-left:4px}
.lc-impact-numbers small[data-better=true]{color:#047661}
.lc-exact-front{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);align-items:center;gap:5%;border-top:1px solid #d9e6e6;padding:18px 0 10px}
.lc-exact-front>div{min-width:0}
.lc-exact-front canvas{display:block;width:min(100%,52dvh);aspect-ratio:1/1;margin:12px auto;cursor:crosshair}
.lc-exact-front input[type=range]{flex:1;min-width:80px;accent-color:#087a70}
.lc-exact-choices{font-variant-numeric:tabular-nums}
.lc-exact-choices button{display:grid;grid-template-columns:1fr 1.1fr 1.45fr;gap:6px;align-items:center;width:100%;text-align:right;color:#355452;
  background:#fff;border:1px solid #d7e4e2;border-radius:6px;margin:9px 0;padding:12px;font-size:13px;cursor:pointer}
.lc-exact-choices button b{text-align:left}
.lc-exact-choices button[aria-pressed=true]{border-color:#25887b;background:#edf8f6;color:#095f59}
.lc-exact-choices .lc-impact{grid-template-columns:1fr;gap:12px}
.lc-exact-choices p{margin-top:20px;padding-top:15px;border-top:1px solid #d9e6e6}
@media(max-width:860px){
 .lc-exact-front,.lc-impact{grid-template-columns:1fr;gap:14px}
 .lc-exact-front canvas{max-width:424px}
 .lc-exact-choices button{padding:9px 6px;font-size:12px}
 .lc-impact-numbers b{font-size:18px}
}
.liveopt-card:has(.lc-plot){padding:15px;margin:12px 0}
@media(max-width:760px){.lc-focus{padding:16px}.lc-line{gap:8px}}

`
      document.head.appendChild(style)
    }


    const ZH = {
      "Generating the TSS Workbench from the public request and data.": "正在根据需求和数据生成 TSS 工作台。",
      "Searching the generated Workbench.": "正在搜索已生成的工作台。",
      "Persisting the accepted LiveOpt state.": "正在保存已接受的优化状态。",
      "Validating the edited Workbench slots against the accepted public state.": "正在根据已接受的数据验证工作台修改。",
      "Running the validated Workbench on the accepted public state.": "正在使用当前数据运行已验证的工作台。",
      "Searching the manually repaired Workbench.": "正在搜索手动修复的工作台。",
      "Grounding the update against accepted state before selecting restart and reuse.": "正在结合当前状态解析更新，并选择重启与复用策略。",
      "Searching the updated Workbench with the selected restart state.": "正在按选定的重启策略搜索更新后的工作台。",
      "Persisting the accepted updated state.": "正在保存已接受的更新状态。",
      "Solving the generated LP/MILP model with the exact-solver backend.": "正在使用精确求解器求解 LP/MILP 模型。",
      "Running typed Pareto evolutionary search.": "正在运行类型化帕累托进化搜索。",
      "Running typed scalar evolutionary search.": "正在运行类型化单目标进化搜索。",
      "Full restart selected: no previous solutions are reused; search starts from a fresh population.": "已选择全量重启：不复用历史解，从新种群开始搜索。",
      "Warm restart selected: reusing and repairing {count} previous solutions, then filling fresh seeds.": "已选择热启动：复用并修复 {count} 个历史解，其余位置使用新解。",
      "Population transfer selected: directly reusing {count} compatible previous solutions.": "已选择种群迁移：直接复用 {count} 个兼容的历史解。",
      "Uploading {count}": "正在上传 {count} 个文件",
      "Documents {count}": "文档 {count}",
      "Final population ({count})": "最终种群（{count}）",
      "Pareto set ({count})": "帕累托解集（{count}）",
      "Turn {turn} · {count} accepted solutions": "第 {turn} 轮 · {count} 个归档方案",
      "{count} accepted solutions · {generations} iterations": "{count} 个归档方案 · {generations} 次迭代",
      "{count} accepted optimization turns": "共 {count} 轮规划",
      "First plan": "初次规划",
      "Update {turn}": "调整 {turn}",
      "Table details": "查看原表字段",
      "Source files": "数据文件",
      "More files": "更多文件",
      "Solution CSV": "方案表 CSV",
      "All files ZIP": "全部文件 ZIP",
      "Iteration CSV": "迭代记录 CSV",
      "{count} population · {generations} iterations": "种群 {count} · 迭代上限 {generations}",
      "Updated {time}": "更新于 {time}",
      "Configured ({key})": "已配置（{key}）",
      "Solutions": "方案",
      "Refresh": "刷新",
      "lanchou": "澜筹",
      "lanchou · General-purpose operations research agent": "澜筹·通用运筹智能体",
      "General-purpose operations research agent": "通用运筹智能体",
      "About lanchou": "关于澜筹",
      "Close About dialog": "关闭关于窗口",
      "lanchou Settings": "澜筹设置",
      "Language": "语言",
      "Application": "应用",
      "Algorithm": "优化算法",
      "This account uses its own DeepSeek API key. Open More → Settings → lanchou Settings to add it before your first task.": "此账号使用你自己的 DeepSeek API 密钥。开始第一个任务前，请在「更多 → 设置 → 澜筹设置」中填写。",
      "Get a key": "获取密钥",
      "Dismiss": "关闭",
      "Host": "宿主",
      "Attribution": "致谢",
      "Memory-Augmented Planning with Language and Evolution": "融合语言、进化与记忆的优化规划",
      "Built on the MIT-licensed DeepSeek Harness": "基于 MIT 许可的 DeepSeek Harness",
      "lanchou turns public problem descriptions and data into exact or evolutionary optimization workflows, then adapts accepted state and search archives across natural-language updates.": "澜筹基于 MAPLE 算法，将需求和数据转化为优化任务，并根据后续需求更新方案。",
      "Queued": "排队中",
      "Starting": "正在启动",
      "Building TSS Workbench": "正在把需求和约束转成优化模型",
      "Preparing solver": "正在准备求解器",
      "Applying public update": "正在应用需求更新",
      "Restart and reuse selected": "已选择重启与复用策略",
      "Evolutionary search": "正在搜索并比较可行方案",
      "Saving accepted state": "正在保存本轮方案",
      "Validating edited Workbench": "正在校验更新后的模型",
      "Completed": "已完成",
      "Failed": "失败",
      "Interrupted": "已中断",
      "Cancelled": "已取消",
      "lanchou job": "澜筹任务",
      "lanchou result": "澜筹结果",
      "lanchou progress": "澜筹进度",
      "Full": "全量重启",
      "Warm": "热启动",
      "Transfer": "种群迁移",
      "Restart": "重启策略",
      "Reused solutions": "复用解数量",
      "History share": "历史解占比",
      "Fresh share": "新解占比",
      "Generation": "迭代",
      "Feasible": "可行解",
      "Archive": "解集",
      "Population": "种群",
      "Submitted": "已提交",
      "Submitting": "正在提交",
      "lanchou data": "澜筹数据",
      "Prepared": "已准备",
      "Preparing public tables": "正在准备数据表",
      "Tables": "数据表",
      "Rows": "行数",
      "Columns": "列数",
      "Documents": "文档",
      "Data ID": "数据编号",
      "Table": "数据表",
      "Public ID": "公开编号",
      "Document": "文档",
      "Characters": "字符数",
      "Status": "状态",
      "Truncated to context limit": "已按上下文长度截断",
      "Complete": "完整",
      "Upload failed": "上传失败",
      "Attach public documents or data to this optimization request": "为本次优化附加文档或数据",

      "Solid: mean": "实线：种群均值",
      "Dashed: generation best": "虚线：当代最佳",
      "Band: population range": "色带：种群范围",
      "Plot shows objectives 1 and 2; all objectives are exported.": "图中展示目标 1 和 2，导出文件包含全部目标。",
      "Loading accepted result...": "正在加载结果…",
      "lanchou output": "澜筹输出",
      "Objective evolution": "各目标迭代曲线",
      "Final population and Pareto set": "最终种群与帕累托解集",
      "Solution set": "归档方案",
      "Saving settings...": "正在保存设置…",
      "Settings saved. New optimization jobs use these values.": "设置已保存。",
      "lanchou uses one application mode, the DeepSeek Flash model, and a fixed light appearance.": "澜筹",
      "API": "API",
      "DeepSeek API key": "DeepSeek API 密钥",
      "Enter API key": "输入 API 密钥",
      "Provider and model": "提供商与模型",
      "API endpoint": "API 地址",
      "Optimization": "优化",
      "Iterations per run": "每次运行的迭代上限",
      "Saving...": "正在保存…",
      "Save": "保存",
      "Default: 1,200 generations. Range: 1–5,000. Change the population and limit on the strategy card.": "默认 1,200 代，可设置 1 至 5,000 代。可在求解策略确认时调整种群和代数。",
      "Full restart": "全量重启",
      "Warm restart": "热启动",
      "Population transfer": "种群迁移",
      "Initial search": "初始搜索",
      "Initialization": "初始化",
      "Initial requirement": "初始需求",
      "Natural-language update": "自然语言更新",
      "Requirement text was not retained for this legacy turn.": "该历史轮次未保留需求文本。",
      "Yes": "是",
      "No": "否",
      "Final population": "最终种群",
      "Iterations": "迭代次数",
      "History reused": "历史解复用比例",
      "Result and conclusion": "结果与结论",
      "Accepted solutions": "归档方案",
      "TSS Workbench and accepted history": "TSS 工作台与历史状态",
      "Segment": "片段",
      "Encoding": "编码",
      "Length": "长度",
      "Domain size": "取值域大小",
      "This turn reused the accepted TSS structure.": "本轮复用了已接受的 TSS 结构。",
      "Public data patch": "数据更新",
      "Patch and validation summary": "补丁与验证摘要",
      "Representative solution": "代表性方案",
      "Loading optimization history...": "正在加载优化历史…",
      "This conversation has no lanchou solution history yet.": "当前会话暂无澜筹优化记录。",
      "Attach optimization documents": "添加优化文档",
      "Interface and agent replies": "界面与智能体回复",
      "Downloading...": "正在下载…",

      "Switch language": "切换语言",
      "How to use": "使用指南",
      "Draft changed. Example not inserted.": "已保留你刚才的修改，示例未覆盖草稿。",
      "Draft changed. Attach the files again.": "草稿已更改，请重新添加附件。",
      "Up to 12 files per message": "每条消息最多可添加 12 份文档",
      "Example workbook": "示例表格",
      "Preview range": "预览范围",
      "Search details": "求解过程与数据",
      "Five steps to an optimized plan · no modelling or coding needed": "五步完成一次优化 · 不需要建模或编程经验",
      "Pick an example or upload data": "选择示例或上传数据",
      "Click an example below to fill it in, or use “+ Document” at the bottom left of the input box to upload your own Excel/CSV.": "点下方示例一键填入；也可用输入框左下角「＋ 文档」上传自己的 Excel/CSV。",
      "Describe the need in plain words": "用大白话说需求",
      "Say what to decide, what should improve and which rules must hold. No formulas needed.": "写清要决定什么、希望什么更好、哪些规则不能违反，不用写公式。",
      "Confirm, then solve": "确认后开始求解",
      "lanchou first confirms the data and the model, then calls the solver for a set of plans to choose from.": "澜筹先确认数据和建模方式，再调用求解器给出一组可选方案。",
      "Compare and pick a plan": "比较并挑选方案",
      "Click points on the Pareto chart in the Solutions view, check the details, and download CSV/JSON.": "在「方案」视图的帕累托图上点选，查看明细，下载 CSV/JSON。",
      "Requirements changed? Just say so": "需求变了直接说",
      "Describe the change in the same conversation; earlier solutions are reused for a fast update, and old and new plans are both kept.": "在同一对话里说明变化，自动复用历史解快速更新，新旧方案都保留。",
      "Try an example": "一键体验示例",
      "Fills in the request and uploads the sample data; review it, then send.": "自动填入需求并上传示例数据，确认后发送即可",
      "Fill in example": "一键填入示例",
      "After the first plans arrive, click “Examples” next to the input box to fill in the matching update and see dynamic re-planning. All examples use simulated business data; the finance example is not investment advice.": "首轮方案出来后，可点输入框旁的「示例」填入对应的更新需求，体验动态更新。示例均为模拟业务数据，金融示例不构成投资建议。",
      "Update filled in; review it, then send": "已填入更新需求，确认后发送",
      "Uploading sample data...": "正在上传示例数据…",
      "Request filled in and data uploaded; press Enter to send": "附件已就绪，确认需求后发送",
      "Sample upload failed; the data was filled in as text instead": "示例文件上传失败，已改为口述数据填入",
      "Workbook upload failed. Retry or attach the example workbook.": "表格上传失败，请重试，或下载示例表格后手动上传。",
      "Examples": "示例",
      "Fill in an example request or update": "填入示例需求或更新需求",
      "{name} · initial request": "{name} · 初始需求",
      "Upload sample data and fill in the request": "上传示例数据并填入需求",
      "{name} · update": "{name} · 更新需求",
      "Send after the first plans to see dynamic updates": "在首轮方案之后发送，体验动态更新"
}
    let localeService
    function t(key, values = {}) {
      const template = localeService?.getSnapshot().active === 'zh' ? ZH[key] || key : key
      return template.replace(/\{(\w+)\}/g, (match, name) => String(values[name] ?? match))
    }
    function localized(Component) {
      return function LocalizedComponent(props) {
        React.useSyncExternalStore(
          (listener) => localeService.subscribe(listener),
          () => localeService.getSnapshot(),
        )
        return React.createElement(Component, props)
      }
    }

    const LIVEOPT_APP_VERSION = '0.2.6'
    const LIVEOPT_HOST_VERSION = '0.2.1-rc.2'

    function liveOptAssetUrl(filename) {
      return `/liveopt-api/brand/${filename}`
    }

    function liveOptApiEndpoints(path) {
      const normalized = String(path || '').startsWith('/') ? String(path) : `/${path}`
      return [`/liveopt-api${normalized}`]
    }

    async function liveOptApi(path, options = {}) {
      let lastError = null
      for (const endpoint of liveOptApiEndpoints(path)) {
        try {
          const response = await fetch(endpoint, {
            cache: 'no-store',
            credentials: 'same-origin',
            ...options,
          })
          const payload = await response.json().catch(() => null)
          if (!response.ok) throw Object.assign(new Error(payload?.error || `lanchou request failed (${response.status})`),{status:response.status})
          if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
            throw new Error('lanchou endpoint did not return a JSON object')
          }
          return payload
        } catch (error) {
          lastError = error
        }
      }
      throw lastError || new Error('lanchou application service is unavailable')
    }

    function liveOptDownloadEndpoints(url) {
      const value = String(url || '').trim()
      if (!value) return []
      if (/^(?:https?:|blob:)/i.test(value)) return [value]
      const apiPath = value.startsWith('/liveopt-api/')
        ? value.slice('/liveopt-api'.length)
        : value
      return liveOptApiEndpoints(apiPath)
    }

    async function downloadLiveOptArtifact(item) {
      let lastError = null
      for (const endpoint of liveOptDownloadEndpoints(item?.url)) {
        try {
          const response = await fetch(endpoint, {
            cache: 'no-store',
            credentials: 'same-origin',
          })
          if (!response.ok) throw new Error(`Download failed (${response.status})`)
          const blob = await response.blob()
          const objectUrl = URL.createObjectURL(blob)
          const anchor = document.createElement('a')
          anchor.href = objectUrl
          anchor.download = String(item?.name || 'liveopt-artifact')
          anchor.style.display = 'none'
          document.body.appendChild(anchor)
          anchor.click()
          anchor.remove()
          window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
          return
        } catch (error) {
          lastError = error
        }
      }
      throw lastError || new Error('Artifact download is unavailable')
    }

    function workspaceDownloadName(path) {
      const parts = String(path || '').split(/[\\/]/).filter(Boolean)
      return parts[parts.length - 1] || 'liveopt-artifact'
    }

    async function downloadWorkspaceArtifact(path) {
      const value = String(path || '').trim()
      if (!value || value === '.') throw new Error('A file path is required')
      await downloadLiveOptArtifact({
        name: workspaceDownloadName(value),
        url: `/liveopt-api/workspace-files/${encodeURIComponent(value)}`,
      })
    }

    function installRemoteDeliverableDownloads() {
      if (typeof document === 'undefined' || typeof window === 'undefined') return undefined
      const host = String(window.location.hostname || '').toLowerCase()
      if (host === 'localhost' || host === '127.0.0.1' || host === '::1') return undefined
      const onClick = (event) => {
        const origin = event.target
        const button = origin instanceof Element
          ? origin.closest('[data-produced-files-row] button[title]')
          : null
        if (!(button instanceof HTMLButtonElement)) return
        const path = String(button.getAttribute('title') || '').trim()
        if (!path || path === '.') return
        event.preventDefault()
        event.stopPropagation()
        event.stopImmediatePropagation()
        const original = button.textContent
        button.disabled = true
        button.textContent = `Downloading ${workspaceDownloadName(path)}...`
        downloadWorkspaceArtifact(path).catch((reason) => {
          window.alert(reason instanceof Error ? reason.message : String(reason))
        }).finally(() => {
          button.disabled = false
          button.textContent = original
        })
      }
      document.addEventListener('click', onClick, true)
      return () => document.removeEventListener('click', onClick, true)
    }

    function DownloadLinks({ items, direct }) {
      const [active, setActive] = React.useState('')
      const [error, setError] = React.useState('')
      const downloads = Array.isArray(items) ? items.filter(item => !direct || item.name !== 'iteration_history.csv') : []
      if (!downloads.length) return null
      async function start(item) {
        setActive(item.url || item.name)
        setError('')
        try {
          await downloadLiveOptArtifact(item)
        } catch (reason) {
          setError(reason instanceof Error ? reason.message : String(reason))
        } finally {
          setActive('')
        }
      }
      const labels = {
        [downloads.some(item => item.name === 'solutions_localized.csv') ? 'solutions_localized.csv' : 'solutions.csv']: 'Solution CSV',
        'liveopt_results.zip': 'All files ZIP', 'iteration_history.csv': 'Iteration CSV',
      }
      const main = downloads.filter(item => Object.hasOwn(labels, item.name))
      const other = downloads.filter(item => !main.includes(item))
      const button = (item) => {
          const pending = active === (item.url || item.name)
          return React.createElement('button', {
            type: 'button',
            className: 'liveopt-download',
            title: item.name,
            key: item.url || item.name,
            disabled: Boolean(active),
            onClick: (event) => {
              event.preventDefault()
              event.stopPropagation()
              start(item)
            },
          }, pending ? t('Downloading...') : main.includes(item) ? t(labels[item.name]) : item.name)
      }
      return React.createElement('div', { className: 'liveopt-downloads' },
        main.sort((a,b) => Object.keys(labels).indexOf(a.name) - Object.keys(labels).indexOf(b.name)).map(button),
        other.length ? React.createElement('details', { className: 'liveopt-details' },
          React.createElement('summary', null, t('More files')),
          React.createElement('div', { className: 'liveopt-downloads' }, other.map(button))) : null,
        error ? React.createElement('div', { className: 'liveopt-download-error', role: 'alert' }, error) : null,
      )
    }

    const LIVEOPT_CONVERSATION_SESSION_PREFIX = 'liveopt:conversation-session:'
    const LIVEOPT_CONVERSATION_SESSION_EVENT = 'liveopt:conversation-session'

    function conversationSessionKey(conversationSessionId) {
      return `${LIVEOPT_CONVERSATION_SESSION_PREFIX}${encodeURIComponent(String(conversationSessionId || ''))}`
    }

    function readConversationLiveOptSession(conversationSessionId) {
      if (typeof window === 'undefined' || !conversationSessionId) return ''
      try {
        const stored = window.localStorage.getItem(conversationSessionKey(conversationSessionId))
        if (!stored) return ''
        const payload = JSON.parse(stored)
        return typeof payload?.liveopt_session_id === 'string' ? payload.liveopt_session_id : ''
      } catch {
        return ''
      }
    }

    function rememberConversationLiveOptSession(conversationSessionId, liveoptSessionId) {
      if (typeof window === 'undefined' || !conversationSessionId || !liveoptSessionId) return
      const current = readConversationLiveOptSession(conversationSessionId)
      if (current === liveoptSessionId) return
      const detail = {
        conversation_session_id: String(conversationSessionId),
        liveopt_session_id: String(liveoptSessionId),
        updated_at: Date.now(),
      }
      try{window.localStorage.setItem(conversationSessionKey(conversationSessionId), JSON.stringify(detail))}catch{}
      window.dispatchEvent(new CustomEvent(LIVEOPT_CONVERSATION_SESSION_EVENT, { detail }))
    }

    function useConversationLiveOptBinding(conversationSessionId, liveoptSessionId) {
      React.useEffect(() => {
        rememberConversationLiveOptSession(conversationSessionId, liveoptSessionId)
      }, [conversationSessionId, liveoptSessionId])
    }

    function liveOptSessionFromToolBlock(block) {
      if (!block) return ''
      const name = 'kind' in block ? block.call?.name : block.name
      if (String(name || '').startsWith('mcp__liveopt__')) {
        const payload = 'kind' in block ? jsonResult(block) : null
        if(payload?.status&&payload.status!=='succeeded')return ''
        if(block.isError||(!payload&&/_(?:start|update|override_slots|wait)$/.test(name)))return ''
        const args = callArgs(block)
        const candidate = payload?.session_id || payload?.job?.session_id || args.session_id
        if (candidate) return String(candidate)
      }
      const children = Array.isArray(block.subCalls) ? block.subCalls : []
      for (let index = children.length - 1; index >= 0; index -= 1) {
        const candidate = liveOptSessionFromToolBlock(children[index])
        if (candidate) return candidate
      }
      return ''
    }

    function inferConversationLiveOptSession(nodes, runningCalls) {
      const blocks = [...(nodes || []).filter((node) => node?.kind === 'tool-result'), ...(runningCalls || [])]
      blocks.sort((left, right) => Number(left.seq || left.time || 0) - Number(right.seq || right.time || 0))
      for (let index = blocks.length - 1; index >= 0; index -= 1) {
        const candidate = liveOptSessionFromToolBlock(blocks[index])
        if (candidate) return candidate
      }
      return ''
    }

    function installDocumentBrand() {
      if (typeof document === 'undefined') return () => {}
      const enforceTitle = () => {
        const current = document.title.trim()
        const branded = current
          ? current.replace(/(?:DeepSeek Harness|LiveOpt Harness|MAPLE Harness|lanchou(?: · General-purpose operations research agent)?|澜筹(?:·通用运筹智能体)?)$/u, t('lanchou · General-purpose operations research agent'))
          : t('lanchou · General-purpose operations research agent')
        if (document.title !== branded) document.title = branded
      }
      enforceTitle()
      document.querySelectorAll('link[rel~="icon"],link[rel="shortcut icon"]').forEach((icon) => icon.remove())
      const icon = document.createElement('link')
      icon.rel = 'icon'
      icon.type = 'image/png'
      icon.sizes = '64x64'
      icon.dataset.liveoptBrand = 'icon'
      icon.href = `${liveOptAssetUrl('lanchou-logo.png')}?brand=lanchou-v2`
      document.head.appendChild(icon)
      const observer = new MutationObserver(enforceTitle)
      observer.observe(document.head, { childList: true, characterData: true, subtree: true })
      const unsubscribe = localeService.subscribe(enforceTitle)
      return () => { observer.disconnect(); unsubscribe() }
    }

    function installFixedApplicationSurface() {
      if (typeof document === 'undefined') return () => {}
      let scheduled = false
      const brandedNodes = new WeakSet()
      const synchronize = () => {
        scheduled = false
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const text = node.nodeValue?.trim()
          if (text === 'Into the Unknown' || text === '探索未至之境' || brandedNodes.has(node)) {
            brandedNodes.add(node)
            if (text !== t('lanchou')) node.nodeValue = t('lanchou')
          }
          if (text === 'Preview' || text === '预览版') {
            const badge = node.parentElement
            if (badge) badge.dataset.liveoptHidden = 'true'
          }
        }
        const appearanceLabels = new Set(['Light', 'Dark', 'System', '浅色', '深色', '跟随系统'])
        for (const button of document.querySelectorAll('button[aria-pressed]')) {
          if (!appearanceLabels.has(button.textContent?.trim())) continue
          const row = button.parentElement?.parentElement
          const labels = Array.from(row?.querySelectorAll('button[aria-pressed]') || []).map((item) => item.textContent?.trim())
          if (labels.length === 3 && labels.every((label) => appearanceLabels.has(label))) row.dataset.liveoptHidden = 'true'
        }
      }
      const requestSync = () => {
        if (scheduled) return
        scheduled = true
        window.requestAnimationFrame(synchronize)
      }
      const observer = new MutationObserver(requestSync)
      observer.observe(document.body, { childList: true, subtree: true })
      const unsubscribe = localeService.subscribe(requestSync)
      requestSync()
      return () => { observer.disconnect(); unsubscribe() }
    }

    function LiveOptBrandMark({ size = 24, className = '' }) {
      return React.createElement('img', {
        className: `liveopt-brand-mark ${className}`.trim(),
        src: liveOptAssetUrl('lanchou-logo.png'),
        width: size,
        height: size,
        alt: '',
        draggable: false,
      })
    }

    function LiveOptBrandName() {
      return React.createElement('span', { className: 'liveopt-brand-name' }, t('lanchou'))
    }

    function LiveOptAbout({ wide }) {
      const [open, setOpen] = React.useState(false)
      React.useEffect(() => {
        if (!open) return undefined
        function onKeyDown(event) { if (event.key === 'Escape') setOpen(false) }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
      }, [open])
      return React.createElement(React.Fragment, null,
        React.createElement('button', {
          type: 'button',
          className: 'liveopt-about-trigger',
          'data-wide': String(Boolean(wide)),
          'aria-label': t('About lanchou'),
          title: t('About lanchou'),
          onClick: () => setOpen(true),
        },
        React.createElement('span', { className: 'liveopt-about-icon', 'aria-hidden': true }, 'i'),
        wide ? React.createElement('span', null, t('About lanchou')) : null),
        open ? React.createElement('div', {
          className: 'liveopt-about-overlay',
          role: 'presentation',
          onMouseDown: (event) => { if (event.target === event.currentTarget) setOpen(false) },
        }, React.createElement('section', {
          className: 'liveopt-about-dialog',
          role: 'dialog',
          'aria-modal': true,
          'aria-labelledby': 'liveopt-about-title',
        },
        React.createElement('div', { className: 'liveopt-about-head' },
          React.createElement(LiveOptBrandMark, { size: 48 }),
          React.createElement('div', null,
            React.createElement('div', { id: 'liveopt-about-title', className: 'liveopt-about-heading' }, t('lanchou')),
            React.createElement('div', { className: 'liveopt-about-subtitle' }, t('General-purpose operations research agent'))),
          React.createElement('button', {
            type: 'button',
            className: 'liveopt-about-close',
            'aria-label': t('Close About dialog'),
            onClick: () => setOpen(false),
          }, '\u00d7')),
        React.createElement('p', { className: 'liveopt-about-copy' },
          t('lanchou turns public problem descriptions and data into exact or evolutionary optimization workflows, then adapts accepted state and search archives across natural-language updates.')),
        React.createElement('dl', { className: 'liveopt-about-meta' },
          React.createElement('dt', null, t('Application')), React.createElement('dd', null, `${t('lanchou')} ${LIVEOPT_APP_VERSION}`),
          React.createElement('dt', null, t('Algorithm')), React.createElement('dd', null, 'MAPLE'),
          React.createElement('dt', null, t('Host')), React.createElement('dd', null, `DeepSeek Harness ${LIVEOPT_HOST_VERSION}`),
          React.createElement('dt', null, t('Attribution')), React.createElement('dd', null,
            React.createElement('a', {
              className: 'liveopt-about-link',
              href: 'https://github.com/deepseek-ai/deepseek-harness',
              target: '_blank',
              rel: 'noreferrer',
            }, t('Built on the MIT-licensed DeepSeek Harness')))),
        )) : null)
    }

    function textResult(block) {
      if (!('kind' in block)) return ''
      return (block.content || []).map((item) => item.type === 'text' ? item.text : '').filter(Boolean).join('\n')
    }

    function jsonText(text) {
      const value = String(text || '').trim()
      const start = value.indexOf('{')
      const end = value.lastIndexOf('}')
      if (start < 0 || end < start) return null
      try { return JSON.parse(value.slice(start, end + 1)) } catch { return null }
    }

    function jsonResult(block) {
      return jsonText(textResult(block))
    }

    function callArgs(block) {
      const raw = ('kind' in block ? block.call?.argsRaw : block.argsRaw) || ''
      try { return JSON.parse(raw) } catch { return {} }
    }

    function phaseLabel(phase) {
      const labels = {
        awaiting_confirmation: local('等待确认','Awaiting confirmation'),
        queued: t('Queued'),
        starting: t('Starting'),
        generating_workbench: t('Building TSS Workbench'),
        solving: t('Preparing solver'),
        adapting_and_solving: t('Applying public update'),
        restart_selected: t('Restart and reuse selected'),
        evolutionary_search: t('Evolutionary search'),
        persisting_state: t('Saving accepted state'),
        validating_override: t('Validating edited Workbench'),
        completed: t('Completed'),
        failed: t('Failed'),
        interrupted: t('Interrupted'),
        cancelled: t('Cancelled'),
      }
      return labels[phase] || phase || t('lanchou job')
    }

    function formatElapsed(seconds) {
      const value = Number(seconds)
      if (!Number.isFinite(value)) return ''
      if (value < 60) return `${value.toFixed(value < 10 ? 1 : 0)}s`
      const minutes = Math.floor(value / 60)
      const rest = Math.round(value % 60)
      return `${minutes}m ${rest}s`
    }

    function Metric({ label, value }) {
      return React.createElement('div', { className: 'liveopt-metric' },
        React.createElement('span', { className: 'liveopt-value' }, value ?? '-'),
        React.createElement('span', { className: 'liveopt-label' }, label),
      )
    }

// Display only the feasible population and the recorded solver archive.
// Use the live generation's ranges, not the original population or later replay frames.
// Sampled point clouds may omit extreme values; series contains the full feasible ranges.
function frontDomain(frames,index,mode,highlight){
  const bounds=[[Infinity,-Infinity],[Infinity,-Infinity]]
  for(const row of mode==='all'?frames:[frames[index]]){
    const band=row.series?.at(-1)
    for(let d=0;d<2;d++){
      let [lo,hi]=bounds[d]
      for(const pair of row.f){lo=Math.min(lo,pair[d]);hi=Math.max(hi,pair[d])}
      if(mode!=='front'){
        for(const pair of row.p){lo=Math.min(lo,pair[d]);hi=Math.max(hi,pair[d])}
        if(band?.[0]===row.g&&band[d+1]?.every(Number.isFinite)){
          lo=Math.min(lo,band[d+1][0]);hi=Math.max(hi,band[d+1][2])
        }
      }
      bounds[d]=[lo,hi]
    }
  }
  return bounds.map(([lo,hi],d)=>{
    // The explorer can select a feasible result outside the sampled archive.
    if(highlight){lo=Math.min(lo,highlight[d]);hi=Math.max(hi,highlight[d])}
    const pad=(hi-lo)*.082||Math.abs(lo)*.05||1
    return [lo-pad,hi+pad]
  })
}

// Expand immediately to keep every new candidate inside the axes. Ease contractions
// only, always reprojecting the actual points, never interpolating objective values.
function followFront(canvas,frames,index,mode,paint,highlight){
  const target=frontDomain(frames,index,mode,highlight)
  const prior=canvas.frontView
  const first=frames[0],g=frames[index].g
  const render=bounds=>{
    canvas.frontView={bounds,mode,first,g}
    paint(bounds)
  }
  if(mode!=='auto'||prior?.mode!==mode||prior.first!==first||g<=prior.g||
      matchMedia('(prefers-reduced-motion: reduce)').matches){
    render(target)
    return
  }
  const from=target.map(([a,b],d)=>[Math.min(prior.bounds[d][0],a),Math.max(prior.bounds[d][1],b)])
  if(from.every(([a,b],i)=>a===target[i][0]&&b===target[i][1])){
    render(target)
    return
  }
  let token
  const start=performance.now()
  function tick(t){
    const part=Math.min(1,Math.max(0,(t-start)/115))
    render(part===1?target:target.map((pair,d)=>pair.map((v,k)=>v+(from[d][k]-v)*(1-part)**3)))
    if(part<1)token=requestAnimationFrame(tick)
  }
  tick(start)
  return ()=>cancelAnimationFrame(token)
}

function drawFront(canvas, frames, index, names, fraction, zh, mode='all', bounds=frontDomain(frames,index,mode), highlight=null) {
  const {width:w,height:h}=canvas.getBoundingClientRect()
  if(!frames.length || !w || !h) return
  const ctx=canvas.getContext('2d')
  const dpr=Math.min(devicePixelRatio||1,2)
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
    canvas.width=Math.round(w*dpr)
    canvas.height=Math.round(h*dpr)
  }
  ctx.setTransform(dpr,0,0,dpr,0,0)
  ctx.clearRect(0,0,w,h)
  const small=w<510, margin=small?54:72
  const frame=frames[index], first=frames[0]
  const extent=(dim,n)=>{
    const [lo,hi]=bounds[dim]
    const raw=(hi-lo)/n, unit=10**Math.floor(Math.log10(raw))
    const step=([1,1.5,2,2.5,3,4,5,6,8,10].find(v=>v*unit>=raw)||10)*unit
    return [lo,hi,step,Math.ceil(lo/step-1e-9)*step]
  }
  const [x0,x1,xDelta,xTick]=extent(0,small?4:7)
  const [y0,y1,yDelta,yTick]=extent(1,h<240?4:6)
  const side=Math.max(1,Math.min(w-margin-26,h-70)),left=margin,right=left+side,top=28,bottom=top+side
  const x=v=>left+(v-x0)/(x1-x0)*(right-left)
  const y=v=>bottom-(v-y0)/(y1-y0)*(bottom-top)
  const format=(v,step)=>{
    if(Math.abs(v)<step*1e-8)return '0'
    const decimals=Math.max(0,Math.min(15,1-Math.floor(Math.log10(step))))
    return Math.abs(v)<.001||Math.abs(v)>=1e6?v.toExponential(Math.min(10,Math.max(1,Math.ceil(Math.log10(Math.abs(v)/step))+1))):
      v.toLocaleString('en-US',{maximumFractionDigits:decimals})
  }
  const text=(s,a,b,align='center',color='#617577',maxWidth=w)=>{
    ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(s,a,b,maxWidth)
  }
  ctx.font=(small?'11':'12')+'px system-ui,sans-serif'
  ctx.textBaseline='middle'
  ctx.strokeStyle='#e4eeed'
  ctx.lineWidth=1
  ctx.beginPath()
  for(let k=0;k<20 && xTick+k*xDelta<=x1+xDelta*1e-8;k++){
    const v=xTick+k*xDelta
    ctx.moveTo(x(v),top);ctx.lineTo(x(v),bottom)
    text(format(v,xDelta),x(v),bottom+14,'center','#65777b',Math.max(1,Math.min(68,(w-x(v)-1)*2,x(x0+xDelta)-left-4)))
  }
  for(let k=0;k<20 && yTick+k*yDelta<=y1+yDelta*1e-8;k++){
    const v=yTick+k*yDelta
    ctx.moveTo(left,y(v));ctx.lineTo(right,y(v))
    text(format(v,yDelta),left-9,y(v),'right','#65777b',left-12)
  }
  ctx.stroke()
  text('F1  '+names[0],(right+left)/2,bottom+33,'center','#344f54',right-left)
  text('F2  '+names[1],left,11,'left','#344f54',w-left)
  const dot=(a,b,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(a,b,r,0,2*Math.PI);ctx.fill()}
  const path=(pairs,color,weight,dash=[])=>{
    ctx.beginPath()
    for(const [a,b] of pairs)ctx.lineTo(x(a),y(b))
    ctx.lineWidth=weight;ctx.strokeStyle=color;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])
  }
  ctx.save()
  ctx.beginPath();ctx.rect(left-5,top-6,right-left+10,bottom-top+12);ctx.clip()
  if(index&&mode==='all'){
    if(first.f.length>1)path(first.f,'#98aeb4',1.6,[4,4])
    else dot(x(first.f[0][0]),y(first.f[0][1]),3.5,'#98aeb4')
  }
  if(mode!=='front')for(const [a,b] of frame.p) dot(x(a),y(b),3.3,'#78a0cd99')
  path(frame.f,'#0a857d',1.7)
  for(const [a,b] of frame.f) dot(x(a),y(b),small?1.8:2.6,'#087974')
  const chosen=highlight||frame.f[Math.round(fraction*(frame.f.length-1))]
  path([[x0,chosen[1]],chosen,[chosen[0],y0]],'#d78050',1.1,[3,3])
  dot(x(chosen[0]),y(chosen[1]),7,'white')
  dot(x(chosen[0]),y(chosen[1]),5,'#ee713f')
  ctx.restore()
  canvas.pick=(px,py)=>{
    let nearest=Infinity,result=0
    frame.f.forEach(([a,b],i)=>{
      const dist=(px-x(a))**2+(py-y(b))**2
      if(dist<nearest){nearest=dist;result=i}
    })
    return result/Math.max(1,frame.f.length-1)
  }
}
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

    const h = React.createElement
    const doneStates = new Set(['succeeded','failed','cancelled','interrupted'])
    const chinese = () => localeService?.getSnapshot().active !== 'en'
    const local = (zh,en) => chinese() ? zh : en
    const fmtValue = x => Number(x).toLocaleString('en-US',Math.abs(x)>0&&Math.abs(x)<0.01?{maximumSignificantDigits:3}:{maximumFractionDigits:2})
    // The submitted tool and the running wait tool can be mounted together.
    // Share one cursor, one retry timer and one set of frames per job.
    const jobs = new Map()
    function trackJob(id){
      if(jobs.has(id))return jobs.get(id)
      const listeners=new Set()
      let timer,cleanup,controller,cursor=0,frames=[],failures=0,closed=false
      const entry={value:null,dialog:null,dismissed:false,draft:null,received:false}
      function notify(){for(const fn of listeners)fn()}
      function schedule(delay){
        clearTimeout(timer)
        if(listeners.size&&!closed)timer=setTimeout(refresh,delay)
      }
      async function refresh(){
        if(controller||!listeners.size||closed)return
        const request=new AbortController()
        controller=request
        const expiry=setTimeout(()=>request.abort(),12000)
        try{
          const payload=await liveOptApi('/jobs/'+encodeURIComponent(id)+'?view=front&after='+cursor,{signal:request.signal})
          if(controller!==request)return
          if(payload.job_id!==id)throw new Error('Wrong job')
          if(payload.frames?.length){
            let next=frames.slice()
            for(const frame of payload.frames){
              if(next.length&&frame.g<=next[next.length-1].g)next=[]
              next.push(frame)
            }
            frames=next
          }
          cursor=payload.cursor||0
          failures=0
          closed=doneStates.has(payload.status)&&!payload.has_more
          entry.value={...payload,frames}
          notify()
          const fast=payload.phase==='evolutionary_search'||id.startsWith('trial-')
          schedule(payload.has_more?20:document.hidden?4500:entry.received&&payload.status==='awaiting_confirmation'?250:fast?300:payload.status==='awaiting_confirmation'?1800:900)
        }catch(error){
          if(controller!==request)return
          failures++
          if(error.status===404&&failures>=3){
            closed=true
            entry.value={job_id:id,status:'interrupted',phase:'interrupted',missing:true}
            notify()
          }else{
            if(failures>=2){entry.value={...entry.value,job_id:id,reconnecting:true};notify()}
            schedule(Math.min(12000,450*2**failures))
          }
        }finally{
          clearTimeout(expiry)
          if(controller===request)controller=null
        }
      }
      const resume=()=>{if(!document.hidden)schedule(0)}
      entry.wake=()=>schedule(120)
      entry.subscribe=fn=>{
        clearTimeout(cleanup)
        listeners.add(fn)
        if(listeners.size===1){
          document.addEventListener('visibilitychange',resume)
          window.addEventListener('online',resume)
          schedule(0)
        }
        return ()=>{
          listeners.delete(fn)
          if(listeners.size)return
          document.removeEventListener('visibilitychange',resume)
          window.removeEventListener('online',resume)
          clearTimeout(timer)
          controller?.abort()
          controller=null
          cleanup=setTimeout(()=>{if(!listeners.size)jobs.delete(id)},30000)
        }
      }
      jobs.set(id,entry)
      return entry
    }
    const emptySubscription=()=>()=>{}
    function useLiveJob(jobId, initialJob){
      const entry=jobId?trackJob(jobId):null
      const job=React.useSyncExternalStore(entry?.subscribe||emptySubscription,()=>entry?.value||null)
      return job||initialJob
    }

    const methodName=mode=>({moea:'NSGA-II',scalar_ga:'GA',linear_mip:'LP / MILP',finance_qp:'QP',exact_enumeration:local('枚举','Enumeration')})[mode]
    function describeRoute(offer,key){
      if(offer.redispatch&&key==='dp')return {
        title:local('精确求解','Exact search'),method:'DP',
        reason:local('分别求解「原仓发货」和「允许换仓」，比较两轮的完整帕累托前沿。','Compute the full Pareto front twice: first with fixed warehouses, then with flexible dispatch.'),
        output:local('按剩余仓位和加急名额逐批计算，可查看换仓前后的发货明细。','Track free slots and express capacity batch by batch. Inspect the plans before and after rerouting.')}
      if(offer.redispatch&&key==='evolutionary')return {
        title:local('多目标进化搜索','Multi-objective search'),method:'NSGA-II',
        reason:local('允许换仓后，同时调整发货仓和加急班次，逐代比较仓配附加费与超时。','After unlocking warehouses, vary assignments and express slots to trade off surcharges against lateness.'),
        output:local('可回放从初始种群到最终候选方案的变化。','Replay the search from the initial population to the final candidates.')}
      if(key==='qp')return {
        title:local('二次规划','Quadratic programming'),method:'QP',
        reason:local('收益与配比限制是线性的，组合风险由资产间的协方差决定。','Return and allocation limits are linear. Portfolio risk depends on covariances.'),
        output:local('按收益门槛计算不同风险水平下的资产配比。','Compare allocations at different target returns.')}
      if(key==='exact')return {
        title:local('精确求解','Exact solver'),method:'LP / MILP',
        reason:offer.kind==='linear'?local('目标和约束可写成线性关系，数量可限制为整数。','The objective and constraints are linear. Quantities may be integer.'):local('适用于单一线性目标和线性约束，可包含整数决策。','For a linear objective and linear constraints, with optional integer decisions.'),
        output:local('返回一份方案及求解状态。若达到时限，会标明是否已证明最优。','One plan with solver status, including whether optimality was proven.')}
      if(key==='evolutionary'&&offer.kind==='pareto')return {
        title:local('多目标进化搜索','Multi-objective search'),method:'NSGA-II',
        reason:offer.trial?local('加班成本和客户满意度相互制约，且延迟带来的损失并非线性。','Overtime costs and customer satisfaction trade off, with nonlinear late penalties.'):local('目标需要分别比较。单次 LP / MILP 只求一个目标，这里保留多组取舍。','The goals need separate comparisons. Explore trade-offs instead of solving one LP / MILP objective.'),
        output:local('生成帕累托候选方案，可对比目标值并选定一份方案。','Compare a set of Pareto candidates and choose a plan.')}
      if(key==='evolutionary')return {
        title:local('进化搜索','Evolutionary search'),method:offer.kind==='unknown'?'GA / NSGA-II':'GA',
        reason:offer.kind==='nonlinear'?local('目标或约束含非线性关系，不能直接套用线性求解器。','The nonlinear objective or constraints cannot be passed directly to a linear solver.'):local('在设定的计算预算内搜索，适合复杂组合或非线性问题。','Explore complex combinations or nonlinear rules within a search budget.'),
        output:local('展示迭代变化和找到的可行方案，不保证全局最优。','View progress and feasible candidates. A global optimum is not guaranteed.')}
      return {title:local('自动判断','Automatic'),method:'',reason:offer.kind==='pareto'?local('按多目标要求检查模型，并保留独立目标。','Check the model while keeping objectives separate.'):local('建模后根据目标数量、约束形式和决策变量选择求解器。','Choose a solver after checking objectives, constraints and decision variables.'),
        output:local('显示实际求解器和方案，进化参数仅在进化搜索时使用。','Report the solver and plan. Search settings apply only to evolutionary methods.')}
    }

    function StrategyPanel({offer,onDecide,busy,error,draft,onDraft}){
      const [route,select]=React.useState(draft?.route||offer.selection)
      const [n,count]=React.useState(String(draft?.population_size??offer.population_size))
      const [g,limit]=React.useState(String(draft?.generations??offer.generations))
      const id=React.useId()
      const fixed=offer.options.length===1
      const usesBudget=!['exact','qp','dp'].includes(route)
      const nMin=offer.trial?10:2,nMax=offer.trial?100:10000,gMax=offer.trial?5000:10000
      const valid=(v,min,max)=>/^\d+$/.test(v)&&Number(v)>=min&&Number(v)<=max
      const badN=!valid(n,nMin,nMax),badG=!valid(g,1,gMax)
      const allowed=!usesBudget||(!badN&&!badG&&(!offer.trial||Number(n)*Number(g)<=100000))
      const fields={route,population_size:n,generations:g}
      const change=(field,fn,value)=>{fn(value);onDraft?.({...fields,[field]:value})}
      const active=describeRoute(offer,route)
      const switching=offer.rebuild_for?.includes(route)
      const ordered=[offer.recommended,...offer.options.filter(k=>k!==offer.recommended)]
      const approve=()=>{
        if(!allowed||busy)return
        const body={action:'confirm',solver_preference:route}
        if(usesBudget)Object.assign(body,{population_size:Number(n),generations:Number(g)})
        onDecide(body)
      }
      function field(name,label,value,fn,min,max,bad){
        return h('label',null,label,
          h('input',{type:'number',inputMode:'numeric',min,max,step:1,value,disabled:busy,'aria-invalid':bad,
            'aria-describedby':id+'-note',onChange:e=>change(name,fn,e.target.value)}))
      }
      return h('div',{className:'lc-strategy','data-mode':route},
        offer.summary?h('div',{className:'lc-question'},h('span',{className:'lc-dot'}),h('div',null,offer.summary)):null,
        !offer.trial&&offer.tables?h('div',{className:'lc-evidence'},h(Glyph,{name:'FileSpreadsheet',size:15}),
          local((offer.turn>0?'已有数据':'本次数据')+' · '+offer.tables+' 张表 · '+fmtValue(offer.rows)+' 行',
              (offer.turn>0?'Current data':'Input data')+' · '+offer.tables+(offer.tables===1?' table':' tables')+' · '+fmtValue(offer.rows)+(offer.rows===1?' row':' rows'))):null,
        h('fieldset',{disabled:busy},
          h('legend',null,h('span',{className:'lc-plan-mark'},h(Glyph,{name:'Route',size:16})),
            fixed?local('求解策略确认','Confirm strategy'):local('求解方式','Solving method'),
            !fixed&&methodName(offer.prior)?h('span',{className:'lc-method'},local('上次：','Previous: ')+methodName(offer.prior)):null),
          h('div',{className:'lc-routes'},ordered.map(key=>{
            const content=describeRoute(offer,key)
            return h(fixed?'div':'label',{key,className:'lc-route','data-on':key===route,'data-only':fixed},
              fixed?h(Glyph,{name:key==='qp'?'Calculator':'Waypoints',size:18}):h('input',{type:'radio',name:id,value:key,checked:key===route,onChange:()=>change('route',select,key)}),
              h('div',null,h('div',{className:'lc-route-title'},h('b',null,content.title),
                content.method?h('span',{className:'lc-method'},content.method):null,
                offer.redispatch?h('span',{className:'lc-recommend'},key==='dp'?local('完整前沿','Full front'):local('迭代回放','Replay')):
                !fixed&&key===offer.recommended?h('span',{className:'lc-recommend'},local('推荐','Recommended')):null),
                h('small',null,content.reason)))
          }))),
        h('div',{className:'lc-output','aria-live':'polite'},h(Glyph,{name:'ListChecks',size:15}),h('span',null,active.output)),
        usesBudget?h('div',{className:'lc-budget-fields'},
          h('div',{className:'lc-numbers'},
            field('population_size',local('种群规模','Population size'),n,count,nMin,nMax,badN),
            field('generations',local('最大迭代代数','Generation limit'),g,limit,1,gMax,badG)),
          h('div',{className:'lc-budget-copy',id:id+'-note',role:allowed?'status':'alert'},
            badN?local('种群规模需为 '+nMin+' 至 '+nMax+' 的整数。','Population size must be an integer from '+nMin+' to '+nMax+'.'):
            badG?local('迭代代数需为 1 至 '+gMax+' 的整数。','Generations must be an integer from 1 to '+gMax+'.'):
            !allowed?local('试算预算上限为 100,000，请减小种群或代数。','Reduce the population or generations. The trial budget is 100,000.'):
            local('每代 '+fmtValue(n)+' 个候选方案，最多迭代 '+fmtValue(g)+' 代。','Up to '+fmtValue(g)+' generations of '+fmtValue(n)+' candidates.')+
              (n*g>1000000?local(' 当前预算较大，可能需要较长时间。',' A large budget can take longer.') : ''))):null,
        offer.prior?h('div',{className:'lc-output'},h(Glyph,{name:'RotateCcw',size:15}),
          switching?local('切换求解方式后会重新建模，保留历史数据，不沿用旧种群。','Changing the solving method rebuilds the model without carrying over the old population.'):
          route==='exact'?local('沿用已确认的数据，按新要求重新求解。','Re-solve with the updated requirements.'):
          local('更新模型后判断旧方案能否复用，求解时显示实际重启方式。','After updating the model, check which past solutions can be reused.')):null,
        error?h('div',{role:'alert'},error):null,
        h('div',{className:'lc-strategy-actions'},
          h('span',{className:'lc-action-note'},offer.trial?local('本地试算 · 无需模型额度','Local trial · No model credits'):local('15 分钟内未确认将取消','Expires after 15 min')),
          h('button',{type:'button',disabled:busy,className:'lc-cancel',onClick:()=>onDecide({action:'cancel'})},
            offer.trial?local('取消','Cancel'):local('取消求解','Cancel run')),
          h('button',{type:'button',disabled:!allowed||busy,className:'lc-run',onClick:approve},
            busy?local('提交中…','Submitting…'):local('确认并求解','Confirm and solve'),h(Glyph,{name:'ArrowRight',size:16}))))
    }
    function SolverReceipt({info}){
      const label=info?.method||methodName(info?.mode)
      if(!label)return null
      const timed=info?.status==='time_limit_feasible'
      const exact=['LP','MILP'].includes(label)
      return h('div',{className:'lc-receipt'},h(Glyph,{name:'CircleCheck',size:15}),
        h('b',null,local('实际求解 · ','Solver · ')+label),
        timed?h('span',{className:'lc-limit'},local('达到时限，已验证可行，未证明最优','Time limit · Feasible, optimality unproven')):
        exact&&String(info.status)==='0'?h('span',null,local('已证明最优','Optimal')):null,
        !exact&&info.population_size?h('span',null,local('种群 ','Population ')+info.population_size):null,
        info.executed_generations?h('span',null,local('迭代 ','Generations ')+fmtValue(info.executed_generations)+local(' 代','')):null)
    }

    const RESUME_KEY='lanchou.pending.tab.v1'
    let openConversation=null
    function usePendingRecovery(){
      const [pending,resume]=React.useState(()=>{
        try{
          const item=JSON.parse(sessionStorage.getItem(RESUME_KEY))
          if(item&&item.session&&item.jobId&&Date.now()-item.at<900000)return item
        }catch{}
        return null
      })
      const job=useLiveJob(pending?.jobId,null)
      const valid=!!(pending&&job?.status==='awaiting_confirmation'&&job?.progress?.strategy)
      const once=React.useRef(false)
      const recover=(manual=false)=>{
        if(!openConversation||!valid)return
        const entry=trackJob(pending.jobId)
        const offer=job.progress.strategy
        if(offer.options.includes(pending.draft?.route))entry.draft=pending.draft
        entry.dismissed=false
        openConversation(pending.session,manual)
      }
      React.useEffect(()=>{
        if(!pending||!job?.status)return
        if(job.status!=='awaiting_confirmation'){resume(null);return}
        if(valid&&!once.current&&performance.getEntriesByType('navigation')[0]?.type==='reload'){
          // Let the initial workspace and sidebar settle. Explicit navigation
          // takes precedence over restoring the previous tab's pending review.
          const timer=setTimeout(()=>{once.current=true;recover()},650)
          const cancel=()=>{once.current=true;clearTimeout(timer)}
          window.addEventListener('pointerdown',cancel,true)
          window.addEventListener('keydown',cancel,true)
          return ()=>{
            clearTimeout(timer)
            window.removeEventListener('pointerdown',cancel,true)
            window.removeEventListener('keydown',cancel,true)
          }
        }
      },[pending,job?.status,valid])
      if(!valid)return null
      return h('div',{className:'lc-review'},h(Glyph,{name:'SlidersHorizontal',size:18}),
        h('div',null,h('strong',null,local('待确认的求解策略','A strategy is waiting'))),
        h('button',{type:'button',onClick:()=>recover(true)},local('返回会话','Resume conversation')))
    }

    function StrategyReview({job,conversation}){

      const entry=trackJob(job.job_id)
      const [primary,own]=React.useState(false)
      const [open,show]=React.useState(false),[error,fail]=React.useState('')
      const [busy,setBusy]=React.useState(false)
      const offer=job.progress.strategy
      const active=React.useRef(true)
      React.useEffect(()=>{
        if(!primary||!conversation)return
        try{sessionStorage.removeItem(RESUME_KEY)}catch{}
        const remember=()=>{
          if(entry.received)return
          try{sessionStorage.setItem(RESUME_KEY,JSON.stringify({session:conversation,jobId:job.job_id,at:Date.now(),draft:entry.draft}))}catch{}
        }
        window.addEventListener('pagehide',remember)
        return ()=>window.removeEventListener('pagehide',remember)
      },[primary,entry,conversation,job.job_id])
      const reveal=()=>{
        entry.dismissed=false
        show(true)
      }
      function dismiss(){
        entry.dismissed=true
        show(false)
      }
      React.useLayoutEffect(()=>{
        active.current=true
        if(!entry.reviews)entry.reviews=new Set()
        const takeOver=()=>{own(true);if(!entry.dismissed&&!entry.received)reveal()}
        entry.reviews.add(takeOver)
        if(entry.reviews.size===1)takeOver()
        return ()=>{
          active.current=false
          entry.reviews.delete(takeOver)
          entry.reviews.values().next().value?.()
        }
      },[entry])
      async function decide(body){
        if(busy||entry.sending||entry.received)return
        entry.sending=true
        setBusy(true);fail('')
        const controller=new AbortController()
        const expiry=setTimeout(()=>controller.abort(),12000)
        try{
          await liveOptApi('/jobs/'+encodeURIComponent(job.job_id)+'/strategy',{
            method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:controller.signal})
          entry.received=true
          if(active.current)dismiss()
        }catch(e){
          if(e.status===409){
            entry.received=true
            if(active.current)dismiss()
          }else if(active.current)fail(local('提交失败，确认网络连接后可重试。','Could not submit. Check your connection and retry.'))
        }finally{
          clearTimeout(expiry)
          entry.sending=false
          if(active.current)setBusy(false)
          entry.wake()
        }
      }
      if(!primary)return null
      const title=offer.turn>0?local('确认更新策略','Confirm update strategy'):local('求解策略确认','Confirm solving strategy')
      const current=describeRoute(offer,entry.draft?.route||offer.selection)
      return h(React.Fragment,null,
        h('section',{className:'lc-review','data-pending':job.job_id},h(Glyph,{name:'SlidersHorizontal',size:19}),
          h('div',null,h('strong',null,entry.received?local('正在确认…','Processing…'):title),
            h('small',null,job.reconnecting?local('正在恢复连接…','Reconnecting…'):[current.title,current.method].filter(Boolean).join(' · '))),
          !entry.received?h('button',{type:'button',onClick:reveal},local('查看策略','Review'),h(Glyph,{name:'ArrowRight',size:15})):null),
        open?h(FocusDialog,{title,onClose:dismiss,className:'lc-confirm'},
          h(StrategyPanel,{offer,busy,error,draft:entry.draft,onDraft:draft=>{entry.draft=draft},onDecide:decide})):null)
    }

    function IconAction({name,title,onClick}){
      return h('button',{type:'button',className:'lc-symbol',onClick,title,'aria-label':title},h(Glyph,{name}))
    }

    // The archive is sorted by fee, with both objectives minimized. Pick one
    // feasible point, not the two independent per-objective minima.
    function balanceIndex(pairs){
      const [a,b]=pairs[0],[c,d]=pairs[pairs.length-1]
      const gap=([x,y])=>Math.max((x-a)/(c-a||1),(y-d)/(b-d||1))
      return pairs.reduce((best,p,i)=>gap(p)<gap(pairs[best])?i:best,0)
    }

    function DispatchValues({names,baseline,current}){
      return h('div',{className:'lc-impact'},names.map((title,i)=>{
        const delta=(current[i]/baseline[i]-1)*100
        return h('div',{key:i},
          h('div',{className:'lc-impact-title'},title),
          h('div',{className:'lc-impact-numbers'},h('span',null,fmtValue(baseline[i])),
            h(Glyph,{name:'ArrowRight',size:15}),h('b',null,fmtValue(current[i])),
            h('small',{'data-better':delta<0},(delta>0?'+':'')+delta.toFixed(2)+'%')))
      }))
    }

    function FrontPlot({job, expand, onPoint,sessionId=job.session_id,turn=job.progress?.turn??0}){
      const canvas=React.useRef(null)
      const [position,setPosition]=React.useState(null)
      const baseline=job.progress?.dispatch_baseline
      const [picked,setFraction]=React.useState(null)
      const [scale,setScale]=React.useState('auto')
      const [playing,play]=React.useState(false)
      const frames=job.frames
      const index=Math.min(position??frames.length-1,frames.length-1)
      const frame=frames[index], ended=doneStates.has(job.status)
      const middle=baseline?balanceIndex(frame.f):0
      const fraction=picked??(baseline?middle/Math.max(1,frame.f.length-1):.48)
      const chosenIndex=Math.round(fraction*(frame.f.length-1))
      const preference=useSavedPreference(job.status==='succeeded'&&!baseline?sessionId:null,turn,canvas)
      const saved=preference?.objectives
      const highlight=index===frames.length-1&&picked===null&&Array.isArray(saved)&&saved.length===2&&saved.every(Number.isFinite)?saved:null
      const current=highlight||frame.f[chosenIndex]
      React.useEffect(()=>{if(preference)setFraction(null)},[preference?.candidate_id,preference?.selected_at])
      const names=job.progress?.objective_names?.length===2 ? job.progress.objective_names.map((v,i)=>String(v||('F'+(i+1)))) :
          [local('目标一','Objective 1'),local('目标二','Objective 2')]
      React.useEffect(()=>{
        onPoint?.(index===frames.length-1 ? current : null)
      },[onPoint,current,index,frames.length])
      const zh=chinese()
      React.useLayoutEffect(()=>{
        const el=canvas.current,traces=el.parentNode.lastElementChild
        const bands=frontBands(frames)
        const paint=bounds=>drawFront(el,frames,index,names,fraction,zh,scale,bounds,highlight)
        const lines=()=>drawBands(traces,bands,index,names,current,zh,[0,1],frames,job.progress?.total_generations)
        const cancel=followFront(el,frames,index,scale,paint,highlight)
        lines()
        const observer=new ResizeObserver(()=>{paint(el.frontView.bounds);lines()})
        observer.observe(el);observer.observe(traces)
        return ()=>{observer.disconnect();cancel?.()}
      },[frames,index,fraction,names[0],names[1],zh,scale,highlight,job.progress?.total_generations])
      React.useEffect(()=>{
        if(!playing)return
        const timer=setInterval(()=>setPosition(val=>val==null||val>=frames.length-1?null:val+1),125)
        return ()=>clearInterval(timer)
      },[playing,frames.length])
      React.useEffect(()=>{if(position===null)play(false)},[position])
      const pick=e=>{
        const el=e.currentTarget
        if(el.pick){
          play(false);setPosition(index)
          setFraction(el.pick(e.clientX-el.getBoundingClientRect().left,e.clientY-el.getBoundingClientRect().top))
        }
      }
      return h('section',{className:'lc-plot','data-focus':scale!=='all','data-scale':scale},
        h('div',{className:'lc-line'},
          h('strong',null,local('帕累托前沿','Pareto front')),
          h('span',{className:'lc-tag'},position!=null&&index<frames.length-1?local('回看','Review'):ended?local('最终','Final'):local('实时','Live')),
          frames.length>1?h('div',{className:'lc-switch',role:'group','aria-label':local('前沿坐标范围','Front scale')},
            [['auto',local('自动跟随','Auto')],['all',local('全程','Full range')],['front',local('仅前沿','Front')]].map(([value,label])=>h('button',{type:'button',key:value,
              'aria-pressed':scale===value,onClick:()=>setScale(value)},label))):null,
          h('b',{className:'lc-right'},zh?'第 '+frame.g+' / '+job.progress.total_generations+' 代':'Generation '+frame.g+' / '+job.progress.total_generations),
          expand?h(IconAction,{name:'Maximize2',title:local('放大','Expand'),onClick:expand}):null),
        h('div',{className:'lc-legend'},(zh?['初始前沿','可行种群','当前前沿','种群均值','当代最佳','选中方案']:['Initial','Population','Front','Mean','Gen. best','Selection']).map(s=>h('span',{key:s},s))),
        h('div',{className:'lc-panels'},
          h('canvas',{ref:canvas,onClick:pick,'aria-label':names.join(' × '),role:'img'}),
          h('div',{className:'lc-traces'},names.map((name,i)=>h('div',{className:'lc-objective',key:i},
            h('canvas',{role:'img',onClick:e=>{
            play(false)
            setPosition(e.currentTarget.pickIndex?.(e.nativeEvent.offsetX)??index)
          }}),h('div',{className:'lc-readout',role:'group','aria-label':name}))))),
        
        baseline?h(React.Fragment,null,
          h('div',{className:'lc-line lc-result-key'},local('原计划按新要求重算','Original plan under new rules'),
            h(Glyph,{name:'ArrowRight',size:14}),
            h('div',{className:'lc-switch',role:'group','aria-label':local('取舍','Trade-off')},
              [local('费用优先','Cost'),local('均衡','Balanced'),local('时效优先','Speed')].map((label,i)=>{
                const target=[0,middle,frame.f.length-1][i]
                return h('button',{type:'button',key:label,'aria-pressed':chosenIndex===target&&(i===1||target!==middle),
                  onClick:()=>{play(false);setFraction([0,null,1][i])}},label)
              })),
            h('span',{className:'lc-right'},local('选中第 '+(chosenIndex+1)+' / '+frame.f.length+' 个点','Point '+(chosenIndex+1)+' / '+frame.f.length))),
          h(DispatchValues,{names,baseline,current})):
        h('div',{className:'lc-line lc-values'}, h('span',null,highlight?local('已保存 · ','Saved · ')+preference.label:local('选中方案','Selected')),
          ...names.map((label,i)=>h('div',{key:i},label+' ',h('b',null,fmtValue(current[i]))))),
        h('div',{className:'lc-line'},
          h(IconAction,{name:playing?'Pause':'Play',title:playing?local('暂停','Pause'):local('回放','Replay'),onClick:()=>{
            if(!playing && index===frames.length-1){
              setPosition(0)
              if(baseline)setFraction(null)
            }
            play(!playing)
          }}),
          h('input',{type:'range',min:0,max:frames.length-1,value:index,'aria-label':local('查看历史代','Browse generations'),'aria-valuetext':String(frame.g),onChange:e=>{play(false);setPosition(Number(e.target.value))}}),
          h('button',{type:'button',className:'lc-latest',onClick:()=>{play(false);setPosition(null)}},ended?local('最终代','Final'):local('跟随实时','Live'))))
    }

    function FocusDialog({title,onClose,children,className=''}){
      const el=React.useRef(),closeAction=React.useRef(onClose)
      closeAction.current=onClose
      React.useEffect(()=>{
        const dlg=el.current
        dlg.showModal()
        const escape=e=>{
          if(e.key!=='Escape'||!dlg.open||!dlg.contains(document.activeElement))return
          e.preventDefault();e.stopImmediatePropagation()
          closeAction.current()
        }
        window.addEventListener('keydown',escape,true)
        return ()=>{window.removeEventListener('keydown',escape,true);dlg.close()}
      },[])
      return h('dialog',{className:'lc-focus '+className,ref:el,'aria-label':title,onCancel:e=>{e.preventDefault();onClose()}},
        h('div',{className:'lc-line lc-dialog-head'},h('strong',null,title),
        h(IconAction,{name:'X',title:local('关闭','Close'),onClick:onClose})),children)
    }

    function EvolutionView({job}){
      const [open,setOpen]=React.useState(false)
      const [point,setPoint]=React.useState(null)
      if(!job.frames?.length)return null
      return h(React.Fragment,null,h(FrontPlot,{job,expand:()=>setOpen(true)}),
        open?h(FocusDialog,{title:local('澜筹 · 求解过程','lanchou · Search'),onClose:()=>setOpen(false)},
          h(FrontPlot,{job,onPoint:setPoint}),job.status==='succeeded'?h('div',{className:'maple-decision'},h(ExplorerLink,{sessionId:job.session_id,turn:job.progress?.turn||0,point})):null):null)
    }

    const defaultPopulationSize=20
    const defaultGenerations=1200
    const iterationChoices=[50,100,200,300,500,1000,defaultGenerations,2000,5000]
    function BudgetSelect({value,onChange,disabled}){
      return h('select',{className:'lc-budget',value,disabled,'aria-label':local('迭代代数','Generations'),onChange:e=>onChange(Number(e.target.value))},
        [...new Set([...iterationChoices,value])].sort((a,b)=>a-b).map(n=>h('option',{key:n,value:n},n+local(' 代',' generations'))))
    }

    function PortfolioResult({job,compare}){
      const [options,setOptions]=React.useState(null)
      const [failed,fail]=React.useState(false)
      const [retry,tick]=React.useReducer(i=>i+1,0)
      React.useEffect(()=>{
        const controller=new AbortController()
        fail(false)
        liveOptApi('/solution-options/'+job.session_id,{signal:controller.signal}).then(data=>{
          if(!controller.signal.aborted)setOptions(data)
        }).catch(()=>{if(!controller.signal.aborted)fail(true)})
        return ()=>controller.abort()
      },[job.session_id,retry])
      if(failed)return h('button',{type:'button',onClick:tick},local('重新加载方案','Reload portfolios'))
      if(!options)return h('p',{role:'status'},local('正在整理方案…','Preparing portfolios…'))
      const rows=options.candidates||[]
      if(!rows.length)return h('p',{role:'alert'},local('未找到满足条件的组合。','No feasible portfolio was found.'))
      return h('div',null,
        h('strong',null,local('有效前沿 · ','Efficient frontier · ')+rows.length+local(' 个配置',' portfolios')),
        h('div',{className:'lc-qpres'},[rows[0],rows[Math.floor(rows.length/2)],rows.at(-1)].map((row,i)=>h('div',{key:i},
          h('b',null,[local('最低波动','Least risk'),local('中间收益档','Midpoint'),local('最高收益','Highest return')][i]),
          ...options.objective_names.map((n,k)=>h('div',{key:k},n+' '+fmtValue(row.objectives[k])))))),
        h('div',{className:'maple-decision'},h(ExplorerLink,{sessionId:job.session_id,turn:0,compare})))
    }

    function DispatchExact({job,onPoint,locked}){
      const canvas=React.useRef(null)
      const {exact_front,locked_front,dispatch_baseline,objective_names:names}=job.progress
      const pairs=locked?locked_front:exact_front
      const baseline=locked?dispatch_baseline:locked_front[balanceIndex(locked_front)]
      const middle=balanceIndex(pairs)
      const [current,setCurrent]=React.useState(middle)
      const zh=chinese(),selected=pairs[current]
      React.useEffect(()=>onPoint(selected),[onPoint,selected])
      React.useEffect(()=>{
        const el=canvas.current
        const draw=()=>drawFront(el,[{f:pairs,p:[]}],0,names,current/Math.max(1,pairs.length-1),zh)
        const observer=new ResizeObserver(draw)
        observer.observe(el)
        draw()
        return ()=>observer.disconnect()
      },[current,pairs,names,zh])
      const pick=e=>{
        const el=e.currentTarget,b=el.getBoundingClientRect()
        if(el.pick)setCurrent(Math.round(el.pick(e.clientX-b.left,e.clientY-b.top)*(pairs.length-1)))
      }
      return h('section',{className:'lc-exact-front'},
        h('div',null,
          h('div',{className:'lc-line'},
            h('strong',null,local('精确帕累托前沿','Exact Pareto front')),
            h('span',{className:'lc-tag'},local(pairs.length+' 组取舍',pairs.length+' trade-offs'))),
          h('canvas',{ref:canvas,onClick:pick,role:'img','aria-label':names.join(' × ')}),
          h('div',{className:'lc-line'},
            h('input',{type:'range',min:0,max:pairs.length-1,value:current,
              'aria-label':local('选择发货方案','Select a dispatch plan'),onChange:e=>setCurrent(Number(e.target.value))}),
            h('span',null,(current+1)+' / '+pairs.length))),
        h('div',{className:'lc-exact-choices'},
          h('strong',null,local('代表方案','Representative plans')),
          [local('费用优先','Lowest cost'),local('均衡','Balanced'),local('时效优先','Least delay')].map((title,i)=>{
            const idx=[0,middle,pairs.length-1][i]
            return h('button',{key:i,type:'button','aria-pressed':current===idx,onClick:()=>setCurrent(idx),
              title:i===1?local('两项目标分别按本轮前沿归一化，选择与各自最优值的最大差距最小的方案。','Minimize the larger normalized distance from each objective’s best value on this front.'):undefined},
              h('b',null,title),
              h('span',null,fmtValue(pairs[idx][0])+local(' 元',' CNY')),
              h('span',null,fmtValue(pairs[idx][1])+local(' 件·小时',' unit-hours')))
          }),
          h('p',null,locked?local('原仓全走普通班次 → 选中方案','Standard service only → Selection'):
            local('原仓均衡方案 → 换仓后选中方案','Balanced locked plan → Flexible selection')),
          h(DispatchValues,{names,baseline,current:selected})))
    }

    function DispatchTrial({trialState,onClose}){
      const ref=trialState.current
      const [start,setStart]=React.useState(ref.start)
      const [locked,setLocked]=React.useState(false)
      const [edit,setEdit]=React.useState(false)
      const [point,pick]=React.useState(null)
      const [error,setError]=React.useState('')
      const [busy,setBusy]=React.useState(false)
      const lock=React.useRef(false)
      const job=useLiveJob(start?.job_id,start)
      const planning=edit||!start, running=busy||!!(job&&!doneStates.has(job.status))
      const exact=start?.method==='dp'
      const scenario=local(
        '平台临时更改了 32 批货中 24 批的收货点，还收紧了到货时限。原先只能在原仓加急，现在允许四仓调货。每仓发 8 批，9,150 件衣服怎么发？',
        'The marketplace rerouted 24 of 32 batches and tightened deadlines. Previously only express service could change. Now all four warehouses can dispatch any batch, eight each.')
      const offer={trial:true,redispatch:true,kind:'pareto',options:['evolutionary','dp'],recommended:'evolutionary',
        selection:start?.method||'evolutionary',summary:scenario,population_size:ref.size||defaultPopulationSize,generations:ref.limit||defaultGenerations}
      const decide=async body=>{
        if(body.action==='cancel'){if(start)setEdit(false);else onClose();return}
        if(running||lock.current)return
        lock.current=true;setBusy(true);setError('')
        const params={method:body.solver_preference,language:chinese()?'zh':'en'}
        if(params.method==='evolutionary'){
          ref.size=params.population_size=body.population_size
          ref.limit=params.generations=body.generations
        }
        try{
          const jobRef=await liveOptApi('/redispatch-trial',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(params)})
          ref.start={...jobRef,...params}
          setStart(ref.start);setEdit(false);pick(null);setLocked(false)
        }catch(e){
          setError(e.status===409?local('上次试算还在运行，请稍后重试。','A trial is still running. Try again soon.'):
            local('试算未启动，请检查参数和网络连接。','Check your parameters and connection, then retry.'))
        }finally{lock.current=false;setBusy(false)}
      }
      const complete=job?.status==='succeeded'&&!job.has_more
      const prior=complete&&exact?job.progress?.locked_session:null
      return h(FocusDialog,{title:local('服装电商临时改仓','Apparel rerouting'),onClose:()=>{if(!busy)onClose()},
        className:planning?'lc-trial-plan':'lc-dispatch'},
        planning?h(StrategyPanel,{offer,busy,error,onDecide:decide}):h(React.Fragment,null,
          h('div',{className:'lc-line lc-toolbar'},
            h('b',null,exact?local('动态规划 · DP','Dynamic programming · DP'):
              'NSGA-II · '+local('种群 '+start.population_size+' · '+start.generations+' 代','Population '+start.population_size+' · '+start.generations+' generations')),
            prior?h('div',{className:'lc-switch lc-policy',role:'group','aria-label':local('发货权限','Dispatch rule')},
              [local('原仓发货','Locked'),local('允许换仓','Flexible')].map((label,i)=>
                h('button',{key:label,type:'button','aria-pressed':locked===(i===0),
                  onClick:()=>{if(locked!==(i===0)){pick(null);setLocked(i===0)}}},label))):null,
            h('span',null,prior?(locked?local('发货仓不变，只能调整加急名额','Original warehouses, express changes only'):
               local('收货点、件数和时限不变，四仓均可发货','Same hubs, quantities and deadlines. All warehouses available.')):
               local('32 批 · 9,150 件 · 24 批更改收货点','32 batches · 9,150 pieces · 24 destinations changed')),
            !running?h('button',{type:'button',className:'lc-right lc-review-again',onClick:()=>{setError('');setEdit(true)}},
              h(Glyph,{name:'Settings2'}),local('调整策略','Review strategy')):null),
          exact&&complete&&job.progress?.exact_front?.length?h(DispatchExact,{key:job.job_id+locked,job,onPoint:pick,locked}):
          job?.frames?.length?h(FrontPlot,{key:job.job_id,job,onPoint:pick}):
          running?h('p',{role:'status'},exact?local('正在逐批分配仓位…','Allocating slots…'):local('正在评估初始种群…','Evaluating initial plans…')):null,
          job?.reconnecting?h('p',{role:'status'},local('正在恢复进度连接…','Reconnecting…')):null,
          !running&&job?.status!=='succeeded'?h('p',{role:'alert'},local('试算未完成，请调整策略后重试。','The trial did not complete. Adjust your strategy and retry.')):null),
        h('div',{className:'lc-line lc-trial-foot'},
          h('span',null,local('模拟数据 · 只计仓配附加费。100 件货晚到半小时，累计超时为 50 件·小时。',
            'Simulated data · Excludes base freight. 100 pieces delayed by 30 minutes incur 50 late unit-hours.')),
          !planning&&complete&&point?h('div',{className:'maple-decision lc-right'},
            h(ExplorerLink,{sessionId:locked?prior:job.session_id,turn:0,point,compare:locked?job.session_id:prior})):null))
    }

    function Trial({finance,budget,changeBudget,onClose,trialState}){
      const ref=trialState.current
      const [stage,setStage]=React.useState(ref.stage)
      const [point,pick]=React.useState(null)
      const [editing,edit]=React.useState(false)
      const [reuse,usePrior]=React.useState(true)
      const lock=React.useRef(false)
      const [busy,setBusy]=React.useState(false)
      const [error,setError]=React.useState('')
      const start=ref[stage]
      const job=useLiveJob(start?.job_id,start)
      const running=busy||!!(job&&!doneStates.has(job.status))
      const planning=editing||!start
      const initial=stage&&ref[0]?.ready?ref[0].session_id:null
      const previous=!finance?initial:null
      // A rush-order result belongs to the initial run visible when it was
      // submitted. Re-running the initial stage must not silently relink it.
      const compare=stage?start?.initial:ref[1]?.ready&&ref[1].initial===start?.session_id?ref[1].session_id:null
      const route=finance?'qp':'evolutionary'
      const decision=async body=>{
        if(body.action==='cancel'){if(start)edit(false);else onClose();return}
        if(running||lock.current)return
        lock.current=true
        setBusy(true);setError('')
        try{
          const params={stage,language:chinese()?'zh':'en'}
          if(!finance){
            Object.assign(params,{generations:body.generations,population_size:body.population_size})
            if(previous&&reuse)params.initial_session=previous
          }
          const res=await liveOptApi(finance?'/finance-trial':'/fashion-trial',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(params)})
          if(!finance){changeBudget(body.generations);ref.size=body.population_size}
          ref[stage]={...res,...params,initial}
          edit(false);pick(null)
        }catch(e){
          setError(e.status===409?local('上次试算还在运行，请稍后重试。','The previous trial is running. Try again soon.'):local('无法开始试算，请检查参数和网络连接。','Check your settings and connection, then retry.'))
        }finally{lock.current=false;setBusy(false)}
      }
      React.useEffect(()=>{
        if(job?.status==='succeeded'&&start)start.ready=true
      },[job?.status,start])
      const scenario=finance?
        (stage?local('美元货基最低占比提高到 20%，预期年化收益降至 3.9%。恒生科技 ETF 波动率升至 32%。','USD fund minimum 20%, expected yield 3.9%. Tech ETF volatility rises to 32%.'):
          local('30 万元分配到 8 类资产，权益合计不超过 35%，美元货基至少占 10%。','Allocate CNY 300,000 across 8 assets. Equities ≤ 35%, USD fund ≥ 10%.')):
        (stage?local('白 T 从 1,180 件增至 1,600 件，交期提前 2 小时。外协总量仍不超过 3,000 件。','420 extra tees, due two hours earlier. Outsourcing still capped at 3,000 pieces.'):
          local('3 条产线生产 12 款共 9,030 件服装，最多外协 3,000 件。安排各款的外协件数，平衡额外成本与客户满意度。','9,030 pieces, 12 styles, 3 lines. Outsource up to 3,000 pieces to balance extra costs and customer satisfaction.'))
      const labels=finance?[local('初始配置','Initial portfolio'),local('付款调整','Supplier payment')]:[local('初始排产','Initial plan'),local('直播追单','Rush order')]
      const offer={trial:true,kind:finance?'qp':'pareto',options:[route],selection:route,recommended:route,
        summary:scenario,population_size:start?.population_size||ref.size||defaultPopulationSize,generations:start?.generations||budget}
      const strategy=planning?h(React.Fragment,null,
        previous?h('label',{className:'lc-reuse'},h('input',{type:'checkbox',checked:reuse,onChange:e=>usePrior(e.target.checked)}),
          local('复用初排中的可行方案作为起点，最多占新种群的一半。','Seed up to half of the population with feasible initial plans.')):null,
        h(StrategyPanel,{key:stage,offer,busy,error,onDecide:decision})):null
      const reused=job?.progress?.reused_solution_count||0
      return h(FocusDialog,{title:finance?local('跨境店主闲钱配置','Seller portfolio'):local('澜筹 · 服装电商大促','lanchou · Apparel flash sale'),onClose:()=>{if(!busy)onClose()},className:planning?'lc-trial-plan':''},
        h('div',{className:'lc-line lc-toolbar'},labels.map((text,i)=>
          h('button',{key:i,type:'button',disabled:running,'aria-pressed':stage===i,onClick:()=>{
            if(i!==stage){ref.stage=i;setStage(i);pick(null);edit(false);setError('')}
          }},text)),
          !planning?h('span',{className:'lc-right'},finance?'HiGHS + SLSQP':'NSGA-II · '+local('种群 ','Population ')+start.population_size+' · '+start.generations+local(' 代',' generations')):null,
          !planning&&!running?h('button',{type:'button',className:'lc-review-again',onClick:()=>edit(true)},h(Glyph,{name:'Settings2'}),local('调整策略','Review strategy')):null),
        strategy,
        !planning?h(React.Fragment,null,
          h('p',null,scenario),
          job?.frames?.length?h(FrontPlot,{job,key:job.job_id,onPoint:pick}):running?h('p',{role:'status'},finance?local('正在计算有效前沿…','Computing efficient frontier…'):local('正在评估首批方案…','Evaluating initial population…')):null,
          job?.reconnecting?h('p',{role:'status'},local('正在恢复进度连接…','Reconnecting…')):null,
          doneStates.has(job?.status)&&job.status!=='succeeded'?h('p',{role:'alert'},local('试算未完成，请调整策略后重试。','The trial did not complete. Review the strategy and retry.')):null,
          finance&&job?.status==='succeeded'?h(PortfolioResult,{key:job.job_id,job,compare}):null,
          !finance&&stage?h('div',{className:'lc-receipt'},h(Glyph,{name:'RotateCcw'}),reused?
            local('复用 '+reused+' 份初排方案，按追单需求重新评估。','Re-evaluated '+reused+' initial plans for the rush order.'):
            local('使用全新种群。','Fresh population.')):null):null,
        finance?h('p',{className:'lc-trial-foot'},local('模拟数据 · 在不同收益门槛下最小化组合方差 · 不构成投资建议','Simulated data · Minimum variance at different return floors · Not investment advice')):
        h('div',{className:'lc-line lc-trial-foot'},h('span',null,local('每条线超过 18 小时后加班费加速增长。白 T 客户对迟发更敏感，满分 100 分。','Overtime costs accelerate after hour 18. White tee satisfaction drops faster with delays.')),
          !planning&&job?.status==='succeeded'?h('div',{className:'maple-decision lc-right'},h(ExplorerLink,{sessionId:job.session_id,turn:0,point,compare})):null))
    }

    function solveFailure(error){
      const reason=String(error||'')
      if(/previous plan has changed/i.test(reason))return local('其他窗口已更新方案，请查看最新一轮后重新确认。','The plan changed in another window. Review the latest round and try again.')
      if(/another window is solving/i.test(reason))return local('另一窗口正在求解同一方案，请在完成后再更新。','Another window is solving this plan. Wait for it to finish before updating.')
      if(/Evolutionary Search was requested/i.test(reason))return local('生成的模型不符合已确认的进化搜索策略，本轮未发布方案。请重新提交，或改选自动判断。','The model did not match the confirmed evolutionary search. No plan was published. Retry or choose Automatic.')
      if(/Exact Solver was requested/i.test(reason))return local('生成的模型不符合已确认的精确求解策略，本轮未发布方案。请检查线性条件或改选自动判断。','The model did not match the confirmed exact solver. No plan was published. Review linearity or choose Automatic.')
      if(/Separate Pareto objectives|confirmed Pareto search|Pareto search requires/i.test(reason))return local('没有生成可分别比较的目标值。请列出要同时考虑的目标后重试。','The model did not keep the objectives separate. List the goals to compare and retry.')
      if(/no feasible solution/i.test(reason))return local('本次搜索未找到可行方案，可检查约束或增加计算预算。','No feasible plan found. Review limits or increase the search budget.')
      if(/is infeasible/i.test(reason))return local('现有约束无法同时满足，请检查需求量和可用资源。','Constraints conflict. Check requirements and available resources.')
      return local('本次未生成可用方案，之前的方案未变。','No plan was accepted. Your previous plan is unchanged.')
    }

    function LiveOptProgress({ block, sessionId: conversationSessionId }) {
      const settled = 'kind' in block
      const payload = settled ? jsonResult(block) : null
      const args = callArgs(block)
      const initialJob = payload?.job || (payload?.job_id ? payload : null)
      const jobId = args.job_id || payload?.job_id || payload?.job?.job_id
      const job = useLiveJob(jobId, initialJob) || initialJob || {}
      useConversationLiveOptBinding(conversationSessionId, job.status==='succeeded'?job.session_id || payload?.session_id || payload?.job?.session_id:null)
      // Only optimization jobs get a progress card. Inspecting state, a trace or data is the
      // agent's own reading (its answer follows), and a failed lookup is not a failed solve.
      if (!jobId && !initialJob) return null
      const progress = job && typeof job.progress === 'object' ? job.progress : {}
      const status = job.status || (settled ? (block.isError ? 'failed' : 'queued') : 'queued')
      if(status==='awaiting_confirmation'&&progress.strategy)return h(StrategyReview,{job,conversation:conversationSessionId,key:jobId})
      const phase = job.phase || status
      const generation = Number(progress.generation)
      const total = Number(progress.total_generations)
      const hasGeneration = Number.isFinite(generation) && Number.isFinite(total) && total > 0
      const percent = hasGeneration ? Math.max(0, Math.min(100, Number(progress.percent) || generation * 100 / total)) : 0
      const title = status === 'succeeded' ? t('lanchou result') : t('lanchou progress')
      let message = progress.message || (settled && !payload ? textResult(block).split('\n')[0] : '')
      if (phase === 'restart_selected' && Number.isFinite(Number(progress.reused_solution_count))) {
        const count = progress.reused_solution_count
        if (progress.restart_skill === 'warm_restart_v1') {
          message = t('Warm restart selected: reusing and repairing {count} previous solutions, then filling fresh seeds.', { count })
        } else if (progress.restart_skill === 'population_transfer_v1') {
          message = t('Population transfer selected: directly reusing {count} compatible previous solutions.', { count })
        }
      }
      if(status==='cancelled')message=progress.reason==='expired'?local('策略确认已超时，本次未求解。','Confirmation expired. No run started.'):local('本次求解已取消，之前的方案未变。','Cancelled. Your previous plan is unchanged.')
      if(status==='interrupted')message=local('求解已中断，可重新提交需求。','Interrupted. Submit again to retry.')
      if(status==='failed')message=solveFailure(job.error?.message||initialJob?.error?.message)
      const restartSelected = phase === 'restart_selected' && progress.restart_skill
      const restartName = {
        full_restart_v1: t('Full'),
        warm_restart_v1: t('Warm'),
        population_transfer_v1: t('Transfer'),
      }[progress.restart_skill] || progress.restart_skill
      return React.createElement('section', { className: 'liveopt-card', 'data-status': status },
        React.createElement('div', { className: 'liveopt-head' },
          React.createElement('span', { className: 'liveopt-dot', 'data-state': status }),
          React.createElement('span', { className: 'liveopt-title' }, title),
          React.createElement('span', { className: 'liveopt-phase' }, phaseLabel(phase)),
          React.createElement('span', { className: 'liveopt-elapsed' }, formatElapsed(job.elapsed_seconds)),
        ),
        hasGeneration ? React.createElement('div', { className: 'liveopt-track', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': total, 'aria-valuenow': generation },
          React.createElement('div', { className: 'liveopt-fill', style: { width: `${percent}%` } }),
        ) : null,
        restartSelected
          ? React.createElement('div', { className: 'liveopt-metrics' },
              React.createElement(Metric, { label: t('Restart'), value: restartName }),
              React.createElement(Metric, { label: t('Reused solutions'), value: progress.reused_solution_count }),
              React.createElement(Metric, { label: t('History share'), value: Number.isFinite(Number(progress.history_population_ratio)) ? `${Math.round(Number(progress.history_population_ratio) * 100)}%` : '-' }),
              React.createElement(Metric, { label: t('Fresh share'), value: Number.isFinite(Number(progress.fresh_population_ratio)) ? `${Math.round(Number(progress.fresh_population_ratio) * 100)}%` : '-' }),
            )
          : hasGeneration || progress.feasible_count != null ? React.createElement('div', { className: 'liveopt-metrics' },
              React.createElement(Metric, { label: t('Generation'), value: hasGeneration ? `${generation} / ${total}` : '-' }),
              React.createElement(Metric, { label: t('Feasible'), value: progress.feasible_count }),
              React.createElement(Metric, { label: t('Archive'), value: progress.archive_size }),
              React.createElement(Metric, { label: t('Population'), value: progress.population_size }),
            ) : null,
        status==='succeeded'?h(SolverReceipt,{info:progress.solver_info||payload?.result?.solver_info}):
          !doneStates.has(status)&&progress.confirmed_strategy?h('div',{className:'lc-receipt'},h(Glyph,{name:'CircleCheck',size:15}),
            local('已确认 · ','Confirmed · ')+describeRoute(progress.confirmed_strategy,progress.confirmed_strategy.solver_preference).title,
            methodName(progress.solver_mode)||null):null,
        progress.restart_skill&&!restartSelected?h('div',{className:'lc-receipt'},h(Glyph,{name:'RotateCcw',size:15}),restartName,
          Number(progress.reused_solution_count)>0?local('复用 '+progress.reused_solution_count+' 份方案','Reused '+progress.reused_solution_count+' plans'):null):null,
        job.reconnecting ? h('span',{role:'status'},local('进度重连中…','Reconnecting…')) : null,
        h(EvolutionView,{job,key:jobId}),
        !job.frames?.length && message && phase !== 'generating_workbench' ? React.createElement('div', { className: 'liveopt-message' }, t(message)) : null,
      )
    }

    function SubmissionCard({ block, sessionId: conversationSessionId }) {
      const payload = 'kind' in block ? jsonResult(block) : null
      const args = callArgs(block)
      const interactive=payload?.status==='awaiting_confirmation'
      const current=useLiveJob(interactive?payload.job_id:null,null)
      useConversationLiveOptBinding(conversationSessionId, !interactive?(payload?.session_id||args.session_id):current?.status==='succeeded'?current.session_id:null)
      if(interactive){
        if(current?.status==='awaiting_confirmation'&&current.progress?.strategy)return h(StrategyReview,{job:current,conversation:conversationSessionId,key:payload.job_id})
        return null
      }
      return React.createElement('section', { className: 'liveopt-card' },
        React.createElement('div', { className: 'liveopt-head' },
          React.createElement('span', { className: 'liveopt-dot', 'data-state': 'queued' }),
          React.createElement('span', { className: 'liveopt-title' }, t('lanchou job')),
          React.createElement('span', { className: 'liveopt-phase' }, payload ? t('Submitted') : t('Submitting')),
        ),
      )
    }

    function DataCard({ block }) {
      const payload = 'kind' in block ? jsonResult(block) : null
      const tables = payload?.tables || []
      const documents = payload?.documents || []
      const labels = payload?.localization?.labels || {}
      const sources = new Map((payload?.schema_preview || []).map(s => [s.name, s.source_name]))
      if (block.isError) return React.createElement('div', { className: 'liveopt-card', role: 'alert' }, textResult(block).split('\n')[0])
      return React.createElement('section', { className: 'liveopt-card' },
        React.createElement('div', { className: 'liveopt-head' },
          React.createElement('span', { className: 'liveopt-dot' }),
          React.createElement('span', { className: 'liveopt-title' }, t('lanchou data')),
          React.createElement('span', { className: 'liveopt-phase' }, payload ? t('Prepared') : t('Preparing public tables')),
        ),
        payload ? React.createElement('div', { className: 'liveopt-metrics' },
          React.createElement(Metric, { label: t('Tables'), value: tables.length }),
          React.createElement(Metric, { label: t('Rows'), value: tables.reduce((sum, item) => sum + Number(item.rows || 0), 0) }),
          React.createElement(Metric, { label: t('Columns'), value: tables.reduce((sum, item) => sum + (item.columns || []).length, 0) }),
          React.createElement(Metric, { label: t('Documents'), value: documents.length }),
        ) : null,
        tables.length ? React.createElement('details', { className: 'liveopt-details' },
          React.createElement('summary', null, t('Table details')),
          React.createElement('div', { className: 'liveopt-table-wrap' },
            React.createElement('table', { className: 'liveopt-table' },
              React.createElement('thead', null, React.createElement('tr', null,
                [t('Table'), t('Rows'), t('Columns')].map((name) => React.createElement('th', { key: name }, name)),
              )),
              React.createElement('tbody', null, tables.map((item) => React.createElement('tr', { key: item.name },
                React.createElement('td', null, labels[item.name] || sources.get(item.name) || item.name),
                React.createElement('td', null, item.rows),
                React.createElement('td', null, (item.columns || []).map(column => column.source_name || labels[column.name] || column.name).join(', ')),
              ))),
            ),
          ),
        ) : null,
        documents.length ? React.createElement('div', { className: 'liveopt-section' },
          React.createElement('div', { className: 'liveopt-table-wrap' },
            React.createElement('table', { className: 'liveopt-table' },
              React.createElement('thead', null, React.createElement('tr', null,
                [t('Document'), t('Characters'), t('Status')].map((name) => React.createElement('th', { key: name }, name)),
              )),
              React.createElement('tbody', null, documents.map((item) => React.createElement('tr', { key: item.upload_id },
                React.createElement('td', null, item.filename),
                React.createElement('td', null, item.retained_chars),
                React.createElement('td', null, item.truncated ? t('Truncated to context limit') : t('Complete')),
              ))),
            ),
          ),
        ) : null,
      )
    }

    // Preserve the host editor’s file chips. Only the codec emits the model-facing upload receipt.
    const uploadSource = 'maple-workbook'
    const wirePattern = /\[LiveOpt upload: ([^\r\n]+?); id=([0-9a-f]{24})\]/g
    function fileDraft(text, existing, uploads) {
      const references = [...existing]
      const seen = new Set(existing.filter(r => r.source === uploadSource).map(r => JSON.parse(r.ref).id))
      for (const { filename, upload_id: id } of uploads) {
        if (seen.has(id)) continue
        if (!/^[0-9a-f]{24}$/.test(id)) throw new Error('Invalid upload receipt')
        const label = filename.replace(/[\r\n\[\]]/g, '_')
        if (text && !text.endsWith('\n')) text += '\n'
        references.push({ offset: text.length, length: label.length, label, clipboardText: label,
          ref: JSON.stringify({ id, label }), source: uploadSource, appearance: 'file' })
        text += label
        seen.add(id)
      }
      return { text, references }
    }
    function UploadLabel({ node }) {
      const name = node.data.label
      return React.createElement('span', { className: 'maple-file', title: name },
        React.createElement(Glyph, { name: /\.(csv|tsv|xlsx)$/i.test(name) ? 'FileSpreadsheet' : 'FileText' }), name)
    }
    function installFileRefs(ctx) {
      ctx.inject(['inputTriggers'], scope => {
        scope.effect(() => scope.inputTriggers.registerSource({
          name: uploadSource, trigger: '@', candidates: async () => [], onPick: () => undefined,
          codec: { async serialize(ref) {
            const { id, label } = JSON.parse(ref)
            if (!/^[0-9a-f]{24}$/.test(id) || /[\r\n\[\]]/.test(label)) throw new Error('Invalid upload receipt')
            return `[LiveOpt upload: ${label}; id=${id}]`
          } },
        }), 'maple: file references')
      })
      ctx.inject(['uiConversation'], scope => {
        scope.uiConversation.userText.register({
          id: uploadSource, order: 5,
          match(text, from) {
            wirePattern.lastIndex = from
            const hit = wirePattern.exec(text)
            if (hit) return { id: uploadSource, start: hit.index, end: wirePattern.lastIndex, data: { label: hit[1] } }
          },
        })
      })
      ctx.slots.inject('conversation.user.text.node', () => ctx.slots.register({
        name: 'conversation.user.text.node', key: uploadSource, priority: 100,
      }, UploadLabel))
    }

    function DocumentUploadButton({ input: inputProp, useInput, inputActions }) {
      const input = typeof useInput === 'function' ? useInput((state) => state) : inputProp
      const fileInput = React.useRef(null)
      const draftRef = React.useRef(input)
      const [state, setState] = React.useState({ phase: 'idle', count: 0, error: '' })
      draftRef.current = input
      const attached = (input?.occurrences || []).filter(item => item.source === uploadSource)
      const locked = input?.phase !== 'plain' || state.phase === 'uploading'

      async function uploadFiles(event) {
        const files = Array.from(event.target.files || [])
        event.target.value = ''
        if (!files.length) return
        if (files.length + attached.length > 12) {
          setState({ phase: 'error', error: t('Up to 12 files per message') })
          return
        }
        setState({ phase: 'uploading', count: files.length, error: '' })
        try {
          const uploaded = []
          for (const file of files) {
            const endpoint = `/liveopt-api/uploads?filename=${encodeURIComponent(file.name)}`
            const response = await fetch(endpoint, {
              method: 'POST',
              body: file,
              cache: 'no-store',
              credentials: 'same-origin',
              headers: { 'Content-Type': file.type || 'application/octet-stream' },
            })
            const payload = await response.json().catch(() => ({}))
            if (!response.ok || !payload.upload_id) throw new Error(payload.error || `Upload failed (${response.status})`)
            uploaded.push(payload)
          }
          const draft = draftRef.current
          if (draft.phase !== 'plain' || (!draft.draft && input?.draft)) throw new Error(t('Draft changed. Attach the files again.'))
          inputActions.setDraft(fileDraft(draft.draft, draft.occurrences, uploaded))
          setState({ phase: 'ready', count: uploaded.length, error: '' })
        } catch (error) {
          setState({ phase: 'error', count: 0, error: error instanceof Error ? error.message : String(error) })
        }
      }

      const label = state.phase === 'uploading'
        ? t('Uploading {count}', { count: state.count })
        : state.phase === 'error' ? t('Upload failed')
          : attached.length ? t('Documents {count}', { count: attached.length }) : t('Document')
      return React.createElement(React.Fragment, null,
        React.createElement('input', {
          ref: fileInput,
          type: 'file',
          multiple: true,
          hidden: true,
          accept: '.csv,.tsv,.json,.jsonl,.xlsx,.txt,.md,.markdown,.pdf,.docx',
          onChange: uploadFiles,
        }),
        React.createElement('button', {
          type: 'button',
          className: 'liveopt-upload-button',
          disabled: locked,
          'data-state': state.phase,
          title: state.error || t('Attach public documents or data to this optimization request'),
          onClick: () => fileInput.current?.click(),
        },
        React.createElement(Glyph, { name: 'Paperclip' }),
        React.createElement('span', null, label)),
      )
    }

    // Usage guide and one-click examples. Example workbooks are fictitious public data served
    // by the application or gateway. Upload and confirm them like a user-supplied file.
    // Every example exists in both interface languages, workbook included, and follows the
    // active locale: switching language re-renders the cards and changes what gets filled in.
    const LIVEOPT_EXAMPLES = [
      {"id":"opening","kind":"opening","icon":"Shirt","zh":{"name":"服装电商错峰发货","tags":["四仓联动","平台改址"],"facts":["32 批 · 9,150 件","提前开仓 · 加急"],"desc":"提前开仓越久，加班费越贵。9,150 件衣服从哪发、哪些批次加急，才能少花钱、少退货？","asset":"industry-opening-zh.xlsx","filename":"服装电商错峰发货.xlsx","prompt":"今天店里有 32 批衣服，四个仓都有货，可以自由选仓。想少花点仓配附加费，也想少些晚到引起的退货，不要把两项合成一个分数。平台改址还没确认，先按原收货点安排。照表里的调度规则排一下装车顺序、各仓加急批数和提前开仓档数。给我几套方案挑，列出每批从哪发、走哪个班次、提前多久，费用和预计退货量分别是多少。","update":"平台的改址单已经生效了。把平台通知里的改址单状态改成已生效，所有批次按改址后收货点重新排，原到货时限、费用规则和两个目标都不变。仍然要看每批的安排。"},"en":{"name":"Apparel dispatch","tags":["4 warehouses","Rerouting"],"facts":["32 batches · 9,150 items","Express & early opening"],"desc":"Balance the cost of early starts and express service against expected returns from late deliveries.","asset":"industry-opening-en.xlsx","filename":"apparel-dispatch.xlsx","prompt":"We have 32 batches of clothes. Any of our four warehouses can ship any batch. The new addresses are still pending, so use the original hubs. Follow the dispatch rules in the workbook. Choose the loading order, express counts and early-opening blocks per warehouse. Minimize surcharges and expected late returns as separate objectives. Show several plans with the warehouse, service, early minutes, fees and expected returns per batch.","update":"The change is confirmed. Set the notice to Active. Use the revised hub on every row, with the same deadlines, costs and objectives. Replan and keep the batch details."}},
      {"id":"coffee","kind":"coffee","icon":"Coffee","zh":{"name":"咖啡店高峰排班","tags":["12 个时段","门店人效"],"facts":["预计 591 单","一人一工位"],"desc":"早高峰排队太长，全天多排人又浪费。每小时安排几名咖啡师，能兼顾工时和顾客等候时间？","asset":"industry-coffee-zh.xlsx","filename":"咖啡店高峰排班.xlsx","prompt":"明天咖啡店早高峰估计人很多。我想少排些工时，又不想顾客等太久。照表里的客流和等候估算办法，每小时排几名咖啡师合适？总工时和人均等候时间分开看，给我几套方案选，每个时段的人数和等候分钟数也列出来。","update":"附近明天有活动，下午 3 点到 4 点的预计单量从 57 改成 65。其他不变，请重新排班，仍然分别看工时和人均等候。"},"en":{"name":"Coffee shop staffing","tags":["12 hours","Service"],"facts":["591 orders","One worker per station"],"desc":"Choose hourly staffing to limit paid hours and morning queues.","asset":"industry-coffee-en.xlsx","filename":"coffee-shop.xlsx","prompt":"Staff the coffee shop hour by hour using the demand and waiting model in the workbook. Minimize staff-hours and customer mean wait separately. Show a few plans with staff and estimated wait in minutes per hour.","update":"Increase demand from 57 to 65 during the 15:00 hour. Keep the other inputs and replan."}},
      {"id":"hall","kind":"hall","icon":"Thermometer","zh":{"name":"展馆空调节能","tags":["逐时温控","客流加权"],"facts":["10 个时段","预计 2,520 人次"],"desc":"下午最热，傍晚人最多。10 个时段的空调各设几度，能少用电，也让人逛得舒服？","asset":"industry-hall-zh.xlsx","filename":"展馆空调节能.xlsx","prompt":"展馆明天要开十个小时，省电和观众舒适我都在意。按表里每小时的室外温度、客流和计算办法，把空调温度排一下。用电量和不舒适度分开比较，给我几套方案挑，列出每小时的设定温度和用电量。","update":"傍晚有加场，17 点这一小时客流改为 720 人次。温度范围和其他数据不变，再给我几套方案。"},"en":{"name":"Exhibition cooling","tags":["Hourly setpoints","Visitors"],"facts":["10 hours","2,520 visits"],"desc":"Choose temperatures throughout the day to reduce energy use and visitor discomfort.","asset":"industry-hall-en.xlsx","filename":"gallery-cooling.xlsx","prompt":"Set hourly temperatures for a ten-hour exhibition. Apply the workbook model with forecast temperatures and hourly crowds. Minimize energy consumption and visitor discomfort separately. List several options with hourly setpoints and energy use.","update":"Revise visits in the 17:00 hour to 720, with other inputs unchanged. Replan."}},
      {
        id:'dispatch',kind:'dispatch',icon:'Route',
        zh:{
          name:'服装电商临时改仓',tags:['大幅变化','仓配'],facts:['32 批 · 9,150 件','四仓联动'],
          desc:'平台突然改了 24 批货的收货点。四仓都有货，哪些批次换仓发，哪些值得加急？',
          asset:'redispatch-zh.xlsx',filename:'服装电商临时改仓.xlsx',
          prompt:'我们服装店今天要发九千多件货。平台刚改了收货点，时间也催得紧。面单暂时锁在原仓，先别换发货仓，帮我看看哪几批值得加急。按表里的新收货点和新时限算，别超过各仓名额。我想少花点仓配费，也想少晚到一些，按表里的累计超时给我几个方案挑。',
          update:'平台刚同意重新打面单了，四个仓都有货，现在可以换发货仓。每个仓发八批，整批发，不要拆。收货点、时限和加急名额都不变。帮我重新排一下，和刚才只能从原仓发的方案比比，能省多少钱、少耽误多久？'
        },
        en:{
          name:'Apparel rerouting',tags:['Major change','Dispatch'],facts:['32 batches · 9,150 pieces','Four warehouses'],
          desc:'The marketplace switched receiving hubs for 24 batches. Choose warehouses and decide which shipments to expedite.',
          asset:'redispatch-en.xlsx',filename:'apparel-rerouting.xlsx',
          prompt:'Our apparel store has over 9,000 pieces to ship. The marketplace just changed receiving hubs and deadlines. Our shipping labels are locked, so keep the original warehouses and choose only which batches to expedite. Use the updated hubs and deadlines and respect express limits. Show options that trade off surcharges and late unit-hours.',
          update:'The marketplace now lets us reprint labels. We have stock at all four warehouses, so any warehouse can ship any batch. Each ships eight whole batches. Keep the updated hubs, deadlines and express limits. Compare the new options with the locked ones.'
        }
      },
      {"id":"sale","kind":"sale","icon":"Factory","zh":{"name":"服装电商大促","tags":["直播电商","外协决策"],"facts":["3 条产线 · 12 款 · 9,030 件","最多外协 3,000 件"],"desc":"三条产线赶直播订单。外协会加价，加班越来越贵，晚发还会影响客户满意度。哪些款该分出去？","asset":"example-sale.xlsx","filename":"服装电商大促排产.xlsx","prompt":"大促这批 9030 件衣服要在三条线上做，合作厂最多能接 3000 件。加班越久越贵，白 T 的客户又特别在意发货时间。每款分出去多少合适？\n按 Excel 的顺序、计费和满意度规则，分别降低增量生产成本（元）和满意度损失（分）。列出各款自产、外协、开工、完工、交期和费用，告诉我总体满意度。\n用 NSGA-II，种群 20，跑 {budget} 代，直接开始。","update":"直播间白 T 又卖了 420 件，A2 现在共 1600 件。客户还要提前两小时发货，截止改到第 8 小时。合作厂最多还是接 3000 件，其他都不变。按上次的两个目标和代数重新排一下，看看白 T 要分出去多少。","spoken":"按顺序列出：款号，产线，款名，件数，产能（件/小时），换款分钟，发货截止小时，外协上限 U，基础差价，加急系数。\nA1,A,条纹短袖,860,150,20,5,380,2.1,2.4\nA2,A,直播基础白T,1180,160,15,10,600,1.7,2\nA3,A,罗纹背心,720,135,25,15,300,2,2.5\nA4,A,印花短袖,980,148,30,20,420,2.3,2.7\nB1,B,亚麻衬衫,510,82,25,5,220,3.1,2.7\nB2,B,通勤衬衫,630,95,20,11,300,2.8,3.1\nB3,B,防晒开衫,580,90,25,16,250,3.5,3.9\nB4,B,牛仔衬衫,490,80,30,20,210,3.8,4.1\nC1,C,直筒长裤,640,100,25,5,280,2.7,3.3\nC2,C,运动短裤,950,130,15,10,460,2.3,3\nC3,C,阔腿裤,680,106,25,15,340,2.9,3.1\nC4,C,工装短裤,810,115,30,21,360,2.8,3.6\n三条线从零并行，每款选择整数外协量 q 在 0 到 U 内。自产按各线表内顺序累加换款分钟/60 和自产件数/产能。外协准时。每款外协费为 q×(基础差价+加急系数×q/U)。每条线常规工时 18 小时，超出 h 小时的加班费为 130h + 16h² 元，未超记零。目标一是各款外协差价和加急费加上三条线的加班费。每件按时交付满意度 100 分，晚发 t 小时得 100×exp(−(t/τ)^1.5) 分。A2 的 τ 为 2 小时，其余为 4 小时，外协准时得 100 分。目标二是 100 减全部订单按件数加权的平均满意度（分）。两个目标都越低越好。"},"en":{"name":"Apparel flash sale","tags":["E-commerce"],"facts":["3 lines · 12 styles · 9,030 pieces","3,000 outsourced pieces max"],"desc":"Overtime gets more expensive and late orders reduce customer satisfaction. Which styles should the partner make?","asset":"example-sale-en.xlsx","filename":"Apparel-flash-sale.xlsx","prompt":"We have 9,030 pieces and three lines. A partner can take up to 3,000. Follow the attached queue, cost and satisfaction rules. Minimize extra production cost (CNY) and satisfaction loss (points) separately. Show the in-house and outsourced quantities, hours, deadlines and costs per style, plus overall satisfaction. Run NSGA-II with 20 candidates for {budget} generations.","update":"Our livestream sold 420 more white tees. A2 now totals 1,600 pieces and the dispatch deadline moves up two hours to hour 8. Our partner can still take only 3,000 pieces. Keep all other conditions, objectives and generations unchanged. Replan and show how many white tees to send out.","spoken":"SKU,line,style,pieces,units/hour,setup minutes,deadline hours,outsourcing cap U,base,rush\nA1,A,Striped tee,860,150,20,5,380,2.1,2.4\nA2,A,Live-sale tee,1180,160,15,10,600,1.7,2\nA3,A,Ribbed tank,720,135,25,15,300,2,2.5\nA4,A,Printed tee,980,148,30,20,420,2.3,2.7\nB1,B,Linen shirt,510,82,25,5,220,3.1,2.7\nB2,B,Office shirt,630,95,20,11,300,2.8,3.1\nB3,B,Light cardigan,580,90,25,16,250,3.5,3.9\nB4,B,Denim shirt,490,80,30,20,210,3.8,4.1\nC1,C,Straight trousers,640,100,25,5,280,2.7,3.3\nC2,C,Gym shorts,950,130,15,10,460,2.3,3\nC3,C,Wide-leg pants,680,106,25,15,340,2.9,3.1\nC4,C,Cargo shorts,810,115,30,21,360,2.8,3.6\nKeep the line sequence. Choose 0..U whole outsourced units q per style. Each line starts at hour 0; add setup/60 and in-house units divided by rate for every lot. Partner fee q*(base+rush*q/U). After 18 hours per line, h = max(0, line finish − 18). Add 130h + 16h² CNY per line to outsourcing premiums. Each in-house piece late by t hours scores 100 exp(−(t/τ)^1.5), with τ = 2 hours for A2 and 4 otherwise. On-time and outsourced pieces score 100. Minimize extra production cost and 100 minus mean satisfaction over all pieces, separately."}},
      {
        id: 'garment',
        kind: 'manufacturing',
        icon: '\u{1F455}',
        zh: {
          name: '服装外贸排产',
          tags: ['制造业', '出海'],
          desc: '明天六批出口订单要验货、贴标、打包进港仓：给哪个班组、先做哪单、放哪个仓区？同时比较总成本与逾期。',
          facts: ['6 批订单 · 355 箱', '3 个班组 · 2 个仓区', '目标：成本↓ 逾期↓'],
          asset: 'example-garment.xlsx',
          filename: '服装外贸排产数据.xlsx',
          prompt: '我们是一家服装外贸小公司，明天有六批货要打包出港，订单、班组和仓区都在附件里。\n帮我排一下哪个班组做哪单、先做什么，再安排放哪个仓区。我想省点钱，也不想耽误客户截单，给我几种方案选。不能拆单、超仓区容量，也别让工人无限加班，具体规则按表里写的来。\n用遗传算法排一下。费用和逾期分开看，不要合成一个分数。工资是每个人的时薪，准备时间也要付整组的工资。其他按表里的规则，开始吧。',
          update: '客户刚通知，英国那批衬衫的截单改到中午十二点半，比原来提前两个小时。另外乙组有一个人请假，只剩三个人，其余条件和报价不变。\n在刚才的任务上重新排一下，还是同时看费用和逾期，计算规模也不变。新旧方案都保留下来，方便我比较。',
          spoken: '（示例数据未能自动上传，以下为等价的口述数据）\n订单：德国一号 针织短袖上衣 60箱 每箱6人工分钟 开工后4小时截单；英国二号 衬衫 80箱 每箱8分钟 6.5小时截单；法国三号 运动上衣 50箱 每箱7分钟 5小时截单；荷兰四号 童装 45箱 每箱9分钟 7小时截单；美国五号 卫衣 65箱 每箱7分钟 8小时截单；澳洲六号 休闲裤 55箱 每箱8分钟 7.5小时截单。\n班组：甲组3人 效率1.0 每人时薪22元；乙组4人 效率1.25 时薪32元；丙组2人 效率0.95 时薪24元；正常8小时，最多10小时，超出8小时按1.5倍。每单换单准备0.25小时。\n仓区：普通仓区 容量180箱 每箱仓储0.8元 短驳1.2元 短驳1.5小时；近港快速仓区 容量220箱 仓储1.8元 短驳2.5元 短驳0.35小时。\n逾期箱小时=（打包完成+短驳）晚于截单的小时数×箱数，求和。总成本=人工+仓储+短驳。',
        },
        en: {
          name: 'Apparel export packing',
          tags: ['Manufacturing', 'Export'],
          desc: 'Six export orders must be inspected, labelled and packed for the port warehouse tomorrow: which crew takes which order, in what sequence, and which staging area? Compare total cost against lateness.',
          facts: ['6 orders · 355 cartons', '3 crews · 2 staging areas', 'Goals: cost ↓ lateness ↓'],
          asset: 'example-garment-en.xlsx',
          filename: 'apparel-export-packing.xlsx',
          prompt: 'We are a small apparel exporter with six orders to pack and ship tomorrow; the orders, packing crews and staging areas are in the attached workbook.\nPlease decide which crew packs which order and in what sequence, then which staging area each order goes to. I want to save money without missing customer cut-offs, so give me several plans to choose from. Do not split orders, do not exceed staging-area capacity, and do not let crews work unlimited overtime; follow the rules in the workbook.\nUse a genetic algorithm. Keep cost and lateness as separate objectives rather than one score. Wages are per worker per hour, and setup time is paid for the whole crew. Everything else follows the workbook. Go ahead.',
          update: 'The customer just told us the UK shirt order now closes at 12:30, two hours earlier than before. Also, one worker in Crew B is off sick, so the crew has only three people; all other conditions and rates are unchanged.\nPlease re-plan on top of the previous task, still comparing cost and lateness with the same search size. Keep both the old and the new plans so I can compare them.',
          spoken: '(The example workbook could not be uploaded automatically; here is the same data in words.)\nOrders: DE-1 knit short-sleeve tops, 60 cartons, 6 labor minutes per carton, cut-off 4 h after start; UK-2 shirts, 80 cartons, 8 min, cut-off 6.5 h; FR-3 sports tops, 50 cartons, 7 min, 5 h; NL-4 kidswear, 45 cartons, 9 min, 7 h; US-5 hoodies, 65 cartons, 7 min, 8 h; AU-6 casual trousers, 55 cartons, 8 min, 7.5 h.\nCrews: Crew A, 3 workers, efficiency 1.0, CNY 22 per worker-hour; Crew B, 4 workers, efficiency 1.25, CNY 32; Crew C, 2 workers, efficiency 0.95, CNY 24. Regular day 8 h, at most 10 h, hours beyond 8 paid at 1.5x. Each order needs 0.25 h of changeover setup.\nStaging areas: Standard area, capacity 180 cartons, storage CNY 0.8 and shuttle CNY 1.2 per carton, shuttle time 1.5 h; Near-port express area, capacity 220 cartons, storage CNY 1.8, shuttle CNY 2.5, shuttle time 0.35 h.\nLate carton-hours = hours by which (packing finish + shuttle) passes the cut-off x cartons, summed over orders. Total cost = labor + storage + shuttle.',
        },
      },
      {
        id: 'finance',
        kind: 'finance',
        icon: '\u{1F4C8}',
        zh: {
          name: '跨境店主闲钱配置',
          tags: ['个人理财', '金融', '出海'],
          desc: '做跨境电商的个体店主有 30 万元闲钱，想在 8 类基金和 ETF 间分配，还要留美元付供应商货款：收益和波动怎么取舍？',
          facts: ['8 类基金/ETF · 相关系数表', '股票类 ≤35% · 美元货基 ≥10%', '目标：收益↑ 波动↓'],
          asset: 'example-finance.xlsx',
          filename: '店主闲钱配置数据.xlsx',
          prompt: '我是做跨境电商的个体店主，个人和店里一共有30万元闲钱，想在附件里的8类基金和ETF之间分配。\n希望预期收益尽量高、波动尽量小，给我几种可以挑的方案，不要把两个目标合成一个分数。\n每类的比例要在表里的上下限之内，股票类加起来不超过35%，美元货币基金至少留10%，用来付海外供应商的货款，具体口径按表里的规则来。\n用遗传算法求解吧。收益和波动分开看，组合波动按相关系数表算。开始吧。',
          update: '美联储刚降息，美元货币基金的预期年化收益从4.6%降到3.9%；恒生科技ETF最近波动变大，年化波动率从28%调到32%。\n另外下个月要给海外供应商付一笔货款，美元货币基金最低要留到20%。其他资产和规则不变。\n在刚才的方案上重新算一下，还是同时看收益和波动，新旧方案都留着，方便我比较。',
          spoken: '（示例数据未能自动上传，以下为等价的口述数据，模拟数据不构成投资建议）\n可配置资金30万元，必须全部配置，比例合计100%。\n美元货基 现金类 预期年化收益4.6% 波动0.8% 配置10%~40%；国债ETF 固收 2.3% 2.5% 0~50%；政金债ETF 固收 2.6% 3.0% 0~40%；信用债基金 固收 3.4% 4.2% 0~30%；沪深300ETF 权益 7.5% 19% 0~25%；中证500ETF 权益 8.6% 24% 0~20%；恒生科技ETF 权益 9.8% 28% 0~15%；黄金ETF 商品 5.2% 15% 0~15%。\n相关系数（按上面顺序）：美元货基 1,0.10,0.10,0.05,-0.02,-0.02,-0.05,0.05；国债 0.10,1,0.85,0.55,-0.20,-0.18,-0.12,0.15；政金债 0.10,0.85,1,0.60,-0.15,-0.12,-0.10,0.12；信用债 0.05,0.55,0.60,1,0.10,0.12,0.08,0.05；沪深300 -0.02,-0.20,-0.15,0.10,1,0.85,0.65,0.05；中证500 -0.02,-0.18,-0.12,0.12,0.85,1,0.60,0.03；恒生科技 -0.05,-0.12,-0.10,0.08,0.65,0.60,1,0.02；黄金 0.05,0.15,0.12,0.05,0.05,0.03,0.02,1。\n组合收益=Σ权重×收益；组合波动=sqrt(ΣΣ wi·wj·σi·σj·ρij)。',
        },
        en: {
          name: 'Spare cash for a cross-border seller',
          tags: ['Personal finance', 'Finance', 'Export'],
          desc: 'A cross-border e-commerce seller has CNY 300,000 of spare cash to split across 8 funds and ETFs, while keeping US dollars for supplier payments: how to trade return against volatility?',
          facts: ['8 funds/ETFs · correlation table', 'Equities ≤ 35% · USD money market ≥ 10%', 'Goals: return ↑ volatility ↓'],
          asset: 'example-finance-en.xlsx',
          filename: 'seller-spare-cash.xlsx',
          prompt: 'I run a cross-border e-commerce shop. Between me and the shop there is CNY 300,000 of spare cash, and I would like to split it across the 8 funds and ETFs in the attached workbook.\nI want expected return as high as possible and volatility as low as possible. Give me several plans to choose from, and do not merge the two goals into one score.\nEach weight must stay within the limits in the workbook, equities together may not exceed 35%, and at least 10% must stay in the USD money market fund to pay overseas suppliers; follow the workbook for the details.\nSolve it with a genetic algorithm. Keep return and volatility separate, and compute portfolio volatility from the correlation table. Go ahead.',
          update: 'The Fed just cut rates: the USD money market fund\'s expected annual return drops from 4.6% to 3.9%, and the Hang Seng Tech ETF has become more volatile, with annual volatility up from 28% to 32%.\nAlso, next month I have a large payment to an overseas supplier, so the USD money market fund must now be at least 20%. All other assets and rules are unchanged.\nPlease recompute on top of the previous plans, still comparing return and volatility, and keep both the old and the new plans so I can compare them.',
          spoken: '(The example workbook could not be uploaded automatically; here is the same data in words. Simulated data, not investment advice.)\nCNY 300,000 to invest, fully allocated; weights sum to 100%.\nUSD money market fund, cash, expected annual return 4.6%, volatility 0.8%, weight 10%-40%; Treasury ETF, fixed income, 2.3%, 2.5%, 0-50%; Policy bank bond ETF, fixed income, 2.6%, 3.0%, 0-40%; Credit bond fund, fixed income, 3.4%, 4.2%, 0-30%; CSI 300 ETF, equity, 7.5%, 19%, 0-25%; CSI 500 ETF, equity, 8.6%, 24%, 0-20%; Hang Seng Tech ETF, equity, 9.8%, 28%, 0-15%; Gold ETF, commodity, 5.2%, 15%, 0-15%.\nCorrelations (same order): USD MMF 1,0.10,0.10,0.05,-0.02,-0.02,-0.05,0.05; Treasury 0.10,1,0.85,0.55,-0.20,-0.18,-0.12,0.15; Policy bank 0.10,0.85,1,0.60,-0.15,-0.12,-0.10,0.12; Credit 0.05,0.55,0.60,1,0.10,0.12,0.08,0.05; CSI 300 -0.02,-0.20,-0.15,0.10,1,0.85,0.65,0.05; CSI 500 -0.02,-0.18,-0.12,0.12,0.85,1,0.60,0.03; Hang Seng Tech -0.05,-0.12,-0.10,0.08,0.65,0.60,1,0.02; Gold 0.05,0.15,0.12,0.05,0.05,0.03,0.02,1.\nPortfolio return = sum of weight x return; portfolio volatility = sqrt(sum_i sum_j wi wj si sj rho_ij).',
        },
      },
    ]

    function exampleCopy(example) {
      return example[localeService?.getSnapshot().active === 'en' ? 'en' : 'zh']
    }

    const GUIDE_STEPS = [
      ['Pick an example or upload data', 'Click an example below to fill it in, or use “+ Document” at the bottom left of the input box to upload your own Excel/CSV.'],
      ['Describe the need in plain words', 'Say what to decide, what should improve and which rules must hold. No formulas needed.'],
      ['Confirm, then solve', 'lanchou first confirms the data and the model, then calls the solver for a set of plans to choose from.'],
      ['Compare and pick a plan', 'Click points on the Pareto chart in the Solutions view, check the details, and download CSV/JSON.'],
      ['Requirements changed? Just say so', 'Describe the change in the same conversation; earlier solutions are reused for a fast update, and old and new plans are both kept.'],
    ]

    function exampleAsset(copy) {
      return /^(redispatch|industry)-/.test(copy.asset) ? '/liveopt-api/examples/'+copy.asset : '/maple-login/assets/'+copy.asset+'?v=2'
    }

    async function uploadExampleWorkbook(copy) {
      const asset = await fetch(exampleAsset(copy), { cache: 'no-store', credentials: 'same-origin' })
      if (!asset.ok) throw new Error(`Example unavailable (${asset.status})`)
      const body = await asset.blob()
      const response = await fetch(`/liveopt-api/uploads?filename=${encodeURIComponent(copy.filename)}`, {
        method: 'POST',
        body,
        cache: 'no-store',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok || !payload.upload_id) throw new Error(payload.error || `Upload failed (${response.status})`)
      return payload
    }

    function useInputState(props) {
      return typeof props.useInput === 'function' ? props.useInput((s) => s) : props.input
    }

    // Status lines keep a message key, not text, so they follow a later language switch.
    function useExampleFill(input, inputActions) {
      const [state, setState] = React.useState({ id: '', phase: 'idle', message: '' })
      const locked = !inputActions || input?.phase !== 'plain' || state.phase === 'uploading'
      async function fill(example, which = 'prompt', budget = defaultGenerations) {
        if (!inputActions) return
        const source = exampleCopy(example)
        const copy = {...source, prompt:source.prompt.replace('{budget}',String(budget))}
        if (which === 'update') {
          inputActions.setDraft(copy.update)
          setState({ id: example.id, phase: 'ready', message: 'Update filled in; review it, then send' })
          return
        }
        const snapshot = inputActions.captureInsertion()
        const changed = () => snapshot.draftRev !== inputActions.captureInsertion().draftRev
        setState({ id: example.id, phase: 'uploading', message: 'Uploading sample data...' })
        try {
          const reference = await uploadExampleWorkbook(copy)
          if (changed()) return setState({ id: example.id, phase: 'error', message: 'Draft changed. Example not inserted.' })
          inputActions.setDraft(fileDraft(copy.prompt, [], [reference]))
          setState({ id: example.id, phase: 'ready', message: 'Request filled in and data uploaded; press Enter to send' })
        } catch (error) {
          if (changed()) return setState({ id: example.id, phase: 'error', message: 'Draft changed. Example not inserted.' })
          if (!copy.spoken) return setState({ id: example.id, phase: 'error', message: 'Workbook upload failed. Retry or attach the example workbook.' })
          inputActions.setDraft(`${copy.prompt}\n${copy.spoken}`)
          setState({ id: example.id, phase: 'error', message: 'Sample upload failed; the data was filled in as text instead' })
        }
      }
      return { state, locked, fill }
    }

    function LiveOptGuide(props) {
      const [apparel,showApparel]=React.useState(false)
      const featured=LIVEOPT_EXAMPLES.filter(item=>apparel?
        !['coffee','hall','finance'].includes(item.kind):['opening','coffee','hall','finance'].includes(item.kind))
      const resume=usePendingRecovery()
      const [trial,showTrial] = React.useState(false)
      const trialState=React.useRef({stage:0})
      const financeState=React.useRef({stage:0})
      const dispatchState=React.useRef({})
      const [budget,changeBudget] = React.useState(defaultGenerations)
      const { state, locked, fill } = useExampleFill(useInputState(props), props.inputActions)
      React.useEffect(()=>{
        if(state.phase==='ready')props.onFilled?.()
      },[state.phase])
      return React.createElement('section', { className: props.picker?'liveopt-guide lc-picker-body':'liveopt-guide', 'aria-label': t('Try an example') },
        props.picker?null:resume,
        props.picker?null:React.createElement('details', { className: 'maple-help' },
          React.createElement('summary', null, React.createElement(Glyph, { name: 'BookOpen' }), t('How to use')),
        React.createElement('ol', { className: 'liveopt-guide-steps' },
          GUIDE_STEPS.map(([title, text], index) => React.createElement('li', { key: title },
            React.createElement('span', { className: 'liveopt-guide-step-no', 'aria-hidden': true }, String(index + 1)),
            React.createElement('strong', null, t(title)),
            React.createElement('span', null, t(text)))))),
        React.createElement('div', { className: 'liveopt-guide-head' },
          React.createElement('div', { className: 'liveopt-guide-title' }, props.picker?local('选择场景','Choose a scenario'):t('Try an example')),
          h('div',{className:'lc-switch',role:'group','aria-label':local('案例分类','Example categories')},
            h('button',{type:'button','aria-pressed':!apparel,onClick:()=>showApparel(false)},local('行业精选','Featured')),
            h('button',{type:'button','aria-pressed':apparel,onClick:()=>showApparel(true)},local('服装专题','Apparel')))),
        React.createElement('div', { className: 'liveopt-examples' },
          featured.map((example) => {
            const copy = exampleCopy(example)
            return React.createElement('article', { key: example.id, className: 'liveopt-example'+(example.kind==='sale'?' lc-feature':''), 'data-kind': example.kind },
              React.createElement('div', { className: 'liveopt-example-head' },
                React.createElement('span', { className: 'liveopt-example-icon', 'aria-hidden': true },
                  React.createElement(Glyph, { name: example.icon, size: 21 })),
                React.createElement('div', null,
                  React.createElement('div', { className: 'liveopt-example-name' }, copy.name),
                  React.createElement('div', { className: 'liveopt-example-tags' },
                    copy.tags.map((tag) => React.createElement('span', { key: tag, className: 'liveopt-example-tag' }, tag)))),
                example.kind==='sale'?h(BudgetSelect,{value:budget,onChange:changeBudget,disabled:locked}):null),
              React.createElement('p', { className: 'liveopt-example-desc' }, copy.desc),
              React.createElement('div', { className: 'liveopt-example-facts' },
                copy.facts.map((fact) => React.createElement('span', { key: fact }, fact))),
              React.createElement('div', { className: 'liveopt-example-actions' },
                React.createElement('a', { href: exampleAsset(copy), download: copy.filename, title: copy.filename },
                  React.createElement(Glyph, { name: 'FileSpreadsheet' }), t('Example workbook'), ' .xlsx'),
                example.kind==='dispatch'?h('button',{className:'lc-trial lc-dispatch-run',type:'button',onClick:()=>showTrial('dispatch')},h(Glyph,{name:'ChartSpline'}),local('直接试算','Quick run')):null,
                example.kind==='sale'?h('button',{className:'lc-trial',type:'button',onClick:()=>showTrial('sale')},h(Glyph,{name:'ChartSpline'}),local('直接试算','Quick run')):example.kind==='finance'?h('button',{className:'lc-trial lc-finance',type:'button',onClick:()=>showTrial('finance')},h(Glyph,{name:'ChartSpline'}),local('求解器试算','QP solver')):null,
                props.picker?h('button',{type:'button',className:'lc-picker-update',disabled:locked,
                  onClick:()=>fill(example,'update')},local('填入更新','Fill update')):null,
                React.createElement('button', {
                  type: 'button', className: 'liveopt-primary-button', disabled: locked,
                  onClick: () => fill(example,'prompt',budget),
                }, t('Fill in example')),
                state.id === example.id ? React.createElement('span', { className: 'liveopt-example-status', 'data-state': state.phase, role: 'status' }, t(state.message)) : null))
          })),
        trial==='dispatch'?h(DispatchTrial,{trialState:dispatchState,onClose:()=>showTrial(false)}):
        trial?h(Trial,{key:trial,finance:trial==='finance',budget,changeBudget,trialState:trial==='finance'?financeState:trialState,onClose:()=>showTrial(false)}):null,
        React.createElement('p', { className: 'liveopt-guide-note' },
          props.picker?local('示例均使用模拟数据，理财案例不构成投资建议。','All examples use simulated data. The portfolio example is not investment advice.'):t('After the first plans arrive, click “Examples” next to the input box to fill in the matching update and see dynamic re-planning. All examples use simulated business data; the finance example is not investment advice.')))
    }

    function ExampleMenuButton(props) {
      const input = useInputState(props)
      const [open,setOpen] = React.useState(false)
      const close=()=>setOpen(false)
      return h('div',{className:'liveopt-example-menu'},
        h('button',{type:'button',className:'liveopt-upload-button',disabled:!props.inputActions||input?.phase!=='plain',
          'aria-haspopup':'dialog','aria-expanded':open,title:t('Fill in an example request or update'),
          onClick:()=>setOpen(true)},h(Glyph,{name:'FileSpreadsheet',size:15}),h('span',null,t('Examples'))),
        open?h(FocusDialog,{className:'lc-picker',title:local('示例库','Examples'),onClose:close},
          h(LiveOptGuide,{...props,picker:true,onFilled:close})):null)
    }

    // Visible language switch in the sidebar foot, next to About. The choice is the app's own
    // locale (interface and agent replies) and is mirrored into maple_lang for the sign-in page.
    function LanguageGlyph() {
      return React.createElement('svg', {
        viewBox: '0 0 24 24', width: 16, height: 16, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
      ['m5 8 6 6', 'm4 14 6-6 2-3', 'M2 5h12', 'M7 2h1', 'm22 22-5-10-5 10', 'M14 18h6'].map((d) => React.createElement('path', { key: d, d })))
    }

    function LiveOptLanguageSwitch({ wide }) {
      const active = localeService.getSnapshot().active === 'en' ? 'en' : 'zh'
      const choose = (value) => { if (value !== active) localeService.setLocale(value) }
      // The collapsed rail is one icon wide and already holds About; the switch shows once the
      // sidebar is expanded (and in More → Settings), so nothing gets clipped.
      if (!wide) return null
      return React.createElement('div', { className: 'liveopt-lang', role: 'group', 'aria-label': t('Language'), title: t('Language') },
        React.createElement(LanguageGlyph),
        React.createElement('span', { className: 'liveopt-lang-seg' },
          React.createElement('button', { type: 'button', lang: 'zh-CN', 'aria-pressed': active === 'zh', onClick: () => choose('zh') }, '中文'),
          React.createElement('button', { type: 'button', lang: 'en', 'aria-pressed': active === 'en', onClick: () => choose('en') }, 'EN')))
    }

    // One workspace per account. On the public site (maple-policy marks <html data-maple-lock>)
    // every account owns exactly one workspace, /data/workspace/<name> from accounts.json, served
    // by auth.py at /maple-login/me.json. The hero's workspace menu is replaced by this lock: it
    // opens no menu and moves a blank or unselected conversation onto the account's workspace, so
    // users only manage their own sessions. Another DSH instance sharing this bundle is unaffected.
    function workspaceLockEnabled() {
      return typeof document !== 'undefined' && document.documentElement.getAttribute('data-maple-lock') === '1'
    }

    let accountWorkspaceRequest
    let accountWorkspaceKnown
    let waitForWorkspaceReady=null
    function accountWorkspacePath() {
      if (!accountWorkspaceRequest) {
        accountWorkspaceRequest = fetch('/maple-login/me.json', { credentials: 'same-origin', cache: 'no-store' })
          .then((response) => (response.ok ? response.json() : null))
          .then((me) => (me && typeof me.workspace === 'string' && me.workspace ? `/data/workspace/${me.workspace}` : null))
          .catch(() => null)
          .then((path) => { accountWorkspaceKnown = path; return path })
      }
      return accountWorkspaceRequest
    }

    function LiveOptWorkspaceLock({ open, selectedId, onPick, onClose, useWorkspaces }) {
      const [lockedPath, setLockedPath] = React.useState(accountWorkspaceKnown)
      React.useEffect(() => {
        let live = true
        accountWorkspacePath().then((path) => { if (live) setLockedPath(path) })
        return () => { live = false }
      }, [])
      const items = useWorkspaces((snapshot) => snapshot.items) || []
      // Until the account's path is known, wait; if it cannot be read, the first workspace is the
      // account's own (new accounts are created with exactly one).
      const locked = lockedPath === undefined ? undefined
        : items.find((workspace) => workspace.path === lockedPath) || items[0]
      const lockedId = locked ? locked.workspaceId : undefined
      const attempted = React.useRef('')
      React.useEffect(() => { if (open) onClose() }, [open])
      React.useEffect(() => {
        if (lockedId === undefined) return
        // Once the account's workspace is selected, a later loss of the selection (for example
        // archiving the last session) is a new situation and may be corrected again.
        if (selectedId === lockedId) { attempted.current = ''; return }
        const attempt = `${selectedId || ''}>${lockedId}`
        if (attempted.current === attempt) return // a failed move is not retried in a loop
        let live=true
        const select=()=>{
          if(!live||attempted.current===attempt)return
          attempted.current = attempt
          onPick(lockedId)
        }
        // If the previous Session is still opening, moving the workspace now
        // would release the sidebar's reference before it becomes usable.
        const ready=waitForWorkspaceReady?.()
        if(ready)ready.then(select,select)
        else select()
        return ()=>{live=false}
      }, [lockedId, selectedId])
      return null
    }

    const chartColors = ['#139b8e', '#3b6fd8', '#d18417', '#9a55b5', '#cc5268', '#548f3b']

    function numericExtent(values) {
      const finite = values.map(Number).filter(Number.isFinite)
      if (!finite.length) return null
      const minimum = Math.min(...finite)
      const maximum = Math.max(...finite)
      const padding = Math.max(1e-9, (maximum - minimum) * .06)
      return [minimum - padding, maximum + padding]
    }

    function scale(value, extent, start, end) {
      if (!extent || !Number.isFinite(Number(value))) return start
      const span = Math.max(1e-12, extent[1] - extent[0])
      return start + (Number(value) - extent[0]) * (end - start) / span
    }

    function formatNumber(value) {
      const number = Number(value)
      if (!Number.isFinite(number)) return '-'
      const magnitude = Math.abs(number)
      if (magnitude >= 10000 || (magnitude > 0 && magnitude < .001)) return number.toExponential(2)
      return Number(number.toPrecision(4)).toString()
    }

    function ObjectiveHistoryCharts({ series }) {
      if (!Array.isArray(series) || !series.length) return null
      return React.createElement('div', { className: 'liveopt-chart-grid' },
        series.map((item, index) => React.createElement(ObjectiveChart, { key: item.name || index, item, color: chartColors[index % chartColors.length] })),
      )
    }

    function ObjectiveChart({ item, color }) {
      const points = (item.points || []).filter(point => [point.minimum, point.mean, point.maximum].every(Number.isFinite))
      if (!points.length) return null
      const xExtent = numericExtent(points.map((point) => point.generation))
      const yExtent = numericExtent(points.flatMap((point) => [point.minimum, point.mean, point.maximum]))
      function polylineFor(key) {
        return points.filter((point) => Number.isFinite(Number(point[key]))).map((point) => {
          const x = scale(point.generation, xExtent, 34, 294)
          const y = scale(point[key], yExtent, 128, 12)
          return `${x.toFixed(2)},${y.toFixed(2)}`
        }).join(' ')
      }
      const rangePoints = points.filter((point) => Number.isFinite(Number(point.maximum)))
      const rangePolygon = [
        ...rangePoints.map((point) => {
          const x = scale(point.generation, xExtent, 34, 294)
          const y = scale(point.maximum, yExtent, 128, 12)
          return `${x.toFixed(2)},${y.toFixed(2)}`
        }),
        ...[...rangePoints].reverse().map((point) => {
          const x = scale(point.generation, xExtent, 34, 294)
          const y = scale(point.minimum, yExtent, 128, 12)
          return `${x.toFixed(2)},${y.toFixed(2)}`
        }),
      ].join(' ')
      return React.createElement('div', { className: 'liveopt-chart-panel' },
        React.createElement('div', { className: 'liveopt-chart-name', title: item.name }, item.name),
        React.createElement('svg', { className: 'liveopt-chart', viewBox: '0 0 306 148', role: 'img', 'aria-label': `${item.name} by generation` },
          React.createElement('line', { className: 'liveopt-chart-axis', x1: 34, y1: 128, x2: 294, y2: 128 }),
          React.createElement('line', { className: 'liveopt-chart-axis', x1: 34, y1: 12, x2: 34, y2: 128 }),
          rangePolygon ? React.createElement('polygon', { className: 'liveopt-chart-band', style: { fill: color }, points: rangePolygon }) : null,
          React.createElement('polyline', {style:{fill:'none',stroke:'#8852a7',strokeWidth:1.6,strokeDasharray:'5 3'}, points:polylineFor('minimum')}),
          React.createElement('polyline', { className: 'liveopt-chart-mean', style: { stroke: color }, points: polylineFor('mean') }),
          React.createElement('text', { className: 'liveopt-chart-text', x: 34, y: 141 }, `g ${Math.min(...points.map((point) => Number(point.generation)))}`),
          React.createElement('text', { className: 'liveopt-chart-text', x: 263, y: 141 }, `g ${Math.max(...points.map((point) => Number(point.generation)))}`),
          React.createElement('text', { className: 'liveopt-chart-text', x: 2, y: 17 }, formatNumber(yExtent?.[1])),
          React.createElement('text', { className: 'liveopt-chart-text', x: 2, y: 128 }, formatNumber(yExtent?.[0])),
        ),
        React.createElement('div', { className: 'liveopt-legend' },
          React.createElement('span', null, t('Solid: mean')),
          React.createElement('span', null, t('Dashed: generation best')),
          React.createElement('span', null, t('Band: population range')),
        ),
      )
    }

    function AcceptedChart({sessionId,record}){
      const [key,setKey]=React.useState(null)
      const job=useLiveJob(key,null)
      const [point,select]=React.useState(null)
      const turn=Number(record.turn)
      React.useEffect(()=>{
        if(!sessionId||!Number.isInteger(turn)||record.objective_names?.length!==2)return
        let active=true
        liveOptApi('/solution-options/'+encodeURIComponent(sessionId)+'?turn='+turn+'&view=front')
          .then(r=>{if(active)setKey(r.job_id)}).catch(()=>{})
        return ()=>{active=false}
      },[sessionId,turn,record.objective_names?.length])
      if(job?.frames?.length)return h(React.Fragment,null,
        h(FrontPlot,{job,sessionId,turn,onPoint:select}),
        point?h('div',{className:'maple-decision'},h(ExplorerLink,{sessionId,turn,point})):null)
      return h(PopulationChart,{population:record.population_preview,pareto:record.pareto_preview,objectiveNames:record.objective_names})
    }

    function PopulationChart({ population, pareto, objectiveNames }) {
      const all = Array.isArray(population) ? population.filter((point) => point.feasible !== false) : []
      const front = Array.isArray(pareto) ? pareto.filter((point) => point.feasible !== false) : []
      const plotted = [...all, ...front]
      const width = Math.max(...plotted.map((point) => (point.objectives || []).length), 0)
      if (width < 1) return null
      const xValues = plotted.map((point) => Number((point.objectives || [])[0])).filter(Number.isFinite)
      const yValues = width > 1
        ? plotted.map((point) => Number((point.objectives || [])[1])).filter(Number.isFinite)
        : plotted.map((_point, index) => index)
      const xExtent = numericExtent(xValues)
      const yExtent = numericExtent(yValues)
      function circles(points, className, radius) {
        return points.map((point, index) => {
          const objectives = point.objectives || []
          const x = scale(objectives[0], xExtent, 42, 294)
          const yValue = width > 1 ? objectives[1] : index
          const y = scale(yValue, yExtent, 128, 12)
          return React.createElement('circle', { key: `${className}-${point.solution_index}-${index}`, className, cx: x, cy: y, r: radius })
        })
      }
      const xName = objectiveNames?.[0] || 'objective 1'
      const yName = width > 1 ? (objectiveNames?.[1] || 'objective 2') : 'solutions'
      return React.createElement(React.Fragment, null,
        React.createElement('svg', { className: 'liveopt-chart', viewBox: '0 0 306 148', role: 'img', 'aria-label': 'Final population and Pareto solution set' },
          React.createElement('line', { className: 'liveopt-chart-axis', x1: 42, y1: 128, x2: 294, y2: 128 }),
          React.createElement('line', { className: 'liveopt-chart-axis', x1: 42, y1: 12, x2: 42, y2: 128 }),
          circles(all, 'liveopt-chart-pop', 2.6),
          circles(front, 'liveopt-chart-pareto', 4),
          React.createElement('text', { className: 'liveopt-chart-text', x: 185, y: 142 }, xName),
          React.createElement('text', { className: 'liveopt-chart-text', x: 3, y: 10 }, yName),
        ),
        React.createElement('div', { className: 'liveopt-legend' },
          React.createElement('span', { className: 'liveopt-legend-item' }, React.createElement('span', { className: 'liveopt-swatch' }), t('Final population ({count})', { count: all.length })),
          React.createElement('span', { className: 'liveopt-legend-item' }, React.createElement('span', { className: 'liveopt-swatch', 'data-kind': 'pareto' }), t('Pareto set ({count})', { count: front.length })),
          width > 2 ? React.createElement('span', null, t('Plot shows objectives 1 and 2; all objectives are exported.')) : null,
        ),
      )
    }

    function useLiveResult(sessionId, initialPayload) {
      const complete = initialPayload && Array.isArray(initialPayload.population_preview)
      const [result, setResult] = React.useState(complete ? initialPayload : null)
      const [error, setError] = React.useState('')
      React.useEffect(() => {
        setError('')
        setResult(complete ? initialPayload : null)
        if (!sessionId || complete) return undefined
        let active = true
        let endpoint = String(initialPayload?.result_url || `/results/${encodeURIComponent(sessionId)}`)
          .replace(/^\/liveopt-api/, '')
        const retainedTurn = initialPayload?.turn
        if (retainedTurn != null && !/[?&]turn=/.test(endpoint) && Number.isInteger(Number(retainedTurn))) {
          endpoint += (endpoint.includes('?') ? '&' : '?') + 'turn=' + Number(retainedTurn)
        }
        liveOptApi(endpoint)
          .then((payload) => { if (active) setResult(payload) })
          .catch((reason) => { if (active) setError(reason instanceof Error ? reason.message : String(reason)) })
        return () => { active = false }
      }, [sessionId, initialPayload?.turn, initialPayload?.result_url, complete])
      return { result, error }
    }

    // The host collapses tool blocks after a turn. Keep a compact receipt next
    // to that turn, using the original tool result rather than the latest session.
    function outcomeForTurn(nodes,turn,seq){
      const start=Number(turn?.start?.seq)
      const end=Number(turn?.end?.seq??seq)
      if(!Number.isFinite(start)||!Number.isFinite(end))return null
      let exported,job
      for(let i=nodes.length-1;i>=0;i--){
        const row=nodes[i]
        if(row.kind!=='tool-result'||!(row.seq>=start&&row.seq<=end))continue
        const name=row.call?.name
        if(name==='mcp__liveopt__liveopt_export'&&!exported){
          const result=jsonResult(row)
          if(result?.session_id&&result.turn!=null)exported=result
        }
        if(name==='mcp__liveopt__liveopt_wait'){
          const result=jsonResult(row)
          if(result?.job_id){job=result;break}
        }
      }
      if(job&&doneStates.has(job.status)&&job.status!=='succeeded'){
        return {stopped:job.status,reason:job.progress?.reason,error:job.error?.message||''}
      }
      const result=job?.result
      if(!exported&&!result?.session_id)return null
      if(exported&&result&&(exported.session_id!==result.session_id||exported.turn!==result.turn))return null
      const accepted=result?.accepted
      const rows=accepted?.archive?.length?accepted.archive:accepted?.best?[accepted.best]:[]
      const ranges=exported?.objective_ranges||(!accepted?.archive_size||rows.length>=accepted.archive_size?
        (result?.objective_names||[]).map((_,i)=>{
          const values=rows.filter(c=>c.feasible).map(c=>c.objectives?.[i]).filter(Number.isFinite)
          return values.length?[Math.min(...values),Math.max(...values)]:null
        }):[])
      return {
        sessionId:exported?.session_id||result?.session_id,turn:exported?.turn??result?.turn,
        method:exported?.solver_info||result?.solver_info,
        names:exported?.objective_names||result?.objective_names||[],ranges,
        count:exported?.solution_count??accepted?.archive_size,
        downloads:exported?.downloads||[]
      }
    }

    function useSavedPreference(sessionId,turn,anchor){
      const [value,setValue]=React.useState(null)
      React.useEffect(()=>{
        setValue(null)
        if(!sessionId||!Number.isInteger(turn)||turn<0)return
        const controller=new AbortController()
        const channel=typeof BroadcastChannel==='function'?new BroadcastChannel('lanchou-preference'):null
        let current=0,visible=false
        const check=()=>{
          const call=++current
          liveOptApi('/solution-preferences/'+encodeURIComponent(sessionId)+'?turn='+turn,{signal:controller.signal})
            .then(data=>{if(call===current&&!controller.signal.aborted)setValue(data.preference)})
            .catch(()=>{})
        }
        const changed=evt=>{
          if(evt.data?.sessionId===sessionId&&evt.data?.turn===turn)check()
        }
        const focus=()=>{if(visible)check()}
        if(channel)channel.addEventListener('message',changed)
        else window.addEventListener('focus',focus)
        const observer=new IntersectionObserver(entries=>{
          visible=entries.some(e=>e.isIntersecting)
          if(visible&&current===0)check()
        })
        observer.observe(anchor.current)
        return ()=>{
          controller.abort()
          observer.disconnect()
          channel?.close()
          window.removeEventListener('focus',focus)
        }
      },[sessionId,turn,anchor])
      return value
    }

    function SavedChoice({sessionId,turn,names}){
      const anchor=React.useRef(null)
      const value=useSavedPreference(sessionId,turn,anchor)
      return h('div',{className:'lc-picked',ref:anchor},value?
        h(React.Fragment,null,
          h('strong',null,h(Glyph,{name:'CircleCheck',size:15}),local('已保存偏好 · ','Saved · ')+value.label),
          (value.objectives||[]).map((v,i)=>h('span',{key:i},(names[i]||value.objective_names?.[i]||('F'+(i+1)))+' '+fmtValue(v)))):null)
    }

    function TurnOutcome({turn,seq,useConversation}){
      const nodes=useConversation(snapshot=>snapshot.views.get('chat')?.legacy.nodes||EMPTY_NODES)
      const item=React.useMemo(()=>outcomeForTurn(nodes,turn,seq),[nodes,turn,seq])
      if(!item)return null
      if(item.stopped){
        const message=item.stopped==='cancelled'?
          (item.reason==='expired'?local('确认超时，本次未启动求解。','Confirmation expired. No solve was started.'):local('已取消求解，之前的方案未变。','Cancelled. Your previous plan is unchanged.')):
          solveFailure(item.error)
        return h('section',{className:'lc-outcome','data-stop':item.stopped},h('div',{className:'lc-note'},h(Glyph,{name:'Info',size:16}),message))
      }
      if(!item.sessionId||!Number.isInteger(item.turn))return null
      const round=item.turn+1
      const files=item.downloads.filter(v=>[item.downloads.some(d=>d.name==='solutions_localized.csv')?'solutions_localized.csv':'solutions.csv','liveopt_results.zip'].includes(v.name))
      const multiple=item.count>1
      return h('section',{className:'lc-outcome','data-turn':item.turn},
        h('div',{className:'lc-outcome-head'},
          h('div',null,h('strong',null,local('第 '+round+' 轮方案','Plan · Round '+round)),item.count?h('small',null,local(item.count+' 个方案',item.count+(multiple?' options':' option'))):null),
          h(SolverReceipt,{info:item.method})),
        h('div',{className:'lc-outcome-values'},item.names.map((name,i)=>{
          const range=item.ranges[i]
          if(!range||!range.every(Number.isFinite))return null
          const [lo,hi]=range
          return h('div',{key:i},h('small',null,name),h('strong',null,lo===hi?fmtValue(lo):fmtValue(lo)+' – '+fmtValue(hi)))
        })),
        h(SavedChoice,{sessionId:item.sessionId,turn:item.turn,names:item.names,key:item.sessionId+':'+item.turn}),
        h('div',{className:'lc-outcome-actions'},
          h('div',{className:'maple-decision'},h(ExplorerLink,{sessionId:item.sessionId,turn:item.turn,single:!multiple})),
          h(DownloadLinks,{items:files})))
    }

    function ExplorerLink({ sessionId, turn, point, single, compare }) {
      if (!sessionId) return null
      const base = '/liveopt-api'
      const params = new URLSearchParams({ session: sessionId, lang: localeService.getSnapshot().active })
      if (Number.isInteger(turn)) params.set('turn', String(turn))
      if (compare) params.set('compare',compare)
      if (point) params.set('point',JSON.stringify(point))
      const url = `${base}/explorer/?${params}`
      return React.createElement('a', {
        className: 'maple-explore',
        href: url, target: '_blank', rel: 'noopener noreferrer',
        onClick: (event) => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
          event.preventDefault()
          window.open(url, '_blank', 'popup=yes,width=1360,height=900,noopener,noreferrer')
        },
        title: localeService.getSnapshot().active === 'zh' ? '在独立窗口选择方案' : 'Choose a plan in a separate window',
      }, single?local('查看方案','View plan'):local('对比并选择方案','Compare and select a plan'),
      React.createElement(Glyph, { name: 'ArrowRight' }))
    }

    function isDirectPlan(payload) {
      return ['linear_mip','exact_enumeration','finance_qp'].includes(payload.solver_info?.mode)
    }

    function DecisionSummary({ payload, sessionId }) {
      const rows = (payload.pareto_preview || []).filter(row => row.feasible !== false)
      const count = payload.solution_count ?? payload.result?.archive_count ?? rows.length
      const ranges = (payload.objective_names || []).map((name, i) => {
        const values = rows.map(row => row.objectives?.[i]).filter(Number.isFinite)
        const bounds = payload.objective_ranges?.[i]
        const full = bounds?.length === 2 && bounds.every(Number.isFinite)
        if (!full && !values.length) return null
        const [lo,hi] = full ? bounds : [Math.min(...values),Math.max(...values)]
        const label = count <= 1 ? '' : (full || rows.length >= count ? local('取值范围','Range') : t('Preview range'))
        const fmt = value => value.toLocaleString(localeService.getSnapshot().active === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 2 })
        return React.createElement('div', { key: i },
          React.createElement('small', null, String(name).replaceAll('_', ' '), label ? ' · ' + label : null),
          React.createElement('strong', null, lo === hi ? fmt(lo) : fmt(lo) + ' – ' + fmt(hi)))
      })
      return React.createElement('div', { className: 'maple-decision' },
        React.createElement(ExplorerLink, { sessionId, turn: payload.turn, single:count === 1 }), ranges)
    }

    function ResultCard({ block, sessionId: conversationSessionId }) {
      const initialPayload = 'kind' in block ? jsonResult(block) : null
      const args = callArgs(block)
      const liveoptSessionId = initialPayload?.session_id || args.session_id
      useConversationLiveOptBinding(conversationSessionId, liveoptSessionId)
      const loaded = useLiveResult(liveoptSessionId, initialPayload)
      const payload = loaded.result
      if (!payload) return React.createElement('section', { className: 'liveopt-card' }, loaded.error || t('Loading accepted result...'))
      if (args.result_labels && Object.keys(args.result_labels).length) {
        return React.createElement('details', { className: 'liveopt-details' },
          React.createElement('summary', null, localeService.getSnapshot().active === 'zh' ? '已更新表格字段名称' : 'Updated column labels'),
          React.createElement(DownloadLinks, { items: payload.downloads, direct:isDirectPlan(payload) }))
      }
      const preview = payload.solution_preview || []
      const columns = preview.length ? Object.keys(preview[0]) : []
      return React.createElement('section', { className: 'liveopt-card' },
        React.createElement('div', { className: 'liveopt-head' },
          React.createElement('span', { className: 'liveopt-dot' }),
          React.createElement('span', { className: 'liveopt-title' }, local('本轮方案','Plan results')),
          React.createElement('span', { className: 'liveopt-phase' }, t('Turn {turn} · {count} accepted solutions', { turn: payload.turn + 1, count: payload.solution_count })),
        ),
        h(SolverReceipt,{info:payload.solver_info}),
        React.createElement(DecisionSummary, { payload, sessionId: liveoptSessionId }),
        payload.objective_names?.length > 1 && !isDirectPlan(payload) && React.createElement('div', { className: 'liveopt-section' },
          React.createElement('div', { className: 'liveopt-section-title' }, t('Final population and Pareto set')),
          h(AcceptedChart,{sessionId:liveoptSessionId,record:payload,key:liveoptSessionId+':'+payload.turn}),
        ),
        React.createElement(DownloadLinks, { items: payload.downloads, direct:isDirectPlan(payload) }),
        React.createElement('details', { className: 'liveopt-details' },
        React.createElement('summary', null, t('Search details')),
        !isDirectPlan(payload) && React.createElement(ObjectiveHistoryCharts, { series: payload.objective_series }),
        preview.length ? React.createElement('div', { className: 'liveopt-section' },
          React.createElement('div', { className: 'liveopt-section-title' }, t('Solution set')),
          React.createElement('div', { className: 'liveopt-table-wrap' },
            React.createElement('table', { className: 'liveopt-table' },
              React.createElement('thead', null, React.createElement('tr', null,
                columns.map((name) => React.createElement('th', { key: name }, name.replaceAll('_', ' '))),
              )),
              React.createElement('tbody', null, preview.map((row, index) => React.createElement('tr', { key: index },
                columns.map((name) => React.createElement('td', { key: name }, String(row[name] ?? '-'))),
              ))),
            ),
          ),
        ) : null,
        ),
      )
    }

    function LiveOptSettings() {
      const [settings, setSettings] = React.useState(null)
      const [apiKey, setApiKey] = React.useState('')
      const [generations, setGenerations] = React.useState(defaultGenerations)
      const [state, setState] = React.useState({ phase: 'loading', message: '' })

      React.useEffect(() => {
        let active = true
        liveOptApi('/settings')
          .then((payload) => {
            if (!active) return
            setSettings(payload)
            setGenerations(Number(payload.generations) || defaultGenerations)
            setState({ phase: 'ready', message: '' })
          })
          .catch((error) => {
            if (active) setState({ phase: 'error', message: error instanceof Error ? error.message : String(error) })
          })
        return () => { active = false }
      }, [])

      async function save(event) {
        event.preventDefault()
        setState({ phase: 'saving', message: t('Saving settings...') })
        try {
          const body = { generations: Number(generations) }
          if (apiKey.trim()) body.api_key = apiKey.trim()
          const payload = await liveOptApi('/settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          })
          setSettings(payload)
          setGenerations(Number(payload.generations) || defaultGenerations)
          setApiKey('')
          setState({ phase: 'saved', message: t('Settings saved. New optimization jobs use these values.') })
        } catch (error) {
          setState({ phase: 'error', message: error instanceof Error ? error.message : String(error) })
        }
      }

      return React.createElement('form', { className: 'liveopt-settings', onSubmit: save },
        React.createElement('h2', null, t('lanchou Settings')),
        React.createElement('section', { className: 'liveopt-settings-group' },
          React.createElement('label', { className: 'liveopt-settings-field' },
            React.createElement('span', { className: 'liveopt-settings-label' }, t('Interface and agent replies')),
            React.createElement('select', {
              className: 'liveopt-settings-input',
              'aria-label': t('Language'),
              value: localeService.getSnapshot().active,
              onChange: (event) => localeService.setLocale(event.target.value),
            },
              React.createElement('option', { value: 'en' }, 'English'),
              React.createElement('option', { value: 'zh' }, '简体中文'),
            ),
          ),
        ),
        React.createElement('section', { className: 'liveopt-settings-group' },
          React.createElement('h3', null, t('API')),
          React.createElement('label', { className: 'liveopt-settings-field' },
            React.createElement('span', { className: 'liveopt-settings-label' }, t('DeepSeek API key')),
            React.createElement('input', {
              className: 'liveopt-settings-input',
              type: 'password',
              autoComplete: 'new-password',
              value: apiKey,
              placeholder: settings?.api?.configured ? t('Configured ({key})', { key: settings.api.masked || '****' }) : t('Enter API key'),
              onChange: (event) => setApiKey(event.target.value),
            }),
          ),
          React.createElement('div', { className: 'liveopt-settings-field' },
            React.createElement('span', { className: 'liveopt-settings-label' }, t('Provider and model')),
            React.createElement('span', { className: 'liveopt-settings-readonly' }, `${settings?.provider || 'DeepSeek'} · ${settings?.model || 'deepseek-flash'}`),
          ),
          React.createElement('div', { className: 'liveopt-settings-field' },
            React.createElement('span', { className: 'liveopt-settings-label' }, t('API endpoint')),
            React.createElement('span', { className: 'liveopt-settings-readonly' }, settings?.endpoint || 'https://api.deepseek.com/v1'),
          ),
        ),
        React.createElement('section', { className: 'liveopt-settings-group' },
          React.createElement('h3', null, t('Optimization')),
          React.createElement('label', { className: 'liveopt-settings-field' },
            React.createElement('span', { className: 'liveopt-settings-label' }, t('Iterations per run')),
            React.createElement('input', {
              className: 'liveopt-settings-input',
              type: 'number',
              min: 1,
              max: 5000,
              step: 1,
              value: generations,
              onChange: (event) => setGenerations(event.target.value),
            }),
          ),
          React.createElement('div', { className: 'liveopt-settings-readonly' }, t('Default: 1,200 generations. Range: 1–5,000. Change the population and limit on the strategy card.')),
        ),
        React.createElement('div', { className: 'liveopt-settings-status', 'data-state': state.phase }, state.message),
        React.createElement('div', { className: 'liveopt-settings-actions' },
          React.createElement('button', { className: 'liveopt-primary-button', type: 'submit', disabled: state.phase === 'loading' || state.phase === 'saving' }, state.phase === 'saving' ? t('Saving...') : t('Save')),
        ),
      )
    }

    function formatTimestamp(value) {
      const date = new Date(Number(value) * 1000)
      return Number.isNaN(date.getTime()) ? '' : date.toLocaleString()
    }

    function restartDisplay(value) {
      return {
        full_restart_v1: t('Full restart'),
        warm_restart_v1: t('Warm restart'),
        population_transfer_v1: t('Population transfer'),
      }[value] || value || t('Initial search')
    }

    function JsonDetails({ title, value }) {
      if (value === null || value === undefined || (typeof value === 'object' && !Object.keys(value).length)) return null
      return React.createElement('details', { className: 'liveopt-details' },
        React.createElement('summary', null, title),
        React.createElement('pre', { className: 'liveopt-code' }, JSON.stringify(value, null, 2)),
      )
    }

    function SolutionTurn({ turn, latestTurn, sessionId }) {
      const direct = isDirectPlan(turn)
      const preview = turn.solution_preview || []
      const columns = preview.length ? Object.keys(preview[0]) : []
      const segments = turn.tss?.segments || []
      const slots = turn.tss?.slots || {}
      const restart = turn.restart || {}
      const changes = (Array.isArray(turn.public_data_patch?.operations) ? turn.public_data_patch.operations : [])
        .filter(op => op?.op === 'update_row' && op.match && op.values)
      const fieldName = (op,key) => turn.field_labels?.[`${op.path?.[1]}.${key}`] || turn.field_labels?.[key] || key.replaceAll('_',' ')
      return React.createElement('details', { className: 'liveopt-turn', open: turn.turn === latestTurn },
        React.createElement('summary', { className: 'liveopt-turn-summary' },
          React.createElement('span', { className: 'liveopt-turn-name' }, turn.turn === 0 ? t('First plan') : t('Update {turn}', { turn: turn.turn })),
          React.createElement('span', { className: 'liveopt-turn-kind' }, direct ? turn.solver_info?.method : turn.turn === 0 ? t('Initialization') : restartDisplay(restart.skill)),
          React.createElement('span', { className: 'liveopt-turn-summary-metric' }, direct ? local((turn.result?.archive_count ?? 0) + ' 个方案', String(turn.result?.archive_count ?? 0) + (turn.result?.archive_count === 1 ? ' plan' : ' plans')) : t('{count} accepted solutions · {generations} iterations', { count: turn.result?.archive_count ?? 0, generations: turn.result?.generations_completed ?? 0 })),
        ),
        React.createElement('div', { className: 'liveopt-turn-body' },
          h(SolverReceipt,{info:turn.solver_info}),
          React.createElement(DecisionSummary, { payload: turn, sessionId }),
          h(SavedChoice,{sessionId,turn:turn.turn,names:turn.objective_names || [],key:sessionId+':'+turn.turn}),
          React.createElement('details', { className: 'liveopt-details' },
            React.createElement('summary', null, turn.turn === 0 ? t('Initial requirement') : t('Natural-language update')),
            React.createElement('pre', { className: 'liveopt-requirement' }, turn.requirement?.replace(wirePattern, '$1') || t('Requirement text was not retained for this legacy turn.'))),
          changes.length
            ? React.createElement('div', { className: 'liveopt-conclusion' },
                changes.slice(0,4).map((op,i) =>
                  React.createElement('div', { key: i }, Object.values(op.match).join(' / '), ' · ',
                    Object.entries(op.values).map(([key, value]) => fieldName(op,key) + ': ' + String(value)).join(' / '))),
                changes.length > 4 ? React.createElement('small', null, '+', changes.length - 4) : null) : null,
          !direct && React.createElement('div', { className: 'liveopt-metrics' },
            React.createElement(Metric, { label: t('Feasible'), value: turn.result?.feasible === true ? t('Yes') : turn.result?.feasible === false ? t('No') : '-' }),
            React.createElement(Metric, { label: t('Solution set'), value: turn.result?.archive_count }),
            React.createElement(Metric, { label: t('Final population'), value: turn.result?.population_count }),
            React.createElement(Metric, { label: t('Iterations'), value: turn.result?.generations_completed }),
            turn.turn > 0 ? React.createElement(Metric, { label: t('Restart'), value: restartDisplay(restart.skill) }) : null,
            turn.turn > 0 ? React.createElement(Metric, { label: t('History reused'), value: Number.isFinite(Number(restart.history_population_ratio)) ? `${Math.round(Number(restart.history_population_ratio) * 100)}%` : '-' }) : null,
          ),
          React.createElement(DownloadLinks, { items: turn.downloads, direct }),
          !direct && turn.objective_names?.length > 1 && (turn.population_preview?.length || turn.pareto_preview?.length) ? React.createElement('div', { className: 'liveopt-section' },
            React.createElement('div', { className: 'liveopt-section-title' }, t('Final population and Pareto set')),
            h(AcceptedChart,{sessionId,record:turn,key:sessionId+':'+turn.turn}),
          ) : null,
          React.createElement('details', { className: 'liveopt-details' },
            React.createElement('summary', null, t('Search details')),
            !direct && localeService.getSnapshot().active !== 'zh' && React.createElement('p', { className: 'liveopt-conclusion' }, turn.conclusion),
            !direct && React.createElement(ObjectiveHistoryCharts, { series: turn.objective_series }),
          preview.length ? React.createElement('div', { className: 'liveopt-section' },
            React.createElement('div', { className: 'liveopt-section-title' }, t('Accepted solutions')),
            React.createElement('div', { className: 'liveopt-table-wrap' },
              React.createElement('table', { className: 'liveopt-table' },
                React.createElement('thead', null, React.createElement('tr', null, columns.map((name) => React.createElement('th', { key: name }, name.replaceAll('_', ' '))))),
                React.createElement('tbody', null, preview.map((row, index) => React.createElement('tr', { key: index }, columns.map((name) => React.createElement('td', { key: name }, formatNumber(row[name])))))),
              ),
            ),
          ) : null,
          ),
          React.createElement('details', { className: 'liveopt-details' },
            React.createElement('summary', null, t('TSS Workbench and accepted history')),
            segments.length ? React.createElement('div', { className: 'liveopt-table-wrap' },
              React.createElement('table', { className: 'liveopt-table' },
                React.createElement('thead', null, React.createElement('tr', null, [t('Segment'), t('Encoding'), t('Length'), t('Domain size')].map((name) => React.createElement('th', { key: name }, name)))),
                React.createElement('tbody', null, segments.map((segment, index) => React.createElement('tr', { key: `${segment.name}-${index}` },
                  React.createElement('td', null, segment.name || '-'),
                  React.createElement('td', null, segment.kind || '-'),
                  React.createElement('td', null, segment.length ?? '-'),
                  React.createElement('td', null, (segment.options || 0) + (segment.values || 0) || '-'),
                ))),
              ),
            ) : React.createElement('div', { className: 'liveopt-settings-readonly' }, t('This turn reused the accepted TSS structure.')),
            Object.entries(slots).map(([name, source]) => React.createElement('details', { className: 'liveopt-details', key: name },
              React.createElement('summary', null, name),
              React.createElement('pre', { className: 'liveopt-code' }, source),
            )),
            React.createElement(JsonDetails, { title: t('Public data patch'), value: turn.public_data_patch }),
            React.createElement(JsonDetails, { title: t('Patch and validation summary'), value: turn.tss?.patch_summary }),
            React.createElement(JsonDetails, { title: t('Representative solution'), value: turn.result?.best_solution }),
          ),
        ),
      )
    }

    const EMPTY_NODES = []
    function SolutionsView({ sessionId: conversationSessionId, useConversation }) {
      const settledNodes = useConversation((snapshot) => snapshot.views.get('chat')?.legacy.nodes || EMPTY_NODES)
      const runningCalls = useConversation((snapshot) => snapshot.views.get('chat')?.legacy.runningCalls || EMPTY_NODES)
      const inferredSession = React.useMemo(
        () => inferConversationLiveOptSession(settledNodes, runningCalls),
        [settledNodes, runningCalls],
      )
      const [selected, setSelected] = React.useState(() => readConversationLiveOptSession(conversationSessionId))
      const [timeline, setTimeline] = React.useState(null)
      const [refresh, setRefresh] = React.useState(0)
      const [state, setState] = React.useState({ phase: selected ? 'loading' : 'ready', message: '' })

      const refreshBinding = React.useCallback(() => {
        setSelected(inferredSession || readConversationLiveOptSession(conversationSessionId))
      }, [conversationSessionId, inferredSession])

      React.useEffect(() => {
        setTimeline(null)
        const linked = inferredSession || readConversationLiveOptSession(conversationSessionId)
        if (inferredSession) rememberConversationLiveOptSession(conversationSessionId, inferredSession)
        setSelected(linked)
      }, [conversationSessionId, inferredSession])

      React.useEffect(() => {
        if (typeof window === 'undefined') return undefined
        const onBinding = (event) => {
          if (event.detail?.conversation_session_id === String(conversationSessionId)) {
            setSelected(event.detail.liveopt_session_id || '')
          }
        }
        const onStorage = (event) => {
          if (event.key === conversationSessionKey(conversationSessionId)) refreshBinding()
        }
        window.addEventListener(LIVEOPT_CONVERSATION_SESSION_EVENT, onBinding)
        window.addEventListener('storage', onStorage)
        return () => {
          window.removeEventListener(LIVEOPT_CONVERSATION_SESSION_EVENT, onBinding)
          window.removeEventListener('storage', onStorage)
        }
      }, [conversationSessionId, refreshBinding])

      React.useEffect(() => {
        if (!selected) {
          setTimeline(null)
          setState({ phase: 'ready', message: '' })
          return undefined
        }
        let active = true
        setState({ phase: 'loading', message: '' })
        liveOptApi(`/solution-sessions/${encodeURIComponent(selected)}`)
          .then((payload) => { if (active) { setTimeline(payload); setState({ phase: 'ready', message: '' }) } })
          .catch((error) => { if (active) setState({ phase: 'error', message: error instanceof Error ? error.message : String(error) }) })
        return () => { active = false }
      }, [selected, refresh])

      const session = timeline?.session
      return React.createElement('div', { className: 'liveopt-solutions-view' },
        React.createElement('div', { className: 'liveopt-solutions-inner' },
          React.createElement('div', { className: 'liveopt-solutions-toolbar' },
            React.createElement('div', { className: 'liveopt-solutions-heading' }, t('Solutions')),
            React.createElement('button', { className: 'liveopt-secondary-button', type: 'button', disabled: state.phase === 'loading',
              onClick: () => { refreshBinding(); setRefresh(n => n + 1) } }, t('Refresh')),
          ),
          state.phase === 'error' ? React.createElement('div', { className: 'liveopt-solutions-empty' }, state.message) : null,
          state.phase === 'loading' && !timeline ? React.createElement('div', { className: 'liveopt-solutions-empty' }, t('Loading optimization history...')) : null,
          !selected && state.phase !== 'loading' ? React.createElement('div', { className: 'liveopt-solutions-empty' }, t('This conversation has no lanchou solution history yet.')) : null,
          session ? React.createElement(React.Fragment, null,
            React.createElement('div', { className: 'liveopt-session-meta' },
              session.title ? React.createElement('span', {className:'lc-plan-title'}, session.title.replace(wirePattern,'$1')) : null,
              React.createElement('span', null, t('{count} accepted optimization turns', { count: (timeline.turns || []).length })),
              session.updated_at ? React.createElement('span', null, t('Updated {time}', { time: formatTimestamp(session.updated_at) })) : null,
            ),
            [...(timeline.turns || [])].sort((a,b) => b.turn - a.turn).map((turn) => React.createElement(SolutionTurn, { key: `${session.session_id}-${turn.turn}`, turn, latestTurn: session.turn, sessionId: session.session_id })),
          ) : null,
        ),
      )
    }

    // The login page offers 中文 / English. Sign-in sets maple_lang plus a short-lived
    // maple_lang_apply marker; the workspace adopts that language once, then keeps
    // maple_lang in step with in-app changes so the next sign-in page matches.
    function installSignInLanguage() {
      if (typeof document === 'undefined') return undefined
      const read = (name) => {
        for (const part of document.cookie.split(';')) {
          const [key, value] = part.trim().split('=')
          if (key === name) return value
        }
        return undefined
      }
      const write = (name, value, maxAge) => {
        document.cookie = `${name}=${value}; Max-Age=${maxAge}; Path=/; Secure; SameSite=Lax`
      }
      const supported = (value) => value === 'zh' || value === 'en'
      const chosen = read('maple_lang')
      if (read('maple_lang_apply') && supported(chosen)) {
        write('maple_lang_apply', '', 0)
        try {
          // An identical bootstrap locale may still be replaced by an earlier session preference.
          localeService.setLocale(chosen)
        } catch (error) {
          console.warn('lanchou: could not apply the sign-in language', error)
        }
      }
      return localeService.subscribe(() => {
        const active = localeService.getSnapshot().active
        if (supported(active) && read('maple_lang') !== active && !read('maple_lang_apply')) write('maple_lang', active, 31536000)
      })
    }

    // Accounts not bound to the preset key must bring their own DeepSeek key. Until one is
    // saved, show a quiet, dismissible notice that says where to enter it.
    function installMissingKeyNotice() {
      if (typeof document === 'undefined') return undefined
      let banner
      let active = true
      const unsubscribe = localeService.subscribe(() => banner && paint())
      function paint() {
        banner.replaceChildren()
        const text = document.createElement('span')
        text.textContent = t('This account uses its own DeepSeek API key. Open More → Settings → lanchou Settings to add it before your first task.')
        const link = document.createElement('a')
        link.href = 'https://platform.deepseek.com/api_keys'
        link.target = '_blank'
        link.rel = 'noreferrer'
        link.textContent = t('Get a key')
        const close = document.createElement('button')
        close.type = 'button'
        close.setAttribute('aria-label', t('Dismiss'))
        close.textContent = '×'
        close.addEventListener('click', () => { banner.remove(); banner = undefined })
        banner.append(text, link, close)
      }
      liveOptApi('/settings').then((settings) => {
        if (!active || settings?.api?.configured) return
        banner = document.createElement('div')
        banner.className = 'liveopt-key-notice'
        banner.setAttribute('role', 'status')
        paint()
        document.body.appendChild(banner)
      }).catch(() => {})
      return () => { active = false; unsubscribe?.(); banner?.remove() }
    }

    const inject = ['slots', 'theme', 'locale']
    function register(ctx, key, component) {
      ctx.slots.inject('tool.call.toolview', () => ctx.slots.register({
        name: 'tool.call.toolview',
        key,
      }, localized(component)))
    }

    // Start-up problems are reported to the server log (signed-in sessions only, capped), so a
    // failure in a browser we cannot test directly, such as phone Safari or an in-app browser,
    // is visible instead of surfacing only as "entry did not activate".
    function reportClientError(where, error) {
      try {
        console.error(`lanchou: ${where} failed`, error)
        const detail = error instanceof Error
          ? `${error.name}: ${error.message}\n${String(error.stack || '').slice(0, 1800)}`
          : String(error)
        const body = JSON.stringify({ where, detail, path: window.location.pathname, version: LIVEOPT_APP_VERSION })
        const sent = typeof navigator.sendBeacon === 'function'
          && navigator.sendBeacon('/maple-login/client-error', new Blob([body], { type: 'text/plain' }))
        if (!sent) fetch('/maple-login/client-error', { method: 'POST', body, credentials: 'same-origin', keepalive: true }).catch(() => {})
      } catch {
        // Reporting must never be the thing that breaks start-up.
      }
    }

    // Optional start-up features: one failing (for example on an older phone browser) must not
    // take the whole plugin, and with it the guide, examples and solution views, down.
    function safely(where, install) {
      return () => {
        try {
          return install()
        } catch (error) {
          reportClientError(where, error)
          return undefined
        }
      }
    }

    function apply(ctx) {
      try {
        activate(ctx)
      } catch (error) {
        reportClientError('activate', error)
        throw error
      }
    }

    function activate(ctx) {
      localeService = ctx.get('locale')
      installFileRefs(ctx)
      ctx.inject(['uiWorkspace','sessions'],scope=>{
        const current=()=>Object.values(scope.sessions.list.getSnapshot().byId).find(row=>row.retainedBy?.mainView>0)
        waitForWorkspaceReady=()=>{
          const active=current()
          return active?scope.sessions.using(active.id,{source:'lanchouWorkspace'},()=>{}):null
        }
        openConversation=(id,manual)=>{
          const active=current()
          if(active?.id===id||(!manual&&active&&!active.blank))return
          scope.uiWorkspace.openSession(id)
        }
        return ()=>{openConversation=null;waitForWorkspaceReady=null}
      })
      ctx.effect(() => localeService.register('maple', { en: {}, zh: ZH }), 'maple: translations')
      ctx.effect(safely('sign-in language', installSignInLanguage), 'liveopt: sign-in language')
      ctx.effect(safely('missing key notice', installMissingKeyNotice), 'liveopt: missing key notice')
      ctx.effect(safely('document brand', installDocumentBrand), 'liveopt: document brand')
      ctx.effect(safely('application surface', installFixedApplicationSurface), 'liveopt: fixed application surface')
      ctx.effect(safely('deliverable downloads', installRemoteDeliverableDownloads), 'liveopt: remote deliverable downloads')
      const theme = ctx.get('theme')
      const enforceLight = (snapshot) => {
        try {
          const current = snapshot || theme.getTheme()
          if (current?.preference !== 'light') theme.setTheme('light')
          if (typeof document !== 'undefined') document.documentElement.style.colorScheme = 'light'
        } catch (error) {
          reportClientError('light theme', error)
        }
      }
      enforceLight()
      ctx.on('theme/change', enforceLight)
      ctx.slots.inject('sidebar.brand.mark', () => ctx.slots.inject('sidebar.brand.name', () => ctx.slots.inject('conversation.hero.brand.mark', function* () {
        yield ctx.slots.register({ name: 'sidebar.brand.mark' }, LiveOptBrandMark)
        yield ctx.slots.register({ name: 'sidebar.brand.name' }, localized(LiveOptBrandName))
        yield ctx.slots.register({ name: 'conversation.hero.brand.mark' }, LiveOptBrandMark)
      })))
      for (const key of [
        'mcp__liveopt__liveopt_wait',
        'mcp__liveopt__liveopt_inspect',
      ]) register(ctx, key, LiveOptProgress)
      register(ctx, 'mcp__liveopt__liveopt_start', SubmissionCard)
      register(ctx, 'mcp__liveopt__liveopt_update', SubmissionCard)
      register(ctx, 'mcp__liveopt__liveopt_override_slots', SubmissionCard)
      register(ctx, 'mcp__liveopt__liveopt_prepare_data', DataCard)
      register(ctx, 'mcp__liveopt__liveopt_prepare_uploads', DataCard)
      register(ctx, 'mcp__liveopt__liveopt_map_data', DataCard)
      register(ctx, 'mcp__liveopt__liveopt_export', ResultCard)
      if (workspaceLockEnabled()) {
        accountWorkspacePath()
        ctx.slots.inject('conversation.hero.workspace', () => ctx.slots.register({
          name: 'conversation.hero.workspace',
          id: 'liveopt-workspace-lock',
          // In DSH single slots the LOWEST priority wins; this must shadow the shipped WorkspacePicker.
          priority: -1000000,
        }, LiveOptWorkspaceLock))
      }
      ctx.slots.inject('conversation.hero.options', () => ctx.slots.register({
        name: 'conversation.hero.options',
        id: 'liveopt-guide',
        order: 10,
        label: () => t('How to use'),
        locale: 'maple',
      }, localized(LiveOptGuide)))
      ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
        name: 'conversation.input.left',
        id: 'liveopt-example-menu',
        order: 85,
        label: () => t('Examples'),
        locale: 'maple',
      }, localized(ExampleMenuButton)))
      ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
        name: 'conversation.input.left',
        id: 'liveopt-document-upload',
        order: 80,
        label: () => t('Attach optimization documents'),
        locale: 'maple',
      }, localized(DocumentUploadButton)))
      ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
        name: 'sidebar.footer.action',
        id: 'liveopt-language',
        order: 85,
        label: () => t('Language'),
        locale: 'maple',
      }, localized(LiveOptLanguageSwitch)))
      ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
        name: 'sidebar.footer.action',
        id: 'liveopt-about',
        order: 90,
        label: () => t('About lanchou'),
        locale: 'maple',
      }, localized(LiveOptAbout)))
      ctx.slots.inject('settings.section', () => ctx.slots.register({
        name: 'settings.section',
        id: 'liveopt',
        order: 0,
        label: () => t('lanchou'),
        locale: 'maple',
      }, localized(LiveOptSettings)))
      ctx.slots.inject('conversation.chat.turnTail', () => ctx.slots.register({
        name: 'conversation.chat.turnTail',
        id: 'lanchou-plan-outcome',
        order: 40,
      }, localized(TurnOutcome)))
      ctx.slots.inject('conversation.view', () => ctx.slots.register({
        name: 'conversation.view',
        id: 'solutions',
        order: 20,
        label: () => t('Solutions'),
        locale: 'maple',
      }, localized(SolutionsView)))
    }

    module.exports = { apply, inject }
    return module.exports
  },
})
