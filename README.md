# Homebridge Glass

A frosted glass theme for the Homebridge UI on the Homebridge Raspberry Pi image.

- **Light mode:** plain whitesmoke, white glass panels.
- **Dark mode:** near-black navy with colourful artwork behind dark glass.
- Deep purple for small accents.
- **Your own picture:** tap **Background** at the top of the Status page (or go to **Settings → Wallpaper**). It shows behind the glass on the sign-in page and the dashboard, in both modes.

This version styles the sign-in page, the sidebar and the Status page. Other pages keep Homebridge's own look inside the glass panel for now.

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

For the matching chart and QR colours, set **Settings → Theme** to **Deep Purple** in Homebridge.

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

- Font: Poppins by the Poppins Project Authors, SIL Open Font License 1.1 (`www/fonts/OFL.txt`).
- Dark mode artwork: original, made with `scripts/make_dark_art.py`.
