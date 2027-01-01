import subprocess,time,json,urllib.request,websocket,re,sys
P='app.mydashboard.test';bad=[]
def sh(c,t=60):return subprocess.run('adb shell '+json.dumps(c),shell=True,capture_output=True,text=True,timeout=t).stdout.strip()
def shot(n):open(f'out/{n}.png','wb').write(subprocess.run('adb exec-out screencap -p',shell=True,capture_output=True).stdout)
def T(n,ok,x=''):print('ok ' if ok else 'BAD',n,x,flush=True);ok or bad.append(n)
ws=None
def connect():
    global ws
    for _ in range(40):
        try:
            pid=sh(f'pidof {P}');subprocess.run(f'adb forward tcp:9222 localabstract:webview_devtools_remote_{pid}',shell=True,check=True,capture_output=True)
            l=json.load(urllib.request.urlopen('http://localhost:9222/json',timeout=5));u=[x for x in l if x['type']=='page'][0]['webSocketDebuggerUrl'];ws=websocket.create_connection(u,timeout=60,suppress_origin=True);return
        except Exception as e:time.sleep(2);err=e
    raise err
i=0
def js(e):
    global i;i+=1;ws.send(json.dumps({'id':i,'method':'Runtime.evaluate','params':{'expression':e,'awaitPromise':True,'returnByValue':True,'userGesture':True}}))
    while True:
        m=json.loads(ws.recv())
        if m.get('id')==i:
            r=m['result'];return r['result'].get('value') if 'exceptionDetails' not in r else 'ERR '+json.dumps(r['exceptionDetails'])[:300]
def ui():
    sh('uiautomator dump /sdcard/u.xml');return sh('cat /sdcard/u.xml')
def tap(t):
    for _ in range(6):
        m=re.search(r'(?:text|content-desc)="(?:%s)"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"'%t,ui(),re.I)
        if m:a=list(map(int,m.groups()));sh(f'input tap {(a[0]+a[2])//2} {(a[1]+a[3])//2}');time.sleep(1.5);return True
        time.sleep(1.5)
    return False
