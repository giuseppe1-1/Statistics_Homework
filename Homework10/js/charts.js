const NS='http://www.w3.org/2000/svg';
function svgEl(tag,attrs={}){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);return e;}
function clear(svg){while(svg.firstChild)svg.removeChild(svg.firstChild);}
function axes(svg,W,H,pad,xr,yr){
  clear(svg);svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const g=svgEl('g');svg.appendChild(g);
  const x0=pad.l,y0=H-pad.b,x1=W-pad.r,y1=pad.t;
  const sx=x=>x0+(x-xr[0])/(xr[1]-xr[0])*(x1-x0);
  const sy=y=>y0-(y-yr[0])/(yr[1]-yr[0])*(y0-y1);
  g.appendChild(svgEl('line',{x1:x0,y1:y0,x2:x1,y2:y0,class:'ax'}));
  g.appendChild(svgEl('line',{x1:x0,y1:y0,x2:x0,y2:y1,class:'ax'}));
  const nx=5,ny=5;
  for(let i=0;i<=nx;i++){const x=xr[0]+(xr[1]-xr[0])*i/nx;const px=sx(x);g.appendChild(svgEl('line',{x1:px,y1:y0,x2:px,y2:y0+4,class:'tk'}));const t=svgEl('text',{x:px,y:y0+16,'text-anchor':'middle',class:'tx'});t.textContent=x.toFixed(2);g.appendChild(t);}
  for(let i=0;i<=ny;i++){const y=yr[0]+(yr[1]-yr[0])*i/ny;const py=sy(y);g.appendChild(svgEl('line',{x1:x0-4,y1:py,x2:x0,y2:py,class:'tk'}));const t=svgEl('text',{x:x0-8,y:py+4,'text-anchor':'end',class:'tx'});t.textContent=y.toFixed(2);g.appendChild(t);}
  return {g,sx,sy,x0,y0,x1,y1};
}
function histogram(svg,data,bins,xr,yr,color='#4aa8ee',density=null){
  const W=420,H=300,pad={l:44,r:12,t:12,b:34};
  const A=axes(svg,W,H,pad,xr,yr);
  const counts=new Array(bins).fill(0);
  for(const v of data){const i=Math.min(bins-1,Math.max(0,Math.floor((v-xr[0])/(xr[1]-xr[0])*bins)));counts[i]++;}
  const bw=(A.x1-A.x0)/bins;
  const maxC=Math.max(...counts);
  for(let i=0;i<bins;i++){
    const h=counts[i]/(density?data.length*(xr[1]-xr[0])/bins:1);
    const hh=(h/(density?Math.max(...counts.map(c=>c/(data.length*(xr[1]-xr[0])/bins))):maxC))*(A.y0-A.y1)*0.9;
    A.g.appendChild(svgEl('rect',{x:A.x0+i*bw+1,y:A.y0-hh,width:bw-2,height:hh,fill:color,opacity:0.65}));
  }
  return A;
}
function curve(A,f,xr,color='#e8590c',dash=''){
  const pts=[];
  for(let i=0;i<=200;i++){const x=xr[0]+(xr[1]-xr[0])*i/200;const y=f(x);pts.push(`${A.sx(x)},${A.sy(y)}`);}
  A.g.appendChild(svgEl('polyline',{points:pts.join(' '),fill:'none',stroke:color,'stroke-width':2,'stroke-dasharray':dash}));
}
function scatter(A,pts,color='#4aa8ee',r=3.2){
  for(const [x,y] of pts)A.g.appendChild(svgEl('circle',{cx:A.sx(x),cy:A.sy(y),r,fill:color,opacity:0.8}));
}