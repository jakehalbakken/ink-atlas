// Local design controls for the supplied black prisms with red and blue rays.
// Originals and user imports are never overwritten. Silhouette extraction here
// is specific to the example collection and should not be applied to arbitrary art.
export const rayModes = ['Original','Fan','Laser','Waves','Cross','No rays'];
export const inkModes = ['Original','Black','Red','Blue','Swap'];
function sheet(w,h) {
  const c=document.createElement('canvas'); c.width=w;c.height=h;return c;
}
export function mixInk(source,ray='Original',tint='Original') {
  if(ray==='Original' && tint==='Original')return source;
  const w=source.width,h=source.height,c=sheet(w,h),g=c.getContext('2d',{willReadFrequently:true});
  g.drawImage(source,0,0);
  if(ray!=='Original'){
    const image=g.getImageData(0,0,w,h),p=image.data;
    // Find the first opaque part of the center from each side for every scanline.
    const rows=[];
    for(let y=0;y<h;y++){
      let a=w,b=-1;
      for(let x=0;x<w;x++){
        const o=4*(y*w+x);
        const color=Math.max(p[o],p[o+1],p[o+2]);
        const mid=Math.abs(x/w-.5);
        if(color>60 || mid>.34 || (mid>.275 && color>22)){p[o+3]=0;continue}
        if(p[o+3]>45){a=Math.min(a,x);b=Math.max(b,x)}
      }
      if(b-a>w*.035 && a<w*.56 && b>w*.44)rows.push({a,b,y});
    }
    if(!rows.length)throw Error('Choose Original rays for this design.');
    const center=rows.reduce((best,row)=>Math.abs(row.y-h*.58)<Math.abs(best.y-h*.58)?row:best);
    const low=rows.reduce((best,row)=>Math.abs(row.y-h*.68)<Math.abs(best.y-h*.68)?row:best);
    g.clearRect(0,0,w,h);
    if(ray!=='No rays'){
      for(const side of [-1,1]){
        const range=ray==='Fan'?[-.39,-.25,-.105,.045]:ray==='Cross'?[-.23,.23]:ray==='Laser'?[-.32,-.16]:[-.085,.085];
        range.forEach((v,j)=>{
          const r=ray==='Fan'?low:center;
          const x=side<0?r.a+1:r.b-1, x1=side<0?2:w-2;
          const y=r.y+(ray==='Cross'?(j?-.05:.05):ray==='Waves'?(j?.065:-.065):0)*h;
          g.beginPath();g.moveTo(x,y);
          if(ray==='Waves'){
            for(let k=1;k<=85;k++){
              const t=k/85;g.lineTo(x+(x1-x)*t,y+Math.sin(t*2*Math.PI)*h*.11);
            }
          }else{
            const target=Math.min(h-2,Math.max(2,y+v*h));
            const thick=w*(ray==='Fan'?.006:ray==='Cross'?.012:.015);
            g.lineTo(x,y-thick);g.lineTo(x1,target);g.lineTo(x,y+thick);g.closePath();
          }
          g.fillStyle=g.strokeStyle=j%2?'#123ccd':'#e61a22';g.lineWidth=Math.max(1,w*.0025);
          if(ray==='Waves'){g.lineWidth=w*.009;g.stroke()}else{g.fill();g.stroke()}
        });
      }
    }
    const silhouette=sheet(w,h);silhouette.getContext('2d').putImageData(image,0,0);
    g.drawImage(silhouette,0,0);silhouette.width=silhouette.height=0;
  }
  if(tint!=='Original'){
    const data=g.getImageData(0,0,w,h),p=data.data;
    const rgb={Black:[12,12,14],Blue:[23,56,166],Red:[180,29,28]}[tint];
    for(let i=0;i<p.length;i+=4){
      if(!p[i+3])continue;
      if(tint==='Swap'){const r=p[i];p[i]=p[i+2];p[i+2]=r}
      else if(rgb){p[i]=rgb[0];p[i+1]=rgb[1];p[i+2]=rgb[2]}
    }
    g.putImageData(data,0,0);
  }
  return c;
}
