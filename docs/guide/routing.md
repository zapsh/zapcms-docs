# 路由系统

## 路由概述

ZAP CMS 的路由系统基于 URL 路径自动映射，不需要像传统框架那样手动注册每条内容路由。核心设计是**内容与分类法统一存储在 `zap_node` 表**（WordPress 式：`node_type` 区分实体类型），并不存在 `zap_catalog` 表。

## 路由解析流程

```text
URL 请求 → index.php → app/bootstrap.php → config/route.php
    │
    ├─ AdminBootstrap::handle($router)   （后台前缀路由优先匹配）
    └─ app\Startup::handle($router)
         ├─ 注册专用路由：/api/zquery、/api/zquery/meta、/api/admin/*、/api/mod/*
         ├─ Router::dispatch()：去子目录前缀、去 .html 后缀、匹配 /{any:.*}
         └─ Startup::dispatchFrontend($path)
              ├─ PluginLoader::bootAll()：插件引导与 Hook 注册
              ├─ 加载 website.* 选项、解析主题预览、include themes/{theme}/functions.php
              ├─ stripLocaleFromPath()：剥离语言前缀并设定当前语言
              ├─ parseUrlPath()（按优先级）：
              │    ├─ 模块前缀（config/module.prefixes）→ ModController
              │    ├─ 栏目前缀（permalink.catalog_prefix）→ 留给 initRoute() 按 slug 解析
              │    └─ 控制器/方法约定：/my-controller/my-method → MyController::myMethod()
              │         （命中控制器后跳过 slug 查询）
              └─ 未命中控制器 → initRoute()（统一在 zap_node 中解析）
                   ├─ sitemap*.xml / tags / tag 特殊路由
                   ├─ /?n={id} 基础型固定链接（非基础型 301 跳规范链接）
                   ├─ resolveNodeByPermalink()（日期型/数字型/自定义结构）
                   ├─ resolveNodeBySlug(末段 slug)（先匹配译文 slug，再匹配 zap_node.slug）
                   ├─ 命中 → serveNode($pageState, $node)：
                   │    ├─ 内容节点先统一 hits+1（并同步 pageState.node.hits）
                   │    ├─ node_type ∈ {category, tag} → CatalogController::index()
                   │    └─ 其它内容节点 → {node_type}Controller::{mime_type}
                   │         （无专属控制器时回退 NodeController::{node_type}）
                   └─ 未命中 → 有 slug 则路由到 NotFoundController::index()；
                       无 slug 则 IndexController::index()（首页）
```

> **注意顺序**：控制器/方法约定在 `parseUrlPath()` 中**先于** slug 查询执行；只有当首段未匹配到 `\app\controllers\{Name}Controller` 时，才会进入 `initRoute()` 做 slug 查找。因此 `Startup` 专门对栏目前缀做了保护（避免 `/catalog/xxx` 被误判为 `CatalogController`），对 `sitemap*.xml`、`tags`、`tag` 等也做了特殊处理。

## 数据模型：栏目也是 `zap_node`

系统没有 `zap_catalog` 表（`Category.php` 顶部注释里的 `zap_category` 也是早期遗留说明，不参与运行）。`zap_node` 同时承载内容与分类法项：

| 实体 | `node_type` | `mime_type` | 说明 |
| --- | --- | --- | --- |
| 内容节点 | `article` / `product` / `page` / `faq` / `download` / `image` / `video` 等 | 通常为空 | 文章、产品、单页等内容 |
| 分类项（栏目） | `category` | 该栏目收录的内容模型，如 `article` / `product` / `faq` / `download` / `page` | 层级由 `parent_id`、`path`、`level` 维护 |
| 标签项 | `tag` | 通常为空 | `parent_id = 0`，扁平分类法项 |

配套表：

- `zap_node_meta`：节点/栏目/标签的扩展元数据（`object_id` 指向 `zap_node.id`），如栏目的 `list_style`、`list_style_mixed_mode`、`list_style_mixed_feature`，产品的 `price`，下载的 `file_url`/`file_size` 等。
- `zap_node_relation(catalog_id, node_id, level)`：内容与分类的多对多关系。其中 `catalog_id` 是**分类项在 `zap_node` 中的 id**（历史字段名，并非某张 `zap_catalog` 表的外键）。
- `zap_translations`：多语言标题/别名/摘要译文，slug 匹配时优先查当前语言译文。

服务层 `zapcms\services\Catalog` 继承 `zapcms\services\Category`，构造时传入 `('node', 'id', 'parent_id', 'path', 'level')`，并通过 `withCategoryCond()` 自动附加 `node_type = 'category'` 条件，在同一张表内隔离栏目树与内容；`Startup::serveNode()` 则以 `in_array($node['node_type'], ['category', 'tag'], true)` 判定归档页并交给 `CatalogController`。

## URL 模式

### 内容节点（文章 / 产品 / 单页等）

```text
/demo-news-09.html       → NodeController::article()   （按 node.slug 解析，走 node_render_article 接管）
/demo-product-08.html    → NodeController::product()   （按 node.slug 解析，走 node_render_product 接管）
```

