(() => {
  if (globalThis.__reelPicker) return;
  globalThis.__reelPicker=true;
  let latest=null, target=null, hideTimer, lastKey="";
  const host=document.createElement("div");
  host.style.cssText="position:fixed;z-index:2147483647;display:none;pointer-events:none;left:0;top:0";
  const root=host.attachShadow({mode:"open"});
  root.innerHTML='<style>:host{font:12px system-ui;color:white}.box{pointer-events:auto;background:#182126;color:#fff;border:1px solid #42535b;border-radius:10px;box-shadow:0 5px 25px #0007;display:flex;align-items:center;gap:9px;padding:8px;white-space:nowrap}.url{max-width:180px;overflow:hidden;text-overflow:ellipsis}button{font:600 12px system-ui;background:#c9ff5d;color:#15200c;border:0;border-radius:6px;padding:6px 9px;cursor:pointer}</style><div class="box"><span class="url"></span><button type="button" class="copy">Copy link</button><button type="button" class="download" title="Send this Reel link to FastDL to open its download page" hidden>Download via FastDL</button></div>';
  document.documentElement.appendChild(host);
  const label=root.querySelector(".url"),button=root.querySelector(".copy"),download=root.querySelector(".download");
  function hide(){host.style.display="none";target=null}
  function delayedHide(){clearTimeout(hideTimer);hideTimer=setTimeout(hide,250)}
  async function copy(text){try{await navigator.clipboard.writeText(text)}catch{const t=document.createElement("textarea");t.value=text;t.style.cssText="position:fixed;left:-9999px";document.body.append(t);t.select();const ok=document.execCommand("copy");t.remove();if(!ok)throw Error("Clipboard unavailable")}}
  root.querySelector(".box").addEventListener("pointerenter",()=>clearTimeout(hideTimer));
  root.querySelector(".box").addEventListener("pointerleave",delayedHide);
  button.addEventListener("click",async e=>{e.preventDefault();e.stopPropagation();if(!latest)return;try{await copy(latest.url);button.textContent="Copied!";setTimeout(()=>button.textContent="Copy link",900)}catch{button.textContent="Copy in panel"}});
  download.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();const url=latest&&ReelLinks.fastdlUrl(latest.url);if(url)window.open(url,"_blank","noopener,noreferrer")});
  function locate(r){
    host.style.display="block";const w=host.offsetWidth||250,h=host.offsetHeight||40;
    let x=r.right-w-7, y=r.top+7;
    x=Math.max(4,Math.min(innerWidth-w-4,x));y=Math.max(4,Math.min(innerHeight-h-4,y));
    host.style.left=x+"px";host.style.top=y+"px";
  }
  function hover(e) {
    if(e.composedPath().includes(host))return;
    const hit=ReelLinks.getLink(e.target);
    if(!hit){delayedHide();return}
    clearTimeout(hideTimer); latest={kind:hit.kind,url:hit.url};target=hit.anchor;
    label.textContent=hit.url.replace("https://www.instagram.com/","");label.title=hit.url;
    download.hidden=!ReelLinks.fastdlUrl(latest.url);
    locate(hit.anchor.getBoundingClientRect());
    if(lastKey!==latest.url){lastKey=latest.url;chrome.runtime.sendMessage({type:"hover-link",link:latest}).catch(()=>{})}
  }
  document.addEventListener("pointerover",hover,true);
  document.addEventListener("mouseout",e=>{if(!e.relatedTarget)delayedHide()},true);
  addEventListener("scroll",()=>{if(target?.isConnected&&ReelLinks.visible(target))locate(target.getBoundingClientRect());else hide()},{capture:true,passive:true});
  addEventListener("resize",hide);
  chrome.runtime.onMessage.addListener((m,s,reply)=>{
    if(m.type==="scan-links"){reply({latest,links:ReelLinks.scan(!!m.includePosts)});return false}
  });
})();
