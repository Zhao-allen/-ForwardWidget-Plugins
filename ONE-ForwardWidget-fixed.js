/*
 * ONE ForwardWidget source
 * Ported from the supplied WeBox ONE source.
 * Crypto: pure JavaScript MD5 + AES-128-CBC (PKCS#7).
 * Notes: API authorization errors are preserved; no access-control bypass.
 */
var WidgetMetadata = {
  id: "user.one",
  title: "ONE一个",
  description: "ONE 内容源：最新、热门、地区分类、搜索、详情与播放线路",
  author: "ONE ForwardWidget port",
  site: "https://github.com/InchStudio/ForwardWidgets",
  version: "1.0.0",
  requiredVersion: "0.0.1",
  detailCacheDuration: 30,
  modules: [
    { id: "loadNew", title: "最新视频", description: "按发布时间排序", functionName: "loadNew", cacheDuration: 120, params: [{ name: "page", title: "页码", type: "page" }, { name: "count", title: "数量", type: "count" }] },
    { id: "loadHot", title: "热门视频", description: "按热度排序", functionName: "loadHot", cacheDuration: 120, params: [{ name: "page", title: "页码", type: "page" }, { name: "count", title: "数量", type: "count" }] },
    { id: "loadJp", title: "日本", functionName: "loadJp", cacheDuration: 120, params: [{ name: "page", title: "页码", type: "page" }, { name: "count", title: "数量", type: "count" }] },
    { id: "loadCn", title: "国产", functionName: "loadCn", cacheDuration: 120, params: [{ name: "page", title: "页码", type: "page" }, { name: "count", title: "数量", type: "count" }] },
    { id: "loadUs", title: "欧美", functionName: "loadUs", cacheDuration: 120, params: [{ name: "page", title: "页码", type: "page" }, { name: "count", title: "数量", type: "count" }] },
    { id: "loadLive", title: "ONE 直播", functionName: "loadLive", cacheDuration: 120, params: [{ name: "page", title: "页码", type: "page" }, { name: "count", title: "数量", type: "count" }] },
    { id: "search", title: "搜索", functionName: "search", cacheDuration: 0, params: [{ name: "keyword", title: "关键词", type: "input" }, { name: "page", title: "页码", type: "page" }] },
    { id: "loadResource", title: "加载播放资源", functionName: "loadResource", type: "stream", cacheDuration: 0, params: [] }
  ]
};

var ONE_CFG = {
  appKey: "l*bv%Ziq000Biaog",
  appIv: "8597506002939249",
  signSalt: "m4n2hjPeYWkD6tFpqKF^3HO^h24P@idT",
  appVersion: "1.6.0",
  ua: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  seedHosts: ["https://api.2b37894.com", "https://api.35a46dd.com", "https://api.43b8477.com", "https://api.5ce3771.com", "https://api.61c76a0.com", "https://api.632d809.com", "https://api.3459381.com", "https://api.em1oifd0.com", "https://api.j7y675.com"],
  pageSize: 24
};
var ONE_SESSION_KEY = "one:session:v2";
var ONE_SESSION = null;
var ONE_MEMORY = { newest: {}, hot: {}, category: {} };