系统在 `zap_node` 中按 `slug`（或固定链接结构解析出的 `id` / `slug`）查找 `status='publish'` 的节点，再按 `node_type` / `mime_type` 分发；`RenderTakeover` 提供 `node_render_{mime}` 接管钩子，最终落到主题模板 `article.twig` / `product.twig` 等。

### 栏目列表

```text
/news.html               → CatalogController::index()  （node_type='category', slug='news'）
/catalog/news.html       → 配置了栏目前缀 catalog 时的等价访问
/products.html           → CatalogController::index()  （node_type='category', slug='products'）
```

栏目的 URL 由 `smart_node_url()` 生成：`/{catalog_prefix}/{slug}` + 伪静态后缀，其中 `catalog_prefix` 来自 `permalink.catalog_prefix`（可为空）。`CatalogController` 按栏目 `mime_type` 与 `list_style` 选择模板并查询 `zap_node_relation` 关联的内容节点。

### 控制器路由

```text
/search?q=keyword        → SearchController::index()
/sitemap.xml             → SitemapController::generate()（initRoute 特殊分支）
/controller-name/method-name    → ControllerName::methodName()
/controller-name                → ControllerName::index()
```

系统会把 URL 段转为控制器与方法名（首字母大写/`camelCase`），自动分发。内置前台控制器位于 `app/controllers/`：`IndexController`、`CatalogController`、`NodeController`、`SearchController`、`SitemapController`、`ModController`、`NotFoundController`、`ZqueryController`。

## 请求处理

### 获取请求参数

```php
// 在控制器中获取请求参数
$keyword = $this->request()->get('q');        // GET 参数
$data    = $this->request()->post('title');   // POST 参数
$all     = $this->request()->all();           // 所有参数

// 使用辅助函数
$keyword = req()->get('q');
```

### 请求类型判断

```php
if ($this->request()->isPost()) {
    // 处理 POST 请求
}

if ($this->request()->isAjax()) {
    // 处理 AJAX 请求
}
```

### 返回响应

```php
// 渲染视图
view('template-name', ['key' => 'value']);

// JSON 响应
$this->json([
    'success' => true,
    'data'    => $result,
]);

// 自定义状态码
$this->json(['error' => 'Not Found'], 404);
```

## REST API 路由

ZAP CMS 内置了 REST API 接口：

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/zquery` | POST | 执行查询（JSON Body） |
| `/api/zquery` | GET | 执行查询（Query String） |
| `/api/zquery/meta` | GET | 获取元数据可选值 |
| `/api/admin/{any:.*}` | GET / POST | 后台管理 API（会话或 Bearer Token 鉴权） |
| `/api/mod/{any:.*}` | GET / POST | 模块 API（鉴权由模块自身决定） |

API 请求示例：

```bash
# POST 方式
curl -X POST http://localhost/api/zquery \
  -H "Content-Type: application/json" \
  -d '{"node_type":"article","nodes_per_page":10,"paged":1}'

# GET 方式
curl "http://localhost/api/zquery?node_type=article&nodes_per_page=10&paged=1"
```

## 基础架构优化

围绕「统一 `zap_node` 分类法」的路由与数据层优化：

| 优化项 | 实现 | 说明 |
| --- | --- | --- |
| 控制器命中状态显式化 | `Startup::$controllerMatched` | 与 `setNotFound` 的 `$notFound` 分离，明确是否跳过 `initRoute()` 的 slug 查询 |
| 浏览量统一计数 | `Startup::serveNode()` | 所有非分类法内容节点在分发前统一 `hits+1` 并同步 `pageState.node.hits`，不依赖是否由专属控制器接管；分类/标签归档页不计入浏览量 |
| slug 解析确定性 | `resolveNodeBySlug()` 按 `id ASC` 兜底 + `idx_slug_unique` | 后台保存时已做唯一性校验，数据库唯一索引兜底防止历史数据/并发导致重复 slug 路由不确定 |
| 404 单次渲染 | `initRoute()` 显式路由到 `NotFoundController` | 避免 `trigger404()` 与最终兜底重复输出整页 404，`setNotFound` 回调增加幂等保护 |
| 查询索引补全 | `CreateTables.php` 统一建表 / `2026_12_30_000001_zap30_baseline` | `node.slug` 唯一索引、`node_meta(object_id,meta_name)`、`node_relation(node_id,catalog_id)`、`translations(object_type,locale,slug)`；全新安装自动生效，存量站点通过 `php console zapcms:Migrate` 补齐 |

## 扩展点

前台请求在 `Startup::dispatchFrontend()` 中通过 `PluginLoader::bootAll()` 加载模块引导脚本，可用 `zapcms\Hook::filter` 注册页面接管钩子（`node_render`、`node_render_{mime}`、`catalog_render_{mime}`、`home_render`、`search_render`、`not_found_render` 等），无需在 `Startup.php` 中硬编码中间件。详见 [Hooks 钩子](./hooks.md)。
