# HTTP 层 API 参考

框架 HTTP 层的核心类。

## Controller

`zap\http\Controller` — 所有控制器的基类。

### 属性

| 属性 | 类型 | 说明 |
|------|------|------|
| `$params` | `array` | URL 路径参数 |

### 方法

#### `request(): Request`

获取当前请求实例。

#### `json(array $data, int $status = 200): void`

返回 JSON 响应。

```php
$this->json([
    'success' => true,
    'data'    => $result,
]);

$this->json([
    'success' => false,
    'message' => '参数错误',
], 400);
```

#### `redirect(string $url, int $status = 302): void`

重定向。

```php
$this->redirect('/login');
$this->redirect(site_url('/article/new'), 301);
```

## Request

`zap\http\Request` — HTTP 请求封装。

### 方法

| 方法 | 参数 | 返回 | 说明 |
|------|------|------|------|
| `get($key, $default)` | string, mixed | mixed | 获取 GET/POST 参数 |
| `post($key, $default)` | string, mixed | mixed | 获取 POST 参数 |
| `all()` | — | array | 获取所有参数 |
| `only($keys)` | array | array | 获取指定参数 |
| `except($keys)` | array | array | 排除指定参数 |
| `has($key)` | string | bool | 参数是否存在 |
| `isPost()` | — | bool | 是否 POST |
| `isGet()` | — | bool | 是否 GET |
| `isAjax()` | — | bool | 是否 AJAX |
| `isJson()` | — | bool | 是否 JSON 请求 |
| `method()` | — | string | HTTP 方法 |
| `url()` | — | string | 完整 URL |
| `uri()` | — | string | URI 路径 |
| `header($key)` | string | string | 请求头 |
| `file($key)` | string | array | 上传文件 |
| `ip()` | — | string | 客户端 IP |
| `userAgent()` | — | string | User-Agent |

### 示例

```php
$request = $this->request();

// 获取参数
$page    = $request->get('page', 1);
$keyword = $request->get('q', '');
$data    = $request->post('data');

// 请求类型
if ($request->isPost()) {
    $all = $request->all();
}

if ($request->isAjax()) {
    $this->json(['result' => 'ok']);
}

// 上传文件
$file = $request->file('image');
if ($file && $file['error'] === UPLOAD_ERR_OK) {
    move_uploaded_file($file['tmp_name'], '/uploads/' . $file['name']);
}
```

## Response

`zap\http\Response` — HTTP 响应封装。

### 方法

| 方法 | 说明 |
|------|------|
| `setStatusCode(int $code)` | 设置 HTTP 状态码 |
| `getStatusCode()` | 获取状态码 |
| `setHeader(string $key, $value)` | 设置响应头 |
| `setContentType(string $type)` | 设置 Content-Type |
| `setBody(string $body)` | 设置响应体 |
| `send()` | 发送响应 |

## 全局辅助函数

| 函数 | 返回 | 说明 |
|------|------|------|
| `req()` | `Request` | 获取请求实例 |
| `base_url($path)` | `string` | 基础 URL |
| `site_url($path)` | `string` | 站点 URL |
| `redirect($url, $status)` | `void` | 重定向 |
| `view($name, $data)` | `void` | 渲染视图 |
