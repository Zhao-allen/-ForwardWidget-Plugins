/**
 * ForwardWidget Plugin Template
 * Version: 1.0.0
 *
 * Replace the example module and request logic with a lawful, non-adult
 * content source that you are authorized to access.
 */

WidgetMetadata = {
  id: "forward.example.template",
  title: "Example Plugin",
  version: "1.0.0",
  requiredVersion: "0.0.1",
  description: "ForwardWidget 插件开发模板",
  author: "Zhao-allen",
  site: "https://example.com",
  modules: [
    {
      id: "latest",
      title: "最新内容",
      functionName: "loadLatest",
      cacheDuration: 300,
      params: [{ name: "page", title: "页码", type: "page" }]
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

function pageOf(params) {
  var page = parseInt(params && params.page, 10) || 1;
  return Math.max(1, page);
}

async function loadLatest(params) {
  var page = pageOf(params);
  // TODO: Fetch and parse an authorized content listing.
  // Return an array of ForwardWidget-compatible items.
  return [];
}

async function search(params) {
  var keyword = String((params && params.keyword) || "").trim();
  var page = pageOf(params);
  if (!keyword) return [];
  // TODO: Search an authorized content source.
  return [];
}
