import time,sys,random,json
from playwright.sync_api import sync_playwright
W=sys.argv[1]
errs=[]
JS="()=>{const g=__game;return g&&g.s?g.E.check(g.s):[]}"
AUD="""()=>{const out=[];const r=document.querySelector('#app').getBoundingClientRect();
for(const e of document.querySelectorAll('[data-a],input[type=range]')){if(e.offsetParent===null)continue;const b=e.getBoundingClientRect();if(b.width&&(b.height<43.5||b.width<43.5)&&!e.closest('.looks'))out.push('small '+(e.dataset.a||e.id)+' '+Math.round(b.width)+'x'+Math.round(b.height));}
for(const e of document.querySelectorAll('#app *')){if(e.offsetParent===null||e.closest('.chips.row,.looks,svg,.stage,#lot,.ph,#toasts'))continue;const b=e.getBoundingClientRect();if(b.width&&(b.right>r.right+1.5||b.left<r.left-1.5))out.push('wide '+e.tagName+'.'+e.className+' '+(e.textContent||'').slice(0,30));
 if(e.children.length==0&&e.textContent.trim()&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!='inline')out.push('over '+e.tagName+'.'+e.className+' '+e.textContent.slice(0,30));}
return [...new Set(out)]}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    def page(w=390,h=760,store=None,text=1):
        cx=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True);pg=cx.new_page()
        pg.on('pageerror',lambda e:errs.append('PAGE '+str(e)+' '+str(e.stack)[:300]));pg.on('console',lambda m:errs.append('LOG '+m.text[:200]) if m.type=='error' else None)
        pg.goto('http://localhost:8123/manifest.webmanifest');pg.evaluate("([s,t])=>{localStorage.setItem('cde.set',JSON.stringify({q:'low',set:1,sound:false,calm:true,text:t}));if(s)for(const k in s)localStorage.setItem(k,s[k])}",[store,text])
        pg.goto('http://localhost:8123/index.html');pg.wait_for_function('window.__game',timeout=60000);time.sleep(.6)
        # draw 1 frame in 15 so the test is quick
        pg.evaluate("()=>{const r=__game.W.render;let n=0;__game.W.render=()=>{if(n++%15==0)r()}}");return pg
    def tap(pg,a):
        L=pg.locator(f'[data-a^="{a}"]:visible:not([disabled])').first
        try: L.tap(timeout=2500)
        except Exception:
            if a.startswith('tab:') and pg.evaluate("()=>['rank','away'].includes(__game.page&&__game.page.k)"): pg.evaluate("()=>__game.close()")
            if a=='titleload' and pg.evaluate("()=>document.querySelector('#title').hidden"): print('first tap had already opened the game, day',pg.evaluate('()=>__game.s.day')); return
            L.tap(timeout=4000)
    if W=='career':
        pg=page();tap(pg,'new');time.sleep(.3);tap(pg,'startnew');time.sleep(.3)
        ev=lambda js:pg.evaluate("()=>{const g=__game,E=g.E,s=g.s;"+js+"}");t0=time.time();log=[];firstsale=None;n=0;stuck=0;last=''
        def closeall():
            for _ in range(5):
                k=ev("return g.page&&g.page.k")
                if not k:return
                a={'sold':'see','rank':'close','told':'close','confirm':'yes','bid':'more'}.get(k,'close')
                if a=='more' and not pg.locator('[data-a="more"]:visible').count():a='pass' if pg.locator('[data-a^="pass"]:visible').count() else 'close'
                try:tap(pg,a)
                except Exception as e: errs.append(f'close {k} {str(e)[:80]}');ev("g.close()")
                time.sleep(.08)
        while time.time()-t0<float(sys.argv[2]):
            closeall();st=ev("return {d:s.day,t:s.tier,sold:s.stats.sold,cash:s.cash,c:s.cust.length,room:E.cap(s)-E.stock(s).length,inv:E.stock(s).filter(v=>v.st=='inv').map(v=>[v.id,E.worthwhile(s,v.id).keys.length,E.worthwhile(s,v.id).cost]),story:!!E.story(s),busy:E.stock(s).filter(v=>v.st=='job'||v.st=='transit').length,gate:(q=>q&&q.sales&&q.rep&&q.cash)(E.propertyGate(s)),deal:s.cust[0]&&[s.cust[0].id,s.cust[0].offer/s.cars[s.cust[0].vid].ask]}")
            if st['sold'] and firstsale is None: firstsale=round(time.time()-t0)
            if st['gate']: tap(pg,'tab:business');tap(pg,'open:property');time.sleep(.1);tap(pg,'buyprop');log.append((st['d'],st['t']+1));continue
            if st['c']:
                tap(pg,'tab:deals');time.sleep(.08)
                if pg.locator('[data-a="dealtab:offers"]:visible').count(): tap(pg,'dealtab:offers')
                if pg.locator('[data-a^="deal:"]:visible').count() and random.random()<.6:
                    tap(pg,'deal:');time.sleep(.08)
                    for _ in range(4):
                        if ev("return g.page&&g.page.k")!='deal':break
                        tap(pg,random.choice(['counter','counter','accept','pitch' if pg.locator('[data-a^="pitch"]:visible:not([disabled])').count() else 'counter']) if pg.locator('[data-a^="counter"]:visible').count() else 'accept');time.sleep(.08)
                    if ev("return g.page&&g.page.k")=='deal':tap(pg,'accept')
                else: tap(pg,'take:')
                time.sleep(.1);n+=1;continue
            if st['inv']:
                i,k,c=st['inv'][0];tap(pg,'tab:inventory');tap(pg,f'open:car:{i}');time.sleep(.08)
                if k and c<st['cash']*.6: tap(pg,f'prep:{i}:all')
                else: tap(pg,'ctab:price');time.sleep(.05);tap(pg,f'list:{i}')
                time.sleep(.08);continue
            if st['room']>0:
                L=ev("return s.auction.lots.filter(l=>l.st=='open'&&!l.t&&E.ceiling(s,l.v)>E.nextBid(l)&&E.nextBid(l)*1.03+E.tow(l.v)+2e4<s.cash*.7).sort((a,b)=>(E.ceiling(s,b.v)-E.nextBid(b))-(E.ceiling(s,a.v)-E.nextBid(a))).map(l=>l.v.id)[0]")
                if L:
                    tap(pg,'tab:auction');tap(pg,'auc:lots');tap(pg,'fil:all');tap(pg,f'open:lot:{L}');time.sleep(.05);tap(pg,'open:bid');time.sleep(.05);tap(pg,'bidmax');pg.wait_for_function("()=>!__game.page||!__game.page.busy",timeout=20000);ev(f"const l=s.auction.lots.find(l=>l.v.id=='{L}');if(l)l.t=1");continue
            if st['busy']: time.sleep(.3);ev("E.advance(s,30)");continue
            if st['story'] and random.random()<.5:
                tap(pg,'tab:home');
                if pg.locator('[data-a^="choose"]:visible:not([disabled])').count(): tap(pg,'choose');time.sleep(.08);continue
            tap(pg,'tab:home');tap(pg,'next');time.sleep(.12)
            if ev("return g.page&&g.page.k")=='confirm':tap(pg,'yes')
            c=pg.evaluate(JS)
            if c: errs.append('CHECK '+str(c));break
        print('first sale',firstsale,'s; moves',log,'end',{k:st[k] for k in('d','t','sold','cash')});print('audit',pg.evaluate(AUD))
        sv=pg.evaluate("()=>localStorage.getItem('cde.save')");open('/tmp/qa-save.txt','w').write(sv);pg.reload();pg.wait_for_function('window.__game');time.sleep(.5);print('title',pg.evaluate("()=>[location.href,document.querySelector('#title').innerText.replace(/\\n/g,'|'),document.querySelector('#title').hidden,(localStorage.getItem('cde.save')||'').length,__game.page&&__game.page.k,__game.s.day]"));pg.screenshot(path='/tmp/reload.png');tap(pg,'titleload');time.sleep(.5);print('reload',ev("return [s.day,s.stats.sold,E.check(s)]"))
    if W=='monkey':
        for seed in range(int(sys.argv[2])):
            random.seed(seed);sv=open('/tmp/qa-save.txt').read() if seed%2 else None;pg=page(store={'cde.save':sv} if sv else None)
            if sv: tap(pg,'titleload')
            else: tap(pg,'new');time.sleep(.2);tap(pg,'startnew')
            time.sleep(.3);seen=set()
            if seed%2: pg.evaluate("()=>{const s=__game.s;s.tier=4;s.rep=60;s.up={sign:1,lounge:1,show:1};s.cash+=5e7;s.ledger.push({d:s.day,k:'goal',n:'t',a:5e7});}")
            for i in range(int(sys.argv[3])):
                a=pg.evaluate("(r)=>{const a=[...document.querySelectorAll('[data-a]')].filter(e=>e.offsetParent&&!e.disabled&&!/^(reset|new|loadcode|titleload|copycode|downsize)/.test(e.dataset.a));const inS=a.filter(e=>e.closest('#sheet'));const l=inS.length?inS:a;if(!l.length)return null;const e=l[Math.floor(r*l.length)];e.click();return e.dataset.a}",random.random())
                if a: seen.add(a.split(':')[0]+(':'+a.split(':')[1] if a.startswith('open') else ''))
                if random.random()<.15: pg.evaluate("()=>{const r=[...document.querySelectorAll('#sheet input[type=range]')];for(const x of r){x.value=+x.min+Math.random()*(x.max-x.min);x.dispatchEvent(new Event('input'))}}")
                if random.random()<.12: pg.evaluate("()=>{const g=__game;if(!g.page)g.E.advance(g.s,Math.random()*400)}")
                time.sleep(.02)
                if i%20==0:
                    c=pg.evaluate(JS)
                    if c and not (seed%2 and c==['ledger does not match cash']): errs.append(f'CHECK {seed} {c} after {a}');break
                if len(errs)>6:break
            print(seed,'actions',len(seen),pg.evaluate("()=>[__game.s.day,__game.s.stats.sold,__game.s.cash/100|0]"));pg.close()
    if W=='sizes':
        sv=open('/tmp/qa-save.txt').read()
        for w,h,t in [(320,568,1),(375,667,1),(375,667,1.28),(440,956,1.28),(820,1180,1),(844,390,1)]:
            pg=page(w,h,{'cde.save':sv},t);bad={}
            def au(k):
                a=pg.evaluate(AUD)
                if a:bad[k]=a[:4]
            au('title');pg.screenshot(path=f'/tmp/s_{w}_{int(t*100)}a.png');tap(pg,'titleload');time.sleep(.5);pg.evaluate("()=>__game.close()");au('home');pg.screenshot(path=f'/home/claude/shots/s_{w}_{int(t*100)}b.png')
            for x in ['auction','inventory','deals','business']: pg.evaluate(f"()=>__game.goTab('{x}')");time.sleep(.1);au(x)
            for k in ['property','safe','town','branches','how','story','upgrades','staff','ads','marketr','finance','goals','trophies','gift','show','garage','book','skills','shop','settings','profile','look','odd']: pg.evaluate(f"()=>__game.open('{k}')");time.sleep(.1);au(k);pg.evaluate("()=>__game.close()")
            pg.evaluate("()=>{const g=__game,v=g.E.stock(g.s)[0];if(v)g.open('car',v.id,{tab:'price'})}");time.sleep(.3);au('car');pg.screenshot(path=f'/tmp/s_{w}_{int(t*100)}c.png');pg.evaluate("()=>__game.close()")
            pg.evaluate("()=>{const g=__game,l=g.s.auction.lots.find(l=>l.st=='open');if(l)g.open('bid',l.v.id)}");time.sleep(.2);au('bid');pg.evaluate("()=>{const g=__game;g.close();const c=g.s.cust[0];if(c)g.A.deal(c.id)}");time.sleep(.2);au('deal');pg.screenshot(path=f'/tmp/s_{w}_{int(t*100)}d.png')
            print(w,h,t,json.dumps(bad)[:1500]);pg.close()
    if W=='old':
        for f in ['v1','v2']:
            pg=page(store={'cde.save':open(f'tests/save-{f}.txt').read().strip()});tap(pg,'titleload');time.sleep(.6);print(f,pg.evaluate("()=>[__game.s.day,__game.s.tier,__game.s.cash/100,__game.E.stock(__game.s).length,__game.E.check(__game.s),__game.page&&__game.page.k]"))
        pg=page(store={'cde.save':'garbage','cde.save.bak':open('tests/save-v2.txt').read().strip()});tap(pg,'titleload');time.sleep(.5);print('backup',pg.evaluate("()=>__game.s.day"))
    b.close()
print('ERRORS',len(errs));[print(' ',e) for e in errs[:10]]
