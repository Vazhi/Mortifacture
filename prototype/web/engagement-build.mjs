// Build-time instrumentation, absent from the ordinary standalone.
export function instrumentEngagementUI(ui,build){
 function once(s,a,b){if(s.split(a).length!==2)throw Error("Engagement instrumentation anchor changed: "+a);return s.replace(a,()=>b)}
 let s=ui.replace(/\bapi\.submit\(/g,"engagementSubmit(");if(s===ui)throw Error("No command boundary");
 const mount="export function mountConversionOpening(api){";
 s=once(s,mount,mount+`
 const engagement=createEngagementRecorder(()=>({simMs:v.now,phase:v.phase,page:portraitPage,tool:portraitTool,family:portraitFamily,choice,detail:portraitDetail}),${JSON.stringify(build)});
 function engagementSubmit(state,r){try{const next=api.submit(state,r);engagement.command(r,true,state.now,next.now);return next}catch(e){engagement.command(r,false,state.now,state.now);throw e}}
 function confirm(message){const answer=window.confirm(message);engagement.note("native-confirm",{accepted:answer});return answer}
`);
 const a='const record={schema:"D-R.13-industrial-candidate",final:api.save(v),state:v},errors={};';
 s=once(s,a,a+'try{record.engagement=engagement.snapshot()}catch(e){errors.engagement=String(e?.message??e)}');
 const b='function replaceSession(state,u){restoreSession(state,u);autosaveBlocked=false;return persist()}';
 s=once(s,b,'function replaceSession(state,u){restoreSession(state,u);engagement.note("session-replaced",{simMs:v.now});autosaveBlocked=false;return persist()}');
 const c='eventIndex=v.events.length;broken=false;message="";notice="";last=performance.now();lastSave=last;';
 s=once(s,c,c+'engagement.note("session-restored",{simMs:v.now});');
 const d='showSaveCompatibility();restore();render();';
 s=once(s,d,d+'engagement.note("session-ready",{simMs:v.now});');
 return s;
}
