"""Refresh independently, preserving last successful observations on failure."""
import datetime as dt, urllib.request, re, json, zipfile, csv, io, subprocess, pathlib, math
today=dt.date.today()
path=pathlib.Path("public/data/calgary-updates.json")
data=json.loads(path.read_text()) if path.exists() else {}
def fetch(url):
    req=urllib.request.Request(url,headers={"User-Agent":"EquityClimb/1.0 Calgary public statistics"})
    with urllib.request.urlopen(req,timeout=65) as r:
        return r.read()
def put(key,obj):
    old=data.get(key,{})
    if old.get("period","")>obj["period"]:return
    if {k:v for k,v in old.items() if k!="updated"}!=obj:
        data[key]=dict(obj,updated=today.isoformat())
    print(key,obj['period'],obj.get("value",""))
def stats(pid,fields):
    raw=fetch("https://www150.statcan.gc.ca/n1/tbl/csv/"+pid+"-eng.zip")
    z=zipfile.ZipFile(io.BytesIO(raw))
    f=next(n for n in z.namelist() if n.endswith(pid+".csv"))
    rows=csv.DictReader(io.TextIOWrapper(z.open(f),encoding="utf-8-sig"))
    groups={k:{} for k in fields}
    sample=set()
    for r in rows:
        if not r["GEO"].startswith("Calgary" if pid.startswith(("14","34")) else "Alberta"):continue
        date=r["REF_DATE"]
        if int(date[:4])<today.year-3:continue
        dims="|".join(list(r.values())[3:list(r).index("UOM")]).lower()
        sample.add(dims)
        for key,pattern in fields.items():
            if not re.search(pattern,dims) or not r['VALUE']:continue
            if pid.startswith("14") and ('15 years and over' not in dims or not re.search('both sexes|total, gender|total - gender',dims)):continue
            if pid.startswith("34") and 'total' not in dims and 'all types' not in dims and '|' in dims:continue
            groups[key].setdefault(dims,{})[date]=float(r['VALUE'])
    print(pid,sorted(sample)[:5])
    for key,series in groups.items():
        if len(series)!=1:
            print("Unresolved",key,list(series)[:5]);continue
        values=next(iter(series.values()))
        date=max(values)
        prior=str(int(date[:4])-1)+date[4:]
        if prior not in values or not math.isfinite(values[date]):continue
        put(key,dict(period=date,value=values[date],previous=values[prior],source="https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid="+pid+"01"))
for pid,fields in [
 ("17100020",dict(inflow="^in-migrants",outflow="^out-migrants",net="^net interprovincial")),
 ("17100040",dict(immigrants="^immigrants$",temporary="^net non-permanent",international="^net international")),
 ("17100009",dict(population=".*")),
 ("14100459",dict(jobless="unemployment rate",employment="employment rate")),
 ("34100154",dict(starts="housing starts",completions="housing completions"))]:
    try:stats(pid,fields)
    except Exception as e:print(pid,str(e)[:120])
def housing():
    month=today.replace(day=1)-dt.timedelta(days=1)
    for _ in range(3):
        period=month.strftime("%Y-%m")
        if period<=data.get("housing",{}).get("period",""):return
        url="https://www.creb.com/Housing_Statistics/documents/"+month.strftime("%m_%Y")+"_Calgary_Monthly_Stats_Package.pdf"
        try:
            raw=fetch(url)
            assert raw.startswith(b"%PDF")
            txt=subprocess.run(["pdftotext","-layout","-","-"],input=raw,stdout=subprocess.PIPE,timeout=45,check=True).stdout.decode()
            assert re.search(month.strftime("%b")+r"[a-z.]*\s+"+str(month.year),txt[:1800],re.I)
            markets={}
            for name in ['Sales','New Listings','Inventory','Days on Market','Benchmark Price']:
                matches=re.findall(r"^\s*"+name+r"\s+([0-9,$ ]+)\s*$",txt,re.M|re.I)
                matches=[[int(x.replace(",","").replace("$","")) for x in line.split()] for line in matches]
                matches=[line for line in matches if len(line) in (12,month.month)]
                print(period,name,len(matches),[len(x) for x in matches[:10]])
                assert len(matches)==10
                markets[name]=matches
            results={}
            for i,key in enumerate(["all","detached","apartment","semi","row"]):
                arr=[v[2*i]+v[2*i+1] for v in markets.values()]
                assert all(len(a)==12+month.month for a in arr)
                results[key]=list(zip(*arr))
            for j,a in enumerate(results['all']):
                assert all(sum(results[t][j][k] for t in results if t!='all')==a[k] for k in range(3))
                assert all(0<row[j][3]<365 and 50000<row[j][4]<3000000 and min(row[j][:3])>0 for row in results.values())
                assert results["detached"][j][4]>results["apartment"][j][4]
            put("housing",dict(period=period,source=url,rows=json.loads(json.dumps(results))))
            return
        except Exception as e:print(period,type(e).__name__,str(e)[:90])
        month=month.replace(day=1)-dt.timedelta(days=1)
housing()
if not data:raise RuntimeError("No validated sources")
path.write_text(json.dumps(data,indent=2,sort_keys=True,allow_nan=False)+"\n")
