# Bootstrap Pixel

A LuCI theme for HornetWrt based on OpenWrt Bootstrap (25.12 branch). It keeps the Bootstrap layout, navigation and login flow. The interface and installation instructions are in English.

## Appearance

Compare the same dashboard in Light and Dark with transparent panels, a mint accent and the Hornet watermark. Both screenshots use sample data. Select either image to view it at full size.

| Light · Default | Dark |
| :---: | :---: |
| [![Light dashboard with mint section headings and transparent white panels](docs/light.png)](docs/light.png) | [![Dark dashboard with mint section headings and transparent charcoal panels](docs/dark.png)](docs/dark.png) |

- Light with transparent panels by default (25% transparency), Hornet logo at 15% opacity. Dark and Auto are also available.
- One accent across System, Memory and Network. Use the presets, color picker or a custom hex value.
- 14 bundled font families plus System Default. Change font size and weight. Browsers may synthesize unavailable weights.
- Smooth or Normal motion. Refresh frequency stays unchanged.

## Try the background

Open Bootstrap-Pixel-Preview.html in a modern browser. The dashboard uses sample data and does not connect to a router. Select **Theme settings → Background → Choose image**, then select a JPEG, PNG or WebP file up to 10 MB. The preview updates immediately. Choose Cover, Contain or Stretch and adjust Background opacity. Use **Save & Apply** to keep your changes or **Cancel** to discard them.

Images are resized locally to a maximum dimension of 1600 pixels. A compressed copy must fit the browser storage limit and the theme's 1.6 million character limit. If necessary, choose a smaller image. Photos are never uploaded. Preferences are separate for each browser profile and site address. The preview and the router have separate settings. Private browsing and local file restrictions may prevent persistence.

Select **Hornet Logo** to switch back while keeping the custom image. **Remove Image** deletes the saved copy when you save. Turn off **Show background** to hide the artwork without changing the header logo. Panel transparency works independently.

## Install

This version targets ucode LuCI based on the OpenWrt 25.12 Bootstrap templates. It is not compatible with Lua LuCI on OpenWrt 19.07. Check the LuCI version and package manager first. Keep luci-base and luci-theme-bootstrap installed. Have SSH access for recovery. This is a theme package, not a firmware image.

Only on a compatible **opkg** build, copy the IPK to /tmp and run over SSH

```sh
opkg install /tmp/luci-theme-bootstrap-pixel_1.0.0-1_all.ipk
```

On **apk** builds use the OpenWrt APK build instead. Do not rename the IPK. The APK build script produces an unsigned package for review and signing by the firmware maintainer.

Installation preserves the selected theme and sets English when the LuCI language was automatic or unset. Select **System → System → Language and Style → Design → BootstrapPixel** and save. Open the palette button in the header after signing in. To revert, select Bootstrap before uninstalling. For SSH recovery with stock Bootstrap installed, run

```sh
uci set luci.main.mediaurlbase=/luci-static/bootstrap
uci commit luci
```

## Build and verify

From the repository root with Node.js and Python 3, run

```sh
node tests/settings.cjs
python3 scripts/build.py
python3 scripts/preview.py
(cd dist && sha256sum -c SHA256SUMS)
```

For an additional APK build with Docker, run

```sh
docker run --rm -v "$PWD:/work" -w /work alpine:3.23 sh scripts/build-apk.sh
```

The GitHub Actions workflow runs on pushes to main or manual dispatch. The Node tests use a simulated browser. Test on a spare router before deployment. See NOTICE and the bundled font licenses for attribution.