/* ---------- MD5 ---------- */
function oneMd5(input) {
  function add32(a,b){return (a+b)>>>0;}
  function rol(x,c){return (x<<c)|(x>>>(32-c));}
  function cmn(q,a,b,x,s,t){return add32(rol(add32(add32(a,q),add32(x,t)),s),b);}
  function ff(a,b,c,d,x,s,t){return cmn((b&c)|((~b)&d),a,b,x,s,t);}
  function gg(a,b,c,d,x,s,t){return cmn((b&d)|(c&(~d)),a,b,x,s,t);}
  function hh(a,b,c,d,x,s,t){return cmn(b^c^d,a,b,x,s,t);}
  function ii(a,b,c,d,x,s,t){return cmn(c^(b|(~d)),a,b,x,s,t);}
  var str=unescape(encodeURIComponent(String(input))), n=str.length, words=[];
  for(var i=0;i<n;i++) words[i>>2]=(words[i>>2]||0)|((str.charCodeAt(i)&255)<<((i%4)*8));
  words[n>>2]=(words[n>>2]||0)|(0x80<<((n%4)*8));
  words[(((n+8)>>>6)<<4)+14]=n*8;
  var a=1732584193,b=-271733879,c=-1732584194,d=271733878;
  for(var k=0;k<words.length;k+=16){
    var oa=a,ob=b,oc=c,od=d,x=words;
    a=ff(a,b,c,d,x[k]||0,7,-680876936); d=ff(d,a,b,c,x[k+1]||0,12,-389564586); c=ff(c,d,a,b,x[k+2]||0,17,606105819); b=ff(b,c,d,a,x[k+3]||0,22,-1044525330);
    a=ff(a,b,c,d,x[k+4]||0,7,-176418897); d=ff(d,a,b,c,x[k+5]||0,12,1200080426); c=ff(c,d,a,b,x[k+6]||0,17,-1473231341); b=ff(b,c,d,a,x[k+7]||0,22,-45705983);
    a=ff(a,b,c,d,x[k+8]||0,7,1770035416); d=ff(d,a,b,c,x[k+9]||0,12,-1958414417); c=ff(c,d,a,b,x[k+10]||0,17,-42063); b=ff(b,c,d,a,x[k+11]||0,22,-1990404162);
    a=ff(a,b,c,d,x[k+12]||0,7,1804603682); d=ff(d,a,b,c,x[k+13]||0,12,-40341101); c=ff(c,d,a,b,x[k+14]||0,17,-1502002290); b=ff(b,c,d,a,x[k+15]||0,22,1236535329);
    a=gg(a,b,c,d,x[k+1]||0,5,-165796510); d=gg(d,a,b,c,x[k+6]||0,9,-1069501632); c=gg(c,d,a,b,x[k+11]||0,14,643717713); b=gg(b,c,d,a,x[k]||0,20,-373897302);
    a=gg(a,b,c,d,x[k+5]||0,5,-701558691); d=gg(d,a,b,c,x[k+10]||0,9,38016083); c=gg(c,d,a,b,x[k+15]||0,14,-660478335); b=gg(b,c,d,a,x[k+4]||0,20,-405537848);
    a=gg(a,b,c,d,x[k+9]||0,5,568446438); d=gg(d,a,b,c,x[k+14]||0,9,-1019803690); c=gg(c,d,a,b,x[k+3]||0,14,-187363961); b=gg(b,c,d,a,x[k+8]||0,20,1163531501);
    a=gg(a,b,c,d,x[k+13]||0,5,-1444681467); d=gg(d,a,b,c,x[k+2]||0,9,-51403784); c=gg(c,d,a,b,x[k+7]||0,14,1735328473); b=gg(b,c,d,a,x[k+12]||0,20,-1926607734);
    a=hh(a,b,c,d,x[k+5]||0,4,-378558); d=hh(d,a,b,c,x[k+8]||0,11,-2022574463); c=hh(c,d,a,b,x[k+11]||0,16,1839030562); b=hh(b,c,d,a,x[k+14]||0,23,-35309556);
    a=hh(a,b,c,d,x[k+1]||0,4,-1530992060); d=hh(d,a,b,c,x[k+4]||0,11,1272893353); c=hh(c,d,a,b,x[k+7]||0,16,-155497632); b=hh(b,c,d,a,x[k+10]||0,23,-1094730640);
    a=hh(a,b,c,d,x[k+13]||0,4,681279174); d=hh(d,a,b,c,x[k]||0,11,-358537222); c=hh(c,d,a,b,x[k+3]||0,16,-722521979); b=hh(b,c,d,a,x[k+6]||0,23,76029189);
    a=hh(a,b,c,d,x[k+9]||0,4,-640364487); d=hh(d,a,b,c,x[k+12]||0,11,-421815835); c=hh(c,d,a,b,x[k+15]||0,16,530742520); b=hh(b,c,d,a,x[k+2]||0,23,-995338651);
    a=ii(a,b,c,d,x[k]||0,6,-198630844); d=ii(d,a,b,c,x[k+7]||0,10,1126891415); c=ii(c,d,a,b,x[k+14]||0,15,-1416354905); b=ii(b,c,d,a,x[k+5]||0,21,-57434055);
    a=ii(a,b,c,d,x[k+12]||0,6,1700485571); d=ii(d,a,b,c,x[k+3]||0,10,-1894986606); c=ii(c,d,a,b,x[k+10]||0,15,-1051523); b=ii(b,c,d,a,x[k+1]||0,21,-2054922799);
    a=ii(a,b,c,d,x[k+8]||0,6,1873313359); d=ii(d,a,b,c,x[k+15]||0,10,-30611744); c=ii(c,d,a,b,x[k+6]||0,15,-1560198380); b=ii(b,c,d,a,x[k+13]||0,21,1309151649);
    a=ii(a,b,c,d,x[k+4]||0,6,-145523070); d=ii(d,a,b,c,x[k+11]||0,10,-1120210379); c=ii(c,d,a,b,x[k+2]||0,15,718787259); b=ii(b,c,d,a,x[k+9]||0,21,-343485551);
    a=add32(a,oa);b=add32(b,ob);c=add32(c,oc);d=add32(d,od);
  }
  function hex(v){var s="";for(var j=0;j<4;j++)s+=((v>>>(j*8))&255).toString(16).padStart(2,"0");return s;}
  return hex(a)+hex(b)+hex(c)+hex(d);
}

