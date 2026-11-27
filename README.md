# Homebridge Glass

A "Home app" style theme for the Homebridge UI on the Homebridge Raspberry Pi image.

- **Your picture fills the screen.** Upload one with the **Background** button at the top of the Status page (or **Settings → Wallpaper**). Without one you get plain light grey in light mode and colourful artwork in dark mode.
- **A menu of rounded tabs** along the top: Status, Accessories, Plugins, Logs, Settings, then round buttons for the config editor, terminal, help, power and sign out.
- **The Status page is tiles:** a summary at the top ("Everything's running · 5 bridges · 2 updates waiting"), then updates, bridges (tap one to restart it), system numbers, and the log.
- **Every other page** sits on one frosted panel.
- **Accessories** look like the Home app: wide tiles that turn bright when on.
- **Pick your colour** in Homebridge, **Settings → Theme**. The tabs, buttons, links and loading spinner follow it (purple, blue, teal, green, orange, red, pink, grey and more).
- **Its own icon** in the browser tab and on your home screen: a white house on your accent colour.
- Light and dark mode, with text contrast that meets the normal accessibility standard (WCAG AA).

![Preview](preview.png)

## How it works

The Pi image runs nginx (a small web server) in front of the Homebridge UI. The theme tells nginx to add two stylesheets to every Homebridge page. Homebridge itself is not changed, so Homebridge updates keep working, and removing the theme takes one command.

The theme only shows when you open Homebridge through nginx, at `http://homebridge.local` (or the Pi's IP address with no port). The `:8581` address skips nginx and shows the normal look.

## Install

You need a user that can use `sudo` (the Homebridge UI Terminal user can't). Either SSH into the Pi, or type `su pi` in the Homebridge UI Terminal (use your own username if it isn't `pi`).

```sh
cd /tmp && curl -L https://github.com/phevenAm/homebridge-glass/archive/refs/heads/main.tar.gz | tar xz && cd homebridge-glass-main && sudo ./hb-glass install
```

Then refresh Homebridge in your browser.

Your colour comes from **Settings → Theme** in Homebridge. For a colour that isn't in that list, copy the block at the bottom of `www/settings.example.css` into your `settings.css` on the Pi (`/usr/share/nginx/html/hb-glass/settings.css`).

The Status page uses its own fixed layout, so Homebridge's lock/unlock layout buttons are hidden there.

## Pictures

- Upload or remove a picture: tap **Background** at the top of the Status page. It opens **Settings → Wallpaper**.
- Picture on the sign-in page but not the dashboard:

  ```sh
  sudo ./hb-glass picture dashboard off
  ```

- Turn it back on with `on`. The same works for `login`.

## Update

Run the install command again. Your picture settings are kept.

## Remove

```sh
sudo ./hb-glass uninstall
```

This puts nginx back exactly as it was.

## Credits

- Font: Inter by the Inter Project Authors, SIL Open Font License 1.1 (`www/fonts/OFL.txt`).
- Dark mode artwork: original, made with `scripts/make_dark_art.py`.
- Icon: original (`www/icons/`).
