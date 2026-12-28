/**
 * Runs in the page's head. Until React has taken over the page (components/early-taps.tsx says when), buttons do
 * nothing and typed text is forgotten. This keeps both, and gives them back once the page is ready.
 */
export const EARLY_TAPS = `(function () {
  var taps = [], typed = new Map();
  function tap(e) {
    var button = e.target.closest && e.target.closest("button");
    if (!button || button.disabled) return;
    // Nobody else may see this tap, or it would count twice. This also stops a form from reloading the page.
    e.preventDefault();
    e.stopImmediatePropagation();
    if (taps.indexOf(button) < 0) taps.push(button);
    button.setAttribute("data-waiting", "");
  }
  function type(e) {
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && !/^(checkbox|radio|file)$/.test(e.target.type)) typed.set(e.target, e.target.value);
  }
  function put(field, value) {
    // Past React's own copy of the value, so that it notices the change
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), "value").set.call(field, value);
    field.dispatchEvent(new Event(field.tagName === "SELECT" ? "change" : "input", { bubbles: true }));
  }
  document.addEventListener("click", tap, true);
  document.addEventListener("input", type, true);
  document.addEventListener("change", type, true);
  window.v6Ready = function () {
    window.v6Ready = null;
    document.removeEventListener("click", tap, true);
    document.removeEventListener("input", type, true);
    document.removeEventListener("change", type, true);
    typed.forEach(function (value, field) {
      if (!field.isConnected || !value) return;
      if (field.tagName !== "SELECT") put(field, "");
      put(field, value);
    });
    // One at a time, so that each sees what the last one changed
    (function next() {
      var button = taps.shift();
      if (!button) return;
      button.removeAttribute("data-waiting");
      setTimeout(function () { if (button.isConnected) button.click(); next(); }, 0);
    })();
  };
})();`;
