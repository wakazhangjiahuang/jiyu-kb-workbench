import copy,json,tempfile,unittest
from pathlib import Path
from workbench import BASE,build,digest,load,validate

class Contracts(unittest.TestCase):
 def setUp(self):self.d=load(BASE/'assets/minimal-knowledge.json')
 def test_normal(self):self.assertEqual(validate(self.d),[])
 def test_missing_source(self):
  self.d['sources']=[];self.assertTrue(validate(self.d))
 def test_hierarchy(self):
  self.d['modules'][0]['records'][0]['path']=['一级','二级','三级','第四层'];self.assertEqual(validate(self.d),[])
  with tempfile.TemporaryDirectory() as out:
   build(self.d,out);r=load(Path(out)/'registries/items/guide.json')['records'][0]
   self.assertEqual(r['path'],['一级','二级','三级','第四层'])
 def test_bad_id(self):
  self.d['modules'][0]['id']='../escape';self.assertTrue(validate(self.d))
 def test_undefined_variable(self):
  self.d['modules'][1]['body']='{{不存在}}';self.assertTrue(validate(self.d))
 def test_no_private_source(self):
  self.d['sources'][0]['publish']=False;self.assertTrue(validate(self.d))
 def test_unmapped_content(self):
  self.d['sourceUnits']=self.d['sourceUnits'][:1];self.assertTrue(validate(self.d))
 def test_unmanaged_file_preserved(self):
  with tempfile.TemporaryDirectory() as out:
   p=Path(out);(p/'index.html').write_text('user page')
   with self.assertRaises(ValueError):build(self.d,out)
   self.assertEqual((p/'index.html').read_text(),'user page');self.assertFalse((p/'knowledge.json').exists())
 def test_duplicate_and_revision(self):
  with tempfile.TemporaryDirectory() as out:
   build(self.d,out);first=(Path(out)/'registries/index.json').read_bytes();build(self.d,out)
   self.assertEqual(first,(Path(out)/'registries/index.json').read_bytes())
   revised=copy.deepcopy(self.d);revised['modules'][0]['body']='revised'
   with self.assertRaises(ValueError):build(revised,out)
   self.assertEqual(load(Path(out)/'knowledge.json')['modules'][0]['body'],self.d['modules'][0]['body'])
   revised['changes']=[{'id':'guide','action':'update','previousHash':digest(self.d['modules'][0]),'reason':'用户采用修订稿'}]
   build(revised,out);self.assertEqual(load(Path(out)/'knowledge.json')['modules'][0]['body'],'revised')
 def test_partial_input_preserves_old(self):
  with tempfile.TemporaryDirectory() as out:
   build(self.d,out);partial=copy.deepcopy(self.d);partial['modules']=partial['modules'][1:];partial['sourceUnits']=partial['sourceUnits'][1:];partial.pop('expected')
   build(partial,out);self.assertEqual(len(load(Path(out)/'knowledge.json')['modules']),2)
 def test_template_compatibility_and_offline(self):
  for theme in ['jiyu','ops-sop']:
   with tempfile.TemporaryDirectory() as out:
    self.d['project']['template']=theme;build(self.d,out);p=Path(out)
    for file in ['index.html','workbench/index.html','workbench/content.html']:
     text=(p/file).read_text();self.assertNotIn('https://cdn',text);self.assertIn('knowledge-revision',text)
    self.assertTrue((p/'assets/templates'/f'{theme}.css').exists())
 def test_output_symlink_rejected(self):
  with tempfile.TemporaryDirectory() as out,tempfile.TemporaryDirectory() as other:
   (Path(out)/'assets').symlink_to(other,target_is_directory=True)
   with self.assertRaises(ValueError):build(self.d,out)
if __name__=='__main__':unittest.main()
