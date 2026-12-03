#!/usr/bin/env python3
"""GitHub deployment through the user's existing gh login. No credentials are collected."""
import argparse,json,subprocess,sys,time
from pathlib import Path
from workbench import load,validate,check_live,pages_url

def run(args,cwd,check=True):
 p=subprocess.run(args,cwd=cwd,text=True,capture_output=True)
 if check and p.returncode:raise RuntimeError(' '.join(args[:4])+': '+p.stderr.strip())
 return p

def main():
 ap=argparse.ArgumentParser(description=__doc__);ap.add_argument('site');ap.add_argument('--preflight',action='store_true');ap.add_argument('--publish',action='store_true');a=ap.parse_args();root=Path(a.site).resolve()
 try:
  d=load(root/'knowledge.json');errors=validate(d)
  if errors:raise RuntimeError('\n'.join(errors))
  if not a.preflight and not a.publish:ap.error('use --preflight or --publish after task authorization')
  run(['gh','auth','status'],root)
  repo=d['project']['repo'];meta=json.loads(run(['gh','repo','view',repo,'--json','nameWithOwner,viewerPermission,url'],root).stdout)
  if meta['viewerPermission'] not in ('ADMIN','MAINTAIN','WRITE'):raise RuntimeError('repository write permission missing')
  # Existing repository only. New repositories are created via the host after naming/visibility are adopted.
  if run(['git','rev-parse','--is-inside-work-tree'],root,False).returncode:raise RuntimeError('target must be an inspected git checkout; initialize/clone through host first')
  origin=run(['git','remote','get-url','origin'],root).stdout.strip().removesuffix('.git')
  if not(origin.endswith('/'+repo) or origin.endswith(':'+repo)):raise RuntimeError('origin differs from adopted target repository')
  branch=run(['git','branch','--show-current'],root).stdout.strip()
  if branch!='main':raise RuntimeError('adopt main or explicitly adapt workflow before publishing')
  if a.preflight:print(json.dumps({'status':'PASS','repo':repo,'branch':branch,'scope':'permissions and target only; not published'}));return
  run(['node','scripts/build-registry.mjs'],root)
  # Only stage the generated manifest and required input; unrelated assets are staged by host after review.
  managed=load(root/'.workbench-generated.json')['files']+['.workbench-generated.json']
  staged=run(['git','diff','--cached','--name-only'],root).stdout.splitlines()
  if set(staged)-set(managed):raise RuntimeError('unrelated staged files present; host must separate the adopted change')
  run(['git','add','--',*managed],root)
  if run(['git','diff','--cached','--quiet'],root,False).returncode:
   run(['git','commit','-m','feat: update reviewed knowledge website'],root)
  # Fast-forward push; never force or silently reconcile concurrent changes.
  run(['git','push','origin','main'],root)
  sha=run(['git','rev-parse','HEAD'],root).stdout.strip()
  put=run(['gh','api','-X','PUT','repos/'+repo+'/pages','-f','build_type=workflow'],root,False)
  if put.returncode:
   if '404' not in put.stderr:raise RuntimeError('Pages configuration failed: '+put.stderr)
   run(['gh','api','-X','POST','repos/'+repo+'/pages','-f','build_type=workflow'],root)
  run(['gh','workflow','run','deploy-pages.yml','--ref','main','--repo',repo],root)
  deployment=None
  for _ in range(90):
   runs=json.loads(run(['gh','run','list','--repo',repo,'--workflow','deploy-pages.yml','--commit',sha,'--json','databaseId,status,conclusion,url','--limit','5'],root).stdout)
   if runs:
    deployment=runs[0];print(json.dumps({'run':deployment},ensure_ascii=False),flush=True)
    if deployment['status']=='completed':break
   time.sleep(10)
  if not deployment or deployment['conclusion']!='success':raise RuntimeError('deployment did not complete successfully')
  base=pages_url(d['project'])
  run(['gh','repo','edit',repo,'--homepage',base+'/','--description',d['project']['description']],root)
  about=json.loads(run(['gh','repo','view',repo,'--json','homepageUrl,description'],root).stdout)
  if about['homepageUrl']!=base+'/':raise RuntimeError('About homepage readback mismatch')
  live=check_live(load(root/'knowledge.json'))
  print(json.dumps({'status':live['status'],'commit':sha,'deployment':deployment,'about':about,'live':live},ensure_ascii=False))
  if live['status']!='PASS':sys.exit(1)
 except (OSError,ValueError,RuntimeError,KeyError) as ex:print(json.dumps({'status':'BLOCKED','error':str(ex),'fallback':'Use the host GitHub connector/browser route; do not claim publication.'},ensure_ascii=False));sys.exit(1)
if __name__=='__main__':main()
