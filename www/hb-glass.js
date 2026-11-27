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

  // The app swaps pages without reloading, so keep checking for the Status page.
  new MutationObserver(addButton).observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
  addButton();
})();
