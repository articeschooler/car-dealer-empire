#!/usr/bin/env python3
"""Opens the app on simulated iPhones, plays a little, checks saving, and takes the store pictures.
Usage: try.py <CarDealerEmpire.app> <folder for pictures>"""
import base64, json, os, pathlib, subprocess, sys, time
APP, OUT = sys.argv[1], pathlib.Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
ID = 'com.cardealerempire.game'
def sh(*a, check=True, env=None): return subprocess.run(a, check=check, capture_output=True, text=True, env=env).stdout.strip()
def sim(*a, **k): return sh('xcrun', 'simctl', *a, **k)

WAIT = "const wait=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<200&&!window.__game;i++)await wait(100);const g=window.__game;if(!g)return JSON.stringify({failed:'the game did not start'});const Net=await import('cde://game/js/cloud.js');Net.cloud.off=true;const E=g.E,$=q=>document.querySelector(q);"
FIRST = WAIT + """
const out={app:window.cdeNative,tools:document.body.innerText.includes('For testing only')};
g.A.new();if(!g.page)g.A.new();g.A.startnew();await wait(1500);
const s=g.s;out.day=s.day;out.cash=s.cash/100;out.bar=getComputedStyle(document.documentElement).getPropertyValue('--x');
const c=$('#lot canvas')||$('canvas');out.canvas=c?[c.width,c.height]:null;const gl=c&&(c.getContext('webgl2'));out.webgl=!!gl;
const top=$('#bar').getBoundingClientRect(),nav=$('#nav').getBoundingClientRect();out.layout={top:top.top,barH:top.height,navBottom:Math.round(innerHeight-nav.bottom),w:innerWidth,h:innerHeight,screen:[screen.width,screen.height],safe:getComputedStyle($('#bar')).paddingTop};
g.open('shop');await wait(600);const t=$('#sheet').innerText;out.shop={price:/\\$\\d+\\.\\d\\d/.test(t),testing:/test/i.test(t),free:/free/i.test(t),soon:(t.match(/coming soon/gi)||[]).length};out.shopText=t.slice(0,160);g.close();
s.stats.sold=6;s.ch={i:0,k:'sold',st:'offer',until:s.day+2};g.open('duel');await wait(300);out.bet=/Bet /.test($('#sheet').innerText);g.close();s.stats.sold=0;s.ch=null;
// the save server, from inside the app, and then it tidies up after itself
const api=cdeNative.site+'/api/save',h={'content-type':'application/json'};
try{const v=await Net.health();out.health=!!v;const text=E.pack(s);const a=await fetch(api,{method:'POST',headers:h,body:JSON.stringify({save:text})}),x=await a.json();out.post=a.status;const auth={authorization:'Bearer '+x.code};const b=await fetch(api,{headers:auth});out.get=b.status;out.same=(await b.json()).save===text;const p=await fetch(api,{method:'PUT',headers:{...h,...auth},body:JSON.stringify({save:E.pack(s),base:1})});out.put=p.status;const d=await fetch(api,{method:'DELETE',headers:auth});out.del=d.status}catch(e){out.net=String(e)}
out.buzz=navigator.vibrate(20);await navigator.clipboard.writeText('CDE test');
s.name='Second look';localStorage.setItem('cde.save',E.pack(s));await wait(700);out.saved=(localStorage.getItem('cde.save')||'').length;return JSON.stringify(out)"""
# the web storage loses the save, without the app being told: the copy the app keeps must bring it back
LOSE = WAIT + "const had=(localStorage.getItem('cde.save')||'').includes('Second look');delete localStorage['cde.save'];await wait(1500);return JSON.stringify({had,gone:localStorage.getItem('cde.save')===null})"
BACK = WAIT + "return JSON.stringify({back:(localStorage.getItem('cde.save')||'').includes('Second look')})"

