#!/bin/sh
# Exercise both paths without modifying a host package database.
set -eu
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
export tmp
mkdir -p "$tmp/themes/bootstrap" "$tmp/themes/bootstrap-pixel"
echo template > "$tmp/themes/bootstrap/header.ut"
echo template > "$tmp/themes/bootstrap-pixel/header.ut"
# Keep the generated payload offsets intact while redirecting the template path.
old=/usr/share/ucode/luci/template/themes
new=$tmp/themes
dd if=dist/Bootstrap-Pixel-SSH.sh bs=8192 count=1 2>/dev/null | sed "s|^templates=$old$|templates=$new|" > "$tmp/test.sh"
size=$(wc -c < "$tmp/test.sh")
printf "%*s" "$((8192-size))" "" >> "$tmp/test.sh"
dd if=dist/Bootstrap-Pixel-SSH.sh bs=8192 skip=1 2>/dev/null >> "$tmp/test.sh"
cat > "$tmp/mock" <<'MOCK'
#!/bin/sh
case "${0##*/}" in
    id) echo 0;;
    ucode) exit 0;;
    uci) [ "$1" = changes ] || echo /luci-static/bootstrap-pixel;;
    apk)
        [ "$PM" = apk ] || exit 1
        [ "$1" = info ] && exit 0
        [ "$1" = add ] && [ "$2" = --no-network ] && [ "$3" = --allow-untrusted ] || exit 1
        [ "$4" = --simulate ] && exit 0
        cmp "$4" dist/*.apk && echo apk > "$tmp/result";;
    opkg)
        [ "$PM" = opkg ] || exit 1
        if [ "$1" = status ]; then echo 'Status: install user installed'; exit 0; fi
        [ "$1" = install ] && cmp "$2" dist/*.ipk && echo opkg > "$tmp/result";;
esac
MOCK
chmod +x "$tmp/mock"
for tool in id uci apk opkg ucode; do ln -s mock "$tmp/$tool"; done
export PATH="$tmp:$PATH"
for PM in apk opkg; do
    export PM
    sh "$tmp/test.sh" --check
    test ! -e "$tmp/result"
    sh "$tmp/test.sh"
    test "$(cat "$tmp/result")" = "$PM"
    rm "$tmp/result"
done
if PM=none sh "$tmp/test.sh"; then exit 1; fi
printf 'bad!' | dd of="$tmp/test.sh" bs=8192 seek=1 conv=notrunc 2>/dev/null
if PM=apk sh "$tmp/test.sh"; then exit 1; fi
test ! -e "$tmp/result"
echo 'Installer tests passed'
