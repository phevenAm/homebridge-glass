/* Homebridge Glass theme: adds a "Background" button to the Status page.
   It opens Settings > Wallpaper, where you upload the background picture. */
(function () {
  "use strict";

  var BUTTON_ID = "hb-glass-background-btn";

  function openWallpaperSetting() {
    // Move inside the app (no page reload, so you stay signed in).
    history.pushState({}, "", "/settings");
    window.dispatchEvent(new PopStateEvent("popstate", { state: {} }));

    // Wait for the Settings page, then open its Wallpaper option.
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
      if (tries > 40) clearInterval(timer); // give up after ~10 seconds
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
    button.title = "Change the background picture";
    button.innerHTML =
      '<i class="fas fa-image" aria-hidden="true"></i><span>Background</span>';
    button.addEventListener("click", openWallpaperSetting);
    spot.insertBefore(button, spot.firstChild);
  }

  // The Status widgets are placed with absolute positions, so their box has no
  // height of its own. Give it the height of the widgets, so the glass panel
  // around them fits the content instead of filling the whole screen.
  function fitStatusGrid() {
    if (!window.matchMedia("(min-width: 768px)").matches) return;
    var grid = document.querySelector("app-status gridster");
    if (!grid) return;
    var items = grid.querySelectorAll("gridster-item");
    if (!items.length) return;
    var top = grid.getBoundingClientRect().top;
    var bottom = 0;
    for (var i = 0; i < items.length; i++) {
      bottom = Math.max(bottom, items[i].getBoundingClientRect().bottom - top);
    }
    // While the layout is unlocked for editing, leave room to drag widgets down.
    var editing = !!document.querySelector("app-status button[aria-label='Lock']:not([disabled])");
    var height = Math.ceil(bottom + (editing ? 300 : 8)) + "px";
    if (grid.style.height !== height) {
      grid.style.setProperty("height", height, "important");
    }
  }

  var queued = false;
  function update() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () {
      queued = false;
      addButton();
      fitStatusGrid();
    });
  }

  // The app swaps pages and moves widgets without reloading, so keep watching.
  new MutationObserver(update).observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["style", "disabled"],
  });
  window.addEventListener("resize", update);
  update();
})();
