/* One free bingo card: card 01 of the real set at 300 dpi with the visitor's name, placed at true 5 x 7 in on a Letter or A4 page.
   The PDF is written here in the browser; the name never leaves the page. */
(()=>{
const F={"bach": {"w": 1500, "h": 2100, "x": 0.439, "y": 0.1746, "fw": 0.3611, "fh": 0.0258}, "baby": {"w": 1500, "h": 2100, "x": 0.4161, "y": 0.1746, "fw": 0.3611, "fh": 0.0258}, "bridal": {"w": 1500, "h": 2100, "x": 0.439, "y": 0.1746, "fw": 0.3611, "fh": 0.0258}, "nye": {"w": 1500, "h": 2100, "x": 0.3651, "y": 0.1746, "fw": 0.3611, "fh": 0.0258}, "retire": {"w": 1500, "h": 2100, "x": 0.4011, "y": 0.1746, "fw": 0.3611, "fh": 0.0258}};
const A4=!/^en-(US|CA)$|^es-MX$/i.test(navigator.language||'')&&!/^en$/i.test(navigator.language||'');
async function jpeg(occ,name,color){const f=F[occ],im=new Image();im.src=`/media/free/${occ}.jpg`;await im.decode();
  const c=document.createElement('canvas');c.width=f.w;c.height=f.h;const g=c.getContext('2d');g.drawImage(im,0,0);
  const n=name.trim();if(n){let s=58;const set=()=>g.font=`italic 400 ${s}px "Playfair Display", serif`;await document.fonts.load('italic 400 58px "Playfair Display"');set();const mw=f.fw*f.w-24,tw=g.measureText(n).width;if(tw>mw){s*=mw/tw;set();}
    g.fillStyle=color;g.textBaseline='alphabetic';g.fillText(n,f.x*f.w+12,(f.y+f.fh)*f.h-12);}
  const b=await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('no image')),'image/jpeg',.92));return{f,data:new Uint8Array(await b.arrayBuffer())};}
function pdf(img,w,h,lines){const PW=A4?595.28:612,PH=A4?841.89:792,cw=360,ch=504,x=(PW-cw)/2,y=(PH-ch)/2+14,enc=new TextEncoder(),parts=[],off=[];let len=0;
  const put=d=>{const u=typeof d==='string'?enc.encode(d):d;parts.push(u);len+=u.length;},obj=(n,d)=>{off[n]=len;put(`${n} 0 obj\n`);(Array.isArray(d)?d:[d]).forEach(put);put('\nendobj\n');};
  const m=[];for(const[X,sx]of[[x,-1],[x+cw,1]])for(const[Y,sy]of[[y,-1],[y+ch,1]])m.push(`${X} ${Y+sy*6} m ${X} ${Y+sy*20} l S ${X+sx*6} ${Y} m ${X+sx*20} ${Y} l S`);
  const s=`q ${cw} 0 0 ${ch} ${x} ${y} cm /I Do Q 0.6 G 0.5 w ${m.join(' ')} 0.35 g BT /H 9 Tf ${lines.map((l,i)=>`1 0 0 1 ${x} ${y-40-i*14} Tm (${l.replace(/[()\\]/g,'\\$&')}) Tj`).join(' ')} ET`;
  put('%PDF-1.4\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,'<</Type/Pages/Kids[3 0 R]/Count 1>>');
  obj(3,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${PW} ${PH}]/Resources<</XObject<</I 5 0 R>>/Font<</H 6 0 R>>>>/Contents 4 0 R/Annots[7 0 R]>>`);
  obj(4,`<</Length ${s.length}>>stream\n${s}\nendstream`);obj(5,[`<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${img.length}>>stream\n`,img,'\nendstream']);
  obj(6,'<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>');obj(7,`<</Type/Annot/Subtype/Link/Rect[${x} ${y-58} ${x+cw} ${y-28}]/Border[0 0 0]/A<</S/URI/URI(${pdf.url})>>>>`);
  const xr=len;put(`xref\n0 8\n0000000000 65535 f \n${off.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')}trailer<</Size 8/Root 1 0 R>>\nstartxref\n${xr}\n%%EOF`);
  return new Blob(parts,{type:'application/pdf'});}
window.freeCard=async(occ,name,o)=>{const{f,data}=await jpeg(occ,name,o.c.dark);pdf.url='https://larklock.etsy.com/listing/'+o.id;
  return pdf(data,f.w,f.h,['Print at 100% and cut on the marks. This is card 01 of 30.',`The full set, with every card different: etsy.com/listing/${o.id}`]);};
})();
