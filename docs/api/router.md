# 路由系统 API 参考

ZAP CMS 的路由和 HTTP 层 API。

## Router

`zap\http\Router` 负责 URL 解析和请求分发。

### URL 解析流程

```
URL → Router::dispatch()
  ├─ 匹配节点 slug（zap_node 表）
  ├─ 匹配栏目 slug（zap_catalog 表）
  ├─ 匹配 控制器/方法
  └─ 404 错误
```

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
