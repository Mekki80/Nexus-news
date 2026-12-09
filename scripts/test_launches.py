import unittest
from launches import european,merge_changes
class LaunchTests(unittest.TestCase):
 def test_europe(self):
  self.assertTrue(european({'name':'Andoya','country':{'alpha_2_code':'NO'}}))
  self.assertTrue(european({'name':'Santa Maria','country':{'alpha_2_code':'PT'}}))
  self.assertFalse(european({'name':'Kourou','country':{'alpha_2_code':'FR'}}))
 def test_changed(self):
  old={'net':'2026-12-09T12:00:00Z','precision':'Minute'}
  new={'net':'2026-12-10T12:00:00Z','precision':'Minute'}
  self.assertEqual(merge_changes(new,old,'now')['change']['previous_net'],old['net'])
