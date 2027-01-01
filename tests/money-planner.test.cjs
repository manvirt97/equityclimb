// Run with node --test tests/money-planner.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = name => fs.readFileSync(__dirname+'/../public/'+name,'utf8');
test('Planner integrates with existing budget and debt engine',()=>{
  const handlers={},root={},V={budget:()=>'<main>Original budget</main>'};
  const S={theme:'light',budget:{essentials:{groceries:300},lifestyle:{restaurants:50}},
    goals:[{n:'Trip',t:500,s:100,m:100}],debts:[{name:'Card',bal:300,rate:0,min:50}]};
  const ctx=vm.createContext({S,V,console,structuredClone,esc:String,setInterval(){},save(){},render(){},theme(){},
    document:{addEventListener:(name,fn)=>handlers[name]=fn,getElementById:()=>root},
    FormData:class{constructor(f){return Object.entries(f.data)}}});
  ctx.window=ctx;
  const engine=read('phase1.js');
  vm.runInContext(engine.slice(engine.indexOf('(function (root)',engine.indexOf('PART 2:')),engine.indexOf('/* ================= PART 3:')),ctx);
  vm.runInContext(read('money-planner.js'),ctx);
  const click=(mp,i)=>handlers.click({target:{closest:()=>({dataset:{mp,i}})}});
  const tab=i=>click('tab',i);
  const submit=(form,data)=>handlers.submit({preventDefault(){},target:{matches:()=>true,dataset:{form},data}});
  const date=n=>new Date(Date.parse(new Date().toLocaleDateString('sv-SE'))+86400000*n).toISOString().slice(0,10);
  assert.match(V.budget(),/Set balance.*|Set balance/s);
  assert.match(V.budget(),/Original budget/);
  submit('setup',{cash:'1294',pay:date(10)});
  for(const [kind,amount,offset] of [[0,250,-1],[1,200,4],[2,250,6],[0,500,10]]){
    submit('bill',{title:'test',amount,kind,date:date(offset)});
  }
  assert.match(root.innerHTML,/\$59\.40/);
  click('paid',1);
  assert.match(root.innerHTML,/\$59\.40/);
  click('paid',1);
  assert.match(root.innerHTML,/\$59\.40/);
  submit('spend',{title:'Grocery',amount:40,kind:3,cat:'essentials.groceries'});
  assert.match(root.innerHTML,/\$55\.40/);
  submit('move',{From:'essentials.groceries',To:'lifestyle.restaurants',amount:10});
  assert.equal(S.budget.essentials.groceries,290);
  assert.equal(S.budget.lifestyle.restaurants,60);
  for(const [i,pattern] of [/55\.40/,/Grocery/,/250\.00 left/,/Outstanding/,/4 months/,/6 months/,/40\.00/].entries()){
    tab(i);assert.match(root.innerHTML,pattern);
  }
  tab(0);
  submit('setup',{cash:800,pay:date(10)});
  assert.match(root.innerHTML,/\$10\.00/);
  submit('bill',{title:'tax',amount:125,date:date(1),kind:0});
  assert.match(root.innerHTML,/25\.00 shortfall/);
  assert.match(root.innerHTML,/\$0\.00/);
});
