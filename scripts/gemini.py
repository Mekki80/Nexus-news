"""Shared Gemini JSON parsing and bounded scheduling. Never logs response text or credentials."""
import json,re,datetime as dt
def decode(response,expected):
 candidates=response.get('candidates',[])
 if not candidates:raise ValueError('NoCandidate')
 parts=candidates[0].get('content',{}).get('parts',[])
 text=''.join(p.get('text','') for p in parts if isinstance(p,dict) and not p.get('thought'))
 text=re.sub(r'^\s*```(?:json)?\s*','',text,flags=re.I)
 text=re.sub(r'\s*```\s*$','',text)
 result=json.loads(text)
 if not isinstance(result,expected):raise ValueError('UnexpectedJSONType')
 return result
def eligible(state,now):
 if state.get('calls',0)>=6:return False
 last=state.get('last_call')
 if last:
  try:
   if (now-dt.datetime.fromisoformat(last)).total_seconds()<3*3600:return False
  except (ValueError,TypeError):pass
 return True
def record(state,now):
 state['calls']=state.get('calls',0)+1
 state['last_call']=now.isoformat()
