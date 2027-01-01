/**
 * Reproducible, expanding-window, one-step-ahead Calgary benchmark backtest.
 * n=120 months (2016-12 to 2026-11). Strictly lagged predictors:
 *  last month's log return, last month's months supply, lagged sales/new-listings,
 *  and forecast calendar month seasonal harmonics.
 * No return or sales statistic from forecast month enters feature vector.
 * A small ridge diagonal (0.0001) stabilizes nuisance coefficients.
 *
 * Usage: node scripts/backtest-calgary.mjs
 *        node scripts/backtest-calgary.mjs --verify
 * Must never be used to imply validated 12-month or community-level forecasts.
 */
import {readFileSync} from 'node:fs';
const source=new URL('../public/data/calgary-monthly-2016-2026.json',import.meta.url);
const payload=JSON.parse(readFileSync(source,'utf8'));
const h=payload.history;
function solve(A,b){
 const n=b.length,M=A.map((row,i)=>[...row,b[i]]);
 for(let k=0;k<n;k++){
  let p=k;for(let i=k+1;i<n;i++)if(Math.abs(M[i][k])>Math.abs(M[p][k]))p=i;
  [M[k],M[p]]=[M[p],M[k]];
  if(Math.abs(M[k][k])<1e-10)throw Error('Singular design matrix');
  let q=M[k][k];
  for(let j=k;j<=n;j++)M[k][j]/=q;
  for(let i=0;i<n;i++){if(i===k)continue;const c=M[i][k];for(let j=k;j<=n;j++)M[i][j]-=c*M[k][j]}
 }
 return M.map(x=>x[n]);
}
const y=i=>Math.log(h[i].benchmark/h[i-1].benchmark);
const feature=i=>{
 const last=h[i-1],month=Number(h[i].date.slice(5,7));
 return [1,y(i-1),Math.min(last.monthsSupply,15),
  Math.min(last.sales/Math.max(last.newListings,1),5),
  Math.sin(month*2*Math.PI/12),Math.cos(month*2*Math.PI/12)];
};
function ols(end){
 const xs=[],ys=[];for(let i=3;i<end;i++){xs.push(feature(i));ys.push(y(i))}
 const n=6,A=Array.from({length:n},()=>Array(n).fill(0)),b=Array(n).fill(0);
 for(let i=0;i<xs.length;i++)
  for(let j=0;j<n;j++){
   b[j]+=xs[i][j]*ys[i];
   for(let k=0;k<n;k++)A[j][k]+=xs[i][j]*xs[i][k];
  }
 for(let j=1;j<n;j++)A[j][j]+=0.0001;
 return solve(A,b);
}
const predictions={carryForward:[],regression:[],seasonalNaive:[]};
for(let i=50;i<h.length;i++){
 const actual=h[i].benchmark,prior=h[i-1].benchmark,coef=ols(i);
 const logPred=feature(i).reduce((a,v,k)=>a+v*coef[k],0);
 const pred=prior*Math.exp(logPred);
 predictions.carryForward.push([actual,prior]);
 predictions.regression.push([actual,pred]);
 predictions.seasonalNaive.push([actual,h[i-12].benchmark]);
}
function metrics(rows){
 const errs=rows.map(([a,p])=>p-a),n=errs.length;
 return {observations:n,
  maeCAD:Math.round(errs.reduce((s,x)=>s+Math.abs(x),0)/n),
  rmseCAD:Math.round(Math.sqrt(errs.reduce((s,x)=>s+x*x,0)/n)),
  mapePct:+(100*rows.reduce((s,[a,p])=>s+Math.abs((p-a)/a),0)/n).toFixed(3),
  biasCAD:Math.round(errs.reduce((s,x)=>s+x,0)/n)
 };
}
const results=Object.fromEntries(Object.entries(predictions).map(([name,x])=>[name,metrics(x)]));
console.log(JSON.stringify(results,null,2));
if(process.argv.includes('--verify')){
 for(const [name,result] of Object.entries(results)){
  const recorded=payload.backtest.errors[name];
  if(JSON.stringify(result)!==JSON.stringify(recorded)){
   console.error('Backtest mismatch for '+name,recorded,result);process.exitCode=1;
  }
 }
 if(!process.exitCode)console.log('PASS: 70 strictly out-of-sample forecasts reproduce the shipped metrics');
}
