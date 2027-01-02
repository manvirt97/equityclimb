import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import fs from 'node:fs'
const read=f=>fs.readFileSync('public/'+f,'utf8')
test('Calgary refresh, strategies, missing feeds and metro separation', async()=>{
 let file=JSON.parse(read('data/calgary-updates.json')),offline=false,html
 const ctx={V:{},NAV:[],setTimeout(){},setInterval(){},location:{hash:''},addEventListener(){},localStorage:{},AbortSignal,document:{addEventListener(){},querySelector(s){return s.endsWith('.strategy')?{close(){}}:null}},render(){html=ctx.V.intelligence()},fetch:async url=>{if(offline)throw Error();return {ok:true,json:()=>url.includes('updates')?structuredClone(file):url.includes('boc')?{fiveYearPosted:{value:5}}:{items:[]}}}}
 ctx.window=ctx
 for(let f of ['calgary-intelligence.js','market.js'])vm.runInNewContext(read(f),ctx)
 let c=ctx.EquityClimbIntel
 c.history=JSON.parse(read('data/calgary-monthly-2016-2026.json'));c.data=JSON.parse(read('data/calgary-market-snapshot.json'))
 await c.update(true)
 c.nav(4);assert.match(html,/Net interprovincial/);assert.ok(html.includes(file.inflow.value.toLocaleString('en-CA')))
 for(let kind of ['all','detached','semi','row','apartment'])for(let goal=0;goal<4;goal++){
 c.save({kind:{value:kind},goal:{value:goal},horizon:{value:6},budget:{value:400000}})
 assert.match(html,/Strategy saved/);assert.equal(JSON.parse(ctx.localStorage.ecMarketStrategy).g,goal)
 for(let i=0;i<8;i++){c.nav(i);assert.ok(!html.includes('NaN'))}
 }
 c.city('Edmonton, Alberta');assert.match(html,/Regional comparison/);assert.ok(!html.includes('Calgary Analyzer'))
 c.city('Calgary');offline=true;await c.update(true);c.nav(0);assert.match(html,/No feeds reached/);assert.ok(html.includes(file.housing.period))
})