/* ---------- AES-128-CBC, PKCS#7 ---------- */
function oneGfMul(a,b){var p=0;for(var i=0;i<8;i++){if(b&1)p^=a;var hi=a&128;a=(a<<1)&255;if(hi)a^=27;b>>=1;}return p;}
function oneGfPow(a,n){var r=1;while(n){if(n&1)r=oneGfMul(r,a);a=oneGfMul(a,a);n>>=1;}return r;}
function oneRot8(x,n){return ((x<<n)|(x>>(8-n)))&255;}
var ONE_SBOX=[], ONE_INV_SBOX=[];
(function(){for(var i=0;i<256;i++){var x=i?oneGfPow(i,254):0;var y=x^oneRot8(x,1)^oneRot8(x,2)^oneRot8(x,3)^oneRot8(x,4)^99;ONE_SBOX[i]=y;ONE_INV_SBOX[y]=i;}})();
function oneAesExpand(key){var w=key.slice(),rcon=1;for(var i=16;i<176;i+=4){var t=w.slice(i-4,i);if(i%16===0){t=[ONE_SBOX[t[1]]^rcon,ONE_SBOX[t[2]],ONE_SBOX[t[3]],ONE_SBOX[t[0]]];rcon=oneGfMul(rcon,2);}for(var j=0;j<4;j++)w[i+j]=w[i+j-16]^t[j];}return w;}
function oneAddRound(s,w,r){for(var i=0;i<16;i++)s[i]^=w[r*16+i];}
function oneSub(s,box){for(var i=0;i<16;i++)s[i]=box[s[i]];}
function oneShift(s,inv){var t=s.slice();for(var r=0;r<4;r++)for(var c=0;c<4;c++){var src=inv?(c-r+4)%4:(c+r)%4;s[r+4*c]=t[r+4*src];}}
function oneMix(s,inv){for(var c=0;c<4;c++){var i=c*4,a=s[i],b=s[i+1],d=s[i+2],e=s[i+3];if(!inv){s[i]=oneGfMul(a,2)^oneGfMul(b,3)^d^e;s[i+1]=a^oneGfMul(b,2)^oneGfMul(d,3)^e;s[i+2]=a^b^oneGfMul(d,2)^oneGfMul(e,3);s[i+3]=oneGfMul(a,3)^b^d^oneGfMul(e,2);}else{s[i]=oneGfMul(a,14)^oneGfMul(b,11)^oneGfMul(d,13)^oneGfMul(e,9);s[i+1]=oneGfMul(a,9)^oneGfMul(b,14)^oneGfMul(d,11)^oneGfMul(e,13);s[i+2]=oneGfMul(a,13)^oneGfMul(b,9)^oneGfMul(d,14)^oneGfMul(e,11);s[i+3]=oneGfMul(a,11)^oneGfMul(b,13)^oneGfMul(d,9)^oneGfMul(e,14);}}}
function oneAesBlock(block,w,inv){var s=block.slice();if(!inv){oneAddRound(s,w,0);for(var r=1;r<10;r++){oneSub(s,ONE_SBOX);oneShift(s,false);oneMix(s,false);oneAddRound(s,w,r);}oneSub(s,ONE_SBOX);oneShift(s,false);oneAddRound(s,w,10);}else{oneAddRound(s,w,10);for(var q=9;q>0;q--){oneShift(s,true);oneSub(s,ONE_INV_SBOX);oneAddRound(s,w,q);oneMix(s,true);}oneShift(s,true);oneSub(s,ONE_INV_SBOX);oneAddRound(s,w,0);}return s;}
function oneUtf8(s){var u=unescape(encodeURIComponent(String(s))),a=[];for(var i=0;i<u.length;i++)a.push(u.charCodeAt(i));return a;}
function oneFromUtf8(a){var s="";for(var i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return decodeURIComponent(escape(s));}
function oneB64Encode(a){var s="";for(var i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);if(typeof btoa==="function")return btoa(s);var chars="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",out="";for(var j=0;j<a.length;j+=3){var n=(a[j]<<16)|((a[j+1]||0)<<8)|(a[j+2]||0);out+=chars[(n>>18)&63]+chars[(n>>12)&63]+(j+1<a.length?chars[(n>>6)&63]:"=")+(j+2<a.length?chars[n&63]:"=");}return out;}
function oneB64Decode(s){var bin;if(typeof atob==="function")bin=atob(s);else{var chars="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",out="",buf=0,bits=0;for(var i=0;i<s.length;i++){var v=chars.indexOf(s[i]);if(v<0)continue;buf=(buf<<6)|v;bits+=6;if(bits>=8){bits-=8;out+=String.fromCharCode((buf>>bits)&255);}}bin=out;}var a=[];for(var j=0;j<bin.length;j++)a.push(bin.charCodeAt(j));return a;}
function oneAesEncrypt(text,keyText,ivText){var key=oneUtf8(keyText),iv=oneUtf8(ivText),data=oneUtf8(text);if(key.length!==16||iv.length!==16)throw new Error("AES key/IV 必须为 16 字节");var pad=16-data.length%16;for(var p=0;p<pad;p++)data.push(pad);var w=oneAesExpand(key),prev=iv.slice(),out=[];for(var i=0;i<data.length;i+=16){var block=data.slice(i,i+16);for(var j=0;j<16;j++)block[j]^=prev[j];var enc=oneAesBlock(block,w,false);out=out.concat(enc);prev=enc;}return oneB64Encode(out);}
function oneAesDecrypt(cipher,keyText,ivText){var key=oneUtf8(keyText),iv=oneUtf8(ivText),data=oneB64Decode(cipher);if(key.length!==16||iv.length!==16||data.length%16)throw new Error("AES 密文或密钥格式无效");var w=oneAesExpand(key),prev=iv.slice(),out=[];for(var i=0;i<data.length;i+=16){var block=data.slice(i,i+16),dec=oneAesBlock(block,w,true);for(var j=0;j<16;j++)out.push(dec[j]^prev[j]);prev=block;}var pad=out[out.length-1];if(pad<1||pad>16)throw new Error("AES padding invalid");for(var k=out.length-pad;k<out.length;k++)if(out[k]!==pad)throw new Error("AES padding invalid");out.length-=pad;return oneFromUtf8(out);}

function oneClean(v){return String(v==null?"":v).replace(/<[^>]*>/g," ").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/\s+/g," ").trim();}
function onePick(){for(var i=0;i<arguments.length;i++){var v=arguments[i];if(v!==undefined&&v!==null&&String(v).trim()!=="")return v;}return "";}
function oneEncQuery(params){if(!params)return "";return Object.keys(params).filter(function(k){return params[k]!==undefined&&params[k]!==null&&params[k]!=="";}).map(function(k){return encodeURIComponent(k)+"="+encodeURIComponent(String(params[k]));}).join("&");}
function oneUuid(){var h="0123456789abcdef",s="";for(var i=0;i<32;i++)s+=h.charAt(Math.floor(Math.random()*16));return s.slice(0,8)+"-"+s.slice(8,12)+"-4"+s.slice(13,16)+"-a"+s.slice(17,20)+"-"+s.slice(20);}
function oneLoadSession(){if(ONE_SESSION)return ONE_SESSION;try{var raw=Widget.storage.get(ONE_SESSION_KEY);if(typeof raw==="string"&&raw){var x=JSON.parse(raw);if(x&&x.uuid){ONE_SESSION=x;return x;}}}catch(e){}ONE_SESSION={uuid:oneUuid(),host:"",token:"",api:[],image:[],resource:[],fimg:[],video:[],video_hls:[],audio:[],vplay:[],vdl:[],audl:[],ts:0};return ONE_SESSION;}
function oneSaveSession(){try{Widget.storage.set(ONE_SESSION_KEY,JSON.stringify(ONE_SESSION));}catch(e){}}
function oneApplyDomains(d){if(!d)return;[["api","api"],["image","image"],["resource","resource"],["flutter_img","fimg"],["video","video"],["video_hls","video_hls"],["audio","audio"],["flutter_video_play","vplay"],["flutter_video_download","vdl"],["audio_download","audl"]].forEach(function(pair){if(Array.isArray(d[pair[0]])&&d[pair[0]].length)ONE_SESSION[pair[1]]=d[pair[0]].slice();});}
function oneHosts(){var s=oneLoadSession(),a=[];if(s.host)a.push(s.host);(s.api||[]).concat(ONE_CFG.seedHosts).forEach(function(h){if(h&&a.indexOf(h)<0)a.push(h);});return a;}
function oneHeaders(token){var s=oneLoadSession(),ts=Math.floor(Date.now()/1000),sign=oneMd5(oneMd5("0.0.0.0.3."+ts+".."+s.uuid)+ONE_CFG.signSalt);return {platform:"3",uuid:s.uuid,timestamp:String(ts),token:token===undefined?s.token||"":token,"app-version":ONE_CFG.appVersion,sign:sign,"user-key":"",ip:"0.0.0.0","User-Agent":ONE_CFG.ua,Accept:"*/*","Content-Type":"application/x-www-form-urlencoded"};}
function oneParsePayload(raw){if(raw==null)return null;var str=typeof raw==="string"?raw:JSON.stringify(raw);str=str.trim();if(!str)return null;if(str.charAt(0)==="{")try{return JSON.parse(str);}catch(e){return null;}try{return JSON.parse(oneAesDecrypt(str,ONE_CFG.appKey,ONE_CFG.appIv));}catch(e){return null;}}
async function onePostRaw(host,path,params,token){var body="",qs=oneEncQuery(params);if(qs)body=oneAesEncrypt(qs,ONE_CFG.appKey,ONE_CFG.appIv);var response=await Widget.http.post(host+"/v2.5/"+path,body,{headers:oneHeaders(token),responseType:"text",timeout:path==="bootstrap"?4000:12000});return oneParsePayload(response&&response.data!==undefined?response.data:response);}
async function oneBootstrap(force){var s=oneLoadSession();if(!force&&s.token&&s.host)return s;var hosts=oneHosts(),last=null;for(var i=0;i<hosts.length;i++){try{var json=await onePostRaw(hosts[i],"bootstrap",null,"");if(json&&Number(json.code)===200&&json.data){s.host=hosts[i];s.token=(json.data.user||{}).token||"";oneApplyDomains(json.data.domain);s.ts=Date.now();oneSaveSession();return s;}last=new Error("bootstrap 返回 "+(json&&json.code));}catch(e){last=e;}}throw last||new Error("ONE 初始化失败");}
async function oneCall(path,params){var s=await oneBootstrap(false),refreshed=false;for(;;){var hosts=oneHosts(),last=null;for(var i=0;i<hosts.length;i++){try{var data=await onePostRaw(hosts[i],path,params);if(!data){last=new Error("ONE 响应无法解析");continue;}if(Number(data.code)===200){if(s.host!==hosts[i]){s.host=hosts[i];oneSaveSession();}return data.data;}if(Number(data.code)===401){last=new Error("认证失效");break;}if([403,450].indexOf(Number(data.code))>=0)throw new Error("AUTH_REQUIRED：当前账号没有此内容的访问权限");throw new Error("ONE 接口返回错误（"+String(data.code)+"）");}catch(e){if(String(e.message||e).indexOf("AUTH_REQUIRED")===0)throw e;last=e;}}if(last&&last.message==="认证失效"&&!refreshed){refreshed=true;await oneBootstrap(true);continue;}throw new Error("ONE 暂时无法响应："+(last&&last.message||"网络错误"));}}
function oneAbsImage(path){if(!path)return "";var p=String(path),s=oneLoadSession(),enc=["gdliren123.com","u3wwetf.com","m6qzbb4.com","bdsy56.com","gzjsqx.com","k8b3rsp.com"],hosts=(s.fimg||[]).concat(s.resource||[],["https://imgpw807.s7n7ue8.com","https://imgpw807.2u7qzt7.com","https://img807.hkq57tt.com"]);hosts=hosts.filter(function(h){return h&&String(h).indexOf("imgsu807.hkq57tt.com")<0;});var h=hosts[0]||"https://img807.hkq57tt.com";if(/^https?:\/\//i.test(p)){for(var i=0;i<enc.length;i++)if(p.indexOf(enc[i])>=0){var m=p.match(/^https?:\/\/[^/]+(\/.*)$/);return h.replace(/\/$/,"")+(m?m[1]:"");}return p;}return h.replace(/\/$/,"")+(p.charAt(0)==="/"?p:"/"+p);}
function oneBestImage(a){var c=[a.thumbnail,a.thumb,a.video_cover,a.cover,a.thumb_tiny];if(Array.isArray(a.multi_pic_thumbnail))c=c.concat(a.multi_pic_thumbnail);if(Array.isArray(a.thumbnail_list))c=c.concat(a.thumbnail_list);for(var i=0;i<c.length;i++)if(c[i])return oneAbsImage(c[i]);return "";}
function oneDuration(a){var n=parseInt(a&&a.video_length,10)||0;if(n>0)return n;var t=String(a&&(a.length||a.duration)||""),m=t.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);if(m)return m[3]?+m[1]*3600+ +m[2]*60+ +m[3]:+m[1]*60+ +m[2];return 0;}
function oneDurationText(n){if(!n)return "";var h=Math.floor(n/3600),m=Math.floor(n%3600/60),s=n%60;return h?h+":"+String(m).padStart(2,"0")+":"+String(s).padStart(2,"0"):m+":"+String(s).padStart(2,"0");}
function oneStripLive(t){var m=String(t||"").match(/^\[(ONE\s*直播[^\]]*)\]\s*/i);return m?{title:String(t).slice(m[0].length).trim(),live:true}:{title:String(t||""),live:false};}
function oneTagList(a){var arr=a&&a.tags||[],out=[];for(var i=0;i<arr.length;i++){var t=arr[i],v=typeof t==="string"?t:t&&(t.slug||t.name||t.title||t.tag_name)||"";if(v)out.push(String(v).trim());}return out;}
var ONE_US=/^(欧美|美国|英国|德国|法国|意大利|西班牙|荷兰|瑞典|瑞士|奥地利|波兰|捷克|匈牙利|俄罗斯|乌克兰|巴西|墨西哥|加拿大|澳洲|澳大利亚|新西兰|印度|泰国|越南|菲律宾|印尼|马来西亚|土耳其|迪拜)$/;
function oneClassify(a){var title=String(onePick(a.title,a.video_name,"")),tags=oneTagList(a),us=0,jp=0,cn=0;for(var i=0;i<tags.length;i++){if(ONE_US.test(tags[i]))us++;else if(/^(日本|日系|日韩)$/.test(tags[i]))jp++;else if(/^(国产|国语|华语|港台|台湾|香港)$/.test(tags[i]))cn++;}if(/^\[ONE直播/i.test(title)||(/直播回放/.test(title)&&/one直播/i.test(title)))return "live";if(us&&us>=jp&&us>=cn)return "us";if(jp&&jp>=cn)return "jp";if(cn)return "cn";if(/[\u3040-\u30ff]/.test(title)||/\b[a-z]{2,5}[-_]\d{2,5}\b/i.test(title))return "jp";if(/(欧美|美国|英国|德国|法国|俄罗斯|巴西|拉美|加拿大|澳洲|印度|泰国|越南|latina|ebony|russian|blonde)/i.test(title))return "us";return "cn";}
function oneArticleItem(a){var id=String(a.id),live=oneStripLive(oneClean(onePick(a.title,a.video_name,"ONE #"+id))),cover=oneBestImage(a),desc=[];desc.push(live.live?"直播回放":({1:"图集",2:"视频",3:"视频",4:"图文",5:"音频",6:"长视频"}[a.model_id]||"内容"));if(a.author)desc.push(oneClean(a.author));if(a.published_at)desc.push(String(a.published_at).slice(0,10));if(a.views)desc.push("观看 "+a.views);if(a.like_number)desc.push("赞 "+a.like_number);var sec=oneDuration(a);return {id:id,type:"url",title:live.title,link:"one://a/"+id,mediaType:"movie",coverUrl:cover,posterPath:cover,backdropPath:cover,description:desc.join(" · "),duration:sec||undefined,durationText:oneDurationText(sec),overview:oneClean(onePick(a.description,a.subtitle))};}
function oneMonthStart(offset){var d=new Date();d.setDate(1);d.setMonth(d.getMonth()-(parseInt(offset,10)||0));return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-01";}
async function oneFetchMonth(model,offset,page,sort){var arr=await oneCall("article/discovery",{model_id:model,published_at:oneMonthStart(offset),page:page,size:ONE_CFG.pageSize,sort:sort||"published_at"});if(!Array.isArray(arr))throw new Error("ONE 目录返回格式不正确");return arr;}
async function oneMonthRows(offset,sort,page){var models=[6,3],all=[];for(var i=0;i<models.length;i++){var rows=await oneFetchMonth(models[i],offset,page,sort);all=all.concat(rows);}all.sort(function(a,b){return sort==="like_number"?(parseInt(b.like_number,10)||0)-(parseInt(a.like_number,10)||0):String(b.published_at||"").localeCompare(String(a.published_at||""));});var seen={};return all.filter(function(a){var k=String(a.id);if(seen[k])return false;seen[k]=true;return true;});}
async function oneFeed(category,page,count,sort){page=Math.max(1,parseInt(page,10)||1);count=Math.max(1,Math.min(48,parseInt(count,10)||24));var out=[],seen={},offset=0,apiPage=page,guard=0,lastSignature="";while(out.length<count&&guard++<40){var rows=await oneMonthRows(offset,sort,apiPage);if(!rows.length){offset++;apiPage=1;lastSignature="";if(offset>24)break;continue;}var signature=rows.map(function(a){return String(a.id);}).join(",");if(signature&&signature===lastSignature){offset++;apiPage=1;lastSignature="";continue;}lastSignature=signature;for(var i=0;i<rows.length;i++){var a=rows[i],id=String(a.id);if(seen[id])continue;seen[id]=true;if(category!=="all"&&oneClassify(a)!==category)continue;out.push(oneArticleItem(a));if(out.length>=count)break;}if(rows.length<ONE_CFG.pageSize)break;apiPage++;if(apiPage>20){offset++;apiPage=1;lastSignature="";}}return out;}
function oneIsPreview(a){if(String(a.video_download||""))return false;var f=String(a.video_file||"");if(!f)return !!a.preview_video;if(String(a.preview_video||"")===f||/preview|sample|_pr\.mp4|-pr\.mp4/i.test(f))return true;return false;}
function oneVideoHosts(){var s=oneLoadSession(),arr=[];[s.video,s.vdl,s.vplay,s.audl,s.audio].forEach(function(list){(list||[]).forEach(function(h){if(h&&arr.indexOf(h)<0)arr.push(String(h).replace(/\/$/,""));});});if(!arr.length)arr=["https://46e9nz.mfpt8g.com","https://f86xxm.upmf83.com"];return arr;}
function oneVideoUrl(path,kind){if(!path)return "";var p=String(path);if(/^https?:\/\//i.test(p))return p;var s=oneLoadSession(),hosts=kind==="hls"?(s.video_hls||[]):kind==="audio"?(s.audio||[]):(s.video||[]);if(!hosts.length)hosts=oneVideoHosts();return String(hosts[0]).replace(/\/$/,"")+(p.charAt(0)==="/"?p:"/"+p);}
function oneVideoLines(a){var lines=[],hosts=oneVideoHosts(),preview=oneIsPreview(a);function push(path,label,desc){if(!path)return;var p=String(path),n=/^https?:\/\//i.test(p)?1:Math.min(hosts.length,5);for(var i=0;i<n;i++)lines.push({name:label+" · 线路 "+(i+1),description:desc,url:/^https?:\/\//i.test(p)?p:hosts[i]+(p.charAt(0)==="/"?p:"/"+p)});}push(a.video_download,"MP4","ONE 直连 · 支持拖动");if(!preview&&a.video_file&&String(a.video_file)!==String(a.video_download||""))push(a.video_file,"MP4","ONE 直连 · 支持拖动");else if(preview)push(a.video_file,"预告 MP4","ONE 预告片");if((!lines.length||preview)&&a.video_hls)lines.push({name:"HLS 备用",description:"ONE HLS · 可能为加密清单",url:oneVideoUrl(a.video_hls,"hls")});if((!lines.length||preview)&&a.video_hls_h265)lines.push({name:"HLS H.265",description:"ONE HLS · 可能为加密清单",url:oneVideoUrl(a.video_hls_h265,"hls")});if(a.audio_file)lines.push({name:"音频",description:"ONE FM",url:oneVideoUrl(a.audio_file,"audio")});if(a.audio_hls)lines.push({name:"音频 HLS",description:"ONE FM · HLS",url:oneVideoUrl(a.audio_hls,"hls")});if(!lines.length&&a.preview_video)lines.push({name:"预览",description:"ONE 预览片段",url:oneVideoUrl(a.preview_video)});var seen={};return lines.filter(function(l){if(!l.url||seen[l.url])return false;seen[l.url]=true;return !/\/encry\//i.test(l.url);});}
function oneIdFromLink(link){var m=String(link||"").match(/^one:\/\/a\/(\d+)$/);if(!m)throw new Error("ONE 内容链接无效");return m[1];}
async function oneArticle(id){if(!/^\d+$/.test(String(id)))throw new Error("内容标识无效");var a=await oneCall("article/detail",{id:String(id)});if(!a||typeof a!=="object"||Array.isArray(a))throw new Error("内容不存在");return a;}
function oneEpisodeList(a){if(Array.isArray(a.collection_list)&&a.collection_list.length){var seen={};return a.collection_list.map(function(ep,i){var id=String(ep.id);if(!/^\d+$/.test(id)||seen[id])return null;seen[id]=true;return {id:id,name:oneClean(ep.video_name||ep.title)||"第 "+(ep.episode||i+1)+" 场"};}).filter(Boolean);}return oneVideoLines(a).length?[{id:String(a.id),name:oneIsPreview(a)?"预览":"正片"}]:[];}

async function loadNew(params){params=params||{};return oneFeed("all",params.page||1,params.count||24,"published_at");}
async function loadHot(params){params=params||{};return oneFeed("all",params.page||1,params.count||24,"like_number");}
async function loadCategory(params){params=params||{};var category=String(params.category||"jp");if(["jp","cn","us","live"].indexOf(category)<0)category="jp";if(category==="live"){var rows=await oneCall("article/search",{keyword:"ONE直播",model_id:0,series_category:0,page:params.page||1,size:params.count||24});if(!Array.isArray(rows))throw new Error("ONE 回放目录格式无效");return rows.map(oneArticleItem);}return oneFeed(category,params.page||1,params.count||24,"published_at");}
async function loadJp(params){params=params||{};return oneFeed("jp",params.page||1,params.count||24,"published_at");}
async function loadCn(params){params=params||{};return oneFeed("cn",params.page||1,params.count||24,"published_at");}
async function loadUs(params){params=params||{};return oneFeed("us",params.page||1,params.count||24,"published_at");}
async function loadLive(params){params=params||{};var rows=await oneCall("article/search",{keyword:"ONE直播",model_id:0,series_category:0,page:params.page||1,size:params.count||24});if(!Array.isArray(rows))throw new Error("ONE 回放目录格式无效");return rows.map(oneArticleItem);}

async function search(params){params=params||{};var q=String(params.keyword||params.query||"").trim();if(!q)return [];var page=Math.max(1,parseInt(params.page,10)||1),rows=await oneCall("article/search",{keyword:q,model_id:0,series_category:0,page:page,size:24});if(!Array.isArray(rows))throw new Error("ONE 搜索格式无效");return rows.map(oneArticleItem);}
async function loadDetail(link){var id=oneIdFromLink(link),a=await oneArticle(id),eps=oneEpisodeList(a),live=oneStripLive(oneClean(a.title||a.video_name));var detail={id:id,type:"url",title:live.title||("ONE #"+id),link:"one://a/"+id,mediaType:"movie",coverUrl:oneBestImage(a),posterPath:oneBestImage(a),description:oneClean(a.description||a.video_name),episodeItems:[]};if(eps.length){detail.episodeItems=eps.map(function(ep,i){return {id:ep.id,type:"url",title:ep.name,link:"one://a/"+ep.id,mediaType:"movie",episode:i+1};});}return detail;}
async function loadResource(params){params=params||{};var link=params.link||params.id||"",id;if(/^one:\/\/a\//.test(String(link)))id=oneIdFromLink(link);else if(/^\d+$/.test(String(link)))id=String(link);else if(/^one:\/\/a\//.test(String(params.videoUrl||"")))id=oneIdFromLink(params.videoUrl);else throw new Error("缺少 ONE 内容 ID");var a=await oneArticle(id),lines=oneVideoLines(a);if(!lines.length)throw new Error("当前内容没有可用的标准播放线路（加密 HLS 不作为普通直链返回）");return lines.map(function(l){return {name:l.name,description:l.description,url:l.url,playerType:"app",customHeaders:{"User-Agent":ONE_CFG.ua}};});}