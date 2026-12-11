# Vygeneruje všechny HTML stránky (hlavička, menu, patička, obsah). Spuštění: python3 tools/stranky.py
import os
OUT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # kořen webu
URL="https://dv7kjkk6kd-star.github.io/sazkova-nota/"
PAGES=[("tipy","Lístky","Tipy na víkend s kurzem, odhadem a odpočtem do výkopu."),
("hodnota","Hodnota","Kde mají tipy value a kalkulačka férového kurzu."),
("simulace","Simulace","Zahraj si 1 000 víkendů a celou sezónu."),
("vysledky","Výsledky","Bilance, úspěšnost a všechny vyhodnocené tipy."),
("pravidla","Pravidla","Jak s notou hrát, cashout, bankroll a zdroje.")]
AC=' aria-current="page"'
FONTS='<link rel="preconnect" href="https://api.fontshare.com"><link href="https://api.fontshare.com/v2/css?f[]=tanker@400&f[]=satoshi@400,500,700,900&f[]=jet-brains-mono@400,500,600,700&display=swap" rel="stylesheet">'
LOGO='<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#c6ff3d"/><path d="M7 9h18v14H7z" fill="#0b1f4a"/><path d="M7 16h18" stroke="#c6ff3d" stroke-width="1.6" stroke-dasharray="2 2"/><circle cx="16" cy="12.5" r="2" fill="#c6ff3d"/><path d="M12 19.5l3 1.5 5-3" stroke="#c6ff3d" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>'

def head(root,title,desc,page,intro=False):
    path="" if page=="hub" else page+"/"
    return f'''<!DOCTYPE html>
<html lang="cs" data-root="{root}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#0b1f4a">
<meta property="og:type" content="website">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{URL}{path}">
<meta property="og:image" content="{URL}og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
{"<script>try{if(!sessionStorage.getItem('introSeen')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('intro')}catch(e){}</script>" if intro else ""}
<script>addEventListener("unhandledrejection",function(e){{var r=e.reason;if(r&&/Transition/.test(r.message||""))e.preventDefault()}});addEventListener("pagereveal",function(e){{var v=e.viewTransition;v&&[v.ready,v.finished,v.updateCallbackDone].forEach(function(p){{p&&p.catch(function(){{}})}})}})</script>
<link rel="icon" type="image/png" href="{root}favicon.png">
<link rel="icon" type="image/svg+xml" href="{root}icon.svg">
<link rel="apple-touch-icon" href="{root}apple-touch-icon.png">
{FONTS}
<link rel="stylesheet" href="{root}style.css">
</head>
'''

def top(root,page):
    nav="".join(f'<a href="{root}{p}/"{AC if p==page else ""}>{n}</a>' for p,n,_ in PAGES)
    return f'''<div id="prog" aria-hidden="true"></div><div id="glow" aria-hidden="true"></div>
<header class="top"><div class="wrap bar">
  <a class="logo" href="{root or "./"}" aria-label="Sázková nota, rozcestník"{AC if page=="hub" else ""}>{LOGO}<span>Sázková nota</span></a>
  <nav id="nav" aria-label="Stránky">{nav}</nav>
  <span class="live"><i class="dot js-live"></i><span class="js-wk">Načítám…</span></span>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav" aria-label="Menu">☰</button>
</div></header>
'''

FOOT='''<footer><div class="wrap foot"><p>Nejsem finanční poradce a tohle není oficiální stránka Tipsportu ani žádné sázkové kanceláře. Kurzy se mění, před sázkou je ověř. Sázení je jen pro lidi od 18 let. Tvoje zápisy (kurzy, výsledky, vklad) zůstávají jen v tomhle prohlížeči.</p><button type="button" class="pill" id="reset">Smazat moje zápisy</button></div>
<span class="wordmark" aria-hidden="true">SÁZKOVÁ NOTA</span></footer>
'''

