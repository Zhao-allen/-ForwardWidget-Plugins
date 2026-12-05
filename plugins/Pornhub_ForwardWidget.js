/**
 * Pornhub - ForwardWidget
 * 分类 / 搜索 / 详情直链（网页解析）
 * 说明：依赖站点 HTML 结构，改版后可能失效；请合规使用
 * v2.5.0 关闭翻译，加快加载；cn 原标题
 */
WidgetMetadata = {
  id: "forward.pornhub.tut",
  title: "Pornhub",
  version: "2.5.0",
  requiredVersion: "0.0.1",
  description: "Pornhub 分类/搜索/直链 v2.5",
  author: "ported",
  site: "https://cn.pornhub.com",
  detailCacheDuration: 600,
  modules: [
    {
      id: "hot",
      title: "当前热门",
      functionName: "loadHot",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "newest",
      title: "最新上传",
      functionName: "loadNewest",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "mostviewed",
      title: "观看最多",
      functionName: "loadMostViewed",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "bestrated",
      title: "评分最高",
      functionName: "loadBestRated",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "recommended",
      title: "为你推荐",
      functionName: "loadRecommended",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "asian",
      title: "亚洲",
      functionName: "loadAsian",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "japanese",
      title: "日本",
      functionName: "loadJapanese",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "chinese",
      title: "国产/中文",
      functionName: "loadChinese",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "korean",
      title: "韩国",
      functionName: "loadKorean",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "amateur",
      title: "业余",
      functionName: "loadAmateur",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "milf",
      title: "熟女",
      functionName: "loadMilf",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "teen",
      title: "年轻",
      functionName: "loadTeen",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "lesbian",
      title: "女同",
      functionName: "loadLesbian",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "anal",
      title: "肛交",
      functionName: "loadAnal",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "blowjob",
      title: "口交",
      functionName: "loadBlowjob",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "creampie",
      title: "内射",
      functionName: "loadCreampie",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "hardcore",
      title: "重口",
      functionName: "loadHardcore",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "vr",
      title: "VR",
      functionName: "loadVr",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "hd",
      title: "高清",
      functionName: "loadHd",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
    },
    {
      id: "loadResource",
      title: "播放资源",
      functionName: "loadResource",
      type: "stream",
      cacheDuration: 120,
      params: []
    }
  ],
  search: {
    title: "搜索",
    functionName: "search",
    params: [
      { name: "keyword", title: "关键词", type: "input" },
      { name: "page", title: "页码", type: "page" }
    ]
  }
};

// 中文站优先；失败再试 www / org
var BASE = "https://cn.pornhub.com";
var BASES = [
  "https://cn.pornhub.com",
  "https://www.pornhub.com",
  "https://www.pornhub.org"
];
var UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
var _cache = {};
var _playMap = {};
var _titleZh = {};
var CACHE_TTL = 180000;
var PLAY_TTL = 600000;
// 封面：优先直连；代理作可选（国内 weserv 常不可用）
var USE_IMG_PROXY = false;
var IMG_PROXY = "https://images.weserv.nl/?url=";
// 列表默认不翻译（避免卡加载）；详情页再翻
// 关闭翻译，直接用 cn 站原标题，加快列表/详情加载
var TRANSLATE_LIST = false;

function t(v) {
  return String(v == null ? "" : v).trim();
}

function hdrs(ref) {
  return {
    "User-Agent": UA,
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9,en-US;q=0.8,en;q=0.7",
    Referer: ref || BASE + "/",
    Cookie:
      "platform=pc; age_verified=1; accessAgeDisclaimerPH=1; accessAgeDisclaimerUk=1; lang=cn"
  };
}

function playHeaders(vid) {
  var ref = BASE + "/";
  if (vid) {
    ref = BASE + "/view_video.php?viewkey=" + encodeURIComponent(vid);
  }
  return {
    "User-Agent": UA,
    Referer: ref,
    Origin: BASE,
    Accept: "*/*",
    "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
    Connection: "keep-alive"
  };
}

function cacheGet(key) {
  var e = _cache[key];
  if (!e) return null;
  if (Date.now() > e.exp) {
    delete _cache[key];
    return null;
  }
  return e.v;
}

function cacheSet(key, v, ttl) {
  _cache[key] = { v: v, exp: Date.now() + (ttl || CACHE_TTL) };
}

