import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=(p)=>readFileSync(new URL('../public/'+p,import.meta.url),'utf8');
const hist=JSON.parse(read('data/calgary-monthly-2016-2026.json'));
const snap=JSON.parse(read('data/calgary-market-snapshot.json'));
const script=read('calgary-intelligence.js');
const css=read('calgary-intelligence.css');
const html=read('index.html');
const sw=read('sw.js');

test('a complete, ordered ten-year City benchmark and 120 monthly observations are shipped with source dates',()=>{
 assert.equal(hist.history.length,120);
 assert.equal(hist.history[0].date,'2016-12');
 assert.equal(hist.history.at(-1).date,'2026-11');
 for(let i=0;i<120;i++){
  const y=2016+Math.floor((11+i)/12),m=(11+i)%12+1;
  assert.equal(hist.history[i].date,y+'-'+String(m).padStart(2,'0'));
  for(const k of ['benchmark','detached','semi','row','apartment','sales','newListings','inventory','monthsSupply'])
   assert.ok(Number.isFinite(hist.history[i][k]),k+' '+i);
 }
 assert.match(hist.metadata.sourceSecondary,/https:\/\/www\.calgarylistings\.com/);
 assert.match(hist.metadata.sourcePrimary,/https:\/\/www\.creb\.com/);
});

test('November 2026 reported aggregates, district segments, and scenario probabilities reconcile',()=>{
 assert.equal(snap.lastOfficialMonth,'2026-11');
 assert.equal(snap.city.benchmark,hist.history.at(-1).benchmark);
 assert.equal(snap.city.sales,hist.history.at(-1).sales);
 assert.equal(snap.city.newListings,hist.history.at(-1).newListings);
 assert.equal(snap.propertyTypes.length,4);
 assert.equal(snap.propertyTypes.reduce((s,x)=>s+x.sales,0),snap.city.sales);
 assert.equal(snap.propertyTypes.reduce((s,x)=>s+x.newListings,0),snap.city.newListings);
 assert.equal(snap.propertyTypes.reduce((s,x)=>s+x.inventory,0),snap.city.active);
 assert.equal(snap.districts.length,32);
 assert.equal(snap.districts.filter(x=>x.type==='detached').length,8);
 assert.equal(snap.scenarios.reduce((s,x)=>s+x.probabilityPct,0),100);
 assert.equal(snap.forecastPolicy.model,'scenario judgment; not statistically calibrated');
});

test('backtesting records 70 truly chronological out-of-sample predictions, not a 2027 accuracy claim',()=>{
 assert.equal(hist.backtest.errors.regression.observations,70);
 assert.equal(hist.backtest.errors.carryForward.observations,70);
 assert.ok(hist.backtest.errors.regression.maeCAD>0);
 assert.ok(hist.backtest.errors.regression.maeCAD<hist.backtest.errors.carryForward.maeCAD);
 assert.match(hist.backtest.method,/Chronological expanding-window/);
 assert.match(hist.backtest.limitation,/No annual macro|No annual macro or individual MLS/);
});

test('research navigation is registered and no unverified MLS rows are invented',()=>{
 const V={},NAV=[['overview','Overview','home']],window={};
 const ctx={window,V,NAV,location:{hash:''},setTimeout:()=>{},console,Number,Math,String,Array,Intl,Date,JSON,URL,parseFloat,parseInt};
 vm.runInNewContext(script,ctx);
 assert.equal(typeof V.intelligence,'function');
 assert.ok(NAV.some(x=>x[0]==='intelligence'));
 assert.equal(window.EquityClimbIntel.listings.length,0);
 assert.equal(window.EquityClimbIntel.partialScore(null),null);
 assert.match(script,/district-wide comparable total benchmark/);
 assert.match(script,/No official CREB district-wide comparable/);
 assert.match(script,/authorized MLS CSV/);
 assert.match(script,/does not scrape REALTOR\.ca/);
 assert.doesNotMatch(script,/localStorage\.clear|ENABLE_PAID_AI|DDF_PUBLIC_ENABLED\s*=\s*['"]on/);
});

test('partial score refuses to invent the 30 unavailable weight points',()=>{
 const V={},NAV=[],window={};
 vm.runInNewContext(script,{window,V,NAV,location:{hash:''},setTimeout:()=>{},console,Number,Math,String,Array,Intl,Date,JSON,URL});
 const s=window.EquityClimbIntel.partialScore(snap.districts[0]);
 assert.equal(s.coverage,70);
 assert.ok(s.subtotal>=0&&s.subtotal<=70);
 assert.equal(Object.keys(s.components).length,5);
});

test('source maps, chart, updater and responsive UI are wired',()=>{
 assert.ok(html.includes('calgary-intelligence.js?v=17.0.1'));
 assert.ok(html.includes('calgary-intelligence.css?v=17.0.1'));
 assert.ok(sw.includes('./calgary-intelligence.js'));
 assert.ok(sw.includes('./data/calgary-monthly-2016-2026.json'));
 assert.match(script,/scrollWheelZoom:false/);
 assert.match(script,/C\.geoLayer\.eachLayer/);
 assert.match(script,/fullscreen/);
 assert.match(css,/@media\(max-width:600px\)/);
 assert.match(read('../functions/api/calgary-communities.js'),/FeatureCollection/);
});


test('existing v14 sidebar, mobile More, and v16 user-pin routes all expose the new page',()=>{
 const legacy=read('ec-v14.js'),pins=read('ec-v16.js'),back=read('ec-v16-3.js');
 assert.match(legacy,/\['intelligence','Calgary Market Intelligence'\]/);
 assert.match(legacy,/intelligence:'map'/);
 assert.match(pins,/intelligence:\['Calgary Market Intelligence','map'\]/);
 assert.match(back,/intelligence:'Calgary Market Intelligence'/);
});

test('current Home and existing Real Estate screens show a usable new-feature entry',()=>{
 const V={home:()=>'<h1>Dashboard</h1><section>Account overview</section>',
          homes:()=>'<h1>Real Estate</h1><div>My properties</div>'};
 const window={},NAV=[['home','Home','home']];
 vm.runInNewContext(script,{window,V,NAV,location:{hash:''},setTimeout:()=>{},console,Number,Math,String,Array,Intl,Date,JSON,URL});
 const h=V.home(),p=V.homes();
 for(const value of [h,p]){
   assert.match(value,/Market Intelligence/);
   assert.match(value,/onclick="go\('intelligence'\)"/);
   assert.equal((value.match(/ec-ci-entry"/g)||[]).length,1);
 }
 assert.match(h,/Account overview/);
 assert.match(p,/My properties/);
});
