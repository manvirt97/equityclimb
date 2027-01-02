import csv,io,zipfile,urllib.request,json,pathlib,re,subprocess
def read(url):
    with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"EquityClimb/1.0 Calgary public statistics"}),timeout=90) as r:return r.read()
def save(name,data):
    pathlib.Path('public/data/'+name+'.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
def places():
    z=zipfile.ZipFile(io.BytesIO(read('https://www150.statcan.gc.ca/n1/tbl/csv/17100155-eng.zip')))
    rows=csv.DictReader(io.TextIOWrapper(z.open('17100155.csv'),encoding='utf-8-sig'))
    grouped={}
    for r in rows:
        id=r['DGUID']
        if not re.fullmatch(r'2021A0005\d{7}',id) or not r['VALUE']:continue
        grouped.setdefault((id[-7:],r['GEO']),{})[r['REF_DATE']]=int(float(r['VALUE']))
    print("Municipalities",len(grouped),list(grouped)[:3], [n for _,n in grouped if n.startswith('Calgary')])
    year=max(max(v) for v in grouped.values())
    places=[[i,n,v[year],v.get(str(int(year)-1))] for (i,n),v in grouped.items() if year in v]
    assert len(places)>800 and len(set(x[0][:2] for x in places))==13
    save('canada-places',dict(year=year,places=places))
def assessed():
    url='https://www-prd-cdn.calgary.ca/content/dam/www/pda/assessment/documents/publications-and-forms/translated-forms/reports/Property-Market-Report.pdf'
    pdf=read(url)
    pages=subprocess.run(['pdftotext','-layout','-','-'],input=pdf,stdout=subprocess.PIPE,check=True).stdout.decode().split('\f')
    rows={}
    for p in pages:
        title=' '.join(p.upper().split())
        if 'ASSESSMENT SUMMARY BY COMMUNITY' not in title:continue
        category='both' if 'SINGLE RESIDENTIAL AND RESIDENTIAL CONDOMINIUM' in title else 'condo' if 'RESIDENTIAL CONDOMINIUM' in title else 'single'
        found=0
        for line in p.splitlines():
            m=re.match(r'^\s*(.+?)\s+([0-9,]+)\s+\$?\s*([\d,]+)\s+\d+%',line)
            if not m:continue
            name,num,median=m.groups()
            rows.setdefault(' '.join(name.split()),{})[category]=[int(num.replace(',','')),int(median.replace(',',''))]
            found+=1
        print('Page',category,found,title[:80])
    print("Assessments",len(rows),rows.get("Brentwood"), list(rows)[:4])
    assert len(rows)>180 and len(rows['Brentwood'])==3
    year=int(re.search(r'20\d\d',pages[0]).group())
    save('calgary-assessed',dict(year=year,source=url,rows=rows))
for func in (places,assessed):
    try:func()
    except Exception as e:print('Location source failed',func.__name__,repr(e)[:100])
