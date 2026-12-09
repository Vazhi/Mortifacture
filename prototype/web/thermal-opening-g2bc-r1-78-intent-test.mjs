import assert from "node:assert/strict";
import {restoreG2bcProof,g2bcRouteIdentity,g2bcPressureDraftStep,g2bcSameInterval,g2bcAdjustParticipant} from "./g2bc-r1-ui-intent-78.mjs";
const t={id:4,firstMember:2,cohortCount:3,count:2},route={route:"installed",lane:1,assigned:1,general:0};
const p={mode:"bank",intensity:1,manual:[t],route:"installed",routeIntent:g2bcRouteIdentity(route)};
assert.deepEqual(restoreG2bcProof(JSON.parse(JSON.stringify(p))),p);assert.equal(restoreG2bcProof({...p,manual:[t,t]}),null);assert.equal(restoreG2bcProof({...p,manual:[{...t,count:4}]}),null);assert.notEqual(g2bcRouteIdentity({...route,lane:2}),p.routeIntent);
assert.equal(g2bcPressureDraftStep("2",2,7,"minus",false),"2");assert.equal(g2bcPressureDraftStep("7",2,7,"plus",false),"7");assert.equal(g2bcPressureDraftStep("3",2,7,"max",false),"7");assert.equal(g2bcPressureDraftStep("3",1,7,"auto",true),"");assert.equal(g2bcPressureDraftStep("3",1,7,"auto",false),null);
console.log("PASS G2BC UI intent normalization and draft bounds");

const split={id:4,firstMember:3,cohortCount:2,maximum:2};
assert.equal(g2bcSameInterval(t,split),false);
assert.deepEqual(g2bcAdjustParticipant([t],split,1),[{id:4,firstMember:3,cohortCount:2,count:1}]);
assert.equal(g2bcAdjustParticipant([t],split,-1),null);
const merged={id:4,firstMember:2,cohortCount:5,maximum:5};
assert.deepEqual(g2bcAdjustParticipant([t],merged,1),[{id:4,firstMember:2,cohortCount:5,count:1}]);
assert.deepEqual(g2bcAdjustParticipant([t],{...t,maximum:3},1),[{...t,count:3}]);
assert.deepEqual(t,{id:4,firstMember:2,cohortCount:3,count:2});
console.log("PASS exact interval adjustment and immutable prior intent");