def nextcard(page,root):
    order=["hub"]+[p for p,_,_ in PAGES]
    i=order.index(page); nx=order[(i+1)%len(order)]; pv=order[i-1]
    name=lambda p:"Rozcestník" if p=="hub" else dict((a,b) for a,b,_ in PAGES)[p]
    desc=lambda p:"Zpátky na úvod se vším na jednom místě." if p=="hub" else dict((a,c) for a,_,c in PAGES)[p]
    href=lambda p:(root or "./") if p=="hub" else root+p+"/"
    n=len(PAGES)
    return f'''<section class="s-next"><div class="wrap">
  <a class="next" href="{href(nx)}" data-key="next"><small>Další: {"úvod" if nx=="hub" else f"{order.index(nx):02d} / {n:02d}"}</small><b>{name(nx)}</b><p>{desc(nx)}</p><span class="arrow" aria-hidden="true">→</span></a>
  <nav class="pager" aria-label="Stránky"><a href="{href(pv)}" data-key="prev" aria-label="Předchozí: {name(pv)}">←</a><span>{"Úvod" if page=="hub" else f"<b>{i:02d}</b> / {n:02d} · {name(page)}"} · listuj klávesami <kbd>←</kbd> <kbd>→</kbd></span><a href="{href(nx)}" aria-label="Další: {name(nx)}">→</a></nav>
</div></section>
'''

def phead(i,name,kicker,lead):
    return f'''<header class="phead"><div class="wrap">
  <h1 class="split"><span class="n">{i}.</span> {name}</h1>
  <div class="kicker">{kicker}</div><div class="kbar"></div>
  <p class="lead">{lead}</p>
'''

def page(slug,body):
    root="../" if slug!="hub" else ""
    return body

def write(path,html):
    p=os.path.join(OUT,path); os.makedirs(os.path.dirname(p),exist_ok=True); open(p,"w").write(html)

BODY={}
BODY["hub"]=lambda r:f'''<div id="intro" aria-hidden="true"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="45" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="6"/><circle class="a" cx="60" cy="60" r="45"/></svg><b id="introN">0</b><span>míchám kurzy…</span></div>
{top(r,"hub")}
<main>
<section class="hero"><canvas id="plasma" aria-hidden="true"></canvas><div class="wrap">
  <div class="hgrid">
    <div>
      <h1 class="split">Sázej<br>s hlavou<span class="l">.</span></h1>
      <p class="type">Víkendová nota, která ti řekne <b id="typed">kde je hodnota.</b></p>
      <div class="cta"><a class="btn pri mag" href="tipy/" data-confetti>Tipy na víkend →</a><a class="btn mag" href="simulace/">Zahraj si 1 000 víkendů</a></div>
      <p class="fresh" id="fresh"></p>
    </div>
    <a class="slip tilt" id="slip" href="tipy/" aria-label="Nejbližší tip, otevřít lístky"><div class="lg">Načítám lístek…</div></a>
  </div>
  <div class="tiles" id="figs" aria-live="polite"></div>
</div></section>
<div class="ribbons" aria-label="Poslední výsledky tipů"><div class="rb b"><div class="tr" id="rbB">&nbsp;</div></div><div class="rb a"><div class="tr" id="rbA">Načítám výsledky…</div></div></div>
<section class="scene light hub"><svg class="topo" aria-hidden="true" viewBox="0 0 1200 700" preserveAspectRatio="none">{"".join(f'<path d="M-20 {80+i*46} C 250 {20+i*46}, 450 {170+i*46}, 700 {90+i*46} S 1050 {10+i*46}, 1240 {110+i*46}" fill="none" stroke="#0b1f4a" stroke-opacity=".08" stroke-width="1.4"/>' for i in range(14))}</svg><div class="wrap">
  <p class="caption reveal">Pět stránek, jedna nota. <span class="k">Vyber, co tě zajímá, a</span> <span class="hl">hraj s hlavou</span>.</p>
  <div class="hubgrid">
    <a class="hc c1" href="tipy/"><span class="ar">↗</span><div><small>01 · Lístky</small><b>Tipy na víkend</b><p>Kurz, můj odhad, value a trading plán u každého zápasu. Odpočet do výkopu.</p></div><span class="stat" id="st-tipy">…</span></a>
    <a class="hc c2" href="hodnota/"><span class="ar">↗</span><div><small>02 · Hodnota</small><b>Kde je value</b><p>Drátěný terén z tipů a kalkulačka férového kurzu.</p></div><span class="stat" id="st-hodnota">…</span></a>
    <a class="hc c3" href="simulace/"><span class="ar">↗</span><div><small>03 · Simulace</small><b>1 000 víkendů</b><p>Mince padají do sloupků. Kolikrát skončíš v plusu?</p></div><span class="stat" id="st-sim">…</span></a>
    <a class="hc c4" href="vysledky/"><span class="ar">↗</span><div><small>04 · Výsledky</small><b>Bilance</b><p>Úspěšnost, křivka zisku a živý feed výsledků.</p></div><span class="stat" id="st-vys">…</span></a>
    <a class="hc c5" href="pravidla/"><span class="ar">↗</span><div><small>05 · Pravidla</small><b>Jak hrát</b><p>Cashout, bankroll a proč nikdy nedohánět ztrátu.</p></div><span class="stat">7 pravidel</span></a>
  </div>
</div></section>
<section class="scene"><div class="wrap agent">
  <div class="reveal"><p class="caption">Nota si <span class="k">každé ráno sama</span> <span class="hl">načte výsledky</span>.</p><p style="color:var(--muted);margin-top:16px" id="note"></p></div>
  <div class="win reveal"><div class="win-bar"><i></i><i></i><i></i><span class="t">nota — víkendový přehled</span></div><div class="term" id="term">Načítám…</div></div>
</div></section>
{nextcard("hub",r)}
</main>
{FOOT}'''

