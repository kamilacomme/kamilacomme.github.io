import re, sys, subprocess, os
BASE=os.path.expanduser('~/mnt/kamilacomme.github.io/artifacts/responsive-lab')
SRC=BASE+'/index.before-cleanup.html'; WORK=BASE+'/index.work.html'
step=sys.argv[1]
T=open((BASE+'/_work/after-step%d.html'%(int(step)-1)) if step!='1' else SRC,encoding='utf8').read()
def rep(old,new,n=1):
    global T
    c=T.count(old); assert c==n,(c,old[:90]); T=T.replace(old,new)
def dellines(pred,n=1):
    global T
    L=T.split('\n'); k=[i for i,l in enumerate(L) if pred(l)]; assert len(k)==n,(len(k),[L[i][:60] for i in k]); 
    T='\n'.join(l for i,l in enumerate(L) if i not in k)
def cut(startsub,endsub,endinclusive=True):
    global T
    L=T.split('\n'); s=[i for i,l in enumerate(L) if startsub in l]; assert len(s)==1,(len(s),startsub[:60]); s=s[0]
    e=[i for i in range(s,len(L)) if endsub in L[i]][0]
    T='\n'.join(L[:s]+L[e+1:])
def html_ctl(ids):
    for i in ids: dellines(lambda l,i=i: ('id="%s"'%i) in l and l.lstrip().startswith('<label'))
def listeners(keys):
    for k in keys: dellines(lambda l,k=k: l.lstrip().startswith("$('%s')"%k))
def initentries(names):
    for n in names:
        m=re.search(r"\['%s', '[A-Za-z0-9]+', [^\]]*\], "%n,T); assert m,n; rep(m.group(0),'')
if step=='1':   # layout, margin, text6
    html_ctl(['v-layout','v-margin','v-text6']); listeners(['v-layout','v-margin','v-text6'])
    rep("(state.layout === 'center' ? 960 : state.layout === 'box' ? 1200 : 1584)","960")
    rep("LAB_CSS + VARS_CSS.margin(state.margin) + (state.text6 ? VARS_CSS.text6 : '') + (state.layout === 'box' ? BOX : state.layout === 'center' ? CENTER : '') + ","LAB_CSS + CENTER + ")
    rep("state.patch && state.tabs && state.layout !== 'split'","state.patch && state.tabs")
    rep("""'data-kc-layout="' + (state.layout === 'split' ? 'split' : 'dock') + '"'""","""'data-kc-layout="dock"'""")
    cut("  var VARS_CSS = {","  };")
    dellines(lambda l: l.startswith("  var BOX = lanes("))
    initentries(['layout'])
    rep("layout: 'split', margin: '', text6: false, ","")
if step=='2':   # passport, summary
    html_ctl(['v-passport','v-summary']); listeners(['v-passport','v-summary'])
    L=T.split('\n'); s=[i for i,l in enumerate(L) if l=="        var sec = d.querySelector('#chapter-reveal');"]; assert len(s)==1; s=s[0]
    a=[i for i in range(s,len(L)) if "if (anchor && anchor.parentNode)" in L[i]][0]; assert L[a+1]=='        }' and L[a+2]=='      }'
    T='\n'.join(L[:s]+L[a+2:])
    T,n=re.subn(r",\n      summary: \{\n        fr: '[^\n]*',\n        en: '[^\n]*'\n      \}","",T); assert n==3,n
    rep("passport: 'site', summary: false, ","")
if step=='3':   # hero, meta, metapos, callout
    html_ctl(['v-hero','v-meta','v-metapos']); listeners(['v-hero','v-metapos'])
    rep("(state.hero === 'a' ? HERO_A : state.hero === 'b' ? HERO_B : state.hero === 'c' ? HERO_C : '') + (CALLOUT[state.callout] || '')","HERO_C + CALLOUT")
    rep("(state.hero ? (META[state.meta] || '') + (state.metaPos === 'above' ? META_ABOVE : state.metaPos === 'afterlead' ? META_AFTER : '') : '')","META")
    rep("if (state.patch && state.hero) {","if (state.patch) {")
    rep("""          var ld = state.metaPos === 'afterlead' && d.querySelector('#chapter-reveal .kc-case-block--lead');
          if (ld) ld.parentNode.insertBefore(m, ld.nextSibling); else hero.appendChild(m);""","          hero.appendChild(m);")
    rep("var CALLOUT = { line: D + ","var CALLOUT = D + ")
    rep("""padding: 0 0 0 16px !important; color: var(--neutral-900) !important; }',
    outline: D + '.kc-case-callout { background: none !important; border: 1px solid #dcdce0 !important; }' };""","padding: 0 0 0 16px !important; color: var(--neutral-900) !important; }';")
    dellines(lambda l: l.startswith("    w6soft:"))
    m=re.search(r"  var META = \{ '2x2'.*?rows8: META_ROWS\('3 / span 8', 8\) \};",T,re.S); assert m
    T=T.replace(m.group(0),"  var META = META_ROWS('3 / span 8', 8);")
    dellines(lambda l: l.startswith("  var META_AFTER = ")); dellines(lambda l: l.startswith("  var META_ABOVE = "))
    L=T.split('\n'); s=[i for i,l in enumerate(L) if l.startswith("  var HERO_B = ")]; assert len(s)==1; s=s[0]
    assert L[s+3].rstrip().endswith("repeat(2, 1fr); row-gap: 20px; }';"),L[s+3][-60:]
    T='\n'.join(L[:s]+L[s+4:])
    dellines(lambda l: l.startswith("  var HERO_NODESC = "))
    initentries(['hero','meta','metapos']) if False else None
    initentries(['hero']); initentries(['meta']); initentries(['metapos'])
    rep("callout: 'line', dock: '', meta: '', metaPos: '', hero: '', ","dock: '', ")
    rep("nodesc: false, ","")
    rep("['dock', 'meta'].forEach(","['dock'].forEach(")
