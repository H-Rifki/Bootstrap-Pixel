"""Pack both native packages after an aligned shell header."""
from pathlib import Path
from hashlib import sha256

root = Path(__file__).resolve().parents[1]
dist = root / 'dist'
header = (root / 'scripts/install.sh.in').read_text()
block = 8192
payload = bytearray()
files = []
for ext in ('apk', 'ipk'):
    package, = dist.glob('luci-theme-bootstrap-pixel*.' + ext)
    files.append(package)
    data = package.read_bytes()
    fields = dict(name=package.name, hash=sha256(data).hexdigest(),
                  offset=1 + len(payload)//block, bytes=len(data))
    for key, value in fields.items():
        header = header.replace(f'@{ext.upper()}_{key.upper()}@', str(value))
    payload.extend(data)
    payload.extend(b'\0' * (-len(data) % block))
prefix = header.encode() + b'#'
assert len(prefix) < block
out = dist / 'Bootstrap-Pixel-SSH.sh'
out.write_bytes(prefix.ljust(block-1, b' ') + b'\n' + payload)
(dist / 'SHA256SUMS').write_text(''.join(
    f'{sha256(p.read_bytes()).hexdigest()}  {p.name}\n' for p in [*files, out]))
