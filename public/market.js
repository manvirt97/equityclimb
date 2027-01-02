(()=>{
const C=window.EquityClimbIntel
if(!C)return
// CREB Nov 2026, monthly tables pp 11,13,15,17,19. Sales, listings, inventory, DOM, benchmark.
const verified={"all":[[1449,2896,3640,41,580800],[1718,2830,4147,33,585300],[2156,4018,5153,29,589300],[2230,4037,5868,29,588100],[2559,4840,6744,32,587300],[2284,4223,6944,33,583500],[2096,3911,6919,37,580200],[1986,3477,6659,38,575100],[1716,3782,6919,42,570400],[1879,3232,6472,43,565200],[1547,2251,5587,49,558100],[1123,1219,3873,53,553800],[1233,2785,4395,54,552500],[1523,2766,4829,42,558500],[1877,3408,5404,35,563600],[2101,3828,5974,35,566800],[2158,4225,6755,34,568700],[2193,3899,6803,37,571700],[1897,3322,6634,40,568200],[1656,3141,6519,41,568900],[1648,3354,6485,44,565700],[1583,2926,6180,44,563300],[1339,2063,5390,47,559500]],"detached":[[672,1229,1452,37,747400],[764,1265,1698,28,756700],[1034,1894,2202,27,764800],[1098,1907,2512,25,764500],[1273,2417,2993,28,764600],[1192,2144,3107,30,759600],[1029,1887,3079,34,756600],[992,1747,3051,35,751000],[858,1904,3201,38,744900],[1008,1593,2913,37,738900],[819,1075,2447,45,728900],[583,559,1596,52,724900],[656,1240,1753,48,722600],[734,1268,1946,35,733000],[977,1614,2189,31,739700],[1092,1862,2470,30,743800],[1190,2194,2917,28,746200],[1200,1996,2987,31,749800],[1006,1705,2942,33,742400],[875,1635,2975,36,742900],[894,1725,2966,38,737900],[843,1506,2837,39,733500],[716,977,2368,44,728600]],"apartment":[[370,922,1294,51,326200],[473,852,1464,42,328800],[539,1092,1711,36,330700],[589,1086,1868,36,330500],[574,1231,2094,41,329900],[531,1024,2113,41,328100],[509,1016,2097,45,324500],[449,879,1979,47,321400],[400,927,2004,52,317400],[412,791,1891,52,313400],[306,556,1693,59,308200],[273,353,1238,57,303300],[273,786,1436,65,300900],[345,754,1581,54,298300],[384,885,1776,45,300000],[432,945,1920,47,301200],[402,961,2072,46,300100],[422,930,2077,49,298600],[407,793,2001,54,297300],[330,699,1893,51,295100],[343,717,1815,55,291200],[319,641,1695,55,288500],[266,502,1523,52,283400]],"semi":[[160,272,302,36,657900],[164,240,325,32,666500],[184,334,412,28,671900],[188,350,485,25,672100],[255,427,540,29,675700],[212,357,554,32,674800],[187,329,547,34,673200],[206,310,529,35,664800],[155,362,619,37,664400],[186,328,613,39,659500],[165,225,546,45,650100],[96,102,385,54,645600],[118,254,421,61,645000],[174,254,416,45,656600],[194,325,480,38,660600],[214,359,538,38,663600],[216,373,592,36,663300],[233,364,586,36,669600],[198,314,571,36,666900],[167,301,554,40,665900],[163,359,598,43,661300],[183,302,580,40,660400],[137,212,541,46,656800]],"row":[[247,473,592,39,447800],[317,473,660,31,449800],[399,698,828,27,455900],[355,694,1003,30,458200],[457,765,1117,33,455200],[349,698,1170,33,452600],[371,679,1196,37,449100],[339,541,1100,40,443000],[303,589,1095,45,439900],[273,520,1055,50,433100],[257,395,901,53,429000],[171,205,654,50,424600],[186,505,785,53,424800],[270,490,886,44,427400],[322,584,959,37,428200],[363,662,1046,37,427500],[350,697,1174,38,426900],[338,609,1153,41,426500],[286,510,1120,44,422600],[284,506,1097,47,419200],[248,553,1106,50,416400],[238,477,1068,47,411600],[220,372,958,52,408000]]}

const $=s=>document.querySelector('.mi '+s), money=n=>'$'+Math.round(n).toLocaleString('en-CA'),num=n=>n.toLocaleString('en-CA',{maximumFractionDigits:2}),pct=n=>(n>0?'+':'')+n.toFixed(2)+'%',src='https://www.creb.com/Housing_Statistics/documents/11_2026_Calgary_Monthly_Stats_Package.pdf',link=(url,name)=>`<a href="${url}" target="_blank" rel="noopener">${name} ↗</a>`
const types={all:'All properties',detached:'Detached',semi:'Semi-detached',row:'Row / townhome',apartment:'Apartment'},tabs=['Market Overview','Market Trends','Community Intelligence','Rental Intelligence','Economic Intelligence','Market Outlook','Decision Centre','Data Sources & Methodology']
const goals=['Buy a primary residence','Purchase an investment property','Sell my existing property','Monitor the market'],focus=['Compare monthly costs and the number of alternatives before setting your offer ceiling.','Check signed rents and model vacancy, maintenance and debt payments before relying on appreciation.','Compare recent sales and competing listings before setting an asking price.','Watch whether homes keep taking longer to clear over consecutive releases.']
let g=3,b=0,h=6,page=0,k=4,size=12,end=0,warning='',district='All'
try{let x=JSON.parse(localStorage.ecMarketStrategy);if(Object.hasOwn(types,x.t)&&[0,1,2,3].includes(x.g)&&[3,6,12].includes(x.h)&&Number.isFinite(x.b)&&x.b>=0){g=x.g;b=x.b;h=x.h;C.type=x.t}}catch{}
const opts=(o,v)=>Object.entries(o).map(([i,n])=>`<option value="${i}" ${i==v?'selected':''}>${n}</option>`).join('')
const fields=[
['Monthly sales','Homes sold during the month. Higher sales suggest stronger demand if listings rise more slowly.','Check how many similar properties sold.'],
['New listings','Homes newly offered for sale. More arrivals can offset rising sales.','Check whether new listings remain available.'],
['Inventory','Homes still available at month end. More inventory gives buyers alternatives.','Compare competing homes in the same price band.'],
['Days on market','Average listing time for sold homes. A rise can signal slower decisions.','Allow for extra carrying costs on a longer sale.'],
['Benchmark price','CREB’s estimated value of a typical home. An increase raises the entry price for a similar property.','Use comparable sales to adjust for condition and location.'],
['Months of supply','Inventory divided by sales. A higher number means more choice at the current sales pace.','Check for price cuts on older listings.'],
['Sales-to-new-listings ratio','Sales divided by new listings × 100. A rise can strengthen sellers even while old stock remains.','Check total inventory before assuming a shortage.']]
const fmt=(v,i)=>i===4?money(v):num(v)+(i===6?'%':i===5?' mo':i===3?' days':'')
function series(){
let timeline=C.history.history.slice()
for(let i=0;i<verified.all.length;i++)if(dateAt(i)>timeline.at(-1).date)timeline.push({date:dateAt(i)})

return timeline.map(r=>{
let i=(+r.date.slice(0,4)-2025)*12+Number(r.date.slice(5))-1
let a=verified[C.type][i]||[r.sales,r.newListings,r.inventory,null,r[C.type==='all'?'benchmark':C.type]]
let values=[...a,a[2]/a[0],100*a[0]/a[1]]
if(!verified[C.type][i]&&C.type!=='all')values=values.map((v,j)=>j===4?v:null)
return {date:r.date,v:values,official:!!verified[C.type][i]}
})}
const btn=(name,action,cl='')=>`<button class="${cl}" type="button" onclick="EquityClimbIntel.${action}">${name}</button>`
C.nav=i=>{page=i;end=0;render();$('.chosen')?.scrollIntoView({block:'nearest',inline:'nearest'})}
C.strategy=()=>$('.strategy').showModal()
C.save=f=>{
g=+f.goal.value;b=+f.budget.value;h=+f.horizon.value;C.type=f.kind.value;k=[5,4,3,4][g];end=0;size=h+1
try{localStorage.ecMarketStrategy=JSON.stringify({g,b,h,t:C.type});warning=''}catch{warning='Storage unavailable. Strategy applies to this session only.'}
saved=true;page=0;district='All';$('.strategy').close();render();$('.title')?.scrollIntoView({block:'start'})
}
function editor(){return `<dialog class="strategy"><form onsubmit="event.preventDefault();EquityClimbIntel.save(this)"><h2>My Market Strategy</h2><label>I want to<select name="goal" onchange="this.form.querySelector('p').textContent=EquityClimbIntel.focus[this.value]">${opts(goals,g)}</select></label><p>${focus[g]}</p><label>Property type<select name="kind">${opts(types,C.type)}</select></label><label>Maximum budget (CAD)<input type="number" min="1" max="1000000000" name="budget" placeholder="No limit" value="${b||''}"></label><label>Time horizon<select name="horizon">${opts({3:'3 months',6:'6 months',12:'12 months'},h)}</select></label><small>Saved on this browser</small><div class="line">${btn('Cancel',"closeForm()")}<button class="primary">Save strategy</button></div></form></dialog>`}
C.focus=focus;C.closeForm=()=>$('.strategy').close()
const foot=()=>`<small>${link(pub(),'CREB report')} · ${latest()} · Updated ${feeds.housing?.updated||C.history.metadata.dateRetrieved} · ${stale()?'Outdated':'Verified monthly tables'} · Ratios calculated</small>`
const stale=()=>Date.now()-Date.parse(latest()+'-01')>75*86400000
function diagnosis(){
let rows=series(),a=rows.at(-1).v,p=rows.at(-13).v,q=rows.at(-1-h).v
let change=i=>100*(a[i]/p[i]-1),loose=a[5]>p[5],weak=a[6]<p[6],dir=loose===weak?(loose?'Weakening':'Strengthening'):'Mixed',balance=a[5]<3?'Seller’s market':a[5]>5?'Buyer’s market':'Balanced',price=100*(a[4]/q[4]-1)
let action=[loose?'Ask about conditions and seller flexibility.':'Arrange financing before touring scarce listings.',loose?'Test a longer resale period alongside lower rent.':'Check whether competition pushes the price above your cash-flow limit.',loose?'Budget for a slower sale and review competing prices weekly.':'Check new competition before agreeing to concessions.',weak?'Watch for a recovery in sales relative to new listings.':'Watch whether active supply also tightens.'][g]
let fit=b?`${money(Math.abs(a[4]-b))} ${a[4]>b?'above':'below or at'} your budget.`:'Set a budget to compare districts.'
return `<div class="hero"><div><small>${types[C.type]} · ${rows.at(-1).date}</small><h2>${balance}</h2><div class="scale"><i style="left:${Math.min(99,a[5]*10)}%"></i></div><div class="line"><span>Seller</span><span>${fmt(a[5],5)} supply</span><span>Buyer</span></div></div><div><strong>${dir} demand relative to supply</strong><p>Sales ${pct(change(0))} and inventory ${pct(change(2))} year over year. Supply moved from ${num(p[5])} to ${num(a[5])} months. Sales equalled ${num(a[6])}% of new listings versus ${num(p[6])}% a year ago.</p>${foot()}</div></div>
<div class="tiles">${[['Benchmark',money(a[4]),fit],['Price momentum',price>0?'Rising':price<0?'Softening':'Flat',pct(price)+' over '+h+' months'],['Buyer leverage',loose?'Improving':'Tightening','Based on annual supply change'],['Market uncertainty',loose!==weak||Math.sign(price)!==Math.sign(change(4))?'Mixed signals':'Signals agree','Directional check only']].map(([l,v,z])=>`<div><small>${l}</small><b>${v}</b><small>${z}</small></div>`).join('')}</div>
<div class="advice"><strong>${goals[g]} · ${h} months</strong><p>${action} ${focus[g]} ${{3:'Check current comparables before acting.',6:'Review the next two releases for confirmation.',12:'Stress-test a rate change and new construction over the year.'}[h]}</p></div>`
}


function scores(){
let rows=series().filter(r=>r.official),v=rows.map(x=>x.v)
let inputs=[v.map(x=>-x[4]),v.map(x=>x[5]),[],v.slice(h).map((x,i)=>100*(x[4]/v[i][4]-1)),[],v.map(x=>x[2])]
return `<section><h3>Market Signal Scorecard</h3><small>Historical ranks · ${types[C.type]} · Expand for inputs</small>${['Affordability · price only','Buyer negotiating power','Rental strength','Price momentum','Economic fundamentals','Supply availability'].map((name,i)=>{
let a=inputs[i],rank=x=>Math.round(100*(a.filter(y=>y<x).length+(a.filter(y=>y===x).length-1)/2)/(a.length-1)),n=rank(a.at(-1)),show=x=>i===0?money(-x):i===3?pct(x):num(x)
return `<details><summary>${name}<b>${a.length?n+'/100':'Unavailable'}</b>${a.length?`<div class="bar"><i style="width:${n}%"></i></div>`:''}</summary>${a.length?`<p>${['Lower benchmark ranks higher. Income and rates excluded.','Higher months of supply ranks higher.','',h+'-month price change, higher ranks higher.','','More active listings rank higher.'][i]} Latest ${show(a.at(-1))}, prior month ${show(a.at(-2))} (${rank(a.at(-2))}/100). Rank = 100 × (number below + half of other ties) ÷ ${a.length-1}, rounded, across ${rows.at(-a.length).date} to ${rows.at(-1).date}. Seasonal swings can affect ranks.</p>${foot()}`:`<p>Missing comparable ${i===2?'vacancy and rent':'employment and population'} history.</p>`}</details>`
}).join('')}</section>`
}
const available=()=>series().filter(r=>Number.isFinite(r.v[k]))
C.plot=(key=k,count=size,offset=end)=>{
k=+key;let all=available();size=Math.min(all.length,Math.max(3,count));end=Math.max(0,Math.min(offset,all.length-size))
let rows=all.slice(all.length-size-end,all.length-end),first=rows[0],last=rows.at(-1),ys=rows.map(r=>r.v[k]),lo=Math.min(...ys),hi=Math.max(...ys),delta=ys.at(-1)-ys[0],box=$('.plot')
if(!box)return
let w=Math.max(245,box.clientWidth),height=$('dialog.graph[open]')?Math.max(220,innerHeight*.47):225,x=i=>8+i*(w-88)/(size-1),y=v=>16+(hi-v)*(height-46)/(hi-lo||1),points=ys.map((v,i)=>x(i)+','+y(v)).join(' ')
box.innerHTML=`<div class="line"><select aria-label="Indicator" onchange="EquityClimbIntel.plot(this.value,12,0)">${opts(fields.map(f=>f[0]),k)}</select>${btn($('dialog.graph[open]')?'Close':'⛶ Fullscreen','full()')}</div>
<div class="line"><h2>${fmt(last.v[k],k)}</h2><strong>${k===6?num(delta)+' pp':pct(100*delta/ys[0])} since ${first.date}</strong></div>
<div class="tools">${[6,12,36,60,120].filter(n=>n<=all.length).map(n=>btn(n<12?n+'M':n/12+'Y',`plot(${k},${n},0)`,size===n?'active':'')).join('')}${btn('−',`plot(${k},${size+3})`)}${btn('+',`plot(${k},${size-3})`)}${btn('CSV','csv()')}</div>
<svg tabindex="0" aria-label="${fields[k][0]} · arrow keys inspect months" width="100%" height="${height}" viewBox="0 0 ${w} ${height}"><defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="#1caa98" stop-opacity=".24"/><stop offset="100%" stop-color="#1caa98" stop-opacity="0"/></linearGradient></defs>${[0,1,2,3,4].map(i=>{let v=hi-i*(hi-lo)/4;return `<path d="M8 ${y(v)}H${w-80}" stroke="currentColor" opacity=".12"/><text x="${w-1}" y="${y(v)+4}" text-anchor="end">${k===4?money(v):num(v)}</text>`}).join('')}<polygon fill="url(#wash)" points="8,${height-25} ${points} ${x(size-1)},${height-25}"/><polyline points="${points}" fill="none" stroke="#0c9988" stroke-width="2.7" stroke-linejoin="round"/><g id="inspect"></g></svg><div class="line"><small>${first.date}</small><b id="read"></b><small>${last.date}</small></div>
${size<all.length?`<input type="range" aria-label="Pan history" min="0" max="${all.length-size}" value="${all.length-size-end}" onchange="EquityClimbIntel.plot(${k},${size},${all.length-size}-this.value)">`:''}
<p><strong>${fields[k][0]} ${delta>0?'rose':delta<0?'fell':'held steady'}.</strong> ${fields[k][1]}</p><p><strong>For your decision</strong> · ${fields[k][2]} ${focus[g]}</p>${foot()}${!first.official?`<small>Before 2025 · ${link(C.history.metadata.sourceSecondary,'Secondary transcription')} · revisions possible</small>`:''}`
let svg=box.querySelector('svg'),idx=size-1
function see(i){idx=Math.min(size-1,Math.max(0,i));$('#read').textContent=rows[idx].date+' · '+fmt(ys[idx],k);$('#inspect').innerHTML=`<path stroke="#819bab" stroke-dasharray="3 4" d="M${x(idx)} 6V${height-15}"/><circle cx="${x(idx)}" cy="${y(ys[idx])}" r="5" stroke="white" fill="#0b9480"/>`}
see(idx);svg.onpointerdown=svg.onpointermove=e=>see(Math.round((e.clientX-svg.getBoundingClientRect().left-8)/(w-88)*(size-1)))
svg.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();see(idx+(e.key==='ArrowLeft'?-1:1))}}
svg.onwheel=e=>{e.preventDefault();C.plot(k,size+Math.sign(e.deltaY)*3)}
C.csv=()=>C.downloadText('Calgary-'+C.type+'.csv',['month,type,'+fields[k][0]+',source',...rows.map(r=>[r.date,C.type,r.v[k],r.official?pub():C.history.metadata.sourceSecondary].join(','))].join('\n'),'text/csv')
}
C.full=()=>{let d=$('dialog.graph');if(d.open)return d.close();d.append($('.plot'));d.onclose=()=>{$('.dock').append($('.plot'));C.plot()};d.showModal();C.plot()}
const graph=()=>`<section class="dock"><div class="plot"></div></section><dialog class="graph"></dialog>`
function trends(){
let a=series().at(-1).v,p=series().at(-13).v
return graph()+`<section><h3>Year-over-year comparison</h3>${fields.map(([name,def,use],i)=>`<details><summary>${name}<b>${fmt(p[i],i)} → ${fmt(a[i],i)}</b></summary><p>${def} ${use}</p>${foot()}${btn('View trend',`plot(${i},13,0);document.querySelector('.dock').scrollIntoView()`)}</details>`).join('')}</section>`
}
const roster=["Abbeydale","Acadia","Albert Park/Radisson Heights","Altadore","Applewood Park","Arbour Lake","Aspen Woods","Auburn Bay","Banff Trail","Bankview","Bayview","Beddington Heights","Bel-Aire","Belmont","Beltline","Bonavista Downs","Bowness","Braeside","Brentwood","Bridgeland/Riverside","Bridlewood","Britannia","Cambrian Heights","Canyon Meadows","Capitol Hill","Carrington","Castleridge","Cedarbrae","Chaparral","Charleswood","Chinatown","Chinook Park","Christie Park","Citadel","Cityscape","Cliff Bungalow","Coach Hill","Collingwood","Copperfield","Coral Springs","Cornerstone","Cougar Ridge","Country Hills","Country Hills Village","Coventry Hills","Cranston","Crescent Heights","Crestmont","Currie Barracks","Dalhousie","Deer Ridge","Deer Run","Diamond Cove","Discovery Ridge","Douglasdale/Glen","Dover","Downtown East Village","Downtown West End","Downtown Commercial Core","Eagle Ridge","Eau Claire","Edgemont","Elbow Park","Elboya","Erin Woods","Erlton","Evanston","Evergreen","Fairview","Falconridge","Fish Creek Park","Forest Heights","Forest Lawn","Garrison Green","Garrison Woods","Glamorgan","Glenbrook","Glendale","Greenview","Greenwood/Greenbriar","Hamptons","Harvest Hills","Hawkwood","Haysboro","Hidden Valley","Highland Park","Highwood","Hillhurst","Hounsfield Heights/Briar Hill","Huntington Hills","Inglewood","Kelvin Grove","Killarney/Glengarry","Kincora","Kingsland","Lake Bonavista","Lakeview","Legacy","Lincoln Park","Livingston","Lower Mount Royal","MacEwan Glen","Mahogany","Manchester","Maple Ridge","Marlborough Park","Marlborough","Martindale","Mayfair","Mayland Heights","McKenzie Lake","McKenzie Towne","Meadowlark Park","Midnapore","Millrise","Mission","Monterey Park","Montgomery","Mount Pleasant","New Brighton","Nolan Hill","North Glenmore Park","North Haven Upper","North Haven","Oakridge","Ogden","Palliser","Panorama Hills","Parkdale","Parkhill","Parkland","Patterson","Penbrooke Meadows","Pineridge","Pine Creek","Point Mckay","Pump Hill","Queens Park Village","Queensland","Ramsay","Ranchlands","Redstone","Red Carpet","Renfrew","Richmond","Rideau Park","Riverbend","Rocky Ridge","Rosedale","Rosemont","Rosscarrock","Roxboro","Royal Oak","Rundle","Rutland Park","Saddle Ridge","Sage Hill","Sandstone Valley","Scarboro","Scarboro/Sunalta West","Scenic Acres","Seton","Shaganappi","Shawnee Slopes","Shawnessy","Shepard Industrial","Sherwood","Silverado","Silver Springs","Signal Hill","Skyview Ranch","Somerset","South Calgary","Southview","Southwood","Springbank Hill","Spruce Cliff","St. Andrews Heights","Strathcona Park","Sunalta","Sundance","Sunnyside","Taradale","Temple","Thorncliffe","Tuscany","Tuxedo Park","University District","University Heights","Upper Mount Royal","Valley Ridge","Varsity","Vista Heights","Walden","Westgate","West Hillhurst","West Springs","Whitehorn","Wildwood","Willow Park","Windsor Park","Winston Heights/Mountview","Wolf Willow","Woodbine","Woodlands","Yorkville"]
let picks=['Brentwood','Varsity']
C.pick=(i,n)=>{picks[i]=n;render()}

