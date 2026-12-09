import unittest
from economy import normalize
class EconomyTest(unittest.TestCase):
 def test_missing_and_sort(self):
  self.assertEqual(normalize([{},[{'date':'2024','value':2.345},{'date':'2022','value':-1.3},{'date':'2025','value':None}]]),[{'year':2022,'value':-1.3},{'year':2024,'value':2.35}])
