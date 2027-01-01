#!/bin/sh
# Run in a disposable Alpine container. No installation or network downloads.
set -eu
apk info -e busybox
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir "$work/empty"
for name in luci-base luci-theme-bootstrap; do
    apk mkpkg --info "name:$name" --info 'version:1.0-r0' --info 'arch:noarch' \
        --info 'description:Test dependency stub' --files "$work/empty" --output "$work/$name-1.0-r0.apk"
done
apk add --no-network --allow-untrusted --simulate "$work"/*.apk ./dist/*.apk
sh tests/installer.sh
