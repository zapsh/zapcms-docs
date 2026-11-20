# 路由系统

## 路由概述

ZAP CMS 的路由系统基于 URL 路径自动映射。不需要像传统框架那样手动注册路由，系统会根据 URL 自动匹配节点、栏目或控制器。

## 路由解析流程

```
URL 请求 → index.php → Startup::handle()
    │
    ├─ 解析 URL 路径段
    │
    ├─ 匹配 zap_node 表（按 slug）
    │   ├─ 找到 → 根据 node_type 分发到对应控制器
    │   └─ 未找到 → 继续
    │
    ├─ 匹配 zap_catalog 表（按 slug）
    │   ├─ 找到 → CatalogController
    │   └─ 未找到 → 继续
    │
    └─ 按 控制器/方法 格式匹配
        ├─ /my-controller/my-method → MyController::myMethod()
        └─ 未找到 → 404 错误
```

## URL 模式

### 单页节点（文章/产品/页面）

```
/article/slug-name       → NodeController::index()
/product/slug-name       → NodeController::product()
/page/slug-name          → NodeController::index()
```

系统在 `zap_node` 表中查找匹配的 `slug`，然后根据 `node_type` 调用对应方法。

### 栏目列表

```
/products                → CatalogController::index()
/news                    → CatalogController::index()
```

系统在 `zap_catalog` 表中查找匹配的 `slug`，然后渲染栏目列表页。

### 控制器路由

```
/controller-name/method-name    → ControllerName::methodName()
/controller-name                → ControllerName::index()
```

系统会将 URL 段转为控制器和方法名，自动分发。

### 搜索

```
/search?q=keyword        → SearchController::index()
```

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

API 请求示例：

```bash
# POST 方式
curl -X POST http://localhost/api/zquery \
  -H "Content-Type: application/json" \
  -d '{"node_type":"article","nodes_per_page":10,"paged":1}'

# GET 方式
curl "http://localhost/api/zquery?node_type=article&nodes_per_page=10&paged=1"
```

## 中间件

可以在 `Startup.php` 中注册中间件，中间件会在请求到达控制器之前执行：

```php
// 中间件示例：权限检查
class AuthMiddleware
{
    public function handle($request, $next)
    {
        if (!is_logged_in()) {
            redirect('/login');
        }
        return $next($request);
    }
}
```
