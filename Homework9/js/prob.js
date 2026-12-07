function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
function makeRng(seed){const r=mulberry32(seed>>>0);return ()=>r();}
function expovariate(lam,rng){return -Math.log(1-rng())/lam;}
function poissonProcess(lam,n,seed){const rng=makeRng(seed);const taus=[];let t=0;for(let i=0;i<n;i++){const tau=expovariate(lam,rng);taus.push(tau);t+=tau;}const T=[];let acc=0;for(const x of taus){acc+=x;T.push(acc);}return {taus,T};}
function mean(a){return a.reduce((s,x)=>s+x,0)/a.length;}
function variance(a){const m=mean(a);return a.reduce((s,x)=>s+(x-m)**2,0)/a.length;}
function solve3(A,b){const M=A.map((r,i)=>[...r,b[i]]);for(let i=0;i<3;i++){let p=i;for(let k=i+1;k<3;k++)if(Math.abs(M[k][i])>Math.abs(M[p][i]))p=k;[M[i],M[p]]=[M[p],M[i]];const piv=M[i][i]||1e-12;for(let j=i;j<4;j++)M[i][j]/=piv;for(let k=0;k<3;k++){if(k===i)continue;const f=M[k][i];for(let j=i;j<4;j++)M[k][j]-=f*M[i][j];}}return [M[0][3],M[1][3],M[2][3]];}