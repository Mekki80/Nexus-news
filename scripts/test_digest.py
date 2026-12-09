import datetime as dt, unittest
from digest import select,validate
class DigestTest(unittest.TestCase):
 def setUp(self):
  self.now=dt.datetime(2026,12,9,12,tzinfo=dt.timezone.utc)
 def row(self,id,age,cat='ai',kind='media'):
  return dict(id=id,category=cat,published=(self.now-dt.timedelta(hours=age)).isoformat(),source=id,kind=kind,title='Example',url='https://example.com/'+id)
 def test_windows(self):
  rows=select([self.row('a',1),self.row('b',25),self.row('c',49),self.row('d',-1)],self.now)
  self.assertEqual({x['id']:x['period'] for x in rows},{'a':'current','b':'previous'})
 def test_validation(self):
  evidence=select([self.row('a',1),self.row('b',25),self.row('c',1,'space')],self.now)
  raw={'ai':[{'type':'muutos','text':'comparison','sources':['a','b']},{'type':'muutos','text':'bad','sources':['a']},{'type':'havainto','text':'bad','sources':['c','fake']}]}
  self.assertEqual(len(validate(raw,evidence)['ai']),1)
 def test_state_source(self):
  rows=[self.row(str(i),1,'ukraine') for i in range(12)]+[self.row('state',2,'ukraine','state')]
  self.assertIn('state',{x['id'] for x in select(rows,self.now)})
