/* Visit counter (GoatCounter: no cookies, no personal details). Our own browsers are left out: open larklock.com/?ja once in each of them, ?ja=0 brings the counting back. */
(()=>{
const CODE='larklock',K='lk-ja',q=new URLSearchParams(location.search).get('ja');let me=q!==null&&q!=='0';
try{if(q==='0')localStorage.removeItem(K);else if(me)localStorage.setItem(K,'1');me=me||localStorage.getItem(K)==='1';}catch(e){/* private window: the address alone still works */}
if(q!==null)addEventListener('DOMContentLoaded',()=>{const d=document.createElement('div');d.setAttribute('role','status');d.lang='pl';d.textContent=me?'Twoje wej\u015bcia nie s\u0105 liczone w tej przegl\u0105darce.':'Wej\u015bcia z tej przegl\u0105darki s\u0105 znowu liczone.';
  d.style.cssText='position:fixed;left:16px;right:16px;bottom:16px;z-index:2147483000;margin:auto;max-width:440px;padding:15px 18px;border-radius:12px;background:#F6F1E7;color:#17352C;font:600 17px/1.4 Manrope,system-ui,sans-serif;text-align:center;box-shadow:0 10px 40px #0009';document.body.append(d);setTimeout(()=>d.remove(),8000);});
if(!CODE||me||navigator.webdriver||location.hostname!=='larklock.com')return;
const s=document.createElement('script');s.async=true;s.src='https://gc.zgo.at/count.js';s.dataset.goatcounter=`https://${CODE}.goatcounter.com/count`;document.head.append(s);
/* one line per click that leaves for a shop, named after the product page or the product it points to */
const name=u=>{const id=(u.match(/listing\/(\d+)/)||[])[1],p=id&&(window.CAT||[]).find(x=>String(x.e)===id);return p?p.n:(location.pathname.match(/^\/shop\/([\w-]+)\//)||[])[1]||(id?'listing '+id:'shop front');};
addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href*="etsy.com"],a[href*="superhivemarket.com"]');if(a&&window.goatcounter&&window.goatcounter.count)window.goatcounter.count({path:(a.href.includes('etsy.com')?'to Etsy: ':'to Superhive: ')+name(a.href),title:'Click to the shop',event:true});},true);
})();
