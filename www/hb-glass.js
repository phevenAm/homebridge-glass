/* Homebridge Glass - small helpers for the "Home" look.
   - Notices whether you've set a background picture (so text on it turns white).
   - Writes the summary at the top of the Status page ("Everything's running").
   - Adds a "Background" button that opens Settings > Wallpaper. */
(function () {
  "use strict";

  var BUTTON_ID = "hb-glass-background-btn";
  var HERO_ID = "hb-glass-hero";

  /* ---------- Is there a background picture? ---------- */
  function pictureSetting(name) {
    var value = getComputedStyle(document.body).getPropertyValue(name).trim();
    return value && value !== "none";
  }
  function checkPicture() {
    fetch("/hb-glass/wallpaper.jpg", { cache: "no-store" })
      .then(function (res) {
        var isImage = res.ok && res.status !== 204 &&
          (res.headers.get("content-type") || "").indexOf("image") === 0;
        document.body.classList.toggle("hb-has-picture", isImage && pictureSetting("--hb-dashboard-picture"));
        document.body.classList.toggle("hb-has-login-picture", isImage && pictureSetting("--hb-login-picture"));
      })
      .catch(function () {});
  }

  /* ---------- "Background" button ---------- */
  function openWallpaperSetting() {
    // Move inside the app (no page reload, so you stay signed in).
    history.pushState({}, "", "/settings");
    window.dispatchEvent(new PopStateEvent("popstate", { state: {} }));
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      var labels = document.querySelectorAll("app-settings .setting-row span");
      for (var i = 0; i < labels.length; i++) {
        if (labels[i].textContent.trim() === "Wallpaper") {
          var row = labels[i].closest(".setting-row");
          var button = row && row.querySelector("button");
          clearInterval(timer);
          if (row) row.scrollIntoView({ block: "center" });
          if (button) button.click();
          return;
        }
      }
      if (tries > 40) clearInterval(timer);
    }, 250);
  }
  function addButton() {
    if (document.getElementById(BUTTON_ID)) return;
    var spot = document.querySelector("app-status .row.mb-3 > .text-end");
    if (!spot) return;
    var button = document.createElement("button");
    button.id = BUTTON_ID;
    button.type = "button";
    button.className = "btn btn-elegant my-0 ms-2 hb-glass-background-btn";
    button.innerHTML = '<i class="fas fa-image" aria-hidden="true"></i><span>Background</span>';
    button.addEventListener("click", openWallpaperSetting);
    spot.insertBefore(button, spot.firstChild);
  }

  /* ---------- Summary at the top of Status ---------- */
  function plural(n, one, many) { return n + " " + (n === 1 ? one : many); }
  function updateHero() {
    var titleCol = document.querySelector("app-status .row.mb-3 > .col-6");
    if (!titleCol) return;
    var hero = document.getElementById(HERO_ID);
    if (!hero) {
      hero = document.createElement("div");
      hero.id = HERO_ID;
      hero.setAttribute("role", "status");
      hero.innerHTML = '<p class="hb-hero-title"></p><p class="hb-hero-sub"></p>';
      titleCol.appendChild(hero);
    }

    var bridges = document.querySelectorAll("app-status #BridgesWidgetComponent .hb-status-row");
    var running = 0;
    for (var i = 0; i < bridges.length; i++) {
      if ((bridges[i].getAttribute("aria-label") || "").indexOf(", Running") > -1) running++;
    }
    var stopped = bridges.length - running;
    var marks = document.querySelectorAll(
      "app-status #UpdateInfoWidgetComponent .orange-text, app-status #UpdateInfoWidgetComponent .fa-arrow-alt-circle-up"
    );
    var seen = [];
    for (var j = 0; j < marks.length; j++) {
      var item = marks[j].closest(".hb-status-item");
      if (item && seen.indexOf(item) === -1) seen.push(item);
    }
    var updateCount = seen.length;

    var title;
    if (!bridges.length) title = "Starting up…";
    else if (stopped) title = plural(stopped, "bridge isn't running", "bridges aren't running");
    else title = "Everything's running";

    var parts = [];
    if (bridges.length) parts.push(plural(bridges.length, "bridge", "bridges"));
    parts.push(updateCount ? plural(updateCount, "update", "updates") + " waiting" : "all up to date");
    var sub = parts.join(" · ");

    var t = hero.querySelector(".hb-hero-title");
    var s = hero.querySelector(".hb-hero-sub");
    if (t.textContent !== title) t.textContent = title;
    if (s.textContent !== sub) s.textContent = sub;
  }

  /* Logs, terminals and the config editor fit themselves to their box when the
     window size changes, so nudge them once each time a new page opens. */
  var lastPage = null;
  function nudgeLayout() {
    var page = document.querySelector("app-layout > .content > :not(router-outlet)");
    if (!page || page === lastPage) return;
    lastPage = page;
    setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 300);
    setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 1500);
  }

  var queued = false;
  function update() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () {
      queued = false;
      addButton();
      updateHero();
      nudgeLayout();
    });
  }

  new MutationObserver(update).observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["aria-label", "class"],
  });
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", checkPicture);
  } else {
    checkPicture();
  }
  update();
})();
