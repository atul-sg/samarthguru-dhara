/** The site is light by day and dark from DARK_FROM to LIGHT_FROM, by the visitor's own clock. */
const LIGHT_FROM = 6;
const DARK_FROM = 19;

declare global {
  interface Window {
    toggleTheme?: () => void;
  }
}

/**
 * Runs in <head> before anything is painted, so a page never flashes in the wrong colours (pages are
 * cached, so the server can't know the visitor's time). Sets data-theme on <html>, follows the clock
 * while the page stays open, and adds window.toggleTheme for the button in the header. A choice made
 * there holds until the next change of the day, then the clock takes over again.
 */
export const THEME_SCRIPT = `(function () {
  var root = document.documentElement, KEY = "theme-choice", timer;
  function nextChange() {
    var d = new Date(), h = d.getHours();
    d.setHours(h < ${LIGHT_FROM} ? ${LIGHT_FROM} : h < ${DARK_FROM} ? ${DARK_FROM} : ${24 + LIGHT_FROM}, 0, 0, 0);
    return d.getTime();
  }
  function apply() {
    var h = new Date().getHours(), theme = h < ${LIGHT_FROM} || h >= ${DARK_FROM} ? "dark" : "light";
    try {
      var c = JSON.parse(localStorage.getItem(KEY));
      if (c && c.until > Date.now() && (c.theme === "dark" || c.theme === "light")) theme = c.theme;
    } catch (e) {}
    root.dataset.theme = theme;
    clearTimeout(timer);
    timer = setTimeout(apply, nextChange() - Date.now() + 500);
  }
  window.toggleTheme = function () {
    var theme = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem(KEY, JSON.stringify({ theme: theme, until: nextChange() })); } catch (e) {}
    root.dataset.theme = theme;
  };
  apply();
  // React drops the attribute when it has to draw the whole page again.
  new MutationObserver(function () { if (!root.dataset.theme) apply(); }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) apply(); });
  window.addEventListener("storage", function (e) { if (e.key === KEY) apply(); });
})();`;