CAR = "const car=(i,m,o={})=>{const v=JSON.parse(JSON.stringify(s.market[0].v));delete v.wreck;delete v.tale;delete v.rare;Object.assign(v,{id:'V9'+(100+i),m,year:2023,mi:6400,st:'listed',listed:s.day,day:s.day,color:E.COLORS[i%E.COLORS.length],defects:[],accident:false,cleaned:true,mods:{},seen:{ext:1,int:1,eng:1,trans:1,tire:1},c:{ext:94,int:92,eng:93,trans:95,tire:92},basis:0,costs:[],xp:true,noise:0},o);v.basis=Math.round(E.value(s,v)*.78/5000)*5000;v.ask=Math.round(E.value(s,v)*1.05/5000)*5000;s.cars[v.id]=v;s.book[m]??={own:1,sold:0};return v};const settle=async(t=2500)=>{s.ev=[];s.frNews=[];s.pops=[];while(g.page&&0)g.close();await wait(t)};"
def scene(tier, cash, body, sold=420, stars=0): return WAIT + "g.A.new();if(!g.page)g.A.new();g.A.startnew();await wait(600);$('#toasts').style.display='none';const s=g.s;s.skipTut=true;s.name='Sam';s.biz='Main Street Motors';s.tier=%d;s.cash=%d;s.sum=s.cash;s.stats.sold=%d;s.rep=86;s.legacy.stars=%d;s.story=null;s.gift={n:3,last:1e9};for(const q of E.TROPHIES)s.trophies[q.id]=1;g.goTab('home');await wait(900);" % (tier, cash * 100, sold, stars) + CAR + body + "return '{}'"
LOT = "['falco','jack','crest','bel','talon','grand','comet','serata','havoc','regal','summit','notte','apex','bolt','timber','glacier','outlaw','regina'].filter(m=>E.MODELS[m]).forEach((m,i)=>{car(i,m);car(i+20,m)});"
SCENES = {
  '1-empire': scene(6, 12480000, LOT + "for(const k in E.UPGRADES)s.up[k]=3;s.stats.ups=33;s.frN=1;s.fr={};s.cash=1248000000;s.sum=s.cash;for(let i=0;i<8;i++)E.advance(s,5);s.story=null;s.ev=[];g.W.reset();g.goTab('auction');g.goTab('home');await settle(5500);", stars=0),
  '2-auction': scene(3, 86400, "const l=s.auction.lots[0];Object.assign(l.v,{m:'jack',year:2019,mi:31200,color:'#f0443c',defects:[],accident:false,seen:{ext:1,int:1,eng:1,trans:1,tire:1},c:{ext:88,int:84,eng:90,trans:88,tire:80}});delete l.v.tale;const w=E.value(s,l.v);l.start=Math.round(w*.45/10000)*10000;l.reserve=Math.round(w*.6/10000)*10000;l.rivals=[{n:'Hank P.',i:0,max:Math.round(w*.66/10000)*10000},{n:'Gloria B.',max:Math.round(w*.62/10000)*10000}];g.open('bid',l.v.id);await wait(500);g.A.bid1(l.v.id);await settle(3500);", sold=70),
  '3-haggle': scene(4, 214000, "const v=car(1,'talon',{color:'#ffc02e'});E.list(s,v.id,v.ask);for(let i=0;i<900&&!s.cust.length;i++)E.advance(s,5);const c=s.cust[0];if(c){g.goTab('deals');g.A.deal?.(c.id)}await settle(3000);", sold=160),
  '4-car': scene(5, 640000, "const v=car(0,'serata',{color:'#25a36b'});g.open('car',v.id);await settle(3000);", sold=240),
  '5-start': scene(1, 5000, "const v=car(1,'dart',{color:'#2f7fe0',year:2012});s.rep=12;g.goTab('home');await settle(3500);", sold=3),
  '6-legend': scene(6, 4200000, "for(const [k,x] of Object.entries(E.LEGENDCARS).slice(0,4)){const v=car(40,x[0],{color:x[1],lc:k,mine:'legend',st:'kept',id:'L'+k});delete s.cars[v.id];s.garage[v.id]=v;}g.open('stars');await settle(3000);", sold=1300, stars=3),
}

