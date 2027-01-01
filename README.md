# Bootstrap Pixel

[Download v1.0.0](https://github.com/H-Rifki/Bootstrap-Pixel/releases/tag/v1.0.0) · [Install over SSH](#install-over-ssh) · [Preview](#appearance)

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

## Install over SSH

For direct installation, paste the following block into a root SSH session. The router fetches the [public installer](https://github.com/H-Rifki/Bootstrap-Pixel-Installer) over HTTPS and checks the pinned SHA-256 before running it. No manual transfer or GitHub login is required. This command targets the published 1.0.0-1 package.

```sh
(
set -e
f=$(mktemp /tmp/pixel.XXXXXX)
trap 'rm -f "$f"' EXIT
url=https://raw.githubusercontent.com/H-Rifki/Bootstrap-Pixel-Installer/430bae5e70e5803aeaa2009ef63f7e32a550bda6/Bootstrap-Pixel-SSH.sh
if command -v wget >/dev/null; then
  wget -O "$f" "$url"
else
  curl -fL "$url" -o "$f"
fi
echo "31788e292236483f033ca460aff851878d391b84aaad612a6b9414002981af38  $f" | sha256sum -c -
sh "$f"
)
```

### Offline installation

Download **Bootstrap-Pixel-SSH.sh** from [GitHub Releases](https://github.com/H-Rifki/Bootstrap-Pixel/releases/tag/v1.0.0) and copy it to **/tmp/** on the router using SCP or a file manager. Transfer it as a binary file. Do not paste its contents or open it in a text editor.

Connect as root. Run this optional check first.

```sh
sh /tmp/Bootstrap-Pixel-SSH.sh --check
```

To install, run

```sh
sh /tmp/Bootstrap-Pixel-SSH.sh
```

The installer checks which package database owns luci-base, verifies the selected package against its embedded SHA-256 and uses the matching command. No download from the router is needed. Use only a trusted build. The embedded checksum detects corruption. It does not authenticate the installer.

| Firmware | Package | Command used |
| --- | --- | --- |
| apk | OpenWrt APK | `apk add --no-network --allow-untrusted` with the local package |
| opkg | IPK | `opkg install` with the local package |

If APK reports errors, the installer compares installed file and script flags with an independent no-change simulation. It only accepts matching historical errors for a single new theme install and checks the flags again after installation. It does not repair existing packages.

The APK is unsigned. The installer limits the unsigned package option to the offline APK operation and simulates it first. It never changes repository keys or package manager settings. The opkg preflight checks the files and prerequisites only.

**Requirements** — ucode LuCI compatible with the 25.12 Bootstrap templates, luci-base and stock luci-theme-bootstrap installed, enough temporary space for the installer and one package (about 7 MiB combined), and space for the installed files. Legacy Lua LuCI such as OpenWrt 19.07 is unsupported. Package manager detection alone cannot guarantee compatibility with a vendor fork.

If you see `opkg: not found`, do not rename the IPK or install another package manager. Check the firmware over SSH with

```sh
command -v apk
command -v opkg
cat /etc/openwrt_release
```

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
python3 scripts/bundle.py
sh tests/installer.sh
```

The GitHub Actions workflow runs on pushes to main or manual dispatch. The Node tests use a simulated browser. Test on a spare router before deployment. See NOTICE and the bundled font licenses for attribution.
