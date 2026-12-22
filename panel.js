let activeId=null,version=0,latest=null,links=[],lastListKey="",noticeUntil=0;
const $=id=>document.getElementById(id);
function updateCurrent(){ $("current").textContent=latest?.url||"Hover a video or Reel"; $("copy-current").disabled=!latest;$("add-current").disabled=!latest;$("open-video").disabled=!latest;$("fastdl").disabled=!latest||!ReelLinks.fastdlUrl(latest.url); }
function updateList(){ $("count").textContent=links.length+" link"+(links.length===1?"":"s"); $("copy-all").disabled=!links.length;$("add-all").disabled=!links.length;$("save-links").disabled=!links.length;const key=links.map(x=>x.url).join("\n");if(key===lastListKey)return;lastListKey=key;const list=$("list");list.replaceChildren();for(const link of links){const row=document.createElement("div");row.className="result";const txt=document.createElement("span");txt.textContent=link.url;const btn=document.createElement("button");btn.type="button";btn.textContent="Copy";btn.addEventListener("click",()=>copy(link.url));row.append(txt,btn);list.append(row)}}
async function copy(text){try{await navigator.clipboard.writeText(text);noticeUntil=Date.now()+3500;$("status").textContent="Copied to clipboard."}catch{$("status").textContent="Clipboard unavailable. Select and copy the link manually."}}
async function scan(){const v=++version;try{const [tab]=await chrome.tabs.query({active:true,lastFocusedWindow:true});if(v!==version)return;const previous=activeId;activeId=tab?.id??null;if(previous!==activeId){latest=null;updateCurrent()}if(activeId===null)throw Error();const res=await chrome.tabs.sendMessage(activeId,{type:"scan-links",includePosts:$("include-posts").checked});if(v!==version)return;latest=res.latest||latest;links=res.links||[];updateCurrent();updateList();if(Date.now()>noticeUntil)$("status").textContent=links.length?"Scroll to see new links, or refresh.":"No visible video links found. Try scrolling or include Instagram posts."}catch{if(v!==version)return;latest=null;links=[];updateCurrent();updateList();$("status").textContent="Open or refresh Instagram, YouTube or TikTok to enable the picker."}}
chrome.runtime.onMessage.addListener((m,s)=>{if(m.type==="hover-link"&&s.tab?.id===activeId){latest=m.link;updateCurrent()}});
chrome.tabs.onActivated.addListener(()=>scan());chrome.tabs.onUpdated.addListener((id,info)=>{if(id===activeId&&info.status==="complete")scan()});
$("copy-current").onclick=()=>latest&&copy(latest.url);$("copy-all").onclick=async()=>{await scan();if(links.length)copy(links.map(x=>x.url).join("\n"))};$("refresh").onclick=scan;$("include-posts").onchange=scan;let notes=$("notes");
try{notes.value=localStorage.getItem("reel-picker-notes")||""}catch{}
function saveNotes(){try{localStorage.setItem("reel-picker-notes",notes.value)}catch{}}
notes.addEventListener("input",saveNotes);
function addNotes(items){const existing=new Set(notes.value.split(/\r?\n/).map(x=>x.trim()));const fresh=[...new Set(items)].filter(x=>!existing.has(x));if(!fresh.length)return;notes.value+= (notes.value.trim()?"\n":"")+fresh.join("\n");saveNotes();noticeUntil=Date.now()+3500;$("status").textContent="Added "+fresh.length+" link(s) to notepad."}
$("copy-notes").onclick=()=>copy(notes.value);
$("add-current").onclick=()=>latest&&addNotes([latest.url]);
$("add-all").onclick=()=>addNotes(links.map(x=>x.url));
$("open-video").onclick=async()=>{if(latest)await chrome.tabs.create({url:latest.url});};
$("fastdl").onclick=async()=>{const url=latest&&ReelLinks.fastdlUrl(latest.url);if(url)await chrome.tabs.create({url});};
function saveLinkFile(items,filename){if(!items.length)return;const obj=URL.createObjectURL(new Blob([items.join("\n")+"\n"],{type:"text/plain"}));const a=document.createElement("a");a.href=obj;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(obj),1000)}
$("save-links").onclick=async()=>{await scan();saveLinkFile(links.map(x=>x.url),"video-links.txt")};
let queue=[],opened=0,opening=false;
const queueKey="reel-picker-bulk-v1";
function safeUrl(value){if(typeof value!=="string"||!value.startsWith("https://"))return null;return ReelLinks.normalize(value)?.url||null}
try{const saved=JSON.parse(localStorage.getItem(queueKey)||"{}");queue=Array.isArray(saved.urls)?[...new Set(saved.urls.map(safeUrl).filter(Boolean))]:[];opened=Number.isInteger(saved.opened)?Math.max(0,Math.min(queue.length,saved.opened)):0}catch{}
function queueRender(message){$("queue-count").textContent=queue.length+" queued / "+opened+" opened";$("queue-links").value=queue.join("\n");for(const id of ["queue-copy","queue-save","queue-clear"])$(id).disabled=!queue.length||opening;$("queue-next").disabled=opening||opened>=queue.length;if(message)$("queue-status").textContent=message;try{localStorage.setItem(queueKey,JSON.stringify({urls:queue,opened}))}catch{}}
$("queue-add").onclick=async()=>{await scan();const before=queue.length;queue=[...new Set([...queue,...links.map(x=>safeUrl(x.url)).filter(Boolean)])];queueRender("Added "+(queue.length-before)+" new link(s).")};
$("queue-copy").onclick=()=>copy(queue.join("\n"));
$("queue-save").onclick=()=>saveLinkFile(queue,"bulk-video-links.txt");
$("queue-clear").onclick=()=>{if(opening)return;queue=[];opened=0;queueRender("Queue cleared.")};
$("queue-next").onclick=async()=>{if(opening||opened>=queue.length)return;opening=true;queueRender();try{await chrome.tabs.create({url:queue[opened]});opened++;queueRender(opened===queue.length?"All links opened. Download only where the platform allows.":"Opened video "+opened+". Use its official download option if available.")}catch{queueRender("Could not open the video. Try again.")}finally{opening=false;queueRender()}};
queueRender();
scan();
