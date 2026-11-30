import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

const scripts=["experiments","reference","filters","reliability","recovery-experiments","opportunity-experiments","lifecycle-experiments","objective-experiments","scarcity-experiments","session-experiments","conservation-experiments","constraint-experiments","comparison-experiments","architecture-experiments","capability-experiments","contract-experiments","robustness-experiments","preparation-experiments","portfolio-experiments","sensitivity-experiments","interface-contract-experiments","origin-experiments","timed-core-experiments","timed-playtest-experiments","dependent-opening-experiments","history-opening-experiments","civilization-opening-experiments","founding-opening-experiments","progression-opening-experiments","mastery-opening-experiments","economy-opening-experiments","breakthrough-opening-experiments"];
const reports={},summary=[];
for(const name of scripts){
  const path=fileURLToPath(new URL(name+'.mjs',import.meta.url));
  const child=spawnSync(process.execPath,[path],{encoding:'utf8',maxBuffer:32*1024*1024,timeout:180_000});
  if(child.error||child.status!==0){
    console.error(name,child.error??('exit '+child.status),child.stderr,child.stdout.slice(-4000));process.exitCode=1;continue;
  }
  try{
    const r=JSON.parse(child.stdout);reports[name]=r;
    const ok=typeof r.passed==='boolean'?r.passed:Number.isInteger(r.total)&&r.passed===r.total&&Array.isArray(r.checks)&&r.checks.every(c=>c.pass===true);
    if(!ok)process.exitCode=1;
    summary.push({suite:name,passed:r.passed,total:r.total??null,ok});
    console.log(name+': '+(typeof r.passed==='boolean'?(r.passed?'PASS':'FAIL'):r.passed+'/'+r.total));
  }catch(error){console.error(name,error);process.exitCode=1;}
}
const map=JSON.parse(readFileSync(new URL('acceptance-map.json',import.meta.url),'utf8'));
const verified=[];
for(const [id,entry] of Object.entries(map.requirements)){
  const ok=entry.evidence.every(({suite,check})=>reports[suite]&&(check===null?reports[suite].passed===true:reports[suite].checks?.some(x=>x.name===check&&x.pass===true)));
  if(!ok||entry.status!=="pass"||entry.evidence.length===0){console.error("Incomplete or failed evidence: "+id);process.exitCode=1;}
  verified.push({id,ok,status:entry.status});
}
if(verified.length!==47||!Array.from({length:47},(_,i)=>'T'+String(i+1).padStart(2,'0')).every(id=>verified.some(r=>r.id===id))){console.error('Incomplete T01–T47 traceability');process.exitCode=1;}
const revision2=Object.entries(map.revision2Gates??{}).map(([id,entry])=>({id,ok:entry.status==="pass"&&entry.evidence.length>0&&entry.evidence.every(({suite,check})=>reports[suite]?.checks?.some(x=>x.name===check&&x.pass===true))}));
if(revision2.length!==6||!Array.from({length:6},(_,i)=>"R"+(i+1)).every(id=>revision2.some(g=>g.id===id&&g.ok))){console.error("Revision 2 gate evidence incomplete",revision2);process.exitCode=1;}
const total=summary.reduce((sum,r)=>sum+(r.total??0),0),passed=summary.reduce((sum,r)=>sum+(typeof r.passed==='number'?r.passed:0),0);
console.log(JSON.stringify({node:process.version,suites:summary.length,passed,total,referencePassed:reports.reference?.passed===true,requirements:verified.length,evidenceChecksPassed:verified.filter(r=>r.ok).length,revision2Gates:revision2,scopeLimited:verified.filter(r=>r.status!=='pass').map(r=>r.id),campaignDeferred:map.deferred,ok:!process.exitCode},null,2));
