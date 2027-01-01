Bootstrap Pixel keeps the LuCI Bootstrap layout and adds Light, Dark and Auto modes, transparent panels, a customizable accent, 15 font choices and adjustable motion. The default is Light with transparent panels. Choose the Hornet watermark or a personal background stored in your browser.

**[Install directly over SSH](https://github.com/H-Rifki/Bootstrap-Pixel#install-over-ssh)** · [Compare Light and Dark](https://github.com/H-Rifki/Bootstrap-Pixel#appearance)

The SSH installer detects APK or OPKG. After installation, select **System → System → Language and Style → Design → BootstrapPixel → Save & Apply**.

| File | Use |
| --- | --- |
| Bootstrap-Pixel-SSH.sh | Combined installer for both package managers |
| .apk | Unsigned OpenWrt APK, tested on Byte-Ultra |
| .ipk | OPKG build, tested in simulation only |
| Bootstrap-Pixel-Preview.html | Interactive preview with sample data |
| SHA256SUMS | Verify the four downloads |

Requires compatible ucode LuCI with stock Bootstrap installed. Legacy Lua LuCI including OpenWrt 19.07 is unsupported. The installer reports existing APK errors and does not repair them. This is a theme package, not a firmware image.