function decodeEntities(s) {
  s = String(s == null ? "" : s);
  if (!s) return "";
  for (var i = 0; i < 3; i++) {
    var prev = s;
    s = s
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&#39;/g, "'")
      .replace(/&#x27;/gi, "'")
      .replace(/&#(\d+);/g, function (_, n) {
        return String.fromCharCode(parseInt(n, 10));
      })
      .replace(/&#x([0-9a-fA-F]+);/gi, function (_, n) {
        return String.fromCharCode(parseInt(n, 16));
      });
    if (s === prev) break;
  }
  return s.replace(/\s+/g, " ").trim();
}

function stripTags(s) {
  return decodeEntities(String(s || "").replace(/<[^>]+>/g, " "));
}

function cleanTitle(s) {
  s = stripTags(s);
  if (!s) return "";
  s = s
    .replace(/\s+\d{1,3}:\d{2}(?::\d{2})?\s*$/, "")
    .replace(/\s+/g, " ")
    .trim();
  if (s.length < 2) return "";
  return s;
}

function pageOf(params) {
  var page = parseInt(params && params.page, 10) || 1;
  return page < 1 ? 1 : page;
}

function httpBody(res) {
  if (res == null) return "";
  if (typeof res === "string") return res;
  if (typeof res.data === "string") return res.data;
  if (typeof res.text === "string") return res.text;
  if (typeof res.body === "string") return res.body;
  if (res.data != null && typeof res.data !== "object") return String(res.data);
  if (res.data != null && typeof res.data === "object") {
    try {
      return JSON.stringify(res.data);
    } catch (e) {}
  }
  try {
    return String(res);
  } catch (e2) {
    return "";
  }
}

async function fetchHtml(url) {
  var hit = cacheGet("html:" + url);
  if (hit) return hit;
  var res = await Widget.http.get(url, { headers: hdrs(BASE + "/") });
  var html = httpBody(res);
  // 有的环境会包一层
  if (html && html.indexOf("[object Object]") === 0) html = "";
  if (html && html.length > 400) cacheSet("html:" + url, html, CACHE_TTL);
  return html || "";
}

async function fetchHtmlMulti(pathOrUrl) {
  var path = pathOrUrl;
  var candidates = [];
  if (/^https?:\/\//i.test(pathOrUrl)) {
    candidates.push(pathOrUrl);
    // 抽出 path 换 host
    var m = pathOrUrl.match(/^https?:\/\/[^/]+(\/.*)?$/i);
    path = m && m[1] ? m[1] : "/";
  } else {
    if (path.charAt(0) !== "/") path = "/" + path;
  }
  for (var i = 0; i < BASES.length; i++) candidates.push(BASES[i] + path);

  var last = "";
  for (var j = 0; j < candidates.length; j++) {
    var u = candidates[j];
    try {
      var html = await fetchHtml(u);
      if (!html) continue;
      last = html;
      if (
        html.length > 800 &&
        (/data-video-vkey=|viewkey=|pcVideoListItem|mediaDefinitions|videoBox/i.test(
          html
        ))
      ) {
        var hm = u.match(/^https?:\/\/[^/]+/i);
        if (hm) BASE = hm[0];
        return html;
      }
    } catch (e) {}
  }
  return last || "";
}

function makeLink(vid, title, pic) {
  return (
    "ph:" +
    vid +
    "||" +
    encodeURIComponent(title || "") +
    "||" +
    encodeURIComponent(pic || "")
  );
}

function parseLink(link) {
  var listTitle = "";
  var listPic = "";
  if (typeof link === "object" && link) {
    listTitle = t(link.title || link.name || "");
    listPic = t(
      link.coverUrl || link.posterPath || link.detailPoster || link.pic || ""
    );
    link = link.link || link.id || "";
  }
  link = t(link);
  if (link.indexOf("ph:") === 0) link = link.slice(3);
  if (link.indexOf("||") >= 0) {
    var parts = link.split("||");
    link = parts[0];
    try {
      listTitle = listTitle || decodeURIComponent(parts[1] || "");
      listPic = listPic || decodeURIComponent(parts[2] || "");
    } catch (e) {}
  }
  var m = String(link).match(/viewkey=([a-z0-9]+)/i);
  if (m) link = m[1];
  m = String(link).match(/\/view_video\.php\?viewkey=([a-z0-9]+)/i);
  if (m) link = m[1];
  m = String(link).match(/pornhub\.com\/view_video\.php\?viewkey=([a-z0-9]+)/i);
  if (m) link = m[1];
  return { id: t(link), listTitle: listTitle, listPic: listPic };
}

