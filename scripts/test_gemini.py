import datetime as dt, unittest
from gemini import decode,eligible,record
class GeminiTest(unittest.TestCase):
 def test_thoughts(self):
  self.assertEqual(decode({'candidates':[{'content':{'parts':[{'thought':True,'text':'internal'},{'text':'[1,'},{'text':'2]'}]}}]},list),[1,2])
 def test_shape(self):
  with self.assertRaises(ValueError):decode({'candidates':[{'content':{'parts':[{'text':'[]'}]}}]},dict)
 def test_schedule(self):
  now=dt.datetime(2026,12,9,3,tzinfo=dt.timezone.utc);state={'calls':0}
  self.assertTrue(eligible(state,now));record(state,now)
  self.assertFalse(eligible(state,now+dt.timedelta(hours=2)))
  self.assertTrue(eligible(state,now+dt.timedelta(hours=3)))
  state['calls']=6;self.assertFalse(eligible(state,now+dt.timedelta(hours=4)))
