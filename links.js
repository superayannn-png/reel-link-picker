(function(root) {
  const insta = ["instagram.com", "www.instagram.com"];
  const youtube = ["youtube.com","www.youtube.com","m.youtube.com","youtu.be"];
  const tiktok = ["tiktok.com","www.tiktok.com","m.tiktok.com"];
  function normalize(value, base = "https://www.instagram.com/") {
    try {
      const u = new URL(value,base);
      if (!["https:","http:"].includes(u.protocol)) return null;
      if(insta.includes(u.hostname)){
        const m=u.pathname.match(/^\/(?:[A-Za-z0-9_.]+\/)?(reels?|p)\/([A-Za-z0-9_-]+)\/?$/);
        if(!m)return null;
        const kind=m[1]==="p"?"post":"reel";return {kind,url:"https://www.instagram.com/"+(kind==="reel"?"reel":"p")+"/"+m[2]+"/",platform:"instagram"};
      }
      if(youtube.includes(u.hostname)){
        let id=null;
        if(u.hostname==="youtu.be")id=u.pathname.match(/^\/([A-Za-z0-9_-]{11})\/?$/)?.[1];
        else if(u.pathname==="/watch")id=u.searchParams.get("v");
        else id=u.pathname.match(/^\/(?:shorts|live)\/([A-Za-z0-9_-]{11})\/?$/)?.[1];
        if(!id||! /^[A-Za-z0-9_-]{11}$/.test(id))return null;
        const short=u.pathname.startsWith("/shorts/");
        return {kind:short?"short":"video",url:short?"https://www.youtube.com/shorts/"+id:"https://www.youtube.com/watch?v="+id,platform:"youtube",id};
      }
      if(tiktok.includes(u.hostname)){
        const m=u.pathname.match(/^\/(@[A-Za-z0-9_.]+)\/video\/(\d+)\/?$/);
        if(m)return {kind:"video",url:"https://www.tiktok.com/"+m[1]+"/video/"+m[2],platform:"tiktok"};
        const t=u.pathname.match(/^\/t\/([A-Za-z0-9]+)\/?$/);
        if(t)return {kind:"video",url:"https://www.tiktok.com/t/"+t[1]+"/",platform:"tiktok"};
      }
      return null;
    }catch{return null}
  }
  // Cobalt documented prefill shortcut; no network request until user clicks.
  function cobaltUrl(value){
    if(typeof value!=="string"||!value.startsWith("https://"))return null;
    const item=normalize(value);
    if(!item||!["instagram","tiktok"].includes(item.platform))return null;
    return "https://cobalt.tools/#"+encodeURIComponent(item.url);
  }
  function classify(a,base){
    const item=normalize(a.getAttribute("href"),base);
    if(!item||item.kind!=="post")return item;
    const label=(a.getAttribute("aria-label")||"").trim().toLowerCase();
    const reelIcon=a.querySelector('[aria-label="Reel" i], [aria-label="Reels" i], [alt="Reel" i], [title="Reel" i], [aria-label="Video" i], [alt="Video" i], video');
    const reelTitle=Array.from(a.querySelectorAll("svg title")).some(t=>/^(reel|video)$/i.test(t.textContent.trim()));
    return ["reel","reels","video"].includes(label)||reelIcon||reelTitle?{...item,kind:"reel"}:item;
  }
  function getLink(el){
    if(!el||typeof el.closest!=="function")return null;
    const a=el.closest("a[href]");
    if(a){const link=classify(a,location.href);if(link)return {...link,anchor:a}}
    const isYT=youtube.includes(location.hostname);
    if(!isYT)return null;
    const card=el.closest("ytd-video-renderer,ytd-grid-video-renderer,ytd-rich-item-renderer,ytd-compact-video-renderer,ytd-reel-item-renderer,yt-lockup-view-model,ytm-shorts-lockup-view-model,yt-lockup-view-model-wiz");
    if(!card)return null;
    const candidates=Array.from(card.querySelectorAll("a[href]")).map(x=>({link:classify(x,location.href),anchor:x})).filter(x=>x.link);
    const unique=new Set(candidates.map(x=>x.link.id||x.link.url));
    if(unique.size!==1)return null;
    const chosen=candidates.find(x=>x.link.kind==="short")||candidates[0];
    return {...chosen.link,anchor:card};
  }
  function visible(el){
    const r=el.getBoundingClientRect(),s=getComputedStyle(el);
    return r.width>1&&r.height>1&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth&&s.display!=="none"&&s.visibility!=="hidden"&&Number(s.opacity)!==0&&el.getClientRects().length>0;
  }
  function scan(includePosts=false){
    const seen=new Map();
    for(const a of document.querySelectorAll("a[href]")){
      const item=classify(a,location.href);
      if(!item||(!includePosts&&item.kind==="post")||!visible(a))continue;
      const key=item.platform==="youtube"?item.id:item.url;
      if(!seen.has(key)||item.kind==="short")seen.set(key,item);
    }
    return Array.from(seen.values());
  }
  root.ReelLinks={normalize,classify,getLink,visible,scan,cobaltUrl};
  if(typeof module!=="undefined")module.exports=root.ReelLinks;
})(globalThis);
