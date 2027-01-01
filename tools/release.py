#!/usr/bin/env python3
"""Make a release:  python3 tools/release.py app SITE VERSION "what is new" "..."
Copies the app, numbers it, locks it down and lists every file with its fingerprint. Stops if anything in it could send data out."""
import sys,os,json,hashlib,shutil,re,datetime,base64
src,out,v,*notes=sys.argv[1:];here=os.path.dirname(os.path.abspath(__file__))
# ---- refuse to release code that has a way out
bad=re.compile(r"\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|RTCPeer|importScripts|document\.cookie|\beval\(|new Function")
for f in os.listdir(src):
    if f.endswith(('.js','.html')):
        t=open(os.path.join(src,f),encoding='utf8').read()
        if f=='sync.js':  # the one file allowed to talk: a single call, behind a check that lets only these two Google addresses through
            assert t.count('fetch(')==1 and "if(!u.startsWith(AUTH)&&!u.startsWith(API))throw" in t and "AUTH='https://oauth2.googleapis.com/',API='https://www.googleapis.com/'" in t;t=t.replace('fetch(','')
        m=bad.search(t)
        if m:sys.exit(f'STOP: {f} contains {m.group(0)}')
old=json.load(open(out+'/version.json')) if os.path.exists(out+'/version.json') else {'n':0,'log':[],'files':{}}
n=old['n']+1;keep={'.git','README.md','CNAME','.nojekyll','get'}
os.makedirs(out,exist_ok=True)
for x in os.listdir(out):
    if x in keep:continue
    p=os.path.join(out,x);shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
shutil.copytree(src,out,dirs_exist_ok=True,ignore=shutil.ignore_patterns('*.py','*.bak','tools'))
os.makedirs(out+'/icons',exist_ok=True)
for f in os.listdir(here+'/pwa'):
    if f.startswith('icon'):shutil.copy(f'{here}/pwa/{f}',f'{out}/icons/{f}')
shutil.copy(here+'/pwa/manifest.webmanifest',out+'/manifest.webmanifest')
b=open(out+'/build.js').read();b,k=re.subn(r"const BUILD=\{[^}]*\};",f"const BUILD={{v:'{v}',n:{n},live:true}};",b);assert k==1;open(out+'/build.js','w').write(b)
# ---- the page: only its own files may load, nothing may be sent, no other site may frame it
h=open(out+'/index.html',encoding='utf8').read()
h=re.sub(r'<meta name="claude:search"[^>]*>\n','',h);h=h.replace('<title>Living dashboard</title>','<title>My dashboard</title>')
h=h.replace('<script>/* if a new','<script>if(top!==self){document.documentElement.hidden=true;throw Error("framed")}</script>\n<script>/* if a new',1)
hs=' '.join("'sha256-"+base64.b64encode(hashlib.sha256(s.encode()).digest()).decode()+"'" for s in re.findall(r'<script>(.*?)</script>',h,re.S));assert hs.count('sha256')==2
csp=f"default-src 'none'; script-src 'self' {hs}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' https://oauth2.googleapis.com https://www.googleapis.com; worker-src 'self'; manifest-src 'self'; form-action 'none'; base-uri 'none'; object-src 'none'; frame-src 'none'"
head=f'''<meta http-equiv="Content-Security-Policy" content="{csp}">
<meta name="referrer" content="no-referrer">
<meta name="robots" content="noindex,nofollow,noarchive">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icons/icon-48.png">
<link rel="apple-touch-icon" href="icons/icon-apple.png">
'''
a='<meta charset="utf-8">';assert h.count(a)==1;h=h.replace(a,a+'\n'+head);open(out+'/index.html','w',encoding='utf8').write(h)
open(out+'/.nojekyll','w').close();shutil.copy(here+'/sw.js',out+'/sw.js')
files={}
for r,d,f in os.walk(out):
    d[:]=[x for x in d if not x.startswith('.') and x!='get']
    for x in f:
        p=os.path.relpath(os.path.join(r,x),out).replace(os.sep,'/')
        if p in('version.json','sw.js','README.md','CNAME') or p.startswith('.'):continue
        t=open(os.path.join(r,x),'rb').read();files[p]=[hashlib.sha256(t).hexdigest(),len(t)]
log=[{'v':v,'n':n,'d':str(datetime.date.today()),'notes':notes}]+old['log']
json.dump({'v':v,'n':n,'log':log[:30],'files':dict(sorted(files.items()))},open(out+'/version.json','w'),separators=(',',':'))
ch=[p for p in files if old['files'].get(p,[0])[0]!=files[p][0]];print(f'version {v}, build {n}, {len(files)} files, {len(ch)} changed')