def run(udid, script, wait=90):
    box = pathlib.Path(sim('get_app_container', udid, ID, 'data')) / 'Documents' / 'result.json'
    box.unlink(missing_ok=True); sim('terminate', udid, ID, check=False)
    sim('launch', udid, ID, env={**os.environ, 'SIMCTL_CHILD_CDE_TEST': base64.b64encode(script.encode()).decode()})
    for _ in range(wait * 2):
        if box.exists():
            time.sleep(.3); r = json.loads(box.read_text() or 'null')
            if isinstance(r, dict) and r.get('failed'): raise SystemExit(f'FAILED: {r}')
            return r
        time.sleep(.5)
    sim('io', udid, 'screenshot', str(OUT / 'stuck.png'), check=False); raise SystemExit('FAILED: no answer from the game')

types = {t['name']: t['identifier'] for t in json.loads(sim('list', 'devicetypes', '-j'))['devicetypes']}
runtime = [r for r in json.loads(sim('list', 'runtimes', '-j'))['runtimes'] if r['isAvailable'] and r['platform'] == 'iOS'][-1]
print('iOS', runtime['version']); ok = {t['name'] for t in runtime.get('supportedDeviceTypes', [])}
pick = lambda *names: next((n for n in names if n in types and (not ok or n in ok)), None)
phones = [('small', pick('iPhone SE (3rd generation)', 'iPhone 16e', 'iPhone 17e'), ['5-start']), ('medium', pick('iPhone 17 Pro', 'iPhone 17', 'iPhone 16 Pro'), list(SCENES)), ('large', pick('iPhone 17 Pro Max', 'iPhone 16 Pro Max'), list(SCENES))]
bad = []
for size, name, scenes in phones:
    if not name: print('skipping', size); continue
    u = sim('create', f'cde-{size}', types[name], runtime['identifier']); sim('boot', u); sim('bootstatus', u, '-b')
    sim('status_bar', u, 'override', '--time', '9:41', '--batteryState', 'charged', '--batteryLevel', '100', '--cellularBars', '4', '--wifiBars', '3', check=False)
    sim('install', u, APP); print('\n==', size, name, flush=True)
    r = run(u, FIRST); print(json.dumps(r)); sim('io', u, 'screenshot', str(OUT / f'{size}-first.png'))
    want = {'tools': False, 'webgl': True, 'day': 1, 'cash': 5000, 'bet': False, 'health': True, 'post': 201, 'get': 200, 'same': True, 'put': 200, 'del': 200, 'buzz': True}
    bad += [f'{size}: {k} is {r.get(k)!r}, expected {v!r}' for k, v in want.items() if r.get(k) != v]
    if r['shop']['price'] or r['shop']['testing'] or r['shop']['free'] or r['shop']['soon'] < 11: bad.append(f"{size}: shop shows {r['shop']}")
    if r['layout']['top'] or abs(r['layout']['navBottom']) > 1: bad.append(f"{size}: layout {r['layout']}")
    a = run(u, LOSE); b = run(u, BACK); print('kept after closing:', a, 'brought back:', b)
    if not (a['had'] and a['gone'] and b['back']): bad.append(f'{size}: saving {a} {b}')
    for k in scenes: run(u, SCENES[k]); time.sleep(1); print('picture', k, flush=True); sim('io', u, 'screenshot', str(OUT / f'{size}-{k}.png'))
    if size == 'medium': # no connection to speak of: the whole game is in the app, so this must still open
        d = run(u, WAIT + "g.A.dark('on');await wait(300);g.A.new();if(!g.page)g.A.new();g.A.startnew();await wait(2500);return JSON.stringify({dark:document.documentElement.classList.contains('dark')})", 60); sim('io', u, 'screenshot', str(OUT / 'medium-dark.png')); bad += [] if d.get('dark') else ['medium: dark mode did not turn on']
    sim('shutdown', u); sim('delete', u)
print('\n' + ('PROBLEMS:\n' + '\n'.join(bad) if bad else 'Everything worked.')); sys.exit(bool(bad))