BODY["tipy"]=lambda r:f'''{top(r,"tipy")}
<main>
{phead(1,"Lístky","Kurz · odhad · value · trading","Kurz si přepiš podle Tipsportu a výsledek vyber. Value se přepočítá hned. Když vybereš výhru, vysypou se mince.")}
  <div class="cdwrap"><p class="cdlabel" id="cdlabel">Hledám nejbližší výkop…</p><div class="cd" id="cd" role="timer" aria-live="off"><div class="u"><b id="cd-d">00</b><small>dny</small></div><div class="u"><b id="cd-h">00</b><small>hodiny</small></div><div class="u"><b id="cd-m">00</b><small>minuty</small></div><div class="u"><b id="cd-s">00</b><small>sekundy</small></div></div></div>
</div></header>
<section class="scene light"><div class="wrap">
  <div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:center"><label class="stake" for="stake">Vklad na tip <input id="stake" inputmode="numeric" value="1000"> Kč</label><p class="fresh" id="fresh" style="margin:0"></p></div>
  <div class="tiles" id="figs" style="margin-top:18px" aria-live="polite"></div>
  <div class="tabrow"><nav class="tabs" id="tabs" aria-label="Víkendy"></nav>
    <div class="tools"><button type="button" class="pill" id="f-open" aria-pressed="false">Skrýt vyhodnocené</button><button type="button" class="pill" id="f-val" aria-pressed="false">Jen kladná value</button></div></div>
  <div id="list"><p class="empty">Načítám tipy…</p></div>
</div></section>
{nextcard("tipy",r)}
</main>
{FOOT}'''