if step=='4':   # panels, narrow, stack, stackauto
    html_ctl(['v-panels','v-narrow','v-stack','v-stackauto']); listeners(['v-panels'])
    rep("(state.panels ? panelCss('1 / -1') : '') + (state.narrow ? NARROW + BILAN : '') + (state.stack ? STACK : state.stackauto ? STACKAUTO : '')","panelCss('1 / -1') + NARROW + BILAN + STACKAUTO")
    rep("""      if (state.patch && state.panels) {
        var i = 0;
        d.querySelectorAll(PANELS.join(',')).forEach(function (e) { if (state.panels === 'outline') { e.style.background = 'none'; e.style.border = '1px solid #dcdce0'; } else { e.style.border = ''; e.style.background = state.panels === 'gray' ? PANEL_COLORS[0] : PANEL_COLORS[i++ % PANEL_COLORS.length]; } });""","""      if (state.patch) {
        var i = 0;
        d.querySelectorAll(PANELS.join(',')).forEach(function (e) { e.style.border = ''; e.style.background = PANEL_COLORS[i++ % PANEL_COLORS.length]; });""")
    L=T.split('\n'); s=[i for i,l in enumerate(L) if l.startswith("  var STACK = ")]; assert len(s)==1; s=s[0]; assert L[s+2].rstrip().endswith("}';"); T='\n'.join(L[:s]+L[s+3:])
    initentries(['panels']); initentries(['narrow']); initentries(['stack']); initentries(['stackauto'])
    rep("narrow: false, stack: false, stackauto: false, ","")
    rep("['narrow', 'stack', 'stackauto', 'final', 'andreas', 'sys', 'cover2'].forEach(","['final', 'andreas', 'sys', 'cover2'].forEach(")
    rep("panels: '', ","") if "panels: ''," in T else None
if step=='5':   # tabs, cmp, c3, anat
    html_ctl(['v-tabs','v-cmp','v-c3','v-anat']); listeners(['v-anat'])
    rep("  ['tabs', 'cmp', 'c3'].forEach(function (k) { $('v-' + k).addEventListener('change', function () { state[k] = this.value; applyVariants(); }); });\n","")
    rep("(state.tabs ? TABS + (TABS_MODE[state.tabs] || '') : '') + (CMP[state.cmp] || '') + (C3[state.c3] || '') + (ANAT[state.anat] || '')","TABS + TABS_48 + CMP + C3S8 + ANAT_P4T8")
    rep("state.patch && state.tabs;","state.patch;")
    rep("var TABS_MODE = { '48': D + ","var TABS_48 = D + ")
    rep(""".kc-case-ai[data-lab-tabs] .kc-ai-copy { grid-column: 5 / -1 !important; }',
    w8: D + '.kc-case-chapter > .kc-case-ai { grid-column: 3 / span 8 !important; }' };""",""".kc-case-ai[data-lab-tabs] .kc-ai-copy { grid-column: 5 / -1 !important; }';""")
    rep("function CMPCSS(col, kind) {","function CMPCSS(col) {")
    L=T.split('\n'); s=[i for i,l in enumerate(L) if l.strip().startswith("if (kind === 'plate') return base +")]; assert len(s)==1; s=s[0]
    e=s
    while not L[e].rstrip().endswith("border-radius: var(--radius) !important; }';"): e+=1
    assert e-s==4,(e-s); T='\n'.join(L[:s]+L[e+1:])
    m=re.search(r"  var CMP = \{ c1:.*?\};\n",T,re.S); assert m and m.group(0).count('\n')==1; T=T.replace(m.group(0),"  var CMP = CMPCSS('3 / span 8');\n")
    cut("  var C3 = { s8: C3S8, s8n: C3S8 +","grid-column: 2 !important; }' };")
    L=T.split('\n'); s=[i for i,l in enumerate(L) if l.startswith("  var ANAT = { bottom:")]; assert len(s)==1; s=s[0]
    assert L[s+1].startswith("    p4t8: ANAT_GAP") and L[s+2].startswith("    crop: ") and L[s+2].rstrip().endswith("};")
    p=L[s+1].replace("    p4t8: ","  var ANAT_P4T8 = ",1).rstrip(); assert p.endswith(","); p=p[:-1]+";"
    T='\n'.join(L[:s]+[p]+L[s+3:])
    initentries(['tabs']); initentries(['anat']); initentries(['cmp']); initentries(['c3'])
    rep("tabs: '', cmp: '', anat: '', ","")
