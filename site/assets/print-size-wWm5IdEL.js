const z=Object.freeze({w:612,h:792,margin:36,header:30,footer:96,gap:18,label:14}),M=72/2.54;function H(i,n){const l=i.width*100*n/175,a=l/(i.aspect||1);return{wCm:l,hCm:a,w:l*M,h:a*M}}function I(i,n=z){const l=n.margin,a=n.w-n.margin,u=n.h-n.margin-n.header,C=n.margin+n.footer,d=a-l,c=u-C-n.label,h=[];let $=null,p=l,w=u,g=0;const j=()=>{$={items:[]},h.push($),p=l,w=u,g=0};for(const e of i){if(!(e.w>0&&e.h>0))continue;if(e.w<=d&&e.h<=c){$||j();const o=Math.min(d,Math.max(e.w,e.labelW||0));p+o>a+1e-6&&(w-=g+n.label+n.gap,p=l,g=0),w-n.label-e.h<C-1e-6&&j(),$.items.push({id:e.id,x:p,y:w-n.label-e.h,w:e.w,h:e.h,labelY:w-n.label+4}),p+=o+n.gap,g=Math.max(g,e.h);continue}const b=Math.ceil(e.w/d),F=Math.ceil(e.h/c),E=e.w/b,S=e.h/F;for(let o=0;o<F;o++)for(let s=0;s<b;s++){j();const f=l,R=u-n.label-S;$.items.push({id:e.id,x:f-s*E,y:R-(F-1-o)*S,w:e.w,h:e.h,clip:{x:f,y:R,w:E,h:S},part:{row:o+1,col:s+1,rows:F,cols:b},labelY:u-n.label+4})}$=null}return h}const G=i=>String(i).replace(/[^\x20-\x7e]/g,"?").replace(/[\\()]/g,n=>"\\"+n),r=i=>(Math.round(i*100)/100).toString();function W(i){const n=new Uint8Array(i.length);for(let l=0;l<i.length;l++)n[l]=i.charCodeAt(l)&255;return n}function v(i,n,{title:l="Ink It Through",page:a=z}={}){if(!i.length)throw new Error("Nothing to print");const u=[],C=[];let d=0;const c=o=>{const s=typeof o=="string"?W(o):o;u.push(s),d+=s.length},h=[],$=()=>(h.push(null),h.length),p=$(),w=$(),g=$(),j=$(),e={};for(const o of new Set(i.flatMap(s=>s.items.map(f=>f.id)))){const s=n[o];if(!s||!s.jpeg)throw new Error("Missing artwork");e[o]=$()}const b=[];i.forEach((o,s)=>{const f=$(),R=$();b.push(f);const D=[...new Set(o.items.map(t=>t.id))].map(t=>`/Im${e[t]} ${e[t]} 0 R`).join(" ");let m="";const P=(t,B,T,O,A)=>{m+=`BT /${A?"F2":"F1"} ${T} Tf ${r(t)} ${r(B)} Td (${G(O)}) Tj ET
`};P(a.margin,a.h-a.margin-14,13,l,!0),P(a.w-a.margin-70,a.h-a.margin-14,9,`Page ${s+1} of ${i.length}`);for(const t of o.items){const B=n[t.id];t.clip?m+=`q ${r(t.clip.x)} ${r(t.clip.y)} ${r(t.clip.w)} ${r(t.clip.h)} re W n
`:m+=`q
`,m+=`${r(t.w)} 0 0 ${r(t.h)} ${r(t.x)} ${r(t.y)} cm /Im${e[t.id]} Do Q
`;const T=t.clip||t;m+=`q 0.6 G 0.5 w [3 3] 0 d ${r(T.x)} ${r(T.y)} ${r(T.w)} ${r(T.h)} re S Q
`;const O=T.x,A=t.part?`  part ${(t.part.row-1)*t.part.cols+t.part.col} of ${t.part.rows*t.part.cols} (row ${t.part.row}, column ${t.part.col}): line up the edges`:"";P(O,t.labelY,9,`${B.name}  ${B.note||""}${A}`,!!t.part)}const x=a.margin,y=a.margin+22;m+=`q 0 G 1 w ${r(x)} ${r(y)} 72 72 re S Q
`,m+=`q 0 G 1 w ${r(x+96)} ${r(y)} m ${r(x+96+5*M)} ${r(y)} l S`;for(let t=0;t<=5;t++)m+=` ${r(x+96+t*M)} ${r(y)} m ${r(x+96+t*M)} ${r(y+(t%5?6:12))} l S`;m+=` Q
`,P(x+22,y+31,9,"1 inch"),P(x+96,y+18,9,"5 cm"),P(x,a.margin+6,9,"Print at 100% (Actual size, no Fit to page). The square should measure exactly 1 inch.");const q=W(m);h[R-1]=()=>{c(`<< /Length ${q.length} >>
stream
`),c(q),c(`
endstream`)},h[f-1]=()=>c(`<< /Type /Page /Parent ${w} 0 R /MediaBox [0 0 ${a.w} ${a.h}] /Resources << /Font << /F1 ${g} 0 R /F2 ${j} 0 R >> /XObject << ${D} >> >> /Contents ${R} 0 R >>`)}),h[p-1]=()=>c(`<< /Type /Catalog /Pages ${w} 0 R >>`),h[w-1]=()=>c(`<< /Type /Pages /Kids [${b.map(o=>o+" 0 R").join(" ")}] /Count ${b.length} >>`),h[g-1]=()=>c("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"),h[j-1]=()=>c("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");for(const[o,s]of Object.entries(e)){const f=n[o].jpeg;h[s-1]=()=>{c(`<< /Type /XObject /Subtype /Image /Width ${f.width} /Height ${f.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${f.data.length} >>
stream
`),c(f.data),c(`
endstream`)}}c(`%PDF-1.4
%âãÏÓ
`),h.forEach((o,s)=>{C[s]=d,c(`${s+1} 0 obj
`),o(),c(`
endobj
`)});const F=d;c(`xref
0 ${h.length+1}
0000000000 65535 f 
`);for(const o of C)c(String(o).padStart(10,"0")+` 00000 n 
`);c(`trailer
<< /Size ${h.length+1} /Root ${p} 0 R >>
startxref
${F}
%%EOF
`);const E=new Uint8Array(d);let S=0;for(const o of u)E.set(o,S),S+=o.length;return E}function N(i){const n=l=>(l/2.54).toFixed(1);return`${n(i.wCm)} x ${n(i.hCm)} in (${i.wCm.toFixed(1)} x ${i.hCm.toFixed(1)} cm)`}export{z as PAGE,v as buildPrintPdf,I as layoutPrint,H as pieceSize,N as sizeNote};
