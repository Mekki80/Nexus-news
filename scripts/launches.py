"""Cache public Launch Library 2 data; no API key or paid service."""
import json, datetime as dt, urllib.request, urllib.parse, concurrent.futures
from pathlib import Path
OUT=Path(__file__).resolve().parents[1]/'site/data/launches.json'
BASE='https://ll.thespacedevs.com/2.3.0/launches/'
UTC=dt.timezone.utc
def iso():return dt.datetime.now(UTC).isoformat()
def get(path,params):
 url=BASE+path+'/?'+urllib.parse.urlencode(dict(format='json',**params))
 req=urllib.request.Request(url,headers={'User-Agent':'NexusPersonalReader/1.0','Accept':'application/json'})
 with urllib.request.urlopen(req,timeout=22) as r:
  data=json.load(r)
 if not isinstance(data.get('results'),list):raise ValueError('Missing results')
 return data['results']
EU=set('AL AD AT BE BA BG HR CY CZ DK EE FI FR DE GR HU IS IE IT XK LV LI LT LU MT MD MC ME NL MK NO PL PT RO SM RS SK SI ES SE CH TR UA GB BY'.split())
def european(pad):
 loc=pad.get('location') or {};country=pad.get('country') or loc.get('country') or {}
 countries=country if isinstance(country,list) else [country]
 codes={c.get('alpha_2_code','') for c in countries if isinstance(c,dict)}
 name=(str(loc.get('name',''))+' '+str(pad.get('name',''))).casefold()
 if 'kourou' in name or 'guiana' in name or 'guyana' in name or 'GF' in codes:return False
 if any(n in name for n in ('andøya','andoya','saxavord','esrange','santa maria','plesetsk','kapustin yar')):return True
 # Overseas territories of European states are not European launch sites.
 try:lat=float(pad.get('latitude'));lon=float(pad.get('longitude'))
 except (ValueError,TypeError):return bool(codes & EU) and not bool(codes & {'FR','GB','NL','DK'})
 return bool(codes & EU) and 27<=lat<=82 and -32<=lon<=45
def videos(x):
 mission=x.get('mission') or {};out=[]
 for v in (x.get('vid_urls') or x.get('vidURLs') or [])+(mission.get('vid_urls') or []):
  if not isinstance(v,dict):continue
  url=v.get('url') or ''
  if url.startswith('https://') and url not in [a['url'] for a in out]:
   out.append({'url':url,'title':v.get('title') or 'Lähetys / video'})
 return out[:5]
def normalize(x):
 pad=x.get('pad') or {};location=pad.get('location') or {};rocket=(x.get('rocket') or {}).get('configuration') or {};mission=x.get('mission') or {};provider=x.get('launch_service_provider') or {};status=x.get('status') or {};precision=x.get('net_precision') or {}
 return dict(id=str(x['id']),name=x.get('name') or mission.get('name') or 'Nimetön laukaisu',net=x.get('net'),precision=precision.get('name','Unknown'),status=status.get('id'),status_name=status.get('name'),window_start=x.get('window_start'),window_end=x.get('window_end'),updated=x.get('last_updated'),provider=provider.get('name'),rocket=rocket.get('full_name') or rocket.get('name'),pad=pad.get('name'),location=location.get('name'),europe=european(pad),mission=(mission.get('description') or '')[:650],videos=videos(x),url=x.get('url'))
def schedule_key(x):return tuple(x.get(k) for k in ('net','precision','window_start','window_end'))
def merge_changes(x,old,now):
 if old:
  if schedule_key(x)!=schedule_key(old):
   x['change']={'previous_net':old.get('net'),'previous_precision':old.get('precision'),'previous_window_start':old.get('window_start'),'previous_window_end':old.get('window_end'),'detected':now}
  elif old.get('change'):x['change']=old['change']
 return x
def main():
 now=iso()
 try:old=json.loads(OUT.read_text())
 except (OSError,ValueError):old={}
 prior={x['id']:x for x in old.get('upcoming',[])+old.get('previous',[])}
 # Six requests per scheduled run: 12/hour at 30-minute cadence, below 15/hour public limit.
 jobs={'world':('upcoming',{'limit':100,'ordering':'net','mode':'normal'}),
 'history':('previous',{'limit':20,'ordering':'-net','mode':'normal'}),
 **{name:('upcoming',{'limit':25,'ordering':'net','mode':'normal','search':name}) for name in ('Andoya','SaxaVord','Esrange','Santa Maria')}}
 # Rotate the extra sites in smaller requests if a rate limit is hit; retain prior snapshots on failure.
 results={};errors=[]
 def run(pair):
  name,(path,params)=pair
  try:return name,[normalize(x) for x in get(path,params)],None
  except Exception as e:return name,None,type(e).__name__+(' '+str(e.code) if hasattr(e,'code') else '')
 with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
  for name,rows,error in pool.map(run,jobs.items()):
   if error:errors.append(name+': '+error)
   else:results[name]=rows
 snapshots=old.get('snapshots',{})
 for key,rows in results.items():snapshots[key]=rows
 byid={}
 for key in ('world','Andoya','SaxaVord','Esrange','Santa Maria','history'):
  for x in snapshots.get(key,[]):
   current=byid.get(x['id'])
   if not current or (x.get('updated') or '')>=(current.get('updated') or ''):byid[x['id']]=x
 upcoming=[];previous=[]
 previous_ids={x['id'] for x in snapshots.get('history',[])}
 for x in byid.values():
  x=merge_changes(dict(x),prior.get(x['id']),now)
  if x['id'] in previous_ids or x.get('status') in (3,4,7,9):previous.append(x)
  else:upcoming.append(x)
 upcoming.sort(key=lambda x:x.get('net') or '9999');previous.sort(key=lambda x:x.get('net') or '',reverse=True)
 out={'updated':now if 'world' in results else old.get('updated'),'last_attempt':now,'errors':errors,'upcoming':upcoming,'previous':previous,'snapshots':snapshots}
 OUT.parent.mkdir(exist_ok=True,parents=True);OUT.write_text(json.dumps(out,ensure_ascii=False,indent=2))
 print('Launches:',len(upcoming),'previous:',len(previous),'European:',sum(x['europe'] for x in upcoming),'errors:',errors)
if __name__=='__main__':main()
