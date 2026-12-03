#!/usr/bin/env python3
"""Read JSON RAW_DATA from an OPS sample HTML; never execute uploaded JavaScript."""
import argparse,json,re
from pathlib import Path

def convert(file,repo,name):
 s=Path(file).read_text(encoding='utf-8');m=re.search(r'const\s+RAW_DATA\s*=\s*',s)
 if not m:raise ValueError('No supported RAW_DATA object; use source tools and reviewed knowledge model')
 raw,_=json.JSONDecoder().raw_decode(s[m.end():]);modules=[];units=[]
 for pid,p in raw.items():
  for code,title,rows in p['modules']:
   mid=pid+'-'+code.lower();rr=[]
   for row in rows:
    ident,l2,l3,action,standard,pitfall,basis,q1,redline=row
    rr.append({'id':ident,'path':[x for x in [l2,l3] if x],'title':action,'standard':standard,'pitfall':pitfall,'basis':basis,'priority':'Q1必做' if q1 else 'Q2进阶','redline':bool(redline),'sourceRefs':['ops-source']})
    units.append({'id':'u-'+ident,'sourceId':'ops-source','disposition':'included','targets':[ident]})
   body='## 原资料规则与条件\n\n'+'\n'.join('- '+x for x in p.get('algoNotes',[]))+'\n\n## 原资料红线\n\n'+'\n'.join('- '+x for x in p.get('redlines',[]))
   modules.append({'id':mid,'title':p['name']+' · '+title,'summary':title+'：'+str(len(rr))+'条原始检查记录，保留适用条件、层级与依据标签。','category':p['name'],'tags':[p['name']],'body':body,'sourceRefs':['ops-source'],'records':rr})
   units.append({'id':'u-'+mid,'sourceId':'ops-source','disposition':'included','targets':[mid]})
 return {'schemaVersion':1,'project':{'name':name,'description':'按采用原稿整理的完整资料；来源中的平台规则和经验阈值未因转成网页而重新认证。','repo':repo,'template':'ops-sop','layout':'cards'},'features':{'checklist':True,'protocol':False},'sources':[{'id':'ops-source','title':'用户采用的OPS·SOP原稿','locator':'https://github.com/wakazhangjiahuang/ops-sop-kb-workbench','publish':True}],'modules':modules,'sourceUnits':units,'expected':{'moduleCount':len(modules),'recordCount':sum(len(m['records']) for m in modules)}}
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('html');p.add_argument('--repo',required=True);p.add_argument('--name',default='SOP资料知识库');p.add_argument('--output',required=True);a=p.parse_args()
 d=convert(a.html,a.repo,a.name);Path(a.output).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n',encoding='utf-8');print(json.dumps(d['expected']))