if step=='6':   # sys, cover2, final, andreas, nbsp, rhythm, type, tone + dead code
    html_ctl(['v-sys','v-cover2','v-andreas','v-final','v-nbsp','v-rhythm','v-type','v-tone'])
    listeners(['v-nbsp','v-rhythm','v-type','v-tone'])
    dellines(lambda l: l.strip().startswith("['final', 'andreas', 'sys', 'cover2'].forEach("))
    rep("(state.tone ? TONE : '') + (state.type ? TYPE : '') + (state.rhythm ? RHYTHM : '')","TONE + TYPE + RHYTHM")
    rep("(state.final ? FINAL : '') + (state.andreas ? ANDREAS : '') + (state.sys ? SYS : '')","FINAL + SYS")
    dellines(lambda l: l.startswith("  var ANDREAS = "))
    rep("if (state.sys) { anatFit();","{ anatFit();")
    rep("if (state.patch && state.sys) {","if (state.patch) {")
    rep("if (state.patch && state.cover2) {","if (state.patch) {")
    rep("if (state.patch && state.cover2 && TX[state.case]) {","if (state.patch && TX[state.case]) {")
    rep("if (state.nbsp) { var stripNb","{ var stripNb")
    # dead code
    dellines(lambda l: l.startswith("  function innerWidth_()"))
    rep("table3off: [['Modifiable', 'Titre, sous-titre, étiquette et corps du texte.'], ['Au choix', 'Icône, à choisir dans le jeu validé.'], ['Verrouillé', 'Grille, marges et couleurs de la charte ; pied de page et logo.']], ","")
    L=T.split('\n'); s0=[i for i,l in enumerate(L) if l.strip().startswith("if (V2.table3) {")]; assert len(s0)==1; s0=s0[0]
    e0=[i for i in range(s0,len(L)) if "tb.setAttribute('data-lab-hid', ''); } }" in L[i]][0]; assert e0-s0==4,(e0-s0); T='\n'.join(L[:s0]+L[e0+1:])
    L=T.split('\n'); s0=[i for i,l in enumerate(L) if l.strip().startswith("var fit85 = function")]; assert len(s0)==1; s0=s0[0]
    e0=s0
    while not L[e0].rstrip().endswith("catch (e) {} };"): e0+=1
    assert L[e0+1].strip().startswith("var anatFit"),L[e0+1][:40]; T='\n'.join(L[:s0]+L[e0+1:])
    dellines(lambda l: l.strip().startswith("if (false) { fit85();"))
    # init + state
    m=re.search(r"  \[\['final', 'final', true\].*?state\[d\[1\]\] = d\[2\]; \}\);\n",T,re.S); assert m and m.group(0).count('\n')==1,'init'
    print('init remaining:',m.group(0)[:200]); T=T.replace(m.group(0),"  $('v-dock').value = state.dock;\n")
    m=re.search(r"  var state = \{.*?\};\n",T); print(m.group(0))
    T=T.replace(m.group(0),"  var state = { w: 1440, h: 900, lang: 'fr', grid: false, fit: true, patch: true, case: 'jane', dock: 'w6' };\n")
open(WORK,'w',encoding='utf8').write(T)
import re as _re
sc=_re.findall(r'<script>(.*?)</script>',T,_re.S)
os.makedirs(BASE+'/_work',exist_ok=True)
for i,x in enumerate(sc): open(BASE+'/_work/s%d.js'%i,'w',encoding='utf8').write(x)
bad=0
for i in range(len(sc)):
    r=subprocess.run(['node','--check',BASE+'/_work/s%d.js'%i],capture_output=True,text=True)
    if r.returncode: bad=1; print('SYNTAX',i,r.stderr[:400])
print('step',step,'ok' if not bad else 'FAIL','size',len(T.encode('utf8')),'chk labels',T.count('class="chk"'))