const provinces={10:'Newfoundland and Labrador',11:'Prince Edward Island',12:'Nova Scotia',13:'New Brunswick',24:'Quebec',35:'Ontario',46:'Manitoba',47:'Saskatchewan',48:'Alberta',59:'British Columbia',60:'Yukon',61:'Northwest Territories',62:'Nunavut'}
let province='48',municipal=[],populationYear='',assessed={},assessmentGroup='both',listingStatus=null
const flat=x=>String(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')
const mark=x=>flat(x)
const municipalName=n=>n.replace(/ \([^()]+\), [^,]+$/,'')
const categories={both:'Combined residential',single:'Single residential',condo:'Residential condo'}
const communityNames=()=>[...new Set([...roster.filter(n=>!assessed.rows||!['MacEwan Glen','Red Carpet','Parkhill'].includes(n)),...Object.keys(assessed.rows||{})])].filter(n=>!Object.keys(assessed.rows||{}).some(x=>flat(x)===flat(n)&&x!==n&&!Object.hasOwn(assessed.rows,n))).sort((a,b)=>a.localeCompare(b))
const median=a=>money((a[Math.floor(a.length/2)]+a[Math.floor((a.length-1)/2)])/2)
function compare(){
const names=communityNames()
let values=picks.map(n=>assessed.rows?.[n]?.[assessmentGroup]?.[1])
return `<section><div class="line"><h3>Compare neighbourhoods</h3><select aria-label="Assessment category" onchange="EquityClimbIntel.category(this.value)">${opts(categories,assessmentGroup)}</select></div>
<p>City of Calgary · ${assessed.year||'2026'} median assessed values. These tax assessments cover all budgets. City categories differ from listing types, so the selector above controls both columns.</p>
<div class="compGrid">${picks.map((n,i)=>{
const rec=assessed.rows?.[n]||{}
const rows=C.listings.filter(r=>(flat(r.community)===flat(n)||({'MacEwan':'macewanglen','Parkhill/Stanley Park':'parkhill','Red Carpet/Mountview Mobile Park':'redcarpet'})[n]===flat(r.community))&&r.salePrice>0&&(!b||r.salePrice<=b)&&(C.type==='all'||flat(r.type)===flat(C.type)||flat(r.type)===flat(types[C.type]))).map(r=>r.salePrice).sort((a,b)=>a-b)
const value=values[i]
return `<div class="localCard"><select aria-label="Community ${i+1}" onchange="EquityClimbIntel.pick(${i},this.value)">${names.map(x=>`<option ${x===n?'selected':''}>${safe(x)}</option>`).join('')}</select>
<small>${categories[assessmentGroup]}</small><h2>${value?money(value):'No published median'}</h2>
${value?`<small>${num(rec[assessmentGroup][0])} taxable accounts ${b?' · '+money(Math.abs(value-b))+(value>b?' above budget':' below or at budget'):''}</small>`:`<small>${Object.keys(rec).length?'Choose another assessment category.':'No row in this City report. Check the district table or add your own sales.'}</small>`}
${Object.entries(categories).filter(([k])=>k!==assessmentGroup&&rec[k]).map(([k,t])=>`<div class="line"><span>${t}</span><b>${money(rec[k][1])}</b></div>`).join('')}
${rows.length?`<p>Imported median sale <b>${median(rows)}</b> · ${rows.length} matching records across supplied dates, unverified.</p>`:''}${publicAsks(n,i)}</div>`
}).join('')}</div>
${values.every(Boolean)&&picks[0]!==picks[1]?`<p><strong>${values[0]===values[1]?'Same median':safe(picks[values[0]<values[1]?0:1])+' is '+money(Math.abs(values[1]-values[0]))+' lower'}</strong> · Differences in home size, age and mix can explain the gap.</p>`:''}
<small>${assessed.source?link(assessed.source,'City assessment report'):'Assessment report pending'} · ${btn('Import sold comparables','nav(6)')} for actual sale prices filtered by strategy.</small></section>`
}
C.category=v=>{if(Object.hasOwn(categories,v)){assessmentGroup=v;render()}}
function marketChoices(){
let areas=Object.keys(metros()).filter(n=>n!=='Calgary'&&(n.endsWith(', '+provinces[province])||n.endsWith(', '+provinces[province].replace('Quebec','Québec'))||(n.endsWith('Ontario/Quebec')&&['24','35'].includes(province)&&(!n.includes(' part')||n.includes(provinces[province]+' part')))))
let list=municipal.filter(([id])=>id.startsWith(province)&&id!=='4806016')
return [areas.sort(),list]
}
function cityOptions(search=''){
const [areas,list]=marketChoices(),match=n=>flat(n).includes(flat(search))
let options=(v,n)=>`<option value="${safe(v)}" ${v===city?'selected':''}>${safe(n)}</option>`
return '<option value="" disabled '+(city===''||search?'selected':'')+'>Select city or region</option>'+
(province==='48'&&match('Calgary')?options('Calgary','Calgary · Full analyzer'):'')+
`<optgroup label="Metro indicators">${areas.filter(match).map(x=>options(x,x.split(', ')[0]+(x.includes(' part')?' · '+x.split(', ')[1]:'')+' · Metro')).join('')}</optgroup><optgroup label="Municipal population">${list.filter(x=>match(x[1])).map(([id,n,count])=>options(id,n.replace(/, [^,]+$/,'')+' · '+num(count))).join('')}</optgroup>`
}
C.filterCities=s=>{let list=$('select[aria-label="City"]');list.innerHTML=cityOptions(s);$('.matches').textContent=(list.options.length-1)+' matches'}
C.province=v=>{if(!provinces[v])return;province=v;city=v==='48'?'Calgary':'';page=0;render()}
C.city=v=>{
let place=municipal.find(x=>x[0]===v)
if(!place&&!Object.hasOwn(metros(),v))return
if(v==='Calgary'||v==='4806016'){province='48';v='Calgary'}
else if(place)province=v.slice(0,2)
city=v;page=0;render()
}
const heading=()=>`<div class="line"><div><small>REAL ESTATE · ${city==='Calgary'?latest():'CANADA'}</small><h1>${city==='Calgary'?'Calgary Analyzer':'Canadian markets'}</h1></div>${btn(busy?'Checking…':'↻ Refresh','update(true)','refreshNow')}</div>
<div class="places"><label>Province or territory<select aria-label="Province or territory" onchange="EquityClimbIntel.province(this.value)">${Object.entries(provinces).sort((a,b)=>a[1].localeCompare(b[1])).map(([k,v])=>`<option value="${k}" ${k===province?'selected':''}>${v}</option>`).join('')}</select></label><label>Find a city <span class="matches"></span><input type="search" placeholder="Search ${provinces[province]}" oninput="EquityClimbIntel.filterCities(this.value)"></label><label>City<select aria-label="City" onchange="EquityClimbIntel.city(this.value)">${cityOptions()}</select></label></div><div class="refreshState">${message()}</div>`
function popCard(entry){
if(!entry)return ''
let [id,n,v,p]=entry
return `<section><h3>${safe(municipalName(n))} · Municipal population</h3><h2>${num(v)} residents</h2><p>July 1, ${populationYear}${p?' · '+pct(100*(v/p-1))+' from '+num(p)+' a year earlier':''}. Population growth can support housing demand. Check household formation and construction before inferring a shortage.</p><small>${link('https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1710015501','Statistics Canada · census subdivision '+id)} · 2021 boundaries</small></section>`
}
function metroPage(){
let m=metros()[city],place=municipal.find(x=>x[0]===city)
let match=place?marketChoices()[0].find(x=>mark(x.split(',')[0])===mark(municipalName(place[1]))):null
if(!city)return `<section><h2>${provinces[province]}</h2><p>Choose a city above. ${marketChoices()[1].length} census subdivisions and ${marketChoices()[0].length} metro areas with indicators.</p>${btn('Return to Calgary',"city('Calgary')")}</section>`
if(match)m=metros()[match]
return popCard(place)+`<section><h2>${safe(match|| (place?municipalName(place[1]):city))}</h2><p>Regional comparison only. ${m?'The figures below cover the wider metro area.':'Local labour, construction and sale data are outside this release.'}</p>${Object.entries(m||{}).map(([key,[period,v,p]])=>card(key,{period,value:v,previous:p,...pickSource(key)})).join('')}${btn('Return to Calgary',"city('Calgary')",'primary')}</section>`
}
const askKey='ecCalgaryAsks1'
let asks=[],askError=''
const validLink=url=>typeof url==='string'&&/^https:\/\/[^/\s]+\//i.test(url)&&url.length<=2000
try{asks=JSON.parse(localStorage[askKey]||'[]').filter(x=>validLink(x.url)&&Number.isSafeInteger(x.price)&&x.price>0&&Number.isFinite(x.time)&&Number.isFinite(x.first))}catch{}
function storeAsks(next){
try{localStorage[askKey]=JSON.stringify(next);askError=''}catch{askError='Browser storage unavailable. Changes apply to this session only.'}
asks=next;render()
}
C.dropAsk=index=>storeAsks(asks.filter((_,i)=>i!==index))
C.addAsk=(i,f)=>{
let url
try{
const u=new URL(f.listing.value.trim())
if(u.protocol!=='https:'||u.username||u.password)throw Error()
u.hash='';url=u.href
if(!validLink(url))throw Error()
}catch{f.listing.setCustomValidity('Enter a complete https:// listing link.');f.listing.reportValidity();return}
const price=Number(f.ask.value.replace(/[$,\s]/g,''))
if(!Number.isSafeInteger(price)||price<1||price>1000000000){f.ask.setCustomValidity('Enter a whole dollar amount.');f.ask.reportValidity();return}
const old=asks.find(x=>x.url===url)
storeAsks([{url,price,first:old?.first||price,n:picks[i],time:Date.now()},...asks.filter(x=>x.url!==url)])
}
function publicAsks(n,i){
const direct=['Brentwood','Varsity'].includes(n)
const search='https://www.google.com/search?q='+encodeURIComponent('site:realtor.ca/ab/calgary/ "'+n+'" Calgary homes for sale')
const url=direct?'https://www.realtor.ca/ab/calgary/'+n.toLowerCase()+'/real-estate':search
const rows=asks.filter(x=>x.n===n),recent=rows.filter(x=>Date.now()-x.time<30*86400000)
return `<hr><p>${link(url,direct?'Browse '+safe(n)+' on REALTOR.ca':'Search REALTOR.ca via Google · '+safe(n))}</p>
<strong>My asking prices</strong>
${recent.length?`<p>${median(recent.map(x=>x.price).sort((a,b)=>a-b))} median · ${recent.length} saved in 30 days${b?' · '+recent.filter(x=>x.price<=b).length+' within budget':''}</p>`:''}
<small>Personal sample across property types. Check availability at the source. Save the same URL again to track a price change.</small>
<form onsubmit="event.preventDefault();EquityClimbIntel.addAsk(${i},this)" style="display:grid;gap:8px;margin:12px 0">
<input name="listing" type="url" required maxlength="2000" placeholder="https://… listing link" aria-label="Listing link ${i+1}" oninput="this.setCustomValidity('')">
<input name="ask" required inputmode="numeric" placeholder="Asking price (CAD)" aria-label="Asking price ${i+1}" oninput="this.setCustomValidity('')">
<button>Save asking price</button></form><small>${askError||'Saved on this browser only. No automatic price checks.'}</small>
${rows.map(x=>`<div class="line">${link(safe(x.url),money(x.price))}<small>${safe(new Date(x.time).toLocaleDateString('en-CA'))}${recent.includes(x)?'':' · over 30 days old'}${x.price!==x.first?' · '+pct((x.price/x.first-1)*100)+' since first save':''}${b?' · '+(x.price>b?'over':'within')+' budget':''}</small><button onclick="EquityClimbIntel.dropAsk(${asks.indexOf(x)})">Remove</button></div>`).join('')}`
}

function mls(){
const d=listingStatus?.ddf
return `<section class="mls"><div class="line"><h3>MLS® listings · Calgary</h3><strong>${d?.publicEnabled?'DDF® enabled':d?.credentialsPresent?'Display approval pending':d?'DDF® disconnected':listingStatus?.error?'Status unavailable':'Checking feed status'}</strong></div><p>${d?.publicEnabled?'Participating brokerages only. Open Real Estate to view listings with their attribution.':d?'Live asking prices require an approved REALTOR.ca feed. Imported sales and municipal assessments are shown separately.':'Live listing access has not been confirmed.'}</p>${typeof V.homes==='function'?btn('Open Real Estate',"homesPage()"):''} ${link('https://www.realtor.ca/ab/calgary/real-estate','View Calgary on REALTOR.ca')} · ${link('https://support.crea.ca/DDF/Home/reaw','CREA feed access')}</section>`
}
C.homesPage=()=>go('homes')

function districts(){
let rows=C.data.districts.filter(x=>(!b||x.benchmark<=b)&&(C.type==='all'||C.type===x.type)&&(district==='All'||district===x.district)).sort((x,y)=>[y.monthsSupply-x.monthsSupply,x.benchmark-y.benchmark,x.monthsSupply-y.monthsSupply,y.yoyPct-x.yoyPct][g])
return `<section><div class="line"><h3>District comparisons</h3><select aria-label="District" onchange="EquityClimbIntel.area(this.value)">${opts(Object.fromEntries(['All',...C.data.districts.map(x=>x.district)].map(x=>[x,x])),district)}</select></div><p>${['Most supply first for negotiation','Lowest entry price first. Check rents separately','Least competing supply first','Strongest annual price change first'][g]}. District figures cannot establish a neighbourhood’s value.</p><small>${link(src,'CREB districts')} · November 2026 snapshot</small><div class="ci-tablewrap"><table class="ci-table"><thead><tr><th>District</th><th>Type</th><th>Benchmark</th><th>Annual change</th><th>Months of supply</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${x.district}</td><td>${types[x.type]}</td><td>${money(x.benchmark)}</td><td>${pct(x.yoyPct)}</td><td>${x.monthsSupply}</td></tr>`).join('')}</tbody></table></div>${rows.length?'':'No matching benchmarks. Adjust the budget or type.'}</section>`
}
C.area=v=>{district=v;render()}


function rental(){return `<section><h3>Calgary metro · Purpose-built rentals</h3><p>In 2026, 6.6% of units were vacant versus 2.7% in 2022. More vacant homes can mean longer searches for tenants. Two-bedroom rent averaged $1,913 per month, down 1.6%. New tenants paid $1,886 on average in turnover units. Check local leases before applying either figure.</p><small>${link(C.data.economy.purposeBuiltRentalSource,'CMHC 2026 survey')} · Verified Jan 1, 2027 · Publication date unavailable</small><p>${focus[g]}</p>${btn('Test these rental assumptions','testRent()')}</section>${C.renderInvestment()}`}
C.testRent=()=>{C.rent=1886;C.vacancy=6.6;C.price=b||series().at(-1).v[4];render()}
function economic(){
let e=C.data.economy
return `<section><h3>Financing and demand</h3><p>${focus[g]}</p>${[
['Policy rate',e.bankOfCanadaPolicyRatePct+'% · '+e.policyRateEffective,'The overnight target can affect variable borrowing costs. Get a separate lender quote.',e.rateSource,'Bank of Canada'],
['Mortgage rates','Unavailable','Higher borrowing rates increase payments for the same loan. Test your quote in Rental Intelligence.','https://www.bankofcanada.ca/rates/banking-and-financial-statistics/posted-interest-rates-offered-by-chartered-banks/','Bank of Canada'],
['Population growth',e.populationGrowthForecastPct[2027]+'% · 2027 forecast','Annual change in residents. More residents may need more homes, depending on household size.',e.populationSource,'City of Calgary'],
['Unemployment','Unavailable','Share of the labour force looking for work without a job. An increase can weaken buying and rental demand.','https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410038001','Statistics Canada'],
['Housing starts','Unavailable','Units beginning construction. More starts may bring future competition. Check completion dates.','https://www.cmhc-schl.gc.ca/professionals/housing-markets-data-and-research/housing-data/data-tables/housing-market-data/housing-starts-all-areas','CMHC']
].map(([name,v,def,url,s])=>`<details open><summary>${name}<b>${v}</b></summary><p>${def}</p><small>${link(url,s)} · Research snapshot ${C.data.asOf} · Prior comparison and other dates unavailable</small></details>`).join('')}</section>`}
function outlook(){return `<section><h3>Next 6–12 months · Conditional scenarios</h3><p>${focus[g]} These scenarios carry no assigned odds.</p>${[['Bullish','If mortgage rates fall and sales grow faster than listings, prices could rise. Watch for falling months of supply.'],['Base case','If rates hold steady and listings keep pace with demand, price moves may stay modest. Compare the same month last year.'],['Bearish','If unemployment climbs and inventory builds, sellers may cut prices. Watch for longer selling times and rent incentives.']].map(([n,t])=>`<h4>${n}</h4><p>${t}</p>`).join('')}</section><details><summary>Original forecast assumptions and risk monitor</summary>${C.renderForecast()+C.renderRisks()}</details>`}
function sources(){return `<section><h3>How to read the signals</h3>${foot()}<p>EquityClimb uses less than 3 months of supply for sellers, 3 through 5 for balance and over 5 for buyers. These are working thresholds. Annual supply increases favour buyers. Demand weakens when supply rises and sales per new listing fall, and strengthens when both reverse. Diverging directions are mixed. Uncertainty compares those signals and short versus annual price direction.</p><p>Monthly figures for January 2025 through ${latest()} use CREB’s revised tables. Earlier periods use archived transcriptions. The original archive and backtests retain the earlier vintage. Reports older than 75 days from month start are flagged. Official tables are checked twice daily at 13:27 and 22:27 UTC. Refresh reads the published releases and news, and checks rates directly. The original district matrix, survey and backtest are dated snapshots. Missing release dates remain unavailable.</p>${btn('Refresh','retry()')}</section>${C.renderSources()}`}

let feeds={},rates={},news=[],checked=0,busy=false,notice='',city='Calgary',saved=false
const safe=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const dateAt=i=>new Date(Date.UTC(2025,i,1)).toISOString().slice(0,7)
const latest=()=>dateAt(verified.all.length-1)
const pub=()=>feeds.housing?.source||src
function ingest(d){
let a=d.housing,year=Number(a.period.slice(0,4)),start=(year-2026)*12
if(!/^20\d\d-(0[1-9]|1[012])$/.test(a.period)||a.period<latest()||start>verified.all.length||!/^https:\/\/www\.creb\.com\/Housing_Statistics\/documents\/\w+\.pdf$/.test(a.source))throw Error('Invalid vintage')
for(let t of Object.keys(types)){
let arr=a.rows[t]
if(arr.length!==12+Number(a.period.slice(5))||arr.some(x=>x.length!==5||!x.every(n=>Number.isFinite(n)&&n>0)))throw Error('Incomplete market history')
}
for(let t of Object.keys(types))verified[t]=verified[t].slice(0,start).concat(a.rows[t])
feeds=d
for(let [name,parts] of Object.entries({net:['inflow','outflow'],international:['immigrants','temporary','emigration']})){
let list=parts.map(k=>d[k])
if(list.every(x=>x&&x.period===list[0].period)){
const sum=k=>list.slice(0,-1).reduce((s,x)=>s+x[k],0)-list.at(-1)[k]
feeds[name]={...list[0],value:sum('value'),previous:sum('previous')}
}}
}
async function fetchJSON(path){
let res=await fetch(path,{cache:'no-store',signal:AbortSignal.timeout(12000)})
if(!res.ok)throw Error('Feed unavailable')
return res.json()
}
function message(){return `<span role="status">${busy?'Checking releases, interest rates and news…':safe(notice||'Checking for updates…')}</span>`}
function paint(){
let el=$('.refreshState');if(el)el.innerHTML=message()
let button=$('.refreshNow');if(button){button.disabled=busy;button.textContent=busy?'Checking…':'↻ Refresh'}
}
C.update=async(manual=false)=>{
if(busy)return
busy=true;paint()
const fingerprint=()=>JSON.stringify([feeds,rates.policy?.value,rates.fiveYearPosted?.value,news.map(x=>x.title)]);const before=fingerprint()
let local=Promise.allSettled([
fetchJSON('/data/canada-places.json').then(x=>{if(!x.places?.length)throw Error();municipal=x.places.slice().sort((a,b)=>a[1].localeCompare(b[1]));populationYear=x.year}),
fetchJSON('/data/calgary-assessed.json').then(x=>{if(!x.rows?.Brentwood)throw Error();assessed=x}),
fetchJSON('/api/homes?mode=status').then(x=>{listingStatus=x})
])
let release=fetchJSON('/data/calgary-updates.json')
let results=await Promise.allSettled([
release.then(ingest),
fetchJSON('/api/boc').then(r=>{if(!Number.isFinite(r.policy?.value)&&!Number.isFinite(r.fiveYearPosted?.value))throw Error();rates=r}),
release.then(d=>{let entries=(d.news?.items||[]).filter(x=>/^https:\/\//.test(x.link)&&/calgary|airdrie|cochrane|okotoks|chestermere/i.test(x.title+' '+x.description)&&Date.parse(x.date)>Date.now()-30*86400000&&Date.parse(x.date)<=Date.now()).filter((n,i,a)=>a.findIndex(x=>x.title.split(' - ')[0]===n.title.split(' - ')[0])===i).slice(0,4);news=entries;if(!entries.length)throw Error()})
])
let localResult=await local;checked=Date.now();busy=false
let failed=['official releases','rates','local news'].filter((_,i)=>results[i].status==='rejected')
let changed=before!==fingerprint()
notice='Checked '+new Date().toLocaleTimeString('en-CA')+' · '+(failed.length===3?'No feeds reached':changed?'Data loaded':'No new observations')+(failed.length?' · Unavailable or retained from last check: '+failed.join(', '):' · Housing, rates & news loaded')
if(localResult.slice(0,2).some(x=>x.status==='rejected'))notice+=' · Location data may be incomplete'
if(localResult[2].status==='rejected')listingStatus={error:true}
paint()
if($('.title')&&!$('dialog[open]')&&!document.activeElement?.matches('input,textarea'))render()
else if($('.title')){let el=$('.refreshState');if(el)el.innerHTML+=btn('Show latest','nav('+page+')')}
}
function auto(){if($('.title')&&Date.now()-checked>30*60000&&!document.hidden)C.update()}
setInterval(auto,60000);document.addEventListener('visibilitychange',auto)
const metroSources=['metros14100459','metros34100154','metros34100149']
function metros(){
let result={Calgary:{}}
for(let k of metroSources)for(let [name,values] of Object.entries(feeds[k]?.cities||{})){
let key=name.startsWith('Calgary,')?'Calgary':name
result[key]={...result[key],...values}
}
return result
}
function pickSource(key){let r=feeds[metroSources[['absorbed','unabsorbed'].includes(key)?2:+['starts','completions'].includes(key)]];return {source:r.source,updated:r.updated}}


const labels={
jobless:['Unemployment rate','Share of the labour force without work and seeking a job. A rise can weaken purchasing power.'],
employment:['Employment rate','Share of residents aged 15+ working. Rising employment can support household demand.'],
unabsorbed:['Completed homes still available','Completed new homes still unabsorbed at month end. More unsold units can give buyers room to negotiate with builders.'],
absorbed:['New homes taken up','Completed homes absorbed during the month, including earlier presales counted at completion. Compare with remaining stock before judging demand.'],
starts:['Housing starts','Homes entering construction. A larger pipeline may mean more future competition.'],
completions:['Completions','Homes finished this month. Some were already sold or leased.'],
population:['Population','Residents at quarter start. People and households grow at different rates.'],
net:['Net interprovincial migration','Arrivals from other provinces and territories less departures. A positive balance adds potential households.'],
inflow:['Moved into Alberta','People arriving from elsewhere in Canada.'],
outflow:['Left Alberta','People moving to another province or territory.'],
immigrants:['Immigrants','New permanent residents. Some already lived in Alberta.'],
temporary:['Net non-permanent residents','Change in temporary resident numbers. A decline can soften rental demand.'],
emigration:['Net emigration','Emigrants less returning emigrants.'],
international:['Net international migration','Immigrants plus net non-permanent residents less net emigration.']}
function card(key,v=feeds[key]){
let [title,explain]=labels[key],lab=['jobless','employment'].includes(key),quarter=!lab&&!['population','starts','completions','unabsorbed','absorbed'].includes(key)
if(!v)return `<p>${title} · Unavailable</p>`
let period=quarter?v.period.slice(0,4)+' Q'+Math.ceil(+v.period.slice(5,7)/3):v.period,unit=lab?'%':''
return `<details><summary>${title}<b>${num(v.value)}${unit}</b></summary><p>${explain} A year earlier, ${num(v.previous)}${unit}. Change ${num(v.value-v.previous)}${lab?' percentage points':''}.</p><small>${link(v.source,'Statistics Canada')} · ${safe(period)} · Updated ${safe(v.updated)} · ${lab?'Seasonally adjusted 3-month average':quarter?'Quarterly estimate':key==='population'?'Estimate':'CMHC monthly units'}</small></details>`
}
function ratesHTML(){
return ['policy','fiveYearPosted','bond5'].map((t,i)=>{
let x=rates[t],name=['Policy rate','5-year posted mortgage rate','5-year Canada bond yield'][i]
return `<details><summary>${name}<b>${Number.isFinite(x?.value)?num(x.value)+'%':'Unavailable'}</b></summary><p>${['Influences variable borrowing costs.','A posted benchmark. Your negotiated payment can differ.','A funding reference for fixed rates. Lender spreads can change.'][i]} ${Number.isFinite(x?.change)?'Last reported move '+num(x.change)+' percentage points.':''}</p><small>${link('https://www.bankofcanada.ca/rates/','Bank of Canada')} · ${safe(x?.date||'Date unavailable')}</small></details>`
}).join('')
}
function headlines(){
return `<h3>Calgary area news</h3><small>Headlines checked twice daily · Context only. Confirm changes with official releases.</small>${news.length?news.map(n=>`<p>${link(safe(n.link),safe(n.title))}<small>${safe(n.source)} · ${new Date(n.date).toLocaleDateString('en-CA')}</small></p>`).join(''):'<p>No recent local coverage returned.</p>'}`
}
function wider(){
return `<div class="pair"><section><h3>Calgary metro</h3>${['jobless','employment','starts','completions','unabsorbed','absorbed'].map(k=>card(k)).join('')}<h3>Canadian financing</h3>${ratesHTML()}</section><section><h3>Alberta population & migration</h3><small>Provincial context. Flows are components of population growth, so they are never counted twice.</small>${['population','net','inflow','outflow','international','immigrants','temporary','emigration'].map(k=>card(k)).join('')}</section></div><section>${headlines()}</section>`
}
function context(){
let {net,international,jobless,completions}=feeds
let info=[]
if(net&&international&&net.period===international.period){
let total=net.value+international.value,prev=net.previous+international.previous
info.push(`Alberta ${net.period.slice(0,4)} Q${Math.ceil(+net.period.slice(5,7)/3)} · Net moves from other provinces and territories (${num(net.value)}) plus international migration (${num(international.value)}) totalled ${num(total)}, versus ${num(prev)} a year earlier. ${total<prev?'Migration provided less support for housing demand.':'Migration support held up.'} Calgary’s share is unknown.`)}
if(jobless)info.push(`Calgary metro unemployment ${jobless.value<jobless.previous?'fell':jobless.value>jobless.previous?'rose':'held steady'} from ${num(jobless.previous)}% to ${num(jobless.value)}% year over year (${jobless.period}). ${jobless.value<jobless.previous?'That may support purchasing power.':'Watch income and financing risk.'}`)
if(completions)info.push(`${num(completions.value)} homes finished in ${completions.period} (${pct(100*(completions.value/completions.previous-1))} annually). ${completions.value>completions.previous?'Check nearby new-build incentives.':'Check whether resale inventory offsets the slower pipeline.'}`)
return `<section><div class="line"><h3>What else is moving demand?</h3>${btn('Explore factors & news','nav(4)')}</div>${info.map(x=>`<p>${x}</p>`).join('')||'<p>Regional indicators unavailable.</p>'}${news.length?link(safe(news[0].link),safe(news[0].title)):''}<small>Statistics Canada · ${news.length?'News is context only · ':''}Market balance measures resale supply. These factors qualify the outlook.</small></section>`
}
function personal(){
let a=series().at(-1).v,price=b||a[4],fit=C.data.districts.filter(x=>(C.type==='all'||x.type===C.type)&&(!b||x.benchmark<=b)&&(district==='All'||district===x.district))
let rate=rates.fiveYearPosted?.value,monthly=p=>{let r=(1+p/200)**(1/6)-1;return money(.8*price*r/(1-(1+r)**-300))}
let payments=Number.isFinite(rate)&&rate>0?`${monthly(rate)}/mo at ${num(rate)}% posted, ${monthly(rate+1)}/mo at one point higher. 20% down, 25 years, principal and interest only. Bank of Canada · ${safe(rates.fiveYearPosted.date)}.`:'Posted rate unavailable. Verify a lender quote.'
let decision=[payments,`At ${money(price)}, every $100/month of rent changes annual gross yield by ${num(120000/price)} percentage points. ${payments}`,`Comparable homes took ${a[3]} days on average to sell. Budget for carrying costs if yours takes longer.`,`Over ${h} months, the benchmark moved ${pct(100*(a[4]/series().at(-1-h).v[4]-1))}. Watch whether supply moves with it.`][g]
return `<div class="advice"><strong>${saved&&!warning?'Strategy saved · ':''}${goals[g]} · ${types[C.type]} · ${h} months</strong><p>${b?money(b)+' limit · '+money(Math.abs(a[4]-b))+(a[4]>b?' above budget':' under or at budget'):'Using the '+money(price)+' benchmark'} · ${fit.length} matching district/type benchmarks (${C.data.lastOfficialMonth})</p><p>${decision}</p>${btn('Compare districts','nav(2)')} ${g===1?btn('Model this price','model()'):btn('Decision Centre','nav(6)')}</div>`
}
C.model=()=>{C.price=b||series().at(-1).v[4];C.nav(3)}


C.retry=()=>{if(C.error||!C.data){C.error='';C.refresh()}C.update(true)}
k=[5,4,3,4][g];size=h+1

function body(){
if(C.error||!C.data)return `<section>${C.error?'Market files could not be validated. '+btn('Retry','retry()'):'Loading Calgary data…'}</section>`

return [()=>diagnosis()+`<div class="pair">${graph()+scores()}</div>`+context(),trends,()=>compare()+`<section><h3>New homes · Calgary metro</h3><p>CMHC monthly totals across surveyed home types. These figures exclude resales. Open each measure for dates and annual changes.</p>${card('unabsorbed')}${card('absorbed')}</section>`+mls()+districts()+`<details><summary>Neighbourhood research watchlists</summary>${C.renderWatchlist()}</details>`+(document.querySelector('#view')?C.renderCommunities().split('<div class="ci-panel"><strong>District')[0]:''),rental,()=>wider()+popCard(municipal.find(x=>x[0]==='4806016')),()=>context()+outlook(),()=>diagnosis()+context()+mls()+districts()+C.renderScanner(),sources][page]()
}
V.intelligence=()=>{
setTimeout(()=>{if(!$('.title'))return;if(!C.data&&!C.error&&!C.loading)C.refresh();else if($('.plot'))C.plot();else if($('#ci-map'))C.loadGeo();auto()},0)
if(city!=='Calgary')return `<div class="ci-root mi"><div class="title">${heading()}</div>${metroPage()}</div>`
return `<div class="ci-root mi"><div class="title">${heading()}</div><div class="line"><div class="tools"><select aria-label="Property type" onchange="EquityClimbIntel.kind(this.value)">${opts(types,C.type)}</select>${btn('My Market Strategy','strategy()','primary')}</div></div>${editor()}<small>${goals[g]} · ${h} months · ${b?money(b):'No budget limit'} ${warning}</small><div class="menu">${tabs.map((t,i)=>btn(t,`nav(${i})`,i===page?'chosen':'')).join('')}</div>${C.data&&[0,6].includes(page)?personal():''}${body()}<small>EquityClimb · Calgary research · CAD · ${btn('Sources & methodology','nav(7)')}</small></div>`
}
C.kind=t=>{C.type=t;end=0;saved=false;render()}
window.addEventListener('resize',()=>{if($('.plot'))C.plot()})

})();


