/* maple-policy: fixed-workspace policy for the public deployment, applied before DSH starts.
   Every entrance of the public deployment is a non-loopback host; another DSH instance that
   shares this runtime is opened on a loopback address and is left as it is.
   - Marks <html data-maple-lock="1">: the liveopt plugin then locks the account's workspace and
     its CSS hides the workspace controls (add workspace, grouping, hero picker caret).
   - The sidebar always opens as one flat session list, not grouped by workspace. */
(function () {
  'use strict';
  try {
    if (/^(localhost|127\.\d+\.\d+\.\d+|\[::1\])$/i.test(location.hostname)) return;
    document.documentElement.setAttribute('data-maple-lock', '1');
    var KEY = 'dsh.workspace.view.v5';
    var view = null;
    try { view = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { view = null; }
    if (!view || typeof view !== 'object') {
      view = { groupBy: 'workspace', orderBy: 'updated', groupExpansion: {}, sessionOrderByAccount: {}, archivedFilter: 'default' };
    }
    if (view.groupBy !== 'flat') { // also the first visit: save the view so DSH starts from it
      view.groupBy = 'flat';
      localStorage.setItem(KEY, JSON.stringify(view));
    }
  } catch (e) { /* storage blocked: DSH falls back to its own default view */ }
})();