BODY["hodnota"]=lambda r:f'''{top(r,"hodnota")}
<main>
{phead(2,"Hodnota","Value = odhad × kurz − 1","Vpravo od čáry hraješ s výhodou. Každý vrchol terénu je jeden tip, čím vyšší, tím víc hodnoty. Klikni na řádek a otevře se lístek.")}
</div></header>
<section class="scene light"><div class="wrap">
  <div class="bento">
    <div class="card s4 reveal"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center"><div><h3>Value u tipů</h3><p id="ch-p">…</p></div><div class="seg" id="wsel" role="group" aria-label="Víkend"></div></div>
      <div id="bars" style="margin-top:14px"></div>
      <div class="terrain"><canvas id="terrain" role="img" aria-label="Drátěný terén: každý vrchol odpovídá jednomu tipu, výška je jeho value"></canvas></div></div>
    <div class="card s2 reveal"><h3>Poměr value</h3><p id="mtxt">…</p><div class="meter" id="meter" role="img" aria-label="Poměr tipů s kladnou, nulovou a zápornou value"></div><div class="mleg" id="mleg"></div>
      <p style="margin-top:18px">Kladná value neznamená jistotu. Znamená, že kurz je vyšší, než by podle mého odhadu měl být. Na dlouhé trati to dělá rozdíl, na jednom víkendu skoro žádný.</p></div>
    <div class="card s6 calc reveal" style="background:#fff"><h3>Kalkulačka férového kurzu</h3><p>Zadej kurz ze sázkovky a svůj odhad pravděpodobnosti. Uvidíš, jestli se sázka vyplatí.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px 24px">
        <div><label for="ck">Kurz</label><input type="number" id="ck" value="2.10" min="1.01" step="0.01" inputmode="decimal"></div>
        <div><label for="cp">Můj odhad: <span id="cpv">50 %</span></label><input type="range" id="cp" min="5" max="95" value="50"></div>
        <div><label id="csl">Vklad</label><div class="seg" id="cs" role="group" aria-labelledby="csl"><button type="button" data-s="100" aria-pressed="false">100 Kč</button><button type="button" data-s="500" aria-pressed="false">500 Kč</button><button type="button" data-s="1000" aria-pressed="true">1 000 Kč</button></div></div>
      </div>
      <div class="out" id="cout" aria-live="polite"></div><p class="verdict" id="cver"></p></div>
  </div>
</div></section>
{nextcard("hodnota",r)}
</main>
{FOOT}'''

BODY["simulace"]=lambda r:f'''{top(r,"simulace")}
<main>
{phead(3,"Simulace","1 000 víkendů · celá sezóna","Simulace vezme tipy aktuálního víkendu s kurzem, vkladem a mým odhadem a odehraje je tisíckrát. Uvidíš, jak často i kladná value skončí v mínusu.")}
</div></header>
<section class="scene"><div class="wrap">
  <div class="toy">
    <div class="reveal">
      <label for="bias">Můj odhad je přehnaný o <span id="biasv">0</span> procentních bodů</label>
      <input type="range" id="bias" min="0" max="10" step="1" value="0">
      <label class="chk"><input type="checkbox" id="sonly"> Hrát jen tipy s kladnou value</label>
      <button type="button" class="btn pri mag" id="sim">Odehrát 1 000 víkendů</button>
      <p style="margin:22px 0 0;color:var(--muted)">V plusu skončíš v</p><div class="big" id="simbig" aria-live="polite">–</div><p style="margin:0;color:var(--muted)">víkendů. <span id="simnote"></span></p>
    </div>
    <div><div class="plinth"><canvas id="plinth" role="img" aria-label="Histogram výsledků 1 000 simulovaných víkendů, mince padají do sloupků"></canvas></div>
      <div class="kv"><div><span>Průměr</span><b id="sav">–</b></div><div><span>Medián</span><b id="smed">–</b></div><div><span>Nejhorších 5 %</span><b id="sp5">–</b></div></div></div>
  </div>
  <h2 style="font-size:clamp(44px,6vw,80px);margin-top:clamp(48px,7vw,90px)" class="reveal">Celá sezóna</h2>
  <div class="panel">
    <div class="ctrl card"><span class="lab">Počet víkendů</span><div class="seg" id="seas" role="group" aria-label="Počet víkendů"><button type="button" data-h="10" aria-pressed="false">10</button><button type="button" data-h="20" aria-pressed="true">20</button><button type="button" data-h="40" aria-pressed="false">40</button></div>
      <p style="margin:0;color:var(--muted)">Každý víkend stejné tipy, stejný vklad. 400 sezón.</p>
      <div class="kv" style="grid-template-columns:minmax(0,1fr)"><div><span>Medián na konci</span><b id="sfin">–</b></div><div><span>Horších 5 % na konci</span><b id="slow">–</b></div><div><span>Sezón v mínusu</span><b id="sneg">–</b></div></div></div>
    <div><div class="chart" id="chartbox"><svg id="chart" role="img" aria-label="Graf vývoje bilance během sezóny: medián a horších 5 procent"></svg><div class="tip-pop" id="pop"></div></div>
      <div class="legend"><span><i style="background:#c6ff3d"></i>medián</span><span><i style="background:#ff8a8f"></i>horších 5 % sezón</span><span><i style="background:rgba(47,107,255,.5)"></i>pásmo 5–95 %</span></div></div>
  </div>
</div></section>
{nextcard("simulace",r)}
</main>
{FOOT}'''

