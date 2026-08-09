# 控制器

## 控制器概述

控制器是处理 HTTP 请求的核心组件，位于 `app/controllers/` 目录下。所有控制器都继承自 `zap\http\Controller`。

## 创建控制器

```php
<?php
namespace app\controllers;

use zap\http\Controller;

class MyController extends Controller
{
    public function index()
    {
        // 默认方法
        view('my-view', ['title' => 'Hello World']);
    }

    public function detail($id)
    {
        // 处理详情页
        view('detail', ['id' => $id]);
    }
}
```

访问 `/my/index` 会调用 `index()` 方法，`/my/detail/123` 会调用 `detail(123)` 方法。

## 内置控制器

### NodeController

处理所有节点详情页（文章、产品、页面）。

```php
class NodeController extends Controller
{
    public function index()    // 通用节点页
    public function product()  // 产品详情页
}
```

**关键逻辑：**

1. 从 `PageState` 获取当前节点 ID
2. 查询节点所属栏目路径（面包屑）
3. 获取侧边栏菜单
4. 渲染对应模板

### CatalogController

处理栏目列表页。

```php
class CatalogController extends Controller
{
    public function index()    // 栏目列表页
}
```

**关键逻辑：**

1. 根据 URL 匹配栏目
2. 获取子栏目列表
3. 分页查询栏目下节点
4. 渲染列表模板

### SearchController

处理站内搜索。

```php
class SearchController extends Controller
{
    public function index()    // 搜索结果页
}
```

**关键逻辑：**

1. 获取搜索关键词 `q`
2. 按标题模糊匹配 `node` 表
3. 分页显示结果

### ZqueryController

REST API 控制器，提供 JSON 接口。

```php
class ZqueryController extends Controller
{
    public function index()    // 执行查询
    public function meta()     // 获取元数据值列表
}
```

## 控制器辅助方法

### 渲染视图

```php
// 基本用法
view('template-name', ['key' => 'value']);

// 不传递数据
view('template-name');
```

### 请求处理

```php
// 获取请求对象
$request = $this->request();

// 获取参数
$value = $this->request()->get('key', 'default');
$value = $this->request()->post('key');

// 获取所有参数
$params = $this->request()->all();

// 判断请求类型
$this->request()->isPost();
$this->request()->isGet();
$this->request()->isAjax();
```

### JSON 响应

```php
// 成功响应
$this->json(['success' => true, 'data' => $result]);

// 错误响应
$this->json(['success' => false, 'message' => 'Error'], 400);
```

### URL 辅助

```php
// 获取当前 URL
$this->request()->url();

// 获取基础 URL
base_url('/path');

// 站点 URL
site_url('/path');
```

## `_invoke` 方法

某些控制器使用 `_invoke` 方法进行方法分发：

```php
public function _invoke($method, $params = [])
{
    if (method_exists($this, $method)) {
        $this->$method();
    } else {
        $this->index();
    }
}
```

这允许根据 `node_type` 动态调用不同的方法。
