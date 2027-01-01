"""Create a reproducible OpenWrt opkg package with no external build tools."""
import hashlib, io, tarfile, gzip, pathlib, os, shutil
from pathlib import Path
os.chdir(Path(__file__).resolve().parents[1])
out=Path('dist')
out.mkdir(exist_ok=True)
control=out/'control'
if control.exists(): shutil.rmtree(control)
control.mkdir()
for f in ['postinst','prerm']:
    shutil.copyfile('scripts/'+f,control/f)
    (control/f).chmod(0o755)
size=sum(p.stat().st_size for p in Path('root').rglob('*') if p.is_file())
(control/'control').write_text(f"""Package: luci-theme-bootstrap-pixel
Version: 1.0.0-1
Architecture: all
Section: luci
Maintainer: H-Rifki
Depends: luci-base, luci-theme-bootstrap
Installed-Size: {size}
Description: Bootstrap Pixel for ucode LuCI with offline fonts and browser preferences.
""")
def pack(items):
    result=io.BytesIO()
    with gzip.GzipFile(fileobj=result,mode='wb',mtime=0,filename='') as gz, tarfile.open(fileobj=gz,mode='w',format=tarfile.GNU_FORMAT) as tar:
        for name,data,mode in items:
            f=tarfile.TarInfo('./'+name)
            f.mode=mode
            if data is None:
                f.type=tarfile.DIRTYPE
                data=b""
            f.size=len(data)
            f.mtime=0
            tar.addfile(f,io.BytesIO(data))
    return result.getvalue()
def tree(d):
    return pack((str(f.relative_to(d)),None if f.is_dir() else f.read_bytes(),0o755 if f.is_dir() or f.name in ['postinst','prerm','95-bootstrap-pixel'] else 0o644) for f in sorted(d.rglob('*')))
ipk=out/'luci-theme-bootstrap-pixel_1.0.0-1_all.ipk'
ipk.write_bytes(pack([('debian-binary',b'2.0\n',0o644),('control.tar.gz',tree(control),0o644),('data.tar.gz',tree(Path('root')),0o644)]))
with tarfile.open(ipk,'r:gz') as pkg:
    assert pkg.extractfile('./debian-binary').read()==b'2.0\n'
    for name,folder in [('data',Path('root')),('control',control)]:
        with tarfile.open(fileobj=pkg.extractfile('./'+name+'.tar.gz'),mode='r:gz') as data:
            assert len(data.getnames())==sum(1 for f in folder.rglob('*'))
            for info in data:
                if info.isdir():
                    assert (folder/info.name).is_dir()
                    continue
                assert data.extractfile(info).read()==(folder/info.name).read_bytes()
(out/'SHA256SUMS').write_text(hashlib.sha256(ipk.read_bytes()).hexdigest()+'  '+ipk.name+'\n')
print('Verified',ipk,size)