BODY["vysledky"]=lambda r:f'''{top(r,"vysledky")}
<main>
{phead(4,"Výsledky","Bilance · úspěšnost · historie","Všechno, co už se odehrálo, při tvém vkladu. Výsledky doplňuje každé ráno automatická aktualizace.")}
  <div class="tiles" id="figs" style="margin-top:30px" aria-live="polite"></div>
</div></header>
<section class="scene light"><div class="wrap">
  <div class="bento">
    <div class="card s6 reveal"><div class="arcwrap"><div class="arc"><canvas id="arc" role="img" aria-label="Pixelový oblouk úspěšnosti"></canvas><div class="lbl"><b id="arcv">–</b><span>úspěšnost</span></div></div><div><h3>Úspěšnost tipů</h3><p id="arctx">…</p></div></div></div>
    <div class="card s4 reveal"><h3>Křivka bilance</h3><p>Tip po tipu, jak šly za sebou. Najeď na bod pro detail.</p><div class="curve" id="curvebox"><svg id="curve" role="img" aria-label="Křivka bilance tip po tipu"></svg></div></div>
    <div class="card s2 reveal"><h3>Živý feed</h3><p>Výsledky naskakují jeden po druhém.</p><ul class="feed" id="feed" aria-live="off"></ul></div>
    <div class="card s6 reveal"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:baseline"><h3>Všechny tipy</h3><span id="tcount" class="num" style="color:var(--muted)"></span></div>
      <div class="filters"><label class="sr" for="fw">Víkend</label><select id="fw"></select><label class="sr" for="fs">Sport</label><select id="fs"></select><label class="sr" for="fr">Výsledek</label><select id="fr"><option value="">Všechny výsledky</option><option value="vyhra">Výhra</option><option value="prohra">Prohra</option><option value="vraceno">Vráceno</option><option value="cashout">Cashout</option><option value="ceka">Čeká</option></select></div>
      <div class="tbl"><table><thead><tr><th>Den</th><th>Zápas a tip</th><th class="r">Kurz</th><th>Skóre</th><th>Výsledek</th><th class="r">Zisk</th></tr></thead><tbody id="tb"></tbody></table></div></div>
  </div>
  <p class="fresh" id="fresh"></p>
</div></section>
{nextcard("vysledky",r)}
</main>
{FOOT}'''

