import { createEngine } from './engine.mjs';
function reference(createEngine){
  const e=createEngine();
  const commands=[
    [{op:"assign",id:1,role:"ambient"},{op:"assign",id:2,role:"animate"}],
    [],
    [{op:"assign",id:2,role:"idle"},{op:"assign",id:3,role:"animate"},{op:"assign",id:4,role:"ambient"}],
    [{op:"retire",id:1,property:"thermal"}],
    [{op:"assign",id:3,role:"idle"},{op:"forge",operator:2,property:"thermal"}],
    [{op:"retire",id:3,property:"binding"},{op:"assign",id:4,role:"animate"},{op:"assign",id:7,role:"convert"},{op:"reclaim"}],
    [{op:"forge",operator:2,property:"binding"},{op:"reclaim"}],
    [{op:"retire",id:4,property:"runic"},{op:"assign",id:9,role:"reconstruct"},{op:"reclaim"}],
    [{op:"forge",operator:2,property:"runic"},{op:"assign",id:9,role:"idle"},{op:"reclaim"}],
    [{op:"retire",id:7,property:"thermal"},{op:"assign",id:9,role:"reconstruct"},{op:"reclaim"}],
    [{op:"reincarnate",operator:12,target:2,property:"thermal",retain:"binding"},{op:"retire",id:9,property:"binding"}],
    [{op:"forge",operator:14,property:"binding"}]
  ];
  let state=e.initial("expansion");
  const trace=[];
  for(const cmd of commands){state=e.step(state,cmd);trace.push({tick:state.tick,commands:cmd,inventory:state.inventory,workers:state.workers.map(w=>({id:w.id,property:w.property,thermal:w.thermal,binding:w.binding,role:w.role,integrity:w.integrity,predecessor:w.predecessor})),events:state.events});}
  const final=state;
  const passed=final.stats.blocked===0&&final.stats.forged===4&&final.stats.reconstructed===2&&final.stats.renewed===1&&["thermal","binding","runic"].every(p=>final.stats.harvested[p]>0)&&final.workers.some(w=>w.id===14&&w.property==="thermal"&&w.predecessor===2&&w.binding>=2);
  return {passed,trace,finalStats:final.stats,finalPopulation:final.workers.length};
}
const result=reference(createEngine);
console.log(JSON.stringify(result,null,2));
if(!result.passed)process.exitCode=1;
