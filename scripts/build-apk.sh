#!/bin/sh
# Run from the project root using Alpine 3.23 with apk-tools 3.
set -eu
mkdir -p dist
out=dist/luci-theme-bootstrap-pixel-1.0.0-r1.apk
apk mkpkg --info 'name:luci-theme-bootstrap-pixel' --info 'version:1.0.0-r1' \
  --info 'arch:noarch' --info 'description:Bootstrap Pixel for ucode LuCI' \
  --info 'license:Apache-2.0' --info 'maintainer:H-Rifki' \
  --info 'depends:luci-base luci-theme-bootstrap' \
  --script 'post-install:scripts/postinst' --script 'post-upgrade:scripts/postinst' \
  --script 'pre-deinstall:scripts/prerm' --files root --output "$out"
apk adbdump "$out" | grep -F luci-theme-bootstrap-pixel
(cd dist; sha256sum *.apk *.ipk > SHA256SUMS; sha256sum -c SHA256SUMS)
