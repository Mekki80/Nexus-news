"""Free World Bank annual indicators; preserve last good observations on failure."""
import json, datetime as dt, urllib.request, concurrent.futures, math
from pathlib import Path
OUT=Path(__file__).resolve().parents[1]/'site/data/economy.json'
INDICATORS={'gdp':'NY.GDP.MKTP.KD.ZG','inflation':'FP.CPI.TOTL.ZG','unemployment':'SL.UEM.TOTL.ZS'}
def normalize(data):
 if not isinstance(data,list) or len(data)<2 or not isinstance(data[1],list):raise ValueError('Unexpected World Bank response')
 rows=[]
 for x in data[1]:
  y=x.get('date');v=x.get('value')
  if isinstance(y,str) and y.isdigit() and isinstance(v,(int,float)) and not isinstance(v,bool) and math.isfinite(v):rows.append({'year':int(y),'value':round(v,2)})
 return sorted(rows,key=lambda x:x['year'])
def fetch(pair):
 name,code=pair
 try:
  now=dt.datetime.now(dt.timezone.utc)
  url=f'https://api.worldbank.org/v2/country/RUS/indicator/{code}?format=json&date=2015:{now.year}&per_page=30'
  with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'NexusPersonalReader/1.0'}),timeout=15) as res:rows=normalize(json.load(res))
  if not rows:raise ValueError('No values')
  return name,{'indicator':code,'values':rows,'updated':now.isoformat()},None
 except Exception as e:return name,None,type(e).__name__
def main():
 now=dt.datetime.now(dt.timezone.utc)
 try:old=json.loads(OUT.read_text())
 except (OSError,ValueError):old={}
 if old.get('last_attempt','')[:10]==now.date().isoformat():return
 series=old.get('series',{});errors=[]
 with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
  for name,value,error in pool.map(fetch,INDICATORS.items()):
   if error:errors.append(name)
   else:series[name]=value
 result={'last_attempt':now.isoformat(),'series':series,'errors':errors}
 OUT.parent.mkdir(parents=True,exist_ok=True);OUT.write_text(json.dumps(result,ensure_ascii=False,indent=2))
if __name__=='__main__':main()
