"""Avoid duplicate scheduled and backup dispatch collections."""
import datetime as dt, json, os
from pathlib import Path
out=Path(os.environ['GITHUB_OUTPUT'])
publish=True
if os.environ.get('AUTOMATIC')=='true':
 try:
  data=json.loads(Path('site/data/news.json').read_text())
  age=(dt.datetime.now(dt.timezone.utc)-dt.datetime.fromisoformat(data['updated'])).total_seconds()
  publish=not (0<=age<20*60)
 except (OSError,ValueError,TypeError,KeyError):pass
with out.open('a') as f:f.write('publish='+str(publish).lower()+'\n')
print('Collection required' if publish else 'Recent collection exists; skipping duplicate')
