// Ledger amounts are integer CAD cents. Monthly plan values in S remain dollars.
(() => {
  'use strict';
  const tabs = ['Overview','Spending','Budgets','Bills','Goals','Debts','Reports'];
  const kinds = ['Bill','Goal','Debt','Purchase','Income'];
  const cents = n => Math.round((Number(n)||0)*100);
  const money = n => (n/100).toLocaleString('en-CA',{style:'currency',currency:'CAD'});
  const day = () => new Date().toLocaleDateString('sv-SE');
  const dateLabel = d => new Date(d+'T12:00').toLocaleDateString('en-CA',{month:'short',day:'numeric'});
  const sum = a => a.reduce((n,x)=>n+x.amount,0);
  const state = () => S.moneyPlanner || {entries:[],cash:0,pay:'',seq:0,cut:0};
  const categories = () => ['essentials','lifestyle'].flatMap(group=>Object.keys(S.budget[group]).map(key=>({
    group,key,id:group+'.'+key,label:key==='other'?'Other · '+group:key[0].toUpperCase()+key.slice(1),
    limit:cents(S.budget[group][key])
  })));
  let tab=0, filter='', extra=0;
  function forecast(p,today){
    const days=(Date.parse(p.pay)-Date.parse(today))/86400000;
    const posted=p.entries.filter(e=>e.paid && e.post>p.cut);
    const cash=p.cash+sum(posted.filter(e=>e.kind===4))-sum(posted.filter(e=>e.kind!==4));
    const due=p.entries.filter(e=>!e.paid && e.date<p.pay).sort((a,b)=>a.date.localeCompare(b.date));
    const left=cash-sum(due);
    return {cash,days,due,left,daily:Math.max(0,Math.floor(left/days))};
  }
  const btn=(label,action,id='')=>`<button type="button" data-mp="${action}" data-i="${esc(id)}">${label}</button>`;
  const panel=(title,body,style='')=>`<article class="${style}"><h3>${title}</h3>${body}</article>`;
  const row=(title,value,note='')=>`<div class="mp-row"><div>${title}<small>${note}</small></div><strong>${value}</strong></div>`;
  const field=(title,name,type='text',attrs='')=>`<label>${title}<input required name="${name}" type="${type}" ${attrs}></label>`;
  const amount=(name='amount',label='Amount · CAD',min='.01')=>field(label,name,'number',`min="${min}" max="999999999" step=".01" inputmode="decimal"`);
  const options=(cats,empty='')=>(empty?`<option value="">${empty}</option>`:'')+cats.map(c=>`<option value="${esc(c.id)}">${esc(c.label)}</option>`).join('');
  function ledger(entries){
    return entries.map(e=>`<div class="mp-item">${row(esc(e.name),money(e.amount),esc(kinds[e.kind])+' · '+esc(e.date)+(e.paid?' · Recorded':' · '+(e.date<day()?'Overdue':'Due')))}
    <div>${e.kind<3?btn(e.paid?'Undo paid':'Mark paid','paid',e.id):''}${btn('Remove','remove',e.id)}</div></div>`).join('')||'<p>No entries here yet.</p>';
  }
  function setup(p){
    return `<form data-form="setup">${amount('cash','Available now · CAD','-999999999')}${field('Next payday','pay','date',`min="${new Date(Date.parse(day())+86400000).toISOString().slice(0,10)}" value="${esc(p.pay)}"`)}<button>Set balance</button></form>
    <small>Enter your actual balance including all posted activity so far. This resets the starting point and keeps your history. Reserve unpaid items separately through the day before payday.</small>`;
  }
  function overview(p,f){
    if(!(f.days>0))return panel(p.pay?'Start the next pay period':'How much can I spend today?',setup(p));
    const reserved=[0,1,2].map(k=>sum(f.due.filter(e=>e.kind===k)));
    let balance=f.cash;
    const path=[{date:day(),balance},...f.due.map(e=>({date:e.date<day()?day():e.date,balance:balance-=e.amount}))];
    const low=path.find(x=>x.balance===f.left);
    const range=Math.max(1,f.cash-f.left),span=Math.max(1,f.days-1);
    const points=path.map(x=>[Math.round((Date.parse(x.date)-Date.parse(day()))/86400000/span*300),8+70*(f.cash-x.balance)/range]);
    const line='M0 8'+points.map(([x,y])=>' H'+x+' V'+y).join('')+' H300';
    return panel('Safe to spend today',`<b>${money(f.daily)}</b><p>${f.left<0?money(-f.left)+' shortfall':money(f.left)+' over '+f.days+' days'} · Payday ${dateLabel(p.pay)}</p>
      ${row('Current cash',money(f.cash))}${reserved.map((v,i)=>row(['Bills','Goals','Debt payments'][i],money(-v))).join('')}
      <small>Estimate based only on recorded activity and scheduled commitments. Add all upcoming costs in Bills.</small>`,'mp-blue')+
      panel('Lowest projected balance',`<b>${money(f.left)}</b><p>First reached ${dateLabel(low.date)} · before new spending</p>
      <svg viewBox="0 0 300 90" aria-hidden="true"><path d="${line} V90 H0Z" fill="currentColor" opacity=".12"/><path d="${line}" stroke="currentColor" stroke-width="2" fill="none"/></svg>
      <div class="mp-row">Today<span>${dateLabel(p.pay)} · payday</span></div>${btn('Schedule commitments','tab',3)}`,'mp-wine')+
      panel('Coming up',ledger(f.due.slice(0,4))+btn('All bills','tab',3))+
      panel('Balance & payday',setup(p));
  }
  const rules={groceries:/grocery|groceries|safeway|superstore|costco|sobeys|walmart/i,restaurants:/coffee|starbucks|tim hortons|restaurant|pizza|doordash|uber eats/i,transport:/gas|shell|esso|uber|transit|parking/i,housing:/rent|condo/i,utilities:/electricity|enmax|water|internet/i,subscriptions:/netflix|spotify/i};
  function spending(p,cats,spent){
    const group=cats.map(c=>({...c,total:sum(spent.filter(e=>e.cat===c.id))})).filter(c=>c.total).sort((a,b)=>b.total-a.total);
    return panel('Record cash activity',`<form data-form="spend"><label>Type<select name="kind"><option value="3">Purchase</option><option value="4">Income received</option></select></label>
    ${field('Merchant or source','title','text','maxlength="70"')}${amount()}<label>Budget<select required name="cat">${options(cats,'Choose category')}</select></label><button>Record today</button></form><small>Check suggested categories. Record each payment once, either here or under Bills.</small>`)+
    panel('Where it goes · this month',`<b>${money(sum(spent))}</b>`+group.map(c=>`<div class="mp-row">${btn(esc(c.label),'filter',c.id)}${money(c.total)}</div><progress value="${c.total}" max="${sum(spent)}"></progress>`).join('')+btn('All activity','filter'))+
    panel(filter?'Category payments · this month':'Recorded activity',ledger((filter?spent.filter(e=>e.cat===filter):p.entries.filter(e=>e.paid)).slice().sort((a,b)=>b.post-a.post)),'mp-wide');
  }
  function budgets(cats,spent){
    return panel('Move monthly budget',`<form data-form="move">${['From','To'].map(k=>`<label>${k}<select required name="${k}">${options(cats,'Choose category')}</select></label>`).join('')}${amount()}<button>Move allocation</button></form><small>Changes the monthly limits below. No cash moves. Only unspent funds can be reassigned.</small>`)+
    panel('Monthly limits',cats.map(c=>{
      const used=sum(spent.filter(e=>e.cat===c.id));
      return row(esc(c.label),money(c.limit-used)+' left',money(used)+' of '+money(c.limit))+ `<progress max="${Math.max(c.limit,1)}" value="${used}"></progress>`;
    }).join('')+'<small>Edit limits in your regular budget below.</small>');
  }
  function bills(p,cats){
    const presets=[...S.goals.map(g=>[1,g.n,Math.min(g.m,g.t-g.s)]),...S.debts.map(d=>[2,d.name,d.min])].filter(x=>x[2]>0);
    return panel('Schedule a payment',`<form data-form="bill"><label>Commitment<select name="kind">${kinds.slice(0,3).map((k,i)=>`<option value="${i}">${k}</option>`).join('')}${presets.map(([k,n,v])=>`<option data-title="${esc(n)}" data-amount="${cents(v)/100}" value="${k}">${esc(n)} · ${money(cents(v))}</option>`).join('')}</select></label>
    ${field('Name','title','text','maxlength="70"')}${amount()}${field('Due date','date','date',`value="${day()}"`)}<label>Budget<select name="cat">${options(cats,'Outside monthly limits')}</select></label><button>Schedule once</button></form>
    <small>Include bills, mortgage, savings and debt payments individually. Mark paid only after payment. This updates the planner ledger only.</small>`)+
    panel('Outstanding',ledger(p.entries.filter(e=>!e.paid).sort((a,b)=>a.date.localeCompare(b.date))))+
    panel('Paid commitments',ledger(p.entries.filter(e=>e.paid&&e.kind<3).reverse()),'mp-wide');
  }
  function scenarios(debt){
    const months=n=>isFinite(n)?n+' months':'No payoff within 50 years';
    const results=()=>{
      if(debt){
        const a=ECEngine.debtPlan(S.debts),b=ECEngine.debtPlan(S.debts,extra);
        return row('At current payments',months(a.months))+row('With extra',months(b.months))+
        (isFinite(a.months)&&isFinite(b.months)?row('Interest saved',money(cents(a.interest-b.interest))):'');
      }
      return S.goals.map(g=>{
        const gap=Math.max(0,cents(g.t)-cents(g.s)),m=Math.max(0,cents(g.m));
        const eta=v=>!gap?'Reached':v?Math.ceil(gap/v)+' months':'No contribution';
        return row(esc(g.n),eta(m+cents(extra)),money(gap)+' left · currently '+eta(m))+`<progress value="${Math.max(0,cents(g.s))}" max="${Math.max(1,cents(g.t))}"></progress>`;
      }).join('');
    };
    return panel('What if I '+(debt?'pay':'save')+' more?',`<label>Extra per month · CAD<input type="range" min="0" max="2000" step="10" value="${extra}" name="extra"></label>
    <small>${debt?'Non-mortgage balances, constant rates, highest rate first.':'Each goal is tested separately, without investment returns.'} Estimates only. Schedule actual amounts in Bills.</small>${btn(debt?'Manage debts':'Manage goals','go',debt?'debt':'goals')}`)+
    panel('With an extra '+money(cents(extra)),(debt?S.debts.length:S.goals.length)?results():'Add a plan to compare outcomes.','mp-blue');
  }
  function reports(p){
    const posted=p.entries.filter(e=>e.paid);
    const list=[...new Set(posted.map(e=>e.paid.slice(0,7)))].sort().reverse().map(month=>{
      const entries=posted.filter(e=>e.paid.startsWith(month)),income=sum(entries.filter(e=>e.kind===4)),out=sum(entries)-income;
      return {month,income,out,net:income-out};
    });
    const best=list.slice().sort((a,b)=>b.net-a.net)[0];
    return panel('Best recorded month',best?`<b>${esc(best.month)}</b>${row('Net cash flow',money(best.net))}<small>Based on recorded income less all outflows, including savings. Partial months included.</small>`:'Record activity to compare months.','mp-wine')+
    panel('Monthly cash flow',list.map(m=>row(esc(m.month),money(m.net),money(m.income)+' in · '+money(m.out)+' out')).join(''));
  }
  const monthly=p=>p.entries.filter(e=>e.cat&&e.paid&&e.paid.startsWith(day().slice(0,7)));
  function content(){
    const p=state(),cats=categories(),spent=monthly(p);
    const pages=[()=>overview(p,forecast(p,day())),()=>spending(p,cats,spent),()=>budgets(cats,spent),()=>bills(p,cats),()=>scenarios(false),()=>scenarios(true),()=>reports(p)];
    return `<div class="mp-row"><h2>Money planner</h2>${btn(S.theme==='light'?'Dark mode':'Light mode','theme')}</div><div class="mp-tabs">${tabs.map((t,i)=>btn(t,'tab',i).replace('<button','<button aria-pressed="'+(tab===i)+'"')).join('')}</div><div class="mp-grid">${pages[tab]()}</div>`;
  }
  const original=V.budget;
  V.budget=function(...args){
    const html=original.apply(this,args);
    try{return '<section id="mp">'+content()+'</section>'+html;}
    catch(err){console.error('Planner unavailable',err);return html;}
  };
  function draw(){const root=document.getElementById('mp');if(root)root.innerHTML=content();}
  function commit(p,full=false){
    const old=S.moneyPlanner;
    S.moneyPlanner=p;
    try{save();}catch(err){S.moneyPlanner=old;alert('Unable to save. Check device storage.');return false;}
    if(full)render();else draw();
    return true;
  }
  document.addEventListener('click',ev=>{
    const b=ev.target.closest('#mp [data-mp]');
    if(!b)return;
    const {mp,i}=b.dataset;
    if(mp==='go')return go(i);
    if(mp==='theme'){S.theme=S.theme==='light'?'dark':'light';theme();save();}
    if(mp==='tab'){tab=Number(i);filter='';}
    if(mp==='filter')filter=i;
    if(mp==='paid'||mp==='remove'){
      const p=structuredClone(state()),e=p.entries.find(x=>x.id===Number(i));
      if(!e)return;
      if(mp==='remove'){
        if(!confirm('Remove this record? Activity included in a balance reset will not change the current cash balance.'))return;
        p.entries=p.entries.filter(x=>x!==e);
      }else{
        if(e.paid&&e.post<=p.cut){alert('This payment is included in your starting balance. Remove it and reset your balance to correct it.');return;}
        e.paid=e.paid?'':day();e.post=++p.seq;
      }
      return commit(p);
    }
    draw();
  });
  document.addEventListener('input',ev=>{
    const el=ev.target;
    if(!el.closest('#mp'))return;
    if(el.name==='extra'){
      extra=+el.value;
      const tmp=document.createElement('div');tmp.innerHTML=scenarios(tab===5);
      document.querySelector('#mp .mp-grid').lastElementChild.replaceWith(tmp.lastElementChild);
      return;
    }
    const form=el.form;
    if(!form)return;
    const x=form.elements;
    if(el.name==='kind'){
      const o=el.selectedOptions[0];
      x.cat.disabled=el.value!=='0'&&el.value!=='3';
      if(o.dataset.title){x.title.value=o.dataset.title;x.amount.value=o.dataset.amount;}
      else if(form.dataset.form==='bill'){x.title.value='';x.amount.value='';}
    }
    if(el.name==='cat')el.dataset.manual='1';
    if(el.name==='title'&&form.dataset.form==='spend'&&!x.cat.dataset.manual){
      const cat=categories().find(c=>rules[c.key]?.test(el.value));
      x.cat.value=cat?.id||'';
    }
  });
  document.addEventListener('submit',ev=>{
    const form=ev.target;
    if(!form.matches('#mp form'))return;
    ev.preventDefault();
    const data=Object.fromEntries(new FormData(form)),p=structuredClone(state()),amount=cents(data.amount);
    switch(form.dataset.form){
      case 'setup':
        if(data.pay<=day())return alert('Choose a future payday.');
        p.cash=cents(data.cash);p.cut=p.seq;p.pay=data.pay;break;
      case 'move':{
        const cats=categories(),a=cats.find(c=>c.id===data.From),b=cats.find(c=>c.id===data.To);
        if(a===b||amount<=0||amount>a.limit-sum(monthly(p).filter(e=>e.cat===a.id)))return alert('Choose different categories and stay within the unspent amount.');
        const old=S.budget;
        S.budget=structuredClone(old);
        S.budget[a.group][a.key]=(a.limit-amount)/100;
        S.budget[b.group][b.key]=(b.limit+amount)/100;
        if(!commit(p,true))S.budget=old;
        return;
      }
      default:{
        const paid=form.dataset.form==='spend'?day():'';
        if(!data.title.trim()||amount<=0)return alert('Enter a name and positive amount.');
        const id=++p.seq;
        p.entries.push({id,post:id,paid,date:data.date||paid,kind:+data.kind,name:data.title.trim(),amount,cat:data.cat||''});
        filter='';
      }
    }
    commit(p);
  });
  if(typeof cur!=="undefined" && cur==="budget" && S.profile.onboarded)render();
  let last=day();
  setInterval(()=>{if(last!==day()){last=day();draw();}},30000);
})();
