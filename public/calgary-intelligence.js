/* EquityClimb — Calgary Real Estate Intelligence (2027).
 * All numbers carry provenance. District HPI never masquerades as community HPI.
 * No licensed MLS data is scraped or exposed. User CSV stays in this browser.
 */
(() => {
 'use strict';
 if (window.EquityClimbIntel || typeof V === 'undefined' || typeof NAV === 'undefined') return;
 const C = {
   data:null,history:null,loading:false,error:'',tab:'overview',district:'All',type:'all',
   objective:'appreciation',minPrice:300000,maxPrice:700000,range:36,offset:0,
   chartKey:'benchmark',selected:null,geo:null,map:null,mapLoading:false,
   listings:[],price:600000,rent:2700,down:20,rate:4.25,condo:0,
   vacancy:5,maintenance:1,management:8,insurance:140,tax:0.665,mode:'base'
 };
 const escs=x=>String(x==null?'':x).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
 const money=x=>Number.isFinite(+x)?new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD',maximumFractionDigits:0}).format(+x):'Not available';
 const percent=(x,dp=1)=>Number.isFinite(+x)?((+x>0?'+':'')+(+x).toFixed(dp)+'%'):'Not available';
 const sourcesLink=(url,label)=>'<a href="'+escs(url)+'" target="_blank" rel="noopener noreferrer">'+escs(label)+'</a>';
 const SRC={
   creb:'https://www.creb.com/Housing_Statistics/documents/11_2026_Calgary_Monthly_Stats_Package.pdf',
   city:'https://data.calgary.ca/Base-Maps/Community-Boundaries/ab7m-fwn6',
   rental:'https://www.cmhc-schl.gc.ca/professionals/housing-markets-data-and-research/market-reports/rental-market-reports-major-centres',
   boc:'https://www.bankofcanada.ca/2026/12/fad-press-release-2026-12-09/',
   official:'https://www.creb.com/Housing_Statistics/'
 };
 const segmentType={all:'Total residential',detached:'Detached',semi:'Semi-detached',row:'Row / townhome',apartment:'Apartment condo'};
 const districtNames=['All','City Centre','North','Northwest','Northeast','West','South','Southeast','East'];
 const watch=[
   ['Brentwood','Established NW; schools and university access','Detached / semi'],
   ['Varsity','Hospital and university access; mature land','Detached / semi'],
   ['Dalhousie','CTrain and established amenities','Detached / semi'],
   ['Silver Springs','Limited greenfield competition','Detached'],
   ['Charleswood','Mature land and established school access','Detached'],
   ['Collingwood','Employment accessibility; established housing','Detached'],
   ['Edgemont','Family-oriented existing supply','Detached'],
   ['Tuscany','Existing family demand; transit accessibility','Detached'],
   ['Glenbrook','Inner-west accessibility; mixed price points','Semi / detached'],
   ['Glamorgan','Established west residential stock','Detached / row'],
   ['Spruce Cliff','Employment access; distinguish condo exposure','Detached / semi'],
   ['Wildwood','Mature land near parks and downtown','Detached'],
   ['Altadore','Scarce inner-city land, high entry price','Detached / semi'],
   ['Hillhurst','Walkability; density/property-type caveat','Detached / semi'],
   ['Renfrew','Infill and central accessibility','Semi / detached'],
   ['Killarney/Glengarry','Infill and transit; evaluate builder supply','Semi / detached'],
   ['Bridgeland/Riverside','Walkability; watch apartment pipeline','Detached / semi'],
   ['Acadia','Established southern demand','Detached'],
   ['Haysboro','LRT/established land; check traffic and flooding','Detached / semi'],
   ['Lake Bonavista','Lake amenity and established detached stock','Detached']
 ];
 const exposed=[
   ['Skyview Ranch','Apartment / row'],['Cityscape','Apartment / row'],['Cornerstone','Newer attached'],
   ['Redstone','Newer attached'],['Saddle Ridge','Apartment / row'],['Livingston','Newer attached'],
   ['Carrington','Newer attached'],['Sage Hill','Apartment / row'],['Seton','Apartment / row'],
   ['Copperfield','Row / apartment'],['New Brighton','Row / apartment'],['Auburn Bay','Newer attached'],
   ['Mahogany','Newer attached'],['Cranston','Row / apartment'],['Walden','Newer attached'],
   ['Legacy','Newer attached'],['Dover','Apartment'],['Forest Lawn','Apartment / row'],
   ['Penbrooke Meadows','Apartment / row'],['East and Northeast districts','Apartments, especially new-build competition']
 ];
 window.EquityClimbIntel=C;
 C.setTab=x=>{C.tab=x;render()};
 C.setFilter=(name,value)=>{if(name==='range'||name==='offset'){C[name]=+value}else C[name]=value;render()};
 C.refresh=async()=>{
   C.loading=true;C.error='';
   try {
     const [h,d]=await Promise.all([
       fetch('/data/calgary-monthly-2016-2026.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Historical file unavailable');return r.json()}),
       fetch('/data/calgary-market-snapshot.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('CREB baseline unavailable');return r.json()})
     ]);
     if(!Array.isArray(h.history)||h.history.length<110||!d.city||d.lastOfficialMonth!==h.metadata.dataThrough) throw Error('Research data failed cross-source validation');
     C.history=h;C.data=d;
     try {
       const key='ec-ci-forecast-archive-v1';
       const archived=JSON.parse(localStorage.getItem(key)||'[]');
       if(!archived.some(x=>x.period===d.lastOfficialMonth)) {
         archived.push({period:d.lastOfficialMonth, savedAt:new Date().toISOString(), base2027Pct:d.scenarios.find(x=>x.id==='base').priceChange2027Pct, startingBenchmark:d.city.benchmark, source:d.city.source});
         localStorage.setItem(key,JSON.stringify(archived.slice(-60)));
       }
     } catch(_) {}
   } catch(e){C.error=e.message||'Research file unavailable'}
   C.loading=false;if(typeof cur!=='undefined'&&cur==='intelligence')render();
 };
 C.selectedMetric=()=>{
   if(!C.data)return null;
   const d=C.data;
   if(C.district==='All')return C.type==='all'?d.city:d.propertyTypes.find(t=>t.type===C.type)||null;
   if(C.type==='all')return null; // No official CREB district-wide comparable total benchmark in our matrix.
   return d.districts.find(x=>x.district===C.district&&x.type===C.type)||null;
 };
 C.partialScore=(a)=>{
   if(!a)return null;
   const clamp=(v,lo,hi)=>Math.max(0,Math.min(100,100*(v-lo)/(hi-lo)));
   const growth=clamp(a.yoyPct,-12,6),supply=100-clamp(a.monthsSupply,1,10),
     affordability=100-clamp(a.benchmark,200000,1200000);
   const liquidity=supply,downside=0.65*supply+0.35*growth;
   return {subtotal:Math.round((20*growth+15*supply+15*affordability+10*liquidity+10*downside)/100),
     coverage:70,components:{'Observed appreciation':Math.round(growth),'Supply and demand':Math.round(supply),
       'Affordability (city-relative)':Math.round(affordability),'Liquidity proxy':Math.round(liquidity),
       'Downside exposure proxy':Math.round(downside)}};
 };
 C.renderOverview=()=>{
   const d=C.data,sel=C.selectedMetric(),bt=C.history.backtest.errors;
   return '<div class="ci-top-grid">'
     +'<section class="ci-panel ci-graph"><div class="ci-panel-head"><div><strong>10-year housing price history</strong><small>Verified monthly benchmark · 120 observations · Dec 2016–Nov 2026</small></div><button class="ci-small-btn" onclick="EquityClimbIntel.expand()">⤢ Expand</button></div>'
     +C.chartControls()+'<div class="ci-chart" id="ci-chart" role="img" aria-label="Interactive monthly Calgary residential benchmark price chart"></div>'
     +'<div id="ci-chart-tip" class="ci-chart-tip" aria-live="polite">Move over the chart to inspect dates and prices. Mouse wheel zooms; range buttons change history.</div>'
     +'<div class="ci-footnote">Source: '+sourcesLink(SRC.official,'CREB housing statistics')+'; secondary transcription audited against official November 2026 package. Prior publications may differ after benchmark revisions.</div></section>'
     +'<section class="ci-panel ci-insight"><strong>Market diagnosis</strong><div class="ci-diagnosis"><b>Segmented slowdown</b><span>Not a uniform city-wide crash</span></div>'
     +'<div class="ci-indicator"><span>Selected segment</span><b>'+escs(C.district+' · '+segmentType[C.type])+'</b></div>'
     +'<div class="ci-indicator"><span>Benchmark</span><b>'+money(sel?.benchmark)+'</b></div>'
     +'<div class="ci-indicator"><span>Months of supply</span><b>'+(Number.isFinite(sel?.monthsSupply)?sel.monthsSupply.toFixed(2):'Not available')+'</b></div>'
     +'<div class="ci-indicator"><span>Year-on-year benchmark</span><b class="'+(sel?.yoyPct<0?'ci-negative':'')+'">'+(sel?.yoyPct==null?'Not available':percent(sel.yoyPct,2))+'</b></div>'
     +'<div class="ci-box-neutral">District values are not individual-community valuations. In the City Centre and other mixed districts, apartment and detached markets behave differently.</div>'
     +'<div class="ci-panel-sub">2027 judgement-based base case: <b>-1% city-wide</b> (plausible -3% to +2%). Best relative resilience: established detached and selected semis; highest pressure: investor apartments and homogeneous row supply.</div></section></div>'
     +'<div class="ci-tiles"><div class="ci-tile"><small>Backtest · expanding regression</small><b>'+bt.regression.mapePct.toFixed(2)+'%</b><span>Monthly MAPE, 70 out-of-sample forecasts</span></div>'
     +'<div class="ci-tile"><small>Backtest · carry forward</small><b>'+bt.carryForward.mapePct.toFixed(2)+'%</b><span>Benchmark comparator</span></div>'
     +'<div class="ci-tile"><small>CMHC purpose-built vacancy</small><b>6.6%</b><span>2026 survey; not community vacancy</span></div>'
     +'<div class="ci-tile"><small>Correction risk through 2028</small><b>20–25%</b><span>Judgement, ≥10% city peak-to-trough</span></div></div>'
     +'<div class="ci-panelsplit"><section class="ci-panel"><strong>Supply is not demand</strong><p>More listings do not automatically imply falling prices. Check whether inventory rose because new supply arrived or because sales fell. Track sales-to-new-listings ratio, months of inventory and rent incentives together.</p><div class="ci-meter"><span>November sales</span><b>'+d.city.sales.toLocaleString()+'</b></div><div class="ci-meter"><span>New listings</span><b>'+d.city.newListings.toLocaleString()+'</b></div><div class="ci-meter"><span>Sales / new listings</span><b>'+d.city.salesNewListingsPct.toFixed(1)+'%</b></div><div class="ci-meter"><span>Active inventory</span><b>'+d.city.active.toLocaleString()+'</b></div></section>'
     +'<section class="ci-panel"><strong>Forecast scenarios</strong>'+C.renderScenarioBars()+'<div class="ci-footnote">Scenario probabilities are subjective, not backtest-calibrated. No individual-community point estimate is asserted.</div></section></div>';
 };
 C.chartControls=()=>'<div class="ci-chart-controls"><div class="ci-toggle">'+[12,36,60,120].map(n=>'<button class="'+(C.range===n?'active':'')+'" onclick="EquityClimbIntel.setFilter(\'range\','+n+')">'+(n===120?'10Y':n/12+'Y')+'</button>').join('')+'</div><select aria-label="Chart series" onchange="EquityClimbIntel.setFilter(\'chartKey\',this.value)">'+Object.entries({benchmark:'All residential',detached:'Detached',semi:'Semi-detached',row:'Row houses',apartment:'Apartment condos'}).map(([k,v])=>'<option value="'+k+'" '+(C.chartKey===k?'selected':'')+'>'+v+'</option>').join('')+'</select><div class="ci-toggle"><button onclick="EquityClimbIntel.pan(-6)">◀</button><button onclick="EquityClimbIntel.pan(6)">▶</button></div></div>';
 C.pan=n=>{C.offset=Math.max(0,Math.min(120-C.range,C.offset+n));C.drawChart()};
 C.wheel=e=>{e.preventDefault();const opts=[12,36,60,120];let k=opts.indexOf(C.range);C.range=opts[Math.max(0,Math.min(3,k+(e.deltaY>0?1:-1)))];C.offset=Math.min(C.offset,120-C.range);C.drawChart()};
 C.drawChart=()=>{
   const el=document.getElementById('ci-chart');if(!el||!C.history)return;
   const rows=C.history.history, end=rows.length-C.offset,sub=rows.slice(Math.max(0,end-C.range),end);
   if(sub.length<2)return;
   const ys=sub.map(x=>x[C.chartKey]).filter(Number.isFinite),lo=Math.floor(Math.min(...ys)/10000)*10000-5000,hi=Math.ceil(Math.max(...ys)/10000)*10000+5000,range=hi-lo||1;
   const w=960,h=320,pL=75,pR=20,pT=16,pB=42;
   const x=i=>pL+(w-pL-pR)*i/(sub.length-1),y=v=>pT+(h-pT-pB)*(hi-v)/range;
   const line=sub.map((r,i)=>(i?'L':'M')+x(i).toFixed(2)+' '+y(r[C.chartKey]).toFixed(2)).join(' ');
   const grid=[0,1,2,3,4].map(i=>{const yy=pT+i*(h-pT-pB)/4;return '<line x1="'+pL+'" y1="'+yy+'" x2="'+(w-pR)+'" y2="'+yy+'" stroke="currentColor" opacity=".1"/><text x="2" y="'+(yy+5)+'" fill="currentColor" opacity=".65" font-size="13">'+money(hi-i*range/4)+'</text>'}).join('');
   const mark=[0,Math.floor((sub.length-1)/3),Math.floor(2*(sub.length-1)/3),sub.length-1].map(i=>'<text x="'+x(i)+'" y="'+(h-9)+'" text-anchor="middle" fill="currentColor" opacity=".65" font-size="13">'+sub[i].date+'</text>').join('');
   el.innerHTML='<svg viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" role="presentation">'+grid+'<path d="'+line+'" fill="none" stroke="#ad8547" stroke-width="3.5" vector-effect="non-scaling-stroke"/>'+mark+'<line id="ci-pointer" x1="0" x2="0" y1="'+pT+'" y2="'+(h-pB)+'" stroke="#547ea8" stroke-dasharray="5 4" visibility="hidden"/></svg>';
   el.onwheel=C.wheel;
   el.onpointermove=e=>{
     const box=el.getBoundingClientRect(),ratio=(e.clientX-box.left)/box.width,idx=Math.max(0,Math.min(sub.length-1,Math.round((ratio*w-pL)/(w-pL-pR)*(sub.length-1))));
     const point=sub[idx],tip=document.getElementById('ci-chart-tip');
     if(tip)tip.textContent=point.date+' · '+money(point[C.chartKey])+' · Sales '+point.sales.toLocaleString()+' · Inventory '+point.inventory.toLocaleString()+' · '+point.monthsSupply.toFixed(2)+' months supply';
     const ptr=el.querySelector('#ci-pointer');if(ptr){ptr.setAttribute('x1',x(idx));ptr.setAttribute('x2',x(idx));ptr.setAttribute('visibility','visible')}
   };
   el.onpointerleave=()=>{const ptr=el.querySelector('#ci-pointer');if(ptr)ptr.setAttribute('visibility','hidden')};
 };
 C.expand=()=>{
   const chart=document.querySelector('.ci-graph');if(!chart)return;
   if(document.fullscreenElement){document.exitFullscreen().catch(()=>{});return;}
   if(chart.requestFullscreen){chart.requestFullscreen().then(()=>C.drawChart()).catch(()=>{chart.classList.toggle('ci-expanded');C.drawChart()})}
   else {chart.classList.toggle('ci-expanded');C.drawChart()}
 };
 C.renderScenarioBars=()=>{
   const d=C.data;
   return '<div class="ci-scenarios">'+d.scenarios.slice().reverse().map(s=>{
     const size=Math.min(100,15+Math.abs(s.priceChange2027Pct)*10);
     return '<div class="ci-scenario"><div><b>'+escs(s.id[0].toUpperCase()+s.id.slice(1))+'</b><small>'+s.probabilityPct+'% subjective probability</small></div><div class="ci-scenario-line"><i style="width:'+size+'%;background:'+(s.id==='bear'?'#bd615d':s.id==='bull'?'#4c9881':'#b8945e')+'"></i></div><b>'+percent(s.priceChange2027Pct,0)+' in 2027</b></div>';
   }).join('')+'</div>';
 };
 C.renderCommunities=()=>{
   const names=C.geo?.features||[];
   const filtered=names.filter(f=>(!C.selected||String(f.properties.name).toLowerCase().includes(C.selected.toLowerCase())));
   const metrics=C.data.districts.filter(x=>(C.district==='All'||x.district===C.district)&&(C.type==='all'||x.type===C.type)&&x.benchmark>=C.minPrice&&x.benchmark<=C.maxPrice);
   const scores=metrics.map(a=>({a,s:C.partialScore(a)})).sort((a,b)=>b.s.subtotal-a.s.subtotal);
   return '<div class="ci-panel"><div class="ci-panel-head"><div><strong>All recognized communities · mapped boundaries</strong><small>City open boundaries (current when fetched), not a licensed MLS dataset</small></div><button class="ci-small-btn" onclick="EquityClimbIntel.loadGeo(true)">Refresh City boundaries</button></div>'
     +'<div class="ci-filter-line"><label>Find a community<input placeholder="Type a community name" value="'+escs(C.selected||'')+'" oninput="EquityClimbIntel.communitySearch(this.value)"></label><span class="ci-muted" id="ci-geometry-count">'+(C.geo?C.geo.features.length+' named geographic polygons loaded':'City boundary data has not been loaded')+'</span></div>'
     +'<div class="ci-map" id="ci-map"><p>Loading official community boundaries…</p></div>'
     +'<p class="ci-footnote">Boundaries are geographical only. The map does <b>not</b> colour communities by invented appreciation, yields, inventory or full 100-point scores. City sector definitions may differ from CREB districts. '+sourcesLink(SRC.city,'Official source / licence')+'.</p>'
     +'<div class="ci-search-list" id="ci-community-list">'+(names.length?filtered.slice(0,120).map(f=>'<button onclick="EquityClimbIntel.selectCommunity(decodeURIComponent(\''+encodeURIComponent(String(f.properties.name)).replaceAll("'",'%27')+'\'))">'+escs(f.properties.name)+'</button>').join(''):'A live community roster will appear once the City boundary API responds.')+'</div></div>'
     +'<div class="ci-panel"><strong>District/property type comparisons</strong><p class="ci-muted">Verified November 2026 district benchmarks and months of supply. Proxy score is <b>only out of the 70 available weight-points</b>; employment, infrastructure and true rental yields have not been measured per district and cannot honestly be assigned full 100-point scores.</p>'
     +'<div class="ci-tablewrap"><table class="ci-table"><thead><tr><th>CREB district</th><th>Type</th><th>Benchmark</th><th>YoY</th><th>MoS</th><th>Partial score / 70</th></tr></thead><tbody>'
     +scores.map(o=>'<tr><td>'+escs(o.a.district)+'</td><td>'+segmentType[o.a.type]+'</td><td>'+money(o.a.benchmark)+'</td><td class="'+(o.a.yoyPct<0?'ci-negative':'')+'">'+percent(o.a.yoyPct,2)+'</td><td>'+o.a.monthsSupply.toFixed(2)+'</td><td><b>'+o.s.subtotal+' / 70</b> <span class="ci-muted">proxy</span></td></tr>').join('')+'</tbody></table></div>'
     +'<p class="ci-footnote">Scoring: 20 appreciation (relative YoY), 15 supply/demand (MoS), 15 relative price affordability, 10 liquidity proxied by MoS, 10 downside risk proxied by MoS and YoY. Missing 30 points: employment/resilience 10, infrastructure 10, rental yield 10. These are not investment-grade community ranks. Original brief weights are preserved.</p></div>';
 };
 C.communitySearch=x=>{C.selected=x;const e=document.getElementById('ci-community-list');if(!e||!C.geo)return;e.innerHTML=C.geo.features.filter(f=>String(f.properties.name).toLowerCase().includes(x.toLowerCase())).slice(0,120).map(f=>'<button onclick="EquityClimbIntel.selectCommunity(decodeURIComponent(\''+encodeURIComponent(String(f.properties.name)).replaceAll("'",'%27')+'\'))">'+escs(f.properties.name)+'</button>').join('')};
 C.selectCommunity=name=>{C.selected=name;C.communitySearch(name);if(C.geoLayer){C.geoLayer.eachLayer(l=>{if(l.feature&&l.feature.properties?.name===name){C.map.fitBounds(l.getBounds(),{maxZoom:13});l.openPopup()}})}};
 C.loadGeo=async force=>{
   if(C.mapLoading||(!force&&C.geo)){if(C.tab==='communities')C.mountMap();return}
   C.mapLoading=true;
   const target=document.getElementById('ci-map');if(target)target.textContent='Loading the City of Calgary boundary polygons…';
   try{
     const r=await fetch('/api/calgary-communities',{cache:force?'reload':'default'});
     const j=await r.json();if(!r.ok||j.type!=='FeatureCollection'||!Array.isArray(j.features)||j.features.length<200)throw Error(j.error||'Invalid boundary response');
     C.geo=j;
     const count=document.getElementById('ci-geometry-count');if(count)count.textContent=j.features.length+' named geographic polygons · '+j.metadata?.source;
     const e=document.getElementById('ci-community-list');if(e)e.innerHTML=j.features.filter(f=>String(f.properties.classification).toUpperCase().includes('RESIDENTIAL')||String(f.properties.classification).toUpperCase().includes('BUILDING')).sort((a,b)=>a.properties.name.localeCompare(b.properties.name)).slice(0,300).map(f=>'<button onclick="EquityClimbIntel.selectCommunity(decodeURIComponent(\''+encodeURIComponent(String(f.properties.name)).replaceAll("'",'%27')+'\'))">'+escs(f.properties.name)+'</button>').join('');
     await C.mountMap();
   }catch(e){if(target)target.innerHTML='<p>Boundary service unavailable: '+escs(e.message)+'. We will not plot made-up community shapes. '+sourcesLink(SRC.city,'Open official boundaries')+'</p>'}
   C.mapLoading=false;
 };
 C.mountMap=async()=>{
   const target=document.getElementById('ci-map');if(!target||!C.geo)return;
   if(C.map){try{C.map.remove()}catch(_){} C.map=null;C.geoLayer=null;}
   try{
     if(!window.L){
       if(!document.querySelector('link[data-ci-leaflet]')){
         const css=document.createElement('link');css.rel='stylesheet';css.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';css.dataset.ciLeaflet='1';document.head.appendChild(css);
       }
       await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';s.onload=resolve;s.onerror=()=>reject(Error('Map library could not load'));document.body.appendChild(s)});
     }
     const map=window.L.map(target,{scrollWheelZoom:false,preferCanvas:true}).setView([51.047,-114.072],10);
     window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:17,attribution:'&copy; OpenStreetMap contributors; polygons: City of Calgary'}).addTo(map);
     const good=C.geo.features.filter(f=>{
       const k=String(f.properties.classification||'').toUpperCase();
       return k.includes('RESIDENTIAL')||k.includes('BUILDING')||!k;
     });
     const layer=window.L.geoJSON({type:'FeatureCollection',features:good},{
       style:{color:'#6386a1',weight:1,fillColor:'#85b1ce',fillOpacity:0.17},
       onEachFeature:(f,l)=>{
         const title=escs(f.properties.name),kind=escs(f.properties.classification||'Not reported');
         l.bindPopup('<b>'+title+'</b><div>City category: '+kind+'</div><div><b>Community price, inventory, yield and forward score: Not verified</b></div><a href="'+SRC.city+'" target="_blank" rel="noopener">Official geometry</a>');
         l.on('mouseover',()=>l.setStyle({weight:2,fillOpacity:0.35}));
         l.on('mouseout',()=>l.setStyle({weight:1,fillOpacity:0.17}));
       }
     }).addTo(map);
     C.geoLayer=layer;
     if(layer.getLayers().length)map.fitBounds(layer.getBounds(),{padding:[12,12]});
     C.map=map;setTimeout(()=>map.invalidateSize(),100);
     if(C.selected)C.selectCommunity(C.selected);
   }catch(e){target.innerHTML='<p>Interactive map unavailable: '+escs(e.message)+'. '+sourcesLink(SRC.city,'Browse official map')+'</p>'}
 };
 C.renderForecast=()=>{
   const d=C.data,monthNames=['January','February','March','April','May','June','July','August','September','October','November','December'];
   const phase=i=>i<4?'Spring listings and demand test':i<6?'Peak seasonal buying / absorption test':i<9?'Seasonal easing; watch inventory':'Potential stale-listing / negotiating window';
   const ranges=i=>i===0?'0% to +0.5%':i<=3?'0% to +0.8%':i<=5?'-0.3% to +0.5%':i<=8?'-0.5% to +0.2%':'-0.4% to +0.2%';
   return '<div class="ci-panelsplit"><section class="ci-panel"><strong>2027–2028 scenario outcomes</strong>'+C.renderScenarioBars()+'<p class="ci-muted">2027 most likely city benchmark ~ -1% (-3% to +2% plausible). 2028 base ~+2% (-2% to +5% plausible). 2029–2030 conditional 2–4% nominal yearly if jobs and household absorption normalize. These are assumptions, not observed data or model confidence intervals.</p></section>'
    +'<section class="ci-panel"><strong>Scenario conditions</strong>'+d.scenarios.map(s=>'<div class="ci-forecast-condition"><b>'+escs(s.id)+'</b><p>'+escs(s.trigger)+'; unemployment '+escs(s.unemployment)+'; '+escs(s.rates)+'.</p></div>').join('')+'</section></div>'
    +'<div class="ci-panel"><strong>Monthly 2027 decision calendar</strong><p class="ci-muted">Ranges are non-additive monthly judgements. Different inventory absorption or rates can reverse the outlook.</p><div class="ci-tablewrap"><table class="ci-table"><thead><tr><th>Month</th><th>Benchmark monthly range</th><th>Watch</th><th>Buying opportunity</th></tr></thead><tbody>'+monthNames.map((n,i)=>'<tr><td>'+n+' 2027</td><td>'+ranges(i)+'</td><td>'+phase(i)+'</td><td>'+(i>=7?'Potentially stronger negotiating leverage for stale attached inventory':'Monitor price reductions; avoid calling seasonal changes a trend')+'</td></tr>').join('')+'</tbody></table></div></div>'
    +'<div class="ci-panel"><strong>2028 quarterly base trajectory</strong><div class="ci-tablewrap"><table class="ci-table"><thead><tr><th>Quarter</th><th>Quarterly benchmark range</th><th>Interpretation</th></tr></thead><tbody>'+[['Q1','0% to +1%','Post-winter demand and renewals'],['Q2','0% to +1.5%','Spring absorption test'],['Q3','0% to +1%','Completions versus household formation'],['Q4','0% to +1%','Off-peak negotiation / rate outlook']].map(a=>'<tr>'+a.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></div>';
 };
 C.rentalCompute=()=>{
   const p=C.price,principal=p*(1-C.down/100),r=C.rate/1200,n=300,
    payment=principal*r/(1-Math.pow(1+r,-n)),tax=p*C.tax/100,insurance=C.insurance*12,
    maintenance=p*C.maintenance/100,netRent=C.rent*12*(1-C.vacancy/100),
    management=netRent*C.management/100,fees=C.condo*12,
    noi=netRent-tax-insurance-maintenance-management-fees,cash=noi-payment*12,
    initial=p*C.down/100+p*0.015, loan5=principal*Math.pow(1+r,60)-payment*(Math.pow(1+r,60)-1)/r;
   const sale=(g)=>{const value=p*Math.pow(1+g/100,5);return value*0.96-loan5+cash*5-initial};
   let lo=-20,hi=25;for(let i=0;i<50;i++){const mid=(hi+lo)/2;if(sale(mid)>0)hi=mid;else lo=mid;}
   return {payment,noi,cash,cap:noi/p*100,coc:cash/initial*100,breakEven:(lo+hi)/2,
     total5:{bear:sale(-8),base:sale(-1),bull:sale(5)},initial,loan5,netRent};
 };
 C.renderInvestment=()=>{
   const calc=C.rentalCompute();
   const slider=(k,name,min,max,step,unit)=>{
     return '<label class="ci-number-label">'+name+'<div><input type="number" min="'+min+'" max="'+max+'" step="'+step+'" value="'+C[k]+'" onchange="EquityClimbIntel.changeModel(\''+k+'\',this.value)"><span>'+unit+'</span></div></label>';
   };
   return '<div class="ci-panelsplit"><div class="ci-panel"><strong>Property investment calculator</strong><p class="ci-muted">Editable illustrative inputs. This is not an appraisal, tax calculation or mortgage quote.</p>'
    +slider('price','Purchase price',100000,3000000,10000,'CAD')+slider('rent','Monthly rent',0,15000,50,'CAD')+slider('down','Down payment',5,100,5,'%')
    +slider('rate','Mortgage interest rate',1,12,0.25,'%')+slider('condo','Monthly condo fees',0,2000,25,'CAD')+slider('vacancy','Vacancy allowance',0,50,1,'%')
    +slider('maintenance','Annual maintenance',0,5,0.25,'% of value')+slider('management','Property management',0,20,1,'% rent')
    +slider('insurance','Monthly insurance',0,700,10,'CAD')+slider('tax','Annual property tax assumption',0,2,0.05,'% of value')
    +'<p class="ci-footnote">Assumes 25-year amortization, 1.5% purchase closing costs, 4% selling costs, 5-year hold, simplified fixed payments. Below-20% down may trigger mortgage default insurance; this model does NOT compute or include that premium, so 20%+ is the reliable comparison default.</p></div>'
    +'<div class="ci-panel"><strong>Return and risk output</strong><div class="ci-fin-cards">'
    +[['Monthly mortgage',money(calc.payment)],['Annual net operating income',money(calc.noi)],['Annual pre-tax cash flow',money(calc.cash)],['Cap rate',calc.cap.toFixed(2)+'%'],['Cash-on-cash return',calc.coc.toFixed(2)+'%'],['Break-even annual appreciation (5Y)',calc.breakEven.toFixed(2)+'%']].map(x=>'<div><small>'+x[0]+'</small><b>'+x[1]+'</b></div>').join('')+'</div>'
    +'<div class="ci-forecast-condition"><b>Five-year total pre-tax profit/loss examples</b><p>At -8% per year: '+money(calc.total5.bear)+'; -1% per year: '+money(calc.total5.base)+'; +5% per year: '+money(calc.total5.bull)+'. These rates are sensitivities, not five-year forecasts. Excludes income tax, special assessments, appreciation uncertainty, rent growth, capex shocks and opportunity-cost returns.</p></div>'
    +'<div class="ci-forecast-condition"><b>Buy vs wait</b><p>A 1% lower price is worth '+money(C.price*0.01)+' before tax/financing. Waiting 6, 12 or 24 months saves an estimated '+money(C.price*(1-Math.pow(.99,.5)))+', '+money(C.price*.01)+' or '+money(C.price*(1-Math.pow(.99,2)))+' under a constant -1% annual hypothetical price path—but holding costs, alternative rent, selection and mortgage rates may outweigh this. Adjust assumptions before deciding.</p></div>'
    +'<p class="ci-footnote">For context: '+sourcesLink('https://www.calgary.ca/property-owners/taxes/bill-rate-calculation.html','2026 Calgary tax rates')+'; '+sourcesLink(SRC.rental,'CMHC rental data')+'. Source-rate dates can differ from mortgage quotes.</p></div></div>'
    +'<div class="ci-panel"><strong>Five representative acquisition prices</strong><div class="ci-budget-pills">'+[400000,500000,600000,700000,850000].map(x=>'<button class="'+(C.price===x?'active':'')+'" onclick="EquityClimbIntel.changeModel(\'price\','+x+')">'+money(x)+'</button>').join('')+'</div><p class="ci-muted">Rent is not automatically adjusted when price changes; provide a comparable actual rent estimate or documented lease quote.</p></div>';
 };
 C.changeModel=(k,v)=>{let n=Number(v);if(!Number.isFinite(n))return;C[k]=n;render()};
 C.renderSupply=()=>{
   return '<div class="ci-panelsplit"><div class="ci-panel"><strong>Construction and rental pressure</strong>'
     +'<div class="ci-meter"><span>CMHC Calgary purpose-built vacancy, 2026</span><b>6.6%</b></div>'
     +'<div class="ci-meter"><span>New-build rental vacancy within 5 years</span><b>10.2%</b></div>'
     +'<div class="ci-meter"><span>Purpose-built stock added, 2026</span><b>8,012 units</b></div>'
     +'<div class="ci-meter"><span>Apartment completions, 2026 H1 YoY</span><b>~+32%</b></div>'
     +'<p class="ci-muted">Units under construction are not completed units; permits are not starts. Do not sum these stages. Supply may remain elevated in 2027 even as new starts slow.</p><p class="ci-footnote">'+sourcesLink('https://www.cmhc-schl.gc.ca/professionals/housing-markets-data-and-research/market-reports/housing-market/housing-supply-report','CMHC housing supply')+'</p></div>'
     +'<div class="ci-panel"><strong>Infrastructure timeline</strong>'
     +'<div class="ci-forecast-condition"><b>Green Line Phase 1</b><p>SE-to-downtown line, ~17km and 11 stations; projected 2031 opening. Project delays and unconfirmed extensions must not be priced as completed amenities. Source: '+sourcesLink('https://www.calgary.ca/green-line.html','City of Calgary')+'.</p></div>'
     +'<div class="ci-forecast-condition"><b>Immigration and employment</b><p>Population forecast approximately +1.6% in 2027 and 2028; household formation—not headcount—is the housing demand input. City economic outlook: '+sourcesLink('https://www.calgary.ca/research/economic-outlook.html','view')+'.</p></div>'
     +'<div class="ci-forecast-condition"><b>Builder incentives</b><p>No verified cross-builder concessions or unsold private presales dataset in this release. A negotiated upgrade/credit changes effective price without moving the benchmark. Keep builder-concession comparisons on an all-in-price basis.</p></div></div></div>';
 };
 C.renderRisks=()=>{
   const m=C.data.city.monthsSupply,apt=C.data.propertyTypes.find(x=>x.type==='apartment').monthsSupply;
   return '<div class="ci-panel"><strong>Monthly monitoring and forecast invalidation</strong><p class="ci-muted">Trigger ranges are research hypotheses, not calibrated percentile cutoffs. A single month should not be confused with sustained deterioration.</p><div class="ci-tablewrap"><table class="ci-table"><thead><tr><th>Leading indicator</th><th>Bear revision</th><th>Bull revision</th><th>Latest verified reading</th></tr></thead><tbody>'
     +C.data.riskTriggers.map((t,i)=>'<tr><td>'+escs(t.name)+'</td><td>'+escs(t.bear)+'</td><td>'+escs(t.bull)+'</td><td>'+(i===0?m.toFixed(2)+' (Nov 2026)':i===1?apt.toFixed(2)+' (Nov 2026)':'Check source / period before use')+'</td></tr>').join('')+'</tbody></table></div>'
     +'<div class="ci-forecast-condition"><b>Monthly historical scorecard</b><p>Data are versioned by last published month; past forecasts stay in your browser archive when the snapshot changes. Monthly ingestion requires updated official releases and a verified data update process; the currently displayed numbers are NOT automatically updated from private MLS.</p><button class="ci-small-btn" onclick="EquityClimbIntel.exportArchive()">Export forecast archive</button></div></div>'
     +'<div class="ci-panel"><strong>Key blind spots</strong><p>Unknown: original ask vs sold, price reduction history, expired/withdrawn listings, actual relisted/cumulative DOM, investor exits, legally verified secondary suites, builder incentives, property-level flood/hail insurance, condo reserve funding and private lease concessions. We must not fabricate community rankings from these gaps.</p></div>';
 };
 C.renderScanner=()=>{
   return '<div class="ci-panelsplit"><div class="ci-panel"><strong>Opportunity scanner · authorized MLS CSV</strong><p>Import an export that you are authorized to use. It stays in your browser; EquityClimb does not scrape REALTOR.ca or represent unlicensed MLS results as live listings.</p>'
    +'<input type="file" accept=".csv,text/csv" aria-label="Import authorized CSV of property listings" onchange="EquityClimbIntel.importCSV(this.files[0])">'
    +'<p class="ci-footnote">Supported headers (case-insensitive): address, community, type, list_price, original_list_price, sale_price, listing_date, sold_date, status. Optional relist_id helps deduplicate. The export does not request passwords or upload personal data.</p>'
    +'<button class="ci-small-btn" onclick="EquityClimbIntel.templateCSV()">Download import template</button>'
    +'</div><div class="ci-panel"><strong>Listing integrity</strong><p>Private listings imported: <b>'+C.listings.length+'</b>. A missing original price or sold price remains blank. Motivation cannot be inferred merely from a low asking price.</p><div class="ci-meter"><span>Discounts measurable</span><b>'+C.listings.filter(x=>Number.isFinite(x.salePrice)&&Number.isFinite(x.listPrice)).length+'</b></div><div class="ci-meter"><span>Known price reductions</span><b>'+C.listings.filter(x=>Number.isFinite(x.originalPrice)&&Number.isFinite(x.listPrice)&&x.listPrice<x.originalPrice).length+'</b></div></div></div>'
    +(C.listings.length?'<div class="ci-panel"><strong>Imported properties · calculated only from supplied fields</strong><div class="ci-tablewrap"><table class="ci-table"><thead><tr><th>Address / community</th><th>Type</th><th>Original ask</th><th>Final ask</th><th>Sold</th><th>Original-to-sale discount</th></tr></thead><tbody>'+C.listings.slice(0,200).map(x=>'<tr><td>'+escs(x.address)+'<br>'+escs(x.community)+'</td><td>'+escs(x.type)+'</td><td>'+money(x.originalPrice)+'</td><td>'+money(x.listPrice)+'</td><td>'+money(x.salePrice)+'</td><td>'+(Number.isFinite(x.originalPrice)&&Number.isFinite(x.salePrice)?percent((x.salePrice/x.originalPrice-1)*100,1):'Not available')+'</td></tr>').join('')+'</tbody></table></div></div>':'');
 };
 C.csvRows=t=>{
   const arr=[],re=/("(?:[^"]|"")*"|[^,\r\n]*)(,|\r?\n|$)/g;let row=[],m;
   while((m=re.exec(t))){const val=m[1].startsWith('"')?m[1].slice(1,-1).replace(/""/g,'"'):m[1];row.push(val);if(m[2]!==','){if(row.some(x=>x.trim()))arr.push(row);row=[]}if(!m[2])break;if(re.lastIndex===m.index)re.lastIndex++}
   return arr;
 };
 C.importCSV=async file=>{
   if(!file)return;
   try{
     if(file.size>4000000)throw Error('CSV too large for local browser import (4MB maximum)');
     const rows=C.csvRows(await file.text()),h=(rows.shift()||[]).map(x=>x.trim().toLowerCase());
     const get=(a,k)=>a[h.indexOf(k)]||'';
     if(!h.includes('address')||!h.includes('list_price'))throw Error('CSV needs address and list_price columns');
     const num=x=>x===''?NaN:Number(String(x).replace(/[$,\s]/g,''));
     C.listings=rows.slice(0,1500).map(a=>({address:get(a,'address'),community:get(a,'community'),type:get(a,'type'),listPrice:num(get(a,'list_price')),originalPrice:num(get(a,'original_list_price')),salePrice:num(get(a,'sale_price')),status:get(a,'status'),listingDate:get(a,'listing_date'),soldDate:get(a,'sold_date'),relistId:get(a,'relist_id')}));
     alert('Imported '+C.listings.length+' records locally. Unverified fields remain blank.');
     render();
   }catch(e){alert('Could not parse file: '+e.message)}
 };
 C.downloadText=(filename,content,kind)=>{
   const url=URL.createObjectURL(new Blob([content],{type:kind||'text/plain;charset=utf-8'}));
   const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 };
 C.templateCSV=()=>C.downloadText('calgary-authorized-mls-template.csv','address,community,type,list_price,original_list_price,sale_price,listing_date,sold_date,status,relist_id\n', 'text/csv');
 C.exportArchive=()=>C.downloadText('calgary-forecast-snapshot-archive.json',localStorage.getItem('ec-ci-forecast-archive-v1')||'[]','application/json');
 C.exportResearch=()=>{
   if(!C.history||!C.data)return;
   C.downloadText('calgary-intelligence-reproducible-research.json',JSON.stringify({history:C.history,snapshot:C.data,scoreMethod:'Five verified/observable proxy factors cover 70 of original 100 weight points; 30 points missing; see source page.',exportedAt:new Date().toISOString()},null,2),'application/json');
 };
 C.renderSources=()=>{
   const h=C.history,d=C.data;
   return '<div class="ci-panelsplit"><section class="ci-panel"><strong>Data provenance & freshness</strong><div class="ci-meter"><span>Latest official CREB period</span><b>'+d.lastOfficialMonth+'</b></div><div class="ci-meter"><span>Historical series</span><b>'+h.metadata.dataFirst+' to '+h.metadata.dataThrough+'</b></div><div class="ci-meter"><span>Monthly observations</span><b>'+h.history.length+'</b></div><div class="ci-meter"><span>CREB district x property rows</span><b>'+d.districts.length+'</b></div><button class="ci-small-btn" onclick="EquityClimbIntel.exportResearch()">Export data and methodology (JSON)</button></section>'
     +'<section class="ci-panel"><strong>Model audit: chronological backtest</strong><p>'+escs(h.backtest.method)+'</p><div class="ci-tablewrap"><table class="ci-table"><thead><tr><th>Model</th><th>MAE (CAD)</th><th>RMSE (CAD)</th><th>MAPE</th></tr></thead><tbody>'+Object.entries(h.backtest.errors).map(([k,x])=>'<tr><td>'+escs(k)+'</td><td>'+money(x.maeCAD)+'</td><td>'+money(x.rmseCAD)+'</td><td>'+x.mapePct.toFixed(2)+'%</td></tr>').join('')+'</tbody></table></div><p class="ci-footnote">Testing period: '+h.backtest.testPeriod+'. One-month prediction error is NOT a 2027 annual forecast accuracy interval. 2016–2026 source series has revisions and limited macro covariates.</p></section></div>'
     +'<div class="ci-panel"><strong>Authoritative and supplementary sources</strong><div class="ci-source-list">'+d.sourceAudits.map(x=>'<a target="_blank" rel="noopener noreferrer" href="'+escs(x.url)+'"><b>'+escs(x.source)+'</b><span>'+escs(x.period)+' · '+escs(x.type)+'</span></a>').join('')+sourcesLink(h.metadata.sourceSecondary,'Public monthly historical table (CREB-transcribed)')+'</div>'
     +'<strong>Limitations that must remain visible</strong><p>'+escs(d.missing)+'</p><p>Time series start December 2016, not 2005. District statistics do not establish community forecasts; archived CREB PDFs may not incorporate later HPI revisions. Do not use a district score to assert any specific parcel is under- or overvalued.</p></div>';
 };
 C.renderWatchlist=()=>{
   return '<div class="ci-panelsplit"><section class="ci-panel"><strong>Structural appreciation watchlist</strong><p class="ci-muted">Unranked; hypothesis-only and property-type-specific, not a validated top-20 investment ranking.</p>'+watch.map((a,i)=>'<div class="ci-watch"><b>'+escs(a[0])+'</b><span>'+escs(a[2])+'</span><p>'+escs(a[1])+'</p></div>').join('')+'</section><section class="ci-panel"><strong>Supply and correction watchlist</strong><p class="ci-muted">Not a neighbourhood safety or quality judgement. Risks apply primarily to listed attached product and local builder/rental competition.</p>'+exposed.map(a=>'<div class="ci-watch"><b>'+escs(a[0])+'</b><span>'+escs(a[1])+'</span><p>Inspect current builder phases, price cuts, inventory, lease-up and resale competition before concluding the property is overpriced.</p></div>').join('')+'</section></div>';
 };
 C.panel=()=>{
   if(C.loading||!C.data||!C.history)return '<section class="ci-panel">'+(C.error?'Could not validate market sources: '+escs(C.error):'Loading verified Calgary housing history and CREB market data…')+'<p>'+sourcesLink(SRC.official,'CREB source')+'</p></section>';
   switch(C.tab){
     case 'overview':return C.renderOverview();
     case 'communities':return C.renderCommunities();
     case 'forecast':return C.renderForecast();
     case 'supply':return C.renderSupply();
     case 'invest':return C.renderInvestment();
     case 'scanner':return C.renderScanner();
     case 'risks':return C.renderRisks();
     case 'watch':return C.renderWatchlist();
     case 'sources':return C.renderSources();
     default:return C.renderOverview();
   }
 };
 C.mount=()=>{
   if(!C.data&&!C.loading)C.refresh();
   else if(C.tab==='overview')C.drawChart();
   else if(C.tab==='communities')C.loadGeo();
 };
 V.intelligence=()=>{
   setTimeout(C.mount,0);
   const d=C.data,sel=C.selectedMetric();
   const tabs=[['overview','Overview'],['communities','Community map'],['forecast','Forecast'],['supply','Supply'],['invest','Investment analyzer'],['scanner','Opportunity scanner'],['risks','Risk monitor'],['watch','Watchlists'],['sources','Sources & audit']];
   return '<div class="ci-root">'+head('RESEARCH · CALGARY, ALBERTA','Real Estate Market Intelligence','A transparent, sourced housing research system—not invented community valuations or unlicensed listings.')
     +'<div class="ci-datebar"><span class="ci-source-dot"></span><b>'+(d?'Official CREB close: '+d.lastOfficialMonth:'Loading last verified monthly close')+'</b><span>Research baseline January 1, 2027 · Sources and forecast assumptions visible</span><button class="ci-small-btn" onclick="EquityClimbIntel.refresh()">Reload source files</button></div>'
     +(d?'<div class="ci-kpis"><div><small>CREB Calgary benchmark</small><b>'+money(d.city.benchmark)+'</b><span>November 2026</span></div><div><small>Months of supply</small><b>'+d.city.monthsSupply.toFixed(2)+'</b><span>November 2026</span></div><div><small>Avg. days on market</small><b>'+d.city.daysOnMarket+'</b><span>November 2026</span></div><div><small>2027 base scenario</small><b>-1.0%</b><span>Judgement; not actual</span></div></div>':'')
     +'<div class="ci-filterbar"><label>District<select onchange="EquityClimbIntel.setFilter(\'district\',this.value)">'+districtNames.map(x=>'<option '+(C.district===x?'selected':'')+'>'+x+'</option>').join('')+'</select></label><label>Property type<select onchange="EquityClimbIntel.setFilter(\'type\',this.value)">'+Object.entries(segmentType).map(([k,v])=>'<option value="'+k+'" '+(C.type===k?'selected':'')+'>'+v+'</option>').join('')+'</select></label><label>Budget / objective<span>'+money(C.minPrice)+'–'+money(C.maxPrice)+'</span></label><label>Goal<select onchange="EquityClimbIntel.setFilter(\'objective\',this.value)">'+Object.entries({appreciation:'Appreciation',rental:'Rental income',owner:'Primary residence',risk:'Downside protection'}).map(([k,v])=>'<option value="'+k+'" '+(C.objective===k?'selected':'')+'>'+v+'</option>').join('')+'</select></label></div>'
     +'<div class="ci-budget-pills ci-budget-top">'+[[0,300000],[300000,400000],[400000,500000],[500000,600000],[600000,700000],[700000,850000],[850000,1000000],[1000000,1500000],[1500000,999999999]].map(([a,b])=>'<button class="'+(C.minPrice===a&&C.maxPrice===b?'active':'')+'" onclick="EquityClimbIntel.setBudget('+a+','+b+')">'+(b===999999999?'$1.5M+':money(a).replace('CA','')+'–'+money(b).replace('CA',''))+'</button>').join('')+'</div>'
     +'<div class="ci-tabbar" role="tablist" aria-label="Real Estate Intelligence sections">'+tabs.map(([k,v])=>'<button role="tab" aria-selected="'+(C.tab===k)+'" class="'+(C.tab===k?'active':'')+'" onclick="EquityClimbIntel.setTab(\''+k+'\')">'+v+'</button>').join('')+'</div>'
     +C.panel()
     +'<footer class="ci-disclosure">Market analysis is general research, not an appraisal or financial advice. CREB/CMHC/source dates are shown where measurements appear. No neighborhood-level MLS values are inferred from city-level averages.</footer></div>';
 };
 C.setBudget=(a,b)=>{C.minPrice=a;C.maxPrice=b;render()};
 // The visible app has a v14 sidebar and v16 mobile More menu, not the v1 NAV.
 // Those real navigation registries are updated in ec-v14.js and ec-v16.js.
 // Also surface a direct entry point inside Home and the existing Real Estate page.
 const intelligenceEntry = '<section class="card ec-ci-entry" aria-label="Calgary Market Intelligence"><div><span class="ec-ci-entry-kicker">CALGARY · NEW IN V17</span><h2>Market Intelligence</h2><p>Explore 10 years of Calgary prices, community maps, supply forecasts and investment analysis.</p></div><button class="btn ec-ci-entry-button" type="button" onclick="go(\\'intelligence\\')">Open Market Intelligence →</button></section>';
 const withEntry = (html) => {
   if (typeof html !== 'string' || html.includes('ec-ci-entry')) return html;
   return html.includes('</h1>') ? html.replace('</h1>', '</h1>' + intelligenceEntry) : html + intelligenceEntry;
 };
 for (const page of ['home','homes']) {
   if (typeof V[page] !== 'function') continue;
   const originalPage = V[page];
   V[page] = function(...args) { return withEntry(originalPage.apply(this,args)); };
 }
 if(!NAV.some(x=>x[0]==='intelligence'))NAV.splice(2,0,['intelligence','Real Estate Intel','map']);
 // Existing PWA service worker fetches JS and CSS network-first, so deployed releases refresh normally.
 if(location.hash==='#intelligence')setTimeout(()=>go('intelligence'),0);
 else setTimeout(()=>{if(typeof S!=='undefined'&&S.profile?.onboarded&&typeof render==='function')render()},0);
})();