#!/usr/bin/env node
// Compares base/tokens.json with the reference «tokens каталог 12-12.json» (folder «Cases and Jane» on the Mac).
//   node scripts/cases/tools/tokens-catalog-check.mjs "<path to tokens каталог 12-12.json>"   exit 0 when every value is equal
import fs from 'node:fs';
const cat=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const t=JSON.parse(fs.readFileSync('base/tokens.json','utf8'));
// Tokens of the catalogue that the base does not carry, approved by Kamila: skipped; one that is back is an error.
const removed=JSON.parse(fs.readFileSync('scripts/cases/tools/catalog-deviations.json','utf8')).removed;
const skipped=[];
const P=t.primitive;
const res=v=>{const m=/^\{([a-z-]+)\.([a-z0-9-]+)\}$/.exec(v);return m?P[m[1]][m[2]].value:v;};
const at=(v,bp)=>{const r=/^var\(--type-([a-z-]+)-(size|leading)\)$/.exec(typeof v==='string'?v:'');return r?at(t.role.type[r[1]][r[2]],bp):typeof v==='string'?res(v):res(v[bp]??(bp==='desktop'&&v.compact?v.compact:v.base));};
// Values of the catalogue that Kamila changed (rule 13-12): «changed» of catalog-deviations.json, key = name of the comparison,
// { catalogue, ours, note }. Accepted only with exactly these two values; an entry that no longer differs is an error (stale).
const changed=JSON.parse(fs.readFileSync('scripts/cases/tools/catalog-deviations.json','utf8')).changed||{};const changedSeen=new Set();
let ok=0,bad=[];const eq=(a,b,w)=>{if(String(a)===String(b))ok++;else if(changed[w]&&changed[w].catalogue===String(a)&&changed[w].ours===String(b))changedSeen.add(w);else bad.push(`${w}: catalogue ${a} / ours ${b}`)};
const gone=(name,present)=>{if(!(name in removed))return false;if(present)bad.push(`${name}: listed as removed in catalog-deviations.json but present in tokens.json (stale)`);else skipped.push(name);return true;};
const cmap={};for(const c of cat.color.tokens)cmap[c.name]=c.value;
for(const [n,v] of Object.entries(cmap)){
  if(gone(n,!!(P.color[n]||t.role.color[n])))continue;
  if(v.startsWith('{')){eq(cmap[v.slice(1,-1)],res(t.role.color[n].value),'colour '+n)}else eq(v,P.color[n].value,'colour '+n)}
for(const s of cat.spacing.tokens){
  if(s.name.startsWith('space-')){const k=s.name.slice(6);if(gone(s.name,!!P.space[k]))continue;eq(s.value,P.space[k].value,s.name)}
  else{if(gone(s.name,!!t.role.space[s.name]))continue;eq(s.value,at(t.role.space[s.name].value,'desktop'),s.name+' (≥1080)')}}
for(const r of cat.radius.tokens){const k={radius:'case','radius-ticket':'ticket','radius-round':'round'}[r.name];if(gone(r.name,!!t.role.radius[k]))continue;eq(r.value,res(t.role.radius[k].value),r.name)}
for(const b of cat.breakpoints.tokens){const k=b.name.slice(3);eq(b.value,t.breakpoints[k].value,b.name)}
eq('960px',res('{grid.content}'),'grid-content-d');eq('32px',res(t.role.grid.margin.value.phone),'grid-margin-t');eq('16px',res(t.role.grid.margin.value.base),'grid-margin-p');eq('24px',res(t.role.grid.gutter.value.phone),'grid-gutter');
for(const [fk,fv] of Object.entries(cat.type.families))eq(fv,P.font[fk].value,'family '+fk);
const roleOf={'cover-d':['large','desktop'],'cover-t':['large','compact'],'cover-p':['large','base'],'display-d':['display','desktop'],'display-t':['display','compact'],'display-p':['display','base'],'chapter':['medium','compact'],'chapter-p':['medium','base'],'chapter-num':['small','compact'],caption:['small','compact'],label:['small','compact'],tag:['small','compact'],ui:['small','compact']};   // the roles merged on 28-12 (No 151, 153)
for(const g of cat.type.groups)for(const s of g.styles){const [r,bp]=roleOf[s.name]||[s.name,'compact'];const o=t.role.type[r];if(gone('type-'+r,!!o))continue;
  eq(s.fontSize,at(o.size,bp),s.name+' size');
  const lh=typeof s.lineHeight==='number'?String(s.lineHeight):s.lineHeight;eq(lh,at(o.leading,bp),s.name+' line-height');
  eq(String(s.fontWeight),res(o.weight),s.name+' weight');eq(s.fontStyle||'normal',o.style,s.name+' style');
  eq(s.letterSpacing||'normal',res(o.tracking),s.name+' tracking');const famRef=/^\{font\.([a-z]+)\}$/.exec(o.family);if(famRef&&cat.type.families[famRef[1]]===cat.type.families[g.family])ok++;else eq(cat.type.families[g.family],res(o.family),s.name+' family');}   // a role takes the family of the catalogue through its primitive (compared once above, No 120)
// cover-desc on phone 16/1.5 (catalogue usage text)
eq('16px',at(t.role.type['cover-desc'].size,'base'),'cover-desc <630 size');
for(const n of Object.keys(removed))if(!skipped.includes(n)&&!bad.some(b=>b.startsWith(n+':')))bad.push(`${n}: listed in catalog-deviations.json but not a token of the catalogue`);
// Tokens the base adds to the catalogue (rule of Kamila 13-12): every space, colour, radius, media or breakpoint token of tokens.json that the catalogue does not have
// must be listed in «added» of catalog-deviations.json (date, reason, decision); a listed one that tokens.json no longer has is stale.
const added=JSON.parse(fs.readFileSync('scripts/cases/tools/catalog-deviations.json','utf8')).added||{};
const catNames=new Set([...Object.keys(cmap),...cat.spacing.tokens.map(s=>s.name),...cat.radius.tokens.map(r=>r.name),...cat.breakpoints.tokens.map(b=>b.name)]);
const radiusName={case:'radius',ticket:'radius-ticket',round:'radius-round'};
const ours=[...Object.keys(P.space).map(k=>'space-'+k),...Object.keys(t.role.space),...Object.keys(P.color),...Object.keys(t.role.color),...Object.keys(t.role.radius).map(k=>radiusName[k]||'radius-'+k),...Object.keys(t.breakpoints).filter(k=>k!=='note').map(k=>'bp-'+k),...Object.keys(t.role.media||{}).map(k=>'media-'+k)];
let addedOk=0;
for(const n of ours)if(!catNames.has(n)){if(n in added)addedOk++;else bad.push(`${n}: in tokens.json, not in the catalogue and not listed in «added» of catalog-deviations.json`);}
for(const n of Object.keys(added))if(!ours.includes(n))bad.push(`${n}: listed in «added» of catalog-deviations.json but not in tokens.json (stale)`);
for(const n of Object.keys(changed))if(!changedSeen.has(n))bad.push(`${n}: listed in «changed» of catalog-deviations.json but equal to the catalogue or not compared (stale)`);
console.log(`approved additions ${addedOk}, approved changes ${changedSeen.size}`);
console.log(`compared ${ok+bad.length}, equal ${ok}, different ${bad.length}, approved removals ${skipped.length}`);bad.forEach(b=>console.log('  ✗ '+b));process.exit(bad.length?1:0);
