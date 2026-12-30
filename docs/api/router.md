# 路由系统 API 参考

ZAP CMS 的路由和 HTTP 层 API。

## Router

`zap\http\Router` 负责 URL 解析和请求分发。

### URL 解析流程

前台请求由 `app\Startup::handle()` 注册路由，`Router::dispatch()` 先剥离子目录前缀与 `.html` 后缀，再交由 `Startup::dispatchFrontend()` 分发：

```
URL → Router::dispatch()（去子目录前缀 / .html 后缀）
  → Startup::dispatchFrontend()
      ├─ 模块前缀（config/module.prefixes）→ ModController
      ├─ 栏目前缀（permalink.catalog_prefix）→ 留给 initRoute() 按 slug 解析
      ├─ 控制器/方法约定 → {Name}Controller::{method}
      └─ initRoute()：统一在 zap_node 中按固定链接 / slug 解析
           ├─ 非分类法内容节点统一 hits+1
           ├─ node_type ∈ {category, tag} → CatalogController::index()
           ├─ 其它内容节点 → {node_type}Controller::{mime_type}
           │    （无专属控制器时回退 NodeController::{node_type}）
           └─ 未命中 → 路由到 NotFoundController::index()（单次渲染，HTTP 404）
```

> 内容与分类法（栏目/标签）共用 `zap_node` 表，通过 `node_type` 区分；**不存在 `zap_catalog` 表**。栏目扩展属性在 `zap_node_meta`，内容与栏目的关联在 `zap_node_relation(catalog_id, node_id)`（其中 `catalog_id` 为分类项在 `zap_node` 中的 id）。详见 [路由系统](../guide/routing.md)。

## Controller

`zap\http\Controller` 是所有控制器的基类。

### 方法

#### `request(): Request`

获取当前请求对象。

```php
$request = $this->request();
$value = $request->get('key');
```

#### `json(array $data, int $status = 200): void`

返回 JSON 响应。

```php
$this->json(['success' => true, 'data' => $result]);
$this->json(['error' => 'Not Found'], 404);
```

#### `redirect(string $url, int $status = 302): void`

重定向到指定 URL。

```php
$this->redirect('/login');
```

## Request

`zap\http\Request` 封装 HTTP 请求信息。

### 方法

| 方法 | 说明 |
|------|------|
| `get(string $key, $default = null)` | 获取 GET 参数 |
| `post(string $key, $default = null)` | 获取 POST 参数 |
| `all()` | 获取所有参数 |
| `isPost()` | 是否为 POST 请求 |
| `isGet()` | 是否为 GET 请求 |
| `isAjax()` | 是否为 AJAX 请求 |
| `isJson()` | 是否为 JSON 请求 |
| `url()` | 获取完整 URL |
| `uri()` | 获取 URI 路径 |
| `method()` | 获取 HTTP 方法 |
| `header(string $key)` | 获取请求头 |
| `file(string $key)` | 获取上传文件 |

### 使用示例

```php
// 在控制器中
$request = $this->request();

// 获取参数
$page    = $request->get('page', 1);
$keyword = $request->get('q', '');

// 判断请求类型
if ($request->isPost()) {
    $data = $request->all();
}

// 判断 AJAX
if ($request->isAjax()) {
    $this->json(['data' => $result]);
}
```

## Response

`zap\http\Response` 封装 HTTP 响应。

### 方法

| 方法 | 说明 |
|------|------|
| `setStatusCode(int $code)` | 设置状态码 |
| `setHeader(string $key, string $value)` | 设置响应头 |
| `setBody(string $body)` | 设置响应体 |
| `send()` | 发送响应 |

## 辅助函数

| 函数 | 说明 |
|------|------|
| `req()` | 获取 Request 实例 |
| `base_url($path)` | 获取基础 URL |
| `site_url($path)` | 获取站点 URL |
| `redirect($url, $status)` | 重定向 |

```php
// 在任意位置获取请求
$keyword = req()->get('q');

// URL 生成
$url = site_url('/article/my-post');
```
