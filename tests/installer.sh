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
dd if=dist/Bootstrap-Pixel-SSH.sh bs=8192 count=1 2>/dev/null | sed "s|^templates=$old$|templates=$new|;s|/lib/apk/db/installed /usr/lib/apk/db/installed|$tmp/db|" > "$tmp/test.sh"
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
        if [ -n "$SCENARIO" ]; then
            if [ "$3" = --simulate ]; then
                [ "$SCENARIO" != mismatch ] || exit 0
            else
                echo "(1/1) Installing luci-theme-bootstrap-pixel (1.0.0-r1)"
                [ "$SCENARIO" != extra ] || echo "ERROR: new failure"
                if [ "$4" != --simulate ]; then
                    echo apk > "$tmp/result"
                    [ "$SCENARIO" != changed ] || echo 'P:bad' >> "$tmp/db" && :
                    if [ "$SCENARIO" = changed ]; then echo 'f:f' >> "$tmp/db"; fi
                fi
            fi
            echo '15 errors; 140.5 MiB in 221 packages'
            exit 15
        fi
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
awk 'BEGIN{for(i=1;i<=15;i++)print "P:old" i "\nf:s\n"}' > "$tmp/db"
PM=apk SCENARIO=existing sh "$tmp/test.sh" --check
test ! -e "$tmp/result"
PM=apk SCENARIO=existing sh "$tmp/test.sh"
test -e "$tmp/result"
rm "$tmp/result"
for problem in mismatch extra; do
    if PM=apk SCENARIO=$problem sh "$tmp/test.sh"; then exit 1; fi
    test ! -e "$tmp/result"
done
if PM=apk SCENARIO=changed sh "$tmp/test.sh"; then exit 1; fi
test -e "$tmp/result"
rm "$tmp/result"
if PM=none sh "$tmp/test.sh"; then exit 1; fi
printf 'bad!' | dd of="$tmp/test.sh" bs=8192 seek=1 conv=notrunc 2>/dev/null
if PM=apk sh "$tmp/test.sh"; then exit 1; fi
test ! -e "$tmp/result"
echo 'Installer tests passed'
