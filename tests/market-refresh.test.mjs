import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import fs from 'node:fs'
const read=f=>fs.readFileSync('public/'+f,'utf8')
test('Calgary refresh, strategies, missing feeds and metro separation', async()=>{
 let file=JSON.parse(read('data/calgary-updates.json')),offline=false,html
 const ctx={URL,V:{},NAV:[],setTimeout(){},setInterval(){},location:{hash:''},addEventListener(){},localStorage:{},AbortSignal,document:{addEventListener(){},querySelector(s){return s.endsWith('.strategy')?{close(){}}:null}},render(){html=ctx.V.intelligence()},fetch:async url=>{if(offline)throw Error();return {ok:true,json:()=>url.includes('places')||url.includes('assessed')?JSON.parse(read(url.slice(1))):url.includes('homes')?{ddf:{publicEnabled:false,credentialsPresent:false}}:url.includes('updates')?structuredClone(file):url.includes('boc')?{fiveYearPosted:{value:5}}:{items:[]}}}}
 ctx.window=ctx
 for(let f of ['calgary-intelligence.js','market.js'])vm.runInNewContext(read(f),ctx)
 let c=ctx.EquityClimbIntel
 c.history=JSON.parse(read('data/calgary-monthly-2016-2026.json'));c.data=JSON.parse(read('data/calgary-market-snapshot.json'))
 await c.update(true)
 c.nav(2)
 assert.match(html,/712,000/);assert.match(html,/736,000/);assert.match(html,/DDF® disconnected/)
 assert.match(html,/brentwood\/real-estate/);assert.match(html,/Completed homes still available/)
 const add=value=>c.addAsk(0,{listing:{value:"https://example.org/test"},ask:{value}})
 add("500,000");add("450000");assert.match(html,/-10.00% since first save/);assert.equal(JSON.parse(ctx.localStorage.ecCalgaryAsks1).length,1)
 c.dropAsk(0);assert.ok(!html.includes("example.org/test"))
 c.category('single');assert.match(html,/936,000/)
 c.category('condo');assert.match(html,/297,000/)
 c.province('35');assert.match(html,/Toronto/);assert.ok(!html.includes('Airdrie'))
 c.province('48');c.city('4806021');assert.match(html,/Airdrie/);assert.match(html,/Municipal population/)
 c.city('Calgary')
 c.nav(4);assert.match(html,/Net interprovincial/);assert.ok(html.includes(file.inflow.value.toLocaleString('en-CA')))
 for(let kind of ['all','detached','semi','row','apartment'])for(let goal=0;goal<4;goal++){
 c.save({kind:{value:kind},goal:{value:goal},horizon:{value:6},budget:{value:400000}})
 assert.match(html,/Strategy saved/);assert.equal(JSON.parse(ctx.localStorage.ecMarketStrategy).g,goal)
 for(let i=0;i<8;i++){c.nav(i);assert.ok(!html.includes('NaN'))}
 }
 c.city('Edmonton, Alberta');assert.match(html,/Regional comparison/);assert.ok(!html.includes('Calgary Analyzer'))
 c.city('Calgary');offline=true;await c.update(true);c.nav(0);assert.match(html,/No feeds reached/);assert.ok(html.includes(file.housing.period))
})

