const assert=require("node:assert/strict"); const {normalize}=require("./links.js"); const cases=[["/reel/ABC_1/?igsh=secret","https://www.instagram.com/reel/ABC_1/","reel"],["https://instagram.com/reels/abc/","https://www.instagram.com/reel/abc/","reel"],["/user/reel/abc/","https://www.instagram.com/reel/abc/","reel"],["/p/T-_1/","https://www.instagram.com/p/T-_1/","post"],["https://evil.example/reel/abc/",null],["/reels/",null],["/explore/",null],["javascript:alert(1)",null]]; for(const [input,url,kind] of cases){const r=normalize(input);assert.equal(r?.url??null,url);if(kind)assert.equal(r.kind,kind)} console.log("8 URL normalization tests passed");
const {classify}=require("./links.js");const anchor=(href,label,icon)=>({getAttribute:k=>k==="href"?href:label,querySelector:()=>icon?{}:null,querySelectorAll:()=>[]});assert.equal(classify(anchor("/p/abc/","Reel",false),"https://www.instagram.com/").kind,"reel");assert.equal(classify(anchor("/p/abc/",null,true),"https://www.instagram.com/").kind,"reel");assert.equal(classify(anchor("/p/abc/",null,false),"https://www.instagram.com/").kind,"post");assert.equal(classify(anchor("/p/abc/","Reel",false),"https://www.instagram.com/").url,"https://www.instagram.com/p/abc/");console.log("4 Instagram /p/ classifier tests passed");

const y="https://www.youtube.com/";const ytID="dQw4w9WgXcQ";
const assertY=(p,expected)=>assert.equal(normalize(p,y)?.url??null,expected);
assertY("/watch?v="+ytID+"&t=99s&list=123","https://www.youtube.com/watch?v="+ytID);
assertY("/shorts/"+ytID+"?si=foo","https://www.youtube.com/shorts/"+ytID);
assertY("https://youtu.be/"+ytID,"https://www.youtube.com/watch?v="+ytID);
assertY("/playlist?list="+ytID,null);assertY("/watch?v=missing",null);
assert.equal(normalize("https://www.tiktok.com/@creator/video/7800123456789012345?is_from_webapp=1").url,"https://www.tiktok.com/@creator/video/7800123456789012345");
assert.equal(normalize("https://www.tiktok.com/@creator"),null);
assert.equal(normalize("https://www.tiktok.com/t/ABC123/").url,"https://www.tiktok.com/t/ABC123/");
console.log("8 YouTube/TikTok tests passed");


const dl = require("./links.js");
const assertCobalt=require("node:assert/strict");
const ig="https://www.instagram.com/reel/ABC/";
assertCobalt.equal(dl.cobaltUrl(ig+"?igsh=private"),"https://cobalt.tools/#"+encodeURIComponent(ig));
const post="https://www.instagram.com/p/abc/";
assertCobalt.equal(dl.cobaltUrl(post),"https://cobalt.tools/#"+encodeURIComponent(post));
const tiktok="https://www.tiktok.com/@abc/video/123456789";
assertCobalt.equal(dl.cobaltUrl(tiktok),"https://cobalt.tools/#"+encodeURIComponent(tiktok));
assertCobalt.equal(dl.cobaltUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ"),null);
assertCobalt.equal(dl.cobaltUrl("https://evilexample.net/reel/ABC/"),null);
assertCobalt.equal(dl.cobaltUrl("/reel/ABC/"),null);
console.log("6 Cobalt shortcut tests passed");
