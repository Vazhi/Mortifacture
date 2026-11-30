// Provisional D2-13 excess containment law. Integer stock and fixed global 1s loss ticks.
export const containmentTick=1000;
export const containmentScale=1000000;
export const containmentParameters=Object.freeze({mana:{a:1,h:16},remains:{a:1,h:16},material:{a:1,h:8},crystal:{a:.25,h:4},compact:{a:.25,h:4},matrix:{a:.25,h:2}});
const containmentExpFraction=[1000000,1044274,1090508,1138789,1189207,1241858,1296840,1354256,1414214,1476826,1542211,1610490,1681793,1756252,1834008,1915207];
export function containmentRateMicro(k,e){if(!Number.isSafeInteger(e)||e<0)throw Error("Invalid excess");if(!e)return 0;const {a,h}=containmentParameters[k],whole=Math.floor(e/h),r=(e%h)*16/h;return whole>=40?Number.MAX_SAFE_INTEGER:Math.min(Number.MAX_SAFE_INTEGER,Math.round(a*(containmentExpFraction[r]*2**whole-containmentScale)))}
export function containmentLossStep(k,e,fraction){if(!e)return {loss:0,fraction:0};const credit=BigInt(containmentRateMicro(k,e))+BigInt(fraction),n=Number(credit/BigInt(containmentScale)),loss=Math.min(e,n);return {loss,fraction:loss===e?0:Number(credit%BigInt(containmentScale))}}
