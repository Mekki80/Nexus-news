import unittest
from collect import image_from_entry, group, same_event
def row(i,title,source='Example',kind='media',date='2026-12-09T01:00:00+00:00'):
 return dict(id=str(i),title=title,source=source,kind=kind,category='space',published=date,url='https://example.com/'+str(i))
class TestNews(unittest.TestCase):
 def test_images(self):
  self.assertEqual(image_from_entry({'media_thumbnail':[{'url':'/rocket.jpg'}]},'https://example.com/story'),'https://example.com/rocket.jpg')
  self.assertIsNone(image_from_entry({'media_content':[{'url':'https://example.com/movie.mp4','type':'video/mp4'}]},'https://example.com'))
  self.assertIsNone(image_from_entry({'media_thumbnail':[{'url':'javascript:alert(1)'}]},'https://example.com'))
 def test_group(self):
  a=row(1,'Starship rocket completes orbital test flight','A')
  b=row(2,'Starship rocket completes orbital test flight','B')
  c=row(3,'Starship rocket prepares new launch pad','C')
  group([a,b,c])
  self.assertEqual(a['event_id'],b['event_id'])
  self.assertNotIn('event_id',c)
  self.assertEqual(a['related'][0]['source'],'B')
 def test_separate(self):
  a=row(1,'Starship rocket completes orbital test flight 12')
  self.assertFalse(same_event(a,row(2,'Starship rocket completes orbital test flight 13')))
  self.assertFalse(same_event(a,row(3,a['title'],kind='state')))
  self.assertFalse(same_event(a,row(4,a['title'],date='2026-12-01T01:00:00+00:00')))
if __name__=='__main__':unittest.main()