RULES=[("Kurz a min. kurz","Chance Liga má kurzy Tipsportu, kde jsou k dispozici. Premier League a UFC jsou průměr jiných sázkovek, Tipsport bývá o pár setin níž. Kde kurz chybí, nota počítá s min. kurzem. Pod min. kurzem tip vynech."),
("Můj odhad a value","Odhad je pravděpodobnost, že tip vyjde, podle formy, tabulek, absencí a modelů. Chyba odhadu je klidně větší než ta výhoda, nic z toho není jistota."),
("Načasování","Kde se kurz hýbe tvým směrem, vsaď dřív. Když kurz do zápasu klesne pod ten tvůj, držíš lepší cenu než trh."),
("Cashout","Má v sobě marži sázkovky. Ber ho, když nabídka dosáhne aspoň 75 % možné výhry a zápas se ti zároveň kazí. Jinak nech dohrát."),
("Žádné dohánění","Na prohrávající sázku nepřisazuj a ztrátu nedoháněj vyšším vkladem. Vklad zůstává stejný."),
("Hokej","Kurzy 1/0/2 platí na 60 minut, prodloužení a nájezdy se nepočítají. Kurzy se nejvíc hýbou po 2. třetině, tam dává cashout největší smysl."),
("Bankroll","I při kladné value končí běžný víkend klidně v mínusu. Hraj jen z peněz, které můžeš ztratit. Tipsport má v účtu limity vkladů.")]
BODY["pravidla"]=lambda r:f'''{top(r,"pravidla")}
<main>
{phead(5,"Pravidla","Kurz · cashout · bankroll · zdroje","Sedm pravidel, podle kterých nota vzniká. Najeď na nálepku a odlepí se jí roh.")}
</div></header>
<section class="scene light"><div class="wrap">
  <p class="caption reveal">Matematika vyhrává <span class="k">jen tomu, kdo</span> <span class="hl">vydrží</span>.</p>
  <div class="bento" style="margin-top:30px">
    {"".join(f'<div class="sticker y{i+1} {"s3" if i<2 or i>4 else "s2"} reveal" tabindex="0"><span class="no">{i+1:02d}</span><h3>{h}</h3><p>{p}</p></div>' for i,(h,p) in enumerate(RULES))}
    <div class="card s6 reveal" style="background:#fff"><h3>Zdroje</h3><p>iSport.cz (kurzy Tipsportu a model Chance Ligy), ceskyhokej.cz a ČTK (extraliga), Scores24 (tabulka extraligy), ESPN a Malay Mail (výsledky PL), Sportsgambler, BoyleSports a William Hill (náhledy PL), Sherdog, CBS Sports, Athlon a BetMGM (UFC). Výsledky hokeje jsou z jednoho zdroje, ověř je na hokej.cz. Kurzy Tipsportu se automaticky nečtou, doplň si je v lístcích.</p></div>
  </div>
  <div style="margin-top:clamp(56px,8vw,110px)"><p class="fill">Vklad zůstává stejný.</p><p style="max-width:560px;font-size:18px;margin:18px 0 22px">Žádné dohánění, žádné přisazování. Zatím je bilance noty <b id="rtot">…</b> při tvém vkladu. Zbytek nech na matematice.</p><a class="btn pri mag" href="{r}tipy/" data-confetti="coins">Zpátky k lístkům</a></div>
</div></section>
{nextcard("pravidla",r)}
</main>
{FOOT}'''

TITLES={"hub":("Sázková nota: sázej s hlavou","Víkendová sázková nota: tipy, kurzy, value, simulace a výsledky. Data se obnovují samy.")}
for p,n,d in PAGES: TITLES[p]=(f"{n} · Sázková nota",d)
for slug,fn in BODY.items():
    r="" if slug=="hub" else "../"
    t,d=TITLES[slug]
    html=head(r,t,d,slug,intro=slug=="hub")+f'<body data-page="{slug}">\n'+fn(r)+f'<script src="{r}app.js"></script>\n</body>\n</html>\n'
    write("index.html" if slug=="hub" else slug+"/index.html",html)

# 404: funguje na libovolné adrese, odkazy podle toho, kde web běží
h404=head("/sazkova-nota/","Tenhle lístek neexistuje · Sázková nota","Stránka neexistuje. Vrať se na rozcestník Sázkové noty.","hub").replace('<html lang="cs" data-root="/sazkova-nota/">','<html lang="cs">').replace("<head>\n",'<head>\n<script>document.write(\'<base href="\'+(location.pathname.startsWith("/sazkova-nota/")?"/sazkova-nota/":"/")+\'">\')</script>\n<meta name="robots" content="noindex">\n').replace('href="/sazkova-nota/','href="')
h404+=f'''<body data-page="404">
{top("","none")}
<main class="lost"><div><div class="big404" aria-hidden="true">404</div><h1 style="font-size:clamp(40px,6vw,72px);margin:14px 0">Tenhle lístek neexistuje.</h1><p style="color:var(--muted);max-width:30em;margin:0 auto 26px">Odkaz je špatně nebo stránka zmizela. Vklad ti zůstává, vrať se na rozcestník.</p><div class="cta" style="justify-content:center"><a class="btn pri mag" href="./">Na rozcestník</a><a class="btn" href="tipy/">Tipy na víkend</a></div></div></main>
<script src="app.js"></script>
</body>
</html>
'''
write("404.html",h404)
print("ok")
