/* Larklock burn slider — the laser file on the left, a simulated one-pass burn on maple on the right.
   <div class="burn" data-file="/media/laser_santa_file.webp"><canvas></canvas><input type="range"></div> */
(function(){
  document.querySelectorAll('.burn[data-file]').forEach(box=>{
    const cv=box.querySelector('canvas'),rg=box.querySelector('input'),img=new Image();
    img.src=box.dataset.file;
    img.onload=()=>{
      const W=img.width,H=img.height;cv.width=W;cv.height=H;
      const x=cv.getContext('2d');x.drawImage(img,0,0);
      const src=x.getImageData(0,0,W,H),burn=x.createImageData(W,H),d=src.data,o=burn.data;
      const maple=[242,208,158],char=[74,38,16];
      for(let i=0;i<d.length;i+=4){
        const g=d[i]/255,cx=((i/4)%W)/W*2-1,cy=Math.floor(i/4/W)/H*2-1;
        const inside=cx*cx+cy*cy<1.0;
        const t=Math.pow(1-g,1.15)*.92;
        const grain=.96+.04*Math.sin((i/4%W)*.08+Math.sin(Math.floor(i/4/W)*.01)*4);
        for(let k=0;k<3;k++)o[i+k]=inside?(maple[k]*(1-t)+char[k]*t)*grain:0;
        o[i+3]=inside?255:0;
      }
      const draw=()=>{const s=rg.value/100*W;x.clearRect(0,0,W,H);x.putImageData(src,0,0);x.putImageData(burn,0,0,s,0,W-s,H);
        x.strokeStyle='#E8743A';x.lineWidth=3;x.shadowColor='#FF8A3D';x.shadowBlur=18;x.beginPath();x.moveTo(s,0);x.lineTo(s,H);x.stroke();x.shadowBlur=0;};
      rg.addEventListener('input',draw);draw();
    };
  });
})();
