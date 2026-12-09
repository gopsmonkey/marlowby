/* Development only. Never shipped: tools/build.py adds the script tag for this
 * file only when MARLOWBY_DEV=1, so the built site you publish never references
 * it.
 *
 * The watcher writes a new build id after every rebuild. This polls that file
 * and reloads when it changes. A fetch to a same-origin path is allowed by the
 * site's own Content-Security-Policy (connect-src 'self'), so the dev loop
 * needs no change to the policy the real site ships with.
 */
(function () {
  'use strict';
  var current = null;
  var misses = 0;

  async function check() {
    try {
      var res = await fetch('.build-id?t=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) throw new Error(res.status);
      var id = (await res.text()).trim();
      misses = 0;
      if (current === null) { current = id; return; }
      if (id !== current) location.reload();
    } catch (e) {
      // The server restarting is normal; only complain if it stays away.
      if (++misses === 15) console.warn('[dev-reload] build id unreachable');
    }
  }

  setInterval(check, 700);
  check();
})();
