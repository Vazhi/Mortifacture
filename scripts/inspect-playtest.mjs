#!/usr/bin/env node
// Validate a single exported playtest record against the engine in this checkout.
// A match establishes replay integrity, not historical build identity or gameplay acceptance.
import {readFile} from "node:fs/promises";
import {conversionOpening as api} from "../prototype/conversion-opening.mjs";
import {auditCapital} from "../prototype/capital-provenance.mjs";

function firstDifference(expected,actual,path=[]){
 if(Object.is(expected,actual))return null;
 const object=x=>x!==null&&typeof x==="object";
 const describe=x=>x===undefined?"missing":x===null?"null":Array.isArray(x)?"array("+x.length+")":typeof x==="object"?"object":typeof x;
 if(!object(expected)||!object(actual)||Array.isArray(expected)!==Array.isArray(actual)){
  const scalar=x=>x===null||["number","boolean"].includes(typeof x)?x:undefined;
  return {path,expected:describe(expected),actual:describe(actual),expectedValue:scalar(expected),actualValue:scalar(actual)};
 }
 if(Array.isArray(expected)&&expected.length!==actual.length)return {path,expectedLength:expected.length,actualLength:actual.length};
 for(const k of Object.keys(expected)){
  if(!Object.hasOwn(actual,k))return {path:[...path,k],expected:describe(expected[k]),actual:"missing"};
  const found=firstDifference(expected[k],actual[k],[...path,k]);if(found)return found;
 }
 for(const k of Object.keys(actual))if(!Object.hasOwn(expected,k))return {path:[...path,k],expected:"missing",actual:describe(actual[k])};
 return null;
}

function inspectRecord(record){
 if(!record||record.schema!=="D-R.13-industrial-candidate"||typeof record.final!=="string"||!record.state||typeof record.state!=="object"||Array.isArray(record.state))throw Error("Expected a D-R.13 playtest record from Session → Export playtest record");
 const replayed=api.load(record.final);
 const difference=firstDifference(record.state,replayed);
 let capital;
 if(!difference){try{const proof=auditCapital(replayed,{replay:false});capital={status:"match",bodyReceipts:proof.birthReceipts.length,infrastructureReceipts:proof.infrastructureReceipts.length,inscriptions:proof.inscriptions.length,masterPatterns:proof.masters.length,inscriptionRemovals:proof.removals.length,attributedGross:proof.attributedGross}}catch(error){capital={status:"mismatch",error:error.message}}}
 else capital={status:"not checked",reason:"Replay mismatch"};
 return {
  capital,
  replay:difference?"mismatch":"match",
  ...(difference?{firstDifference:difference}:{}),
  schema:replayed.schema,simulationMs:replayed.now,journalCommands:replayed.journal.length,diagnosticEvents:replayed.events.length,
  phase:replayed.phase,population:api.population(replayed),cohorts:replayed.workers.length,stock:replayed.stock,manaFraction:replayed.manaFraction,
  note:"Compared against this checkout's engine. Matching replay and capital provenance do not identify the historical source commit or establish playtest acceptance."
 };
}

async function main(){
 const args=process.argv.slice(2);
 if(args.length!==1||args[0]==="--help"||args[0]==="-h"){
  console.error("Usage: node scripts/inspect-playtest.mjs <exported-playtest-record.json>");
  return args.length===1&&(args[0]==="--help"||args[0]==="-h")?0:2;
 }
 try{
  const record=JSON.parse(await readFile(args[0],"utf8"));
  const result=inspectRecord(record);
  console.log(JSON.stringify(result,null,2));
  return result.replay==="match"&&result.capital.status==="match"?0:1;
 }catch(error){
  console.error(JSON.stringify({replay:"unverified",error:error.message},null,2));return 1;
 }
}

process.exitCode=await main();
