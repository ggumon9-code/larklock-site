/* Save a file for the visitor: a normal download on the live site. */
window.lkPreview=false;
window.lkSave=async(blob,name)=>{
  const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);};
window.lkBlob=c=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('no image')),'image/png'));
