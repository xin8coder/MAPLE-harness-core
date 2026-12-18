/* maple-compat: fills in the newer JavaScript built-ins DeepSeek Harness relies on, for older
   browser engines (vendor phone browsers in desktop-site mode often run Chrome 97). Runs first
   in the page head, before any DSH script. Each fill applies only when the built-in is missing. */
(function () {
  'use strict';
  var filled = []; // which fills this engine needed; error reporting only runs when non-empty
  function def(target, name, value) {
    if (target && typeof target[name] !== 'function') {
      filled.push(name);
      Object.defineProperty(target, name, { value: value, writable: true, configurable: true, enumerable: false });
    }
  }

  // Chrome 98
  def(globalThis, 'structuredClone', function structuredClone(input) {
    var seen = new Map();
    function copy(value) {
      if (value === null || typeof value !== 'object') return value;
      if (seen.has(value)) return seen.get(value);
      var out;
      if (value instanceof Date) out = new Date(value.getTime());
      else if (value instanceof RegExp) out = new RegExp(value.source, value.flags);
      else if (value instanceof ArrayBuffer) out = value.slice(0);
      else if (ArrayBuffer.isView(value)) {
        out = new value.constructor(value.buffer.slice(0), value.byteOffset,
          value.byteLength / (value.BYTES_PER_ELEMENT || 1));
      } else if (value instanceof Map) {
        out = new Map(); seen.set(value, out);
        value.forEach(function (item, key) { out.set(copy(key), copy(item)); });
        return out;
      } else if (value instanceof Set) {
        out = new Set(); seen.set(value, out);
        value.forEach(function (item) { out.add(copy(item)); });
        return out;
      } else {
        out = Array.isArray(value) ? [] : {}; seen.set(value, out);
        Object.keys(value).forEach(function (key) { out[key] = copy(value[key]); });
        return out;
      }
      seen.set(value, out);
      return out;
    }
    return copy(input);
  });

  // Chrome 119
  def(Promise, 'withResolvers', function withResolvers() {
    var resolve, reject;
    var promise = new this(function (res, rej) { resolve = res; reject = rej; });
    return { promise: promise, resolve: resolve, reject: reject };
  });

  // Chrome 110
  def(Array.prototype, 'toSorted', function toSorted(compare) { return Array.prototype.slice.call(this).sort(compare); });
  def(Array.prototype, 'toReversed', function toReversed() { return Array.prototype.slice.call(this).reverse(); });
  def(Array.prototype, 'toSpliced', function toSpliced() {
    var copy = Array.prototype.slice.call(this);
    Array.prototype.splice.apply(copy, arguments);
    return copy;
  });
  def(Array.prototype, 'with', function (index, value) {
    var copy = Array.prototype.slice.call(this);
    var at = index < 0 ? copy.length + index : index;
    if (at < 0 || at >= copy.length) throw new RangeError('Invalid index');
    copy[at] = value;
    return copy;
  });

  // Chrome 98 / 100: abort(reason), signal.reason, signal.throwIfAborted. Chrome 97 drops the
  // reason argument and has no throwIfAborted, which broke session restore and the connection.
  if (typeof AbortController !== 'undefined' && typeof AbortSignal !== 'undefined') {
    var probe = new AbortController();
    probe.abort('x');
    if (probe.signal.reason !== 'x') {
      filled.push('abortReason');
      var reasons = new WeakMap();
      var defaultReason = function () {
        try { return new DOMException('signal is aborted without reason', 'AbortError'); } catch (e) { var err = new Error('signal is aborted without reason'); err.name = 'AbortError'; return err; }
      };
      var nativeAbort = AbortController.prototype.abort;
      Object.defineProperty(AbortController.prototype, 'abort', {
        configurable: true, writable: true,
        value: function abort(reason) {
          if (!this.signal.aborted) reasons.set(this.signal, reason === undefined ? defaultReason() : reason);
          return nativeAbort.call(this);
        },
      });
      Object.defineProperty(AbortSignal.prototype, 'reason', {
        configurable: true,
        get: function () { return this.aborted ? (reasons.has(this) ? reasons.get(this) : defaultReason()) : undefined; },
      });
      if (typeof AbortSignal.abort === 'function') {
        Object.defineProperty(AbortSignal, 'abort', {
          configurable: true, writable: true,
          value: function abort(reason) { var c = new AbortController(); c.abort(reason); return c.signal; },
        });
      }
    }
    def(AbortSignal.prototype, 'throwIfAborted', function throwIfAborted() {
      if (this.aborted) throw this.reason;
    });
  }

  // Chrome 120
  if (typeof URL !== 'undefined') {
    def(URL, 'canParse', function canParse(url, base) {
      try { new URL(url, base); return true; } catch (e) { return false; }
    });
  }

  // Chrome 103 / 116
  if (typeof AbortSignal !== 'undefined') {
    def(AbortSignal, 'timeout', function timeout(ms) {
      var controller = new AbortController();
      setTimeout(function () {
        var reason;
        try { reason = new DOMException('signal timed out', 'TimeoutError'); } catch (e) { reason = new Error('TimeoutError'); }
        controller.abort(reason);
      }, ms);
      return controller.signal;
    });
    def(AbortSignal, 'any', function any(signals) {
      var controller = new AbortController();
      var list = Array.prototype.slice.call(signals);
      for (var i = 0; i < list.length; i += 1) {
        if (list[i].aborted) { controller.abort(list[i].reason); return controller.signal; }
      }
      list.forEach(function (signal) {
        signal.addEventListener('abort', function () {
          if (!controller.signal.aborted) controller.abort(signal.reason);
        }, { once: true });
      });
      return controller.signal;
    });
  }

  // Chrome 117
  def(Object, 'groupBy', function groupBy(items, key) {
    var out = Object.create(null); var index = 0;
    Array.from(items).forEach(function (item) {
      var group = key(item, index++);
      (out[group] || (out[group] = [])).push(item);
    });
    return out;
  });
  def(Map, 'groupBy', function groupBy(items, key) {
    var out = new Map(); var index = 0;
    Array.from(items).forEach(function (item) {
      var group = key(item, index++);
      if (!out.has(group)) out.set(group, []);
      out.get(group).push(item);
    });
    return out;
  });

  // Chrome 122: Set methods (the argument is any set-like with has/keys/size).
  function keysOf(other) { return Array.from(other.keys()); }
  def(Set.prototype, 'union', function union(other) { var out = new Set(this); keysOf(other).forEach(function (v) { out.add(v); }); return out; });
  def(Set.prototype, 'intersection', function intersection(other) { var out = new Set(); this.forEach(function (v) { if (other.has(v)) out.add(v); }); return out; });
  def(Set.prototype, 'difference', function difference(other) { var out = new Set(); this.forEach(function (v) { if (!other.has(v)) out.add(v); }); return out; });
  def(Set.prototype, 'symmetricDifference', function symmetricDifference(other) {
    var self = this; var out = new Set(this);
    keysOf(other).forEach(function (v) { if (self.has(v)) out.delete(v); else out.add(v); });
    return out;
  });
  def(Set.prototype, 'isSubsetOf', function isSubsetOf(other) { var ok = true; this.forEach(function (v) { if (!other.has(v)) ok = false; }); return ok; });
  def(Set.prototype, 'isSupersetOf', function isSupersetOf(other) { var self = this; return keysOf(other).every(function (v) { return self.has(v); }); });
  def(Set.prototype, 'isDisjointFrom', function isDisjointFrom(other) { var ok = true; this.forEach(function (v) { if (other.has(v)) ok = false; }); return ok; });

  // Page-level failures (uncaught errors, unhandled rejections, failed session restore) go to
  // logs/auth.log as client-error lines, so a phone we cannot attach a debugger to still reports.
  // Only engines that needed a fill report, at most 8 distinct reports per page load.
  var sent = 0, seen = {};
  function report(where, detail) {
    if (!filled.length) return;
    try {
      var message = String(detail && (detail.stack || detail.message) || detail).slice(0, 900);
      var key = where + message.slice(0, 160);
      if (sent >= 8 || seen[key]) return;
      seen[key] = 1; sent += 1;
      var body = JSON.stringify({ where: 'page:' + where, message: message, filled: filled.join(','), path: location.pathname });
      if (navigator.sendBeacon) navigator.sendBeacon('/maple-login/client-error', new Blob([body], { type: 'application/json' }));
    } catch (e) { /* reporting must never break the page */ }
  }
  window.addEventListener('error', function (event) { report('error', event.error || event.message); });
  window.addEventListener('unhandledrejection', function (event) { report('rejection', event.reason); });
  ['error', 'warn'].forEach(function (level) {
    var original = console[level];
    if (typeof original !== 'function') return;
    console[level] = function () {
      var text = Array.prototype.map.call(arguments, function (a) { return a && a.message ? a.message : String(a); }).join(' ');
      if (level === 'error' || /restoration failed|is not a function|is not defined/.test(text)) report('console.' + level, text);
      return original.apply(this, arguments);
    };
  });
})();