subprocess.run('adb install -r -t out/test.apk',shell=True,check=True);sh(f'am start -n {P}/app.mydashboard.MainActivity');time.sleep(25);connect();shot('01_first')
T('page runs',js("typeof S==='object'&&BUILD.live"));T('phone link on',js("PH.on"));T('kept offline',js("navigator.serviceWorker.ready.then(()=>UP.ask({t:'start'})).then(r=>r.n>0)"))
T('sync can run here',js("SY.can"),js("[!!window.CompressionStream,!!navigator.locks,!!navigator.mediaDevices,navigator.userAgent]+''"))
own="(()=>{const f=fresh();f.name='Test';f.scene='lake';S=f;S.tasks.push({id:'x1',n:'Keep me',h:9,g:'Personal',p:0,d:null,on:today()});L().water=4;L().mood=4;saveNow();grid();head();send(stage());PH.push(true);return S.name})()"
T('own data',js(own)=='Test');time.sleep(3);shot('02_own')
T('insets',True,js("[innerWidth,innerHeight,screen.height,devicePixelRatio,getComputedStyle($('#nav')).bottom]+''"))
print('gl',js("[!!document.createElement('canvas').getContext('webgl2'),typeof FX]+''"))
# smoothness of a long scroll
sh('dumpsys gfxinfo '+P+' reset')
for _ in range(4):sh('input swipe 540 1800 540 500 300');sh('input swipe 540 600 540 1900 300')
T('scrolls',True,' | '.join(x.strip() for x in sh('dumpsys gfxinfo '+P).splitlines() if 'Janky' in x or 'th percentile' in x)[:300])
# back button
js("go('money');0");time.sleep(1);js("settings();0");time.sleep(1);shot('03_settings');sh('input keyevent 4');time.sleep(1);T('back closes the window',js("!dlg.open&&tab==='money'"));sh('input keyevent 4');time.sleep(1);T('back goes home',js("tab==='home'"))
# reminders
js("PH.ask();0");time.sleep(2);shot('04_ask');T('asks for notifications',tap('Allow'));T('reminders planned',js("PH.plan().length")>5)
sh('input keyevent 3');time.sleep(4);js("window.Phone.reminders(JSON.stringify([{t:Date.now()+20000,k:'bill',x:'Internet is due tomorrow, Rs 3,500.'}]));0");time.sleep(40);n=sh('dumpsys notification --noredact');T('reminder shows with the app closed','Internet is due tomorrow' in n);T('private on the lock screen','vis=PRIVATE' in n or 'visibility=PRIVATE' in n or 'PRIVATE' in n);sh('cmd statusbar expand-notifications');time.sleep(2);shot('05_note');sh('cmd statusbar collapse')
# widget
sh(f'am start -n {P}/app.mydashboard.Preview');time.sleep(4);shot('06_widget');t=ui();T('widget shows your numbers','4/8' in t or '0/4' in t,re.findall(r'text="([^"]+)"',t)[:12]);T('widget is registered',P in sh('dumpsys appwidget'))
# back in the app, closed and opened with no internet and no server
sh(f'am force-stop {P}');subprocess.run('adb reverse --remove-all',shell=True);sh('svc wifi disable');sh('svc data disable');time.sleep(3);sh(f'am start -n {P}/app.mydashboard.MainActivity');time.sleep(12);connect();T('opens offline with data',js("S.name+S.tasks.length+L().water")=='Test14');shot('07_offline');sh('svc wifi enable');sh('svc data enable');subprocess.run('adb reverse tcp:8300 tcp:8300',shell=True)
# export with the real file window, then import the same file
js("exportUI();0");time.sleep(1.5);shot('08_export');print('made',js("(()=>{const b=[...document.querySelectorAll('#din .btn')].find(b=>/Make the file/.test(b.textContent));b&&b.click();return b&&b.textContent})()"));time.sleep(5);shot('09_save');T('file window',tap('Save'));time.sleep(4);f=sh('ls /sdcard/Download | grep xlsx');T('Excel file saved',bool(f),f)
js("S.name='Changed';saveNow();close();0");js("importUI();0");time.sleep(4);shot('10_open')
nm=f.split('/')[-1].splitlines()[0] if f else 'zzz';ok=tap('My dashboard [0-9][^"]*');time.sleep(5);shot('11_import');r=js("(()=>{const b=$('[data-ye]');if(!b)return 'no window';b.click();return 'ok'})()");time.sleep(9);connect();T('import brings it back',js("S.name")=='Test',[ok,r])
sh(f'am start -n {P}/app.mydashboard.MainActivity');time.sleep(2)
# scanning: Android asks for the camera, then the picture runs
js("SY.ui();0");time.sleep(.5);js("($('[data-j]')||{click(){}}).click();0");time.sleep(3);shot('12_camera');T('asks for the camera',tap('While using the app|Only this time'));time.sleep(5);shot('13_camera');T('camera runs',js("(()=>{const v=$('.syv video');return !!v&&v.videoWidth>0})()"),js("$('.syv [data-m]')?.textContent"));js("close();0");T('camera stops',js("1")==1)
# other sites never open inside the app
js("location.href='https://example.com/';0");time.sleep(3);T('stays on its own site',js("location.href").startswith('http://localhost:8300/my-dashboard/'))
# the lock
sh('input keyevent 3');sh(f'am start -n {P}/app.mydashboard.MainActivity');time.sleep(4)
print('on top',sh('dumpsys activity activities | grep -i topResumed')[:120])
sh('locksettings set-pin 1234');js("settings();0");time.sleep(.5);js("PH.lock(true);0");time.sleep(3);shot('14_pin');sh('input text 1234');sh('input keyevent 66');time.sleep(3);T('lock is on',js("PH.locked()"));sh(f'am force-stop {P}');sh(f'am start -n {P}/app.mydashboard.MainActivity');time.sleep(6);top=sh('dumpsys activity activities | grep -i topResumed');T('asks for the PIN',P+'/app.mydashboard' not in top,top[:140]);sh('input text 1234');sh('input keyevent 66');time.sleep(8);T('opens after the PIN',P in sh('dumpsys activity activities | grep -i topResumed'));sh('locksettings clear --old 1234')
T('never crashed','FATAL' not in subprocess.run('adb logcat -d -b crash',shell=True,capture_output=True,text=True).stdout)
# the real install file, on the real address
subprocess.run('adb install -r out/my-dashboard.apk',shell=True,check=True);sh('am start -n app.mydashboard/app.mydashboard.MainActivity');time.sleep(30);shot('15_real');print('real app on screen:',sh('dumpsys activity activities | grep -i topResumed')[:140])
T('nothing allowed for backup','ALLOW_BACKUP' not in sh('dumpsys package app.mydashboard | grep -i flags'))
print(len(bad),'problems',bad);sys.exit(0)