function absUrl(u) {
  u = t(u);
  if (!u) return "";
  if (u.indexOf("//") === 0) return "https:" + u;
  if (/^https?:\/\//i.test(u)) return u;
  if (u.charAt(0) === "/") return BASE + u;
  return u;
}

function proxyImage(url) {
  url = absUrl(url);
  if (!url) return "";
  // 去掉已有代理，避免套娃
  if (/wsrv\.nl\//i.test(url) || /images\.weserv\.nl\//i.test(url)) {
    var m = url.match(/[?&]url=([^&]+)/i);
    if (m) {
      try {
        url = decodeURIComponent(m[1]);
      } catch (e) {}
    }
  }
  url = absUrl(url);
  if (!url) return "";
  if (!USE_IMG_PROXY) return url;
  // 不转 webp，兼容性更好；限制宽度加快加载
  return IMG_PROXY + encodeURIComponent(url) + "&w=480&q=80&output=jpg";
}

function coverHeaders() {
  return {
    "User-Agent": UA,
    Referer: BASE + "/",
    Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8"
  };
}

function fillCover(item, pic) {
  pic = t(pic);
  if (!pic) return item;
  var raw = absUrl(pic);
  // 清理可能的转义
  raw = raw.replace(/\\u0026/g, "&").replace(/&amp;/g, "&");
  var finalUrl = USE_IMG_PROXY ? proxyImage(raw) : raw;
  if (!finalUrl) finalUrl = raw;
  item.coverUrl = finalUrl;
  item.posterPath = finalUrl;
  item.backdropPath = finalUrl;
  item.detailPoster = finalUrl;
  item.pic = finalUrl;
  item.originalCover = raw;
  // 部分 Forward 版本支持封面请求头（防盗链）
  var ch = coverHeaders();
  item.coverHeaders = ch;
  item.posterHeaders = ch;
  item.imageHeaders = ch;
  item.customHeaders = item.customHeaders || ch;
  return item;
}

function hasChinese(s) {
  return /[\u4e00-\u9fff]/.test(String(s || ""));
}

async function translateToZh(text) {
  text = cleanTitle(text);
  if (!text) return "";
  if (hasChinese(text)) return text;
  if (_titleZh[text]) return _titleZh[text];
  var hit = cacheGet("zh:" + text);
  if (hit) {
    _titleZh[text] = hit;
    return hit;
  }
  try {
    var url =
      "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=zh-CN&dt=t&q=" +
      encodeURIComponent(text);
    var res = await Widget.http.get(url, {
      headers: {
        "User-Agent": UA,
        Accept: "*/*"
      }
    });
    var body = res && (res.data != null ? res.data : res);
    var data = typeof body === "string" ? JSON.parse(body) : body;
    var out = "";
    if (data && data[0]) {
      for (var i = 0; i < data[0].length; i++) {
        if (data[0][i] && data[0][i][0]) out += data[0][i][0];
      }
    }
    out = cleanTitle(out) || text;
    _titleZh[text] = out;
    cacheSet("zh:" + text, out, 86400000);
    return out;
  } catch (e) {
    return text;
  }
}

async function localizeItems(items) {
  if (!items || !items.length) return items || [];
  // 并行翻译，每批 8 条；单条失败不影响列表
  var chunk = 8;
  for (var i = 0; i < items.length; i += chunk) {
    var part = items.slice(i, i + chunk);
    await Promise.all(
      part.map(async function (it) {
        if (!it) return;
        try {
          var src = it.title || it.name || "";
          if (!src || hasChinese(src)) return;
          var zh = await translateToZh(src);
          if (zh && zh !== src) {
            it.title = zh;
            it.name = zh;
            var p = parseLink(it.link || it.id || "");
            if (p.id) it.link = makeLink(p.id, zh, it.coverUrl || it.pic || "");
          }
        } catch (e) {}
      })
    );
  }
  return items;
}

function parseList(html) {
  html = String(html || "");
  var out = [];
  var seen = {};

  function push(vk, title, thumb, dur) {
    vk = t(vk);
    if (!vk || seen[vk]) return;
    seen[vk] = 1;
    title = cleanTitle(title) || "Pornhub " + vk;
    thumb = absUrl(thumb);
    var row = {
      id: "ph:" + vk,
      type: "url",
      title: title,
      name: title,
      description: t(dur) || "",
      mediaType: "movie",
      link: makeLink(vk, title, thumb)
    };
    out.push(fillCover(row, thumb));
  }

  // 主方式：按 data-video-vkey 切片（不依赖嵌套标签闭合）
  var re = /data-video-vkey=["']([a-z0-9]+)["']/gi;
  var m;
  var indices = [];
  while ((m = re.exec(html))) {
    indices.push({ vk: m[1], index: m.index });
  }
  for (var i = 0; i < indices.length; i++) {
    var start = indices[i].index;
    var end = i + 1 < indices.length ? indices[i + 1].index : start + 3500;
    if (end - start > 4500) end = start + 4500;
    var block = html.substring(start, end);
    var title =
      (block.match(/\btitle=["']([^"']{2,200})["']/i) || [])[1] ||
      (block.match(/\balt=["']([^"']{2,200})["']/i) || [])[1] ||
      "";
    var thumb =
      (block.match(/data-image=["']([^"']+)["']/i) || [])[1] ||
      (block.match(/data-mediumthumb=["']([^"']+)["']/i) || [])[1] ||
      (block.match(/data-thumb_url=["']([^"']+)["']/i) || [])[1] ||
      (block.match(/data-src=["']([^"']+)["']/i) || [])[1] ||
      (block.match(/\bsrc=["'](https?:\/\/[^"']+(?:jpg|jpeg|png|webp)[^"']*)["']/i) ||
        [])[1] ||
      "";
    if (thumb) {
      thumb = thumb
        .replace(/\\u0026/g, "&")
        .replace(/&amp;/g, "&")
        .replace(/\\\//g, "/");
    }
    var dur =
      (block.match(/class=["'][^"']*duration[^"']*["'][^>]*>([^<]+)/i) ||
        [])[1] || "";
    push(indices[i].vk, title, thumb, dur);
    if (out.length >= 48) break;
  }

  // 兜底：viewkey=... + title=
  if (out.length < 3) {
    var re2 =
      /viewkey=([a-z0-9]+)[\s\S]{0,900}?title=["']([^"']{2,200})["']/gi;
    var mm;
    while ((mm = re2.exec(html))) {
      var chunk = html.substring(mm.index, mm.index + 1200);
      var thumb2 =
        (chunk.match(/data-image=["']([^"']+)["']/i) || [])[1] ||
        (chunk.match(/src=["'](https?:\/\/[^"']+\.(?:jpg|jpeg|png|webp)[^"']*)["']/i) ||
          [])[1] ||
        "";
      push(mm[1], mm[2], thumb2, "");
      if (out.length >= 48) break;
    }
  }
  return out;
}

async function loadPath(path, params) {
  var page = pageOf(params);
  var p = path;
  if (page > 1) {
    p += (p.indexOf("?") >= 0 ? "&" : "?") + "page=" + page;
  }
  var html = await fetchHtmlMulti(p);
  var items = parseList(html);
  if (TRANSLATE_LIST) items = await localizeItems(items);
  return items;
}

async function loadHot(params) {
  return loadPath("/video?o=ht", params);
}
async function loadNewest(params) {
  return loadPath("/video?o=cm", params);
}
async function loadMostViewed(params) {
  return loadPath("/video?o=mv", params);
}
async function loadBestRated(params) {
  return loadPath("/video?o=tr", params);
}
async function loadRecommended(params) {
  return loadPath("/recommended", params);
}

// 分类栏目（Pornhub categories / video 筛选）
async function loadAsian(params) {
  return loadPath("/video?c=1", params);
}
async function loadJapanese(params) {
  return loadPath("/video?c=111", params);
}
async function loadChinese(params) {
  // 中文/国产相关：用搜索兜底更稳
  return loadSearchPath("chinese", params);
}
async function loadKorean(params) {
  return loadPath("/video?c=105", params);
}
async function loadAmateur(params) {
  return loadPath("/video?c=3", params);
}
async function loadMilf(params) {
  return loadPath("/video?c=29", params);
}
async function loadTeen(params) {
  return loadPath("/categories/teen", params);
}
async function loadLesbian(params) {
  return loadPath("/video?c=27", params);
}
async function loadAnal(params) {
  return loadPath("/video?c=35", params);
}
async function loadBlowjob(params) {
  return loadPath("/video?c=15", params);
}
async function loadCreampie(params) {
  return loadPath("/video?c=16", params);
}
async function loadHardcore(params) {
  return loadPath("/video?c=21", params);
}
async function loadVr(params) {
  return loadPath("/vr", params);
}
async function loadHd(params) {
  return loadPath("/video?p=hd", params);
}

async function loadSearchPath(keyword, params) {
  var page = pageOf(params);
  var p =
    "/video/search?search=" +
    encodeURIComponent(keyword) +
    "&page=" +
    page;
  var html = await fetchHtmlMulti(p);
  var items = parseList(html);
  if (TRANSLATE_LIST) items = await localizeItems(items);
  return items;
}

async function search(params) {
  params = params || {};
  var key = t(params.keyword || params.wd || params.q);
  if (!key) return [];
  var page = pageOf(params);
  var p =
    "/video/search?search=" +
    encodeURIComponent(key) +
    "&page=" +
    page;
  var html = await fetchHtmlMulti(p);
  var items = parseList(html);
  if (TRANSLATE_LIST) items = await localizeItems(items);
  return items;
}

function unescapePhUrl(u) {
  u = String(u || "");
  try {
    u = u.replace(/\\u0026/gi, "&").replace(/\\u002f/gi, "/").replace(/\\\//g, "/");
    u = u.replace(/&amp;/g, "&");
  } catch (e) {}
  return u;
}

function extractJsonArray(html, key) {
  html = String(html || "");
  // 兼容 "mediaDefinitions":[  与 mediaDefinitions:[
  var re = new RegExp(
    '(?:\"' + key + '\"|' + key + ')\\s*:\\s*\\[',
    "i"
  );
  var m = re.exec(html);
  if (!m) return null;
  var start = html.indexOf("[", m.index);
  if (start < 0) return null;
  var depth = 0;
  for (var j = start; j < html.length; j++) {
    var ch = html.charAt(j);
    if (ch === "[") depth++;
    else if (ch === "]") {
      depth--;
      if (depth === 0) {
        var raw = html.substring(start, j + 1);
        // 有的页面把 / 写成 \/
        try {
          return JSON.parse(raw);
        } catch (e) {
          try {
            return JSON.parse(raw.replace(/\\'/g, "'"));
          } catch (e2) {
            return null;
          }
        }
      }
    }
  }
  return null;
}

function qualityFromUrl(u) {
  var m = String(u || "").match(/\/(\d{3,4})P_/i);
  if (m) return parseInt(m[1], 10);
  m = String(u || "").match(/(\d{3,4})p/i);
  return m ? parseInt(m[1], 10) : 0;
}

function extractMediaFromFlashvars(html) {
  html = String(html || "");
  var urls = [];

  function pushItem(it) {
    if (!it) return;
    var u = it.videoUrl || it.link || "";
    if (typeof u !== "string" || !u) return;
    u = unescapePhUrl(u);
    if (!/^https?:\/\//i.test(u)) return;
    // 排除预览 gif 小视频
    if (/\/pics\/gifs\//i.test(u)) return;
    var q = it.quality;
    if (Array.isArray(q)) q = q[0] || "";
    q = String(q || it.height || qualityFromUrl(u) || "");
    var height = parseInt(it.height, 10) || parseInt(q, 10) || qualityFromUrl(u) || 0;
    var format = String(it.format || "");
    if (!format) {
      if (/\.m3u8(\?|$)/i.test(u)) format = "hls";
      else if (/\.mp4(\?|$)/i.test(u)) format = "mp4";
    }
    urls.push({
      quality: q,
      format: format,
      remote: !!it.remote || /\/video\/get_media\?/i.test(u),
      height: height,
      url: u
    });
  }

  // 1) mediaDefinitions（HLS + remote get_media）
  var arr = extractJsonArray(html, "mediaDefinitions");
  if (arr && arr.length) {
    for (var i = 0; i < arr.length; i++) pushItem(arr[i]);
  }

  // 2) 页面内 progressive MP4（ev.phncdn.com 等，通常可直接播）
  var mp4Re =
    /https?:(?:\\\/\\\/|\/\/)(?:ev|ei|ea|eb|cdn)\d*\.phncdn\.com[^"'\\\s<>]*?\/\d{3,4}P_[^"'\\\s<>]*?\.mp4[^"'\\\s<>]*/gi;
  var mm;
  while ((mm = mp4Re.exec(html))) {
    var pu = unescapePhUrl(mm[0].replace(/\\\//g, "/"));
    if (/\/pics\/gifs\//i.test(pu)) continue;
    pushItem({
      videoUrl: pu,
      format: "mp4",
      height: qualityFromUrl(pu),
      quality: qualityFromUrl(pu),
      remote: false
    });
  }
  // 非转义形式
  var mp4Re2 =
    /https:\/\/(?:ev|ei|ea|eb)\.phncdn\.com\/[^"'\\\s<>]+?\/\d{3,4}P_[^"'\\\s<>]+\.mp4[^"'\\\s<>]*/gi;
  while ((mm = mp4Re2.exec(html))) {
    var pu2 = unescapePhUrl(mm[0]);
    if (/\/pics\/gifs\//i.test(pu2)) continue;
    pushItem({
      videoUrl: pu2,
      format: "mp4",
      height: qualityFromUrl(pu2),
      quality: qualityFromUrl(pu2),
      remote: false
    });
  }

  // 3) 兜底扫 videoUrl
  if (urls.length < 1) {
    var vre = /"videoUrl"\s*:\s*"((?:https?:\\|\/|[^"\\])+)"/gi;
    var vm;
    while ((vm = vre.exec(html))) {
      var uu = unescapePhUrl(vm[1].replace(/\\\//g, "/"));
      if (/^https?:\/\//i.test(uu))
        pushItem({
          videoUrl: uu,
          remote: /get_media/i.test(uu),
          format: /\.m3u8/i.test(uu) ? "hls" : "mp4"
        });
    }
  }

  // 去重
  var seen = {};
  var out = [];
  for (var k = 0; k < urls.length; k++) {
    var item = urls[k];
    if (!item.url || seen[item.url]) continue;
    seen[item.url] = 1;
    out.push(item);
  }
  // MP4 优先，再按清晰度
  // HLS 优先（实测可播），再按清晰度
  out.sort(function (a, b) {
    var ha = /\.m3u8/i.test(a.url) || a.format === "hls" ? 1 : 0;
    var hb = /\.m3u8/i.test(b.url) || b.format === "hls" ? 1 : 0;
    if (ha !== hb) return hb - ha;
    return (b.height || 0) - (a.height || 0);
  });
  return out;
}

async function expandRemoteMedia(media, vid) {
  var out = [];
  for (var i = 0; i < media.length; i++) {
    var it = media[i];
    if (!it.remote && !/\/video\/get_media\?/i.test(it.url)) {
      out.push(it);
      continue;
    }
    // 远程 get_media：再请求一次拿真实 MP4
    try {
      var res = await Widget.http.get(it.url, {
        headers: {
          "User-Agent": UA,
          Accept: "*/*",
          "X-Requested-With": "XMLHttpRequest",
          Referer: BASE + "/view_video.php?viewkey=" + encodeURIComponent(vid),
          Cookie: "platform=pc; age_verified=1; accessAgeDisclaimerPH=1"
        }
      });
      var body = res && (res.data != null ? res.data : res);
      var data = body;
      if (typeof body === "string") {
        try {
          data = JSON.parse(body);
        } catch (e) {
          data = null;
        }
      }
      if (Array.isArray(data)) {
        for (var j = 0; j < data.length; j++) {
          var row = data[j] || {};
          var u = unescapePhUrl(row.videoUrl || row.link || "");
          if (!/^https?:\/\//i.test(u)) continue;
          out.push({
            quality: String(row.quality || row.height || ""),
            format: String(row.format || "mp4"),
            remote: false,
            height: parseInt(row.height || row.quality, 10) || 0,
            url: u
          });
        }
      }
    } catch (e) {}
  }
  // 去重
  var seen = {};
  var final = [];
  for (var k = 0; k < out.length; k++) {
    if (!out[k].url || seen[out[k].url]) continue;
    seen[out[k].url] = 1;
    final.push(out[k]);
  }
  final.sort(function (a, b) {
    return (b.height || 0) - (a.height || 0);
  });
  return final;
}

function mediaToLines(media) {
  var lines = media
    .filter(function (m) {
      return m && m.url && !/\/video\/get_media\?/i.test(m.url);
    })
    .map(function (m, idx) {
      var isHls =
        /\.m3u8(\?|$)/i.test(m.url) ||
        m.format === "hls";
      var height = m.height || qualityFromUrl(m.url) || 0;
      var q = m.quality || height || idx + 1;
      if (q && !/p$/i.test(String(q)) && /^\d+$/.test(String(q))) q = q + "p";
      return {
        name: (isHls ? "HLS " : "MP4 ") + q,
        description: isHls ? "HLS流(推荐)" : "MP4直链",
        url: m.url,
        isHls: isHls,
        height: height
      };
    });
  // 实测：HLS 可播、MP4 常因 CDN 签名失败 → HLS 优先，高清晰度在前
  lines.sort(function (a, b) {
    if (a.isHls !== b.isHls) return a.isHls ? -1 : 1;
    return (b.height || 0) - (a.height || 0);
  });
  return lines;
}

function pickDetailTitle(html) {
  var pats = [
    /property=["']og:title["'][^>]*content=["']([^"']+)["']/i,
    /<h1[^>]*itemprop=["']name["'][^>]*>([\s\S]*?)<\/h1>/i,
    /<h1[^>]*class=["'][^"']*title[^"']*["'][^>]*>([\s\S]*?)<\/h1>/i,
    /<title>([\s\S]*?)<\/title>/i
  ];
  for (var i = 0; i < pats.length; i++) {
    var m = html.match(pats[i]);
    if (!m) continue;
    var title = cleanTitle(m[1]);
    if (title) {
      title = title
        .replace(/\s*[-|]\s*Pornhub.*$/i, "")
        .replace(/\s*[-|]\s*Porn Hub.*$/i, "")
        .trim();
      if (title) return title;
    }
  }
  return "";
}

function pickDetailPic(html) {
  var m =
    html.match(/property=["']og:image["'][^>]*content=["']([^"']+)["']/i) ||
    html.match(/poster=["'](https?:\/\/[^"']+)["']/i) ||
    html.match(/data-image=["'](https?:\/\/[^"']+)["']/i);
  return m ? absUrl(m[1]) : "";
}

async function fetchOnePlayPage(host, path) {
  var u = host + path;
  try {
    delete _cache["html:" + u];
  } catch (e0) {}
  try {
    return await fetchHtml(u);
  } catch (e) {
    return "";
  }
}

async function fetchAllPlayHtml(vid) {
  vid = t(vid);
  var paths = [
    "/view_video.php?viewkey=" + encodeURIComponent(vid),
    "/embed/" + encodeURIComponent(vid)
  ];
  var hosts = [];
  var seenH = {};
  var allH = [BASE].concat(BASES);
  for (var h = 0; h < allH.length; h++) {
    if (!seenH[allH[h]]) {
      seenH[allH[h]] = 1;
      hosts.push(allH[h]);
    }
  }
  var pages = [];
  for (var i = 0; i < paths.length; i++) {
    for (var j = 0; j < hosts.length; j++) {
      var html = await fetchOnePlayPage(hosts[j], paths[i]);
      if (html && html.length > 300) {
        pages.push(html);
        // 有 media 就先记下 host
        if (/mediaDefinitions|master\.m3u8|ev\.phncdn/i.test(html)) {
          BASE = hosts[j];
        }
        // 完整页 + embed 各至少成功一次可提前结束同 path 其它 host
        if (/mediaDefinitions/i.test(html)) break;
      }
    }
  }
  return pages;
}

function mergeMedia(list) {
  var seen = {};
  var out = [];
  for (var i = 0; i < list.length; i++) {
    var m = list[i];
    if (!m || !m.url || seen[m.url]) continue;
    seen[m.url] = 1;
    out.push(m);
  }
  // HLS 优先（实测可播），再按清晰度
  out.sort(function (a, b) {
    var ha = /\.m3u8/i.test(a.url) || a.format === "hls" ? 1 : 0;
    var hb = /\.m3u8/i.test(b.url) || b.format === "hls" ? 1 : 0;
    if (ha !== hb) return hb - ha;
    return (b.height || 0) - (a.height || 0);
  });
  return out;
}

async function resolvePlay(vid) {
  vid = t(vid);
  if (!vid) return [];
  var hit = _playMap[vid];
  if (hit && Date.now() < hit.exp && hit.lines && hit.lines.length)
    return hit.lines;

  var pages = [];
  try {
    pages = await fetchAllPlayHtml(vid);
  } catch (e) {
    pages = [];
  }

  var media = [];
  for (var i = 0; i < pages.length; i++) {
    var part = extractMediaFromFlashvars(pages[i] || "");
    for (var j = 0; j < part.length; j++) media.push(part[j]);
  }
  try {
    media = await expandRemoteMedia(media, vid);
  } catch (e3) {}
  media = mergeMedia(media || []);
  var lines = mediaToLines(media);
  if (lines.length) {
    _playMap[vid] = { lines: lines, exp: Date.now() + PLAY_TTL };
  }
  return lines;
}

async function loadDetail(link) {
  var p = parseLink(link);
  if (!p.id) return null;
  var vid = p.id;
  var pages = [];
  try {
    pages = await fetchAllPlayHtml(vid);
  } catch (e) {
    pages = [];
  }
  // 拼一个大 html：优先完整页标题
  var html = pages.join("\n");
  var rawTitle =
    pickDetailTitle(html) || cleanTitle(p.listTitle) || "Pornhub " + vid;
  // 过滤 embed 页的占位标题
  if (/嵌入播放器|Embed\s*Player|Pornhub Embed/i.test(rawTitle)) {
    rawTitle = cleanTitle(p.listTitle) || "Pornhub " + vid;
  }
  var title = rawTitle;
  // 不翻译，保持 cn 站原标题
  var pic = pickDetailPic(html) || p.listPic;
  var media = [];
  for (var i = 0; i < pages.length; i++) {
    var part = extractMediaFromFlashvars(pages[i] || "");
    for (var j = 0; j < part.length; j++) media.push(part[j]);
  }
  try {
    media = await expandRemoteMedia(media, vid);
  } catch (e3) {}
  media = mergeMedia(media || []);
  var lines = mediaToLines(media);
  if (lines.length) {
    _playMap[vid] = { lines: lines, exp: Date.now() + PLAY_TTL };
  }
  var h = playHeaders(vid);
  var mp4n = 0;
  var hlsn = 0;
  for (var n = 0; n < lines.length; n++) {
    if (lines[n].isHls) hlsn++;
    else mp4n++;
  }
  // 不在详情里写死 videoUrl，强制点播放时走 loadResource 选线路
  var detail = {
    id: "ph:" + vid,
    type: "url",
    title: title,
    name: title,
    description: lines.length
      ? "线路 " + lines.length + " 条 (MP4 " + mp4n + " / HLS " + hlsn + ")"
      : "未解析到线路",
    mediaType: "movie",
    link: makeLink(vid, title, pic),
    videoUrl: "",
    playerType: "app",
    customHeaders: h,
    headers: h
  };
  // 兼容一些会读这些字段的客户端
  if (lines.length) {
    var mapped = lines.map(function (l) {
      return {
        name: l.name,
        title: l.name,
        description: l.description || "",
        url: l.url,
        playerType: "app",
        customHeaders: h,
        headers: h,
        type: l.isHls ? "hls" : "mp4",
        mimeType: l.isHls
          ? "application/vnd.apple.mpegurl"
          : "video/mp4"
      };
    });
    detail.playList = mapped;
    detail.playUrls = mapped;
    detail.resources = mapped;
    detail.sources = mapped;
  }
  return fillCover(detail, pic);
}

async function loadResource(params) {
  params = params || {};
  var raw = t(
    params.link ||
      params.id ||
      params.url ||
      params.viewkey ||
      (params.item &&
        (params.item.link || params.item.id || params.item.url)) ||
      ""
  );
  // 直接丢完整 pornhub 链接进来也能解析
  if (!raw && params.item && typeof params.item === "object") {
    try {
      raw = JSON.stringify(params.item);
    } catch (e) {}
  }
  var p = parseLink(raw);
  if (!p.id) {
    var mk = String(raw).match(/([a-f0-9]{10,20})/i);
    if (mk) p = { id: mk[1], listTitle: "", listPic: "" };
  }
  if (!p.id) return [];

  var lines = [];
  try {
    lines = await resolvePlay(p.id);
  } catch (e) {
    lines = [];
  }
  if (!lines.length) return [];

  var h = playHeaders(p.id);
  // HLS 优先、高清在前（与 mediaToLines 一致）
  lines = lines.slice().sort(function (a, b) {
    if (a.isHls !== b.isHls) return a.isHls ? -1 : 1;
    return (b.height || 0) - (a.height || 0);
  });
  var out = lines.map(function (l) {
    var row = {
      name: l.name,
      title: l.name,
      description: l.description || "直链",
      url: l.url,
      playerType: "app",
      customHeaders: h,
      headers: h
    };
    if (l.isHls) {
      row.mimeType = "application/vnd.apple.mpegurl";
      row.type = "hls";
    } else {
      row.mimeType = "video/mp4";
      row.type = "mp4";
    }
    return row;
  });
  return out;
}
