from pathlib import Path
from base64 import b64encode
import os,re
os.chdir(Path(__file__).resolve().parents[1])
p=Path('root/www/luci-static/bootstrap-pixel')
def uri(path,mime):
    return 'data:'+mime+';base64,'+b64encode((p/path).read_bytes()).decode()
logo=uri('hornet.png','image/png')
css=(p/'cascade.css').read_text()+'\n@media (max-width:854px){'+(p/'mobile.css').read_text()+'}\n'+(p/'pixel.css').read_text()
css=css.replace('url(hornet.png)','url("'+logo+'")')
fonts=re.sub(r'url\((fonts/[^)]+)\)',lambda m:'url("'+uri(m[1],'font/woff')+'")',(p/'fonts.css').read_text())
js=(p/'pixel.js').read_text().replace('/luci-static/bootstrap-pixel/hornet.png',logo)
header=(Path('root/usr/share/ucode/luci/template/themes/bootstrap-pixel/header.ut')).read_text()
button=header[header.index('<button id="bp-open"'):header.index('</header>')]
rows=''.join('<div class="tr"><div class="th">'+a+'</div><div class="td">'+b+'</div></div>' for a,b in [
 ('Hostname','HornetWrt'),('Model','Arcadyan AW1000'),('Firmware Version','HornetWrt 25.12'),('Kernel Version','6.12.112'),('Uptime','2d 04h 18m'),('Load Average','0.12, 0.09, 0.05')])
bars=''.join(f'<div class="tr"><div class="th">{name}</div><div class="td"><div class="cbi-progressbar" title="{v}%"><div style="width:{v}%"></div></div></div></div>' for name,v in [('Used',38),('Cached',22)])
doc=f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bootstrap Pixel · Interactive preview</title>
<style>{css}{fonts}</style><script>{js}</script></head><body>
<header><a class="brand" href="#overview"><img alt="" src="{logo}" width="28" height="28">HornetWrt</a>
<ul class="nav"><li class="active"><a href="#overview">Status</a></li><li><a href="#system">System</a></li><li><a href="#memory">Memory</a></li><li><a href="#network">Network</a></li></ul>
<div id="indicators" class="pull-right"></div>{button}</header>
<div class="container" id="maincontent">
<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:12px">
<h2 id="overview">Overview</h2><button class="btn primary" onclick="document.getElementById('bp-open').click()">Theme settings</button></div>
<p>Interactive preview · Sample data only. Open Theme settings to try a background image.</p>
<section class="cbi-section" id="system"><h3>System</h3><div class="table">{rows}</div></section>
<section class="cbi-section" id="memory"><h3>Memory</h3><div class="table">{bars}</div></section>
<section class="cbi-section" id="network"><h3>Network</h3><div class="table"><div class="tr"><div class="th">IPv4 Upstream</div><div class="th">IPv6 Upstream</div></div><div class="tr"><div class="td">Connected</div><div class="td">Connected</div></div></div></section>
<footer>Bootstrap Pixel · Local preview · No router connection</footer></div></body></html>"""
Path('dist').mkdir(exist_ok=True)
Path('dist/Bootstrap-Pixel-Preview.html').write_text(doc)
