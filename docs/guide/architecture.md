# 系统架构

## 整体架构

ZAP CMS 采用经典的 MVC 架构，基于自研轻量级 PHP 框架构建。

```
┌─────────────────────────────────────────┐
│               HTTP 请求                  │
└─────────────────┬───────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│              index.php                   │
│           (入口文件/前端控制器)            │
└─────────────────┬───────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│           app\Startup                    │
│     (应用启动 / 路由解析 / 中间件)         │
└─────────────────┬───────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│            路由分发                       │
│    URL → Controller::method()            │
└─────────────────┬───────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│           Controller (控制器)             │
│    处理业务逻辑，调用 Model，返回 View      │
└────────┬───────────────────┬────────────┘
         │                   │
         ▼                   ▼
┌──────────────┐   ┌──────────────────┐
│  Model/DB     │   │  View/Theme       │
│  数据操作      │   │  视图渲染          │
│  (ZQuery)     │   │  (模板引擎)        │
└──────────────┘   └──────────────────┘
```

## 核心概念

### 1. 入口文件 (`index.php`)

所有 HTTP 请求统一由 `index.php` 处理。Apache/Nginx 通过 URL 重写将请求转发至此文件。

### 2. 应用启动 (`Startup.php`)

`app\Startup` 负责：
- 加载配置
- 解析 URL 路由
- 执行中间件
- 分发请求到对应控制器
- 错误处理

### 3. 路由系统

ZAP CMS 的路由基于 URL 路径自动映射：

| URL | 控制器 | 方法 |
|-----|--------|------|
| `/` | 默认控制器 | `index()` |
| `/article/hello-world` | NodeController | `_invoke()` → `index()` |
| `/catalog/products` | CatalogController | `_invoke()` → `index()` |
| `/search?q=xxx` | SearchController | `index()` |

路由解析流程：
1. 解析 URL 路径段
2. 匹配节点（node）或栏目（catalog）
3. 根据节点类型分发到对应控制器方法

### 4. 控制器

控制器位于 `app/controllers/` 目录，继承自 `zap\http\Controller`：

```php
<?php
namespace app\controllers;

use zap\http\Controller;

class MyController extends Controller
{
    public function index()
    {
        // 处理 GET 请求
        view('template-name', ['data' => $value]);
    }
}
```

系统内置控制器：

| 控制器 | 功能 |
|--------|------|
| `NodeController` | 处理文章/产品/页面等单页 |
| `CatalogController` | 处理栏目列表页 |
| `SearchController` | 处理站内搜索 |
| `ZqueryController` | REST API 接口 |

### 5. 视图系统

视图位于 `themes/{主题名}/` 目录，同时支持原生 PHP 与 Twig 模板（`basic` 为 PHP，`zap2026` 为 Twig），支持布局（Layout）与部分视图（Partial）复用。

```php
// PHP 主题：声明布局与区块
$this->extend('layout/default');
$this->beginBlock('content');
// ...
$this->endBlock();

// 引入部分视图
echo $this->partial('partials/_navbar');
```

```twig
{# Twig 主题：继承布局与引入部分视图 #}
{% extends 'layout/default.twig' %}
{% block content %}
    {% include 'partials/_breadcrumb.twig' %}
{% endblock %}
```

### 6. 数据层

ZAP CMS 数据存储在 `zap_node` 和 `zap_node_meta` 表中：

- **zap_node**: 存储节点数据（标题、内容、摘要、封面图、发布时间等）
- **zap_node_meta**: 存储节点扩展元数据（键值对）
- **zap_node_relation**: 存储节点与栏目的关联关系

推荐使用 `ZQuery` 进行数据查询，它封装了复杂的关联查询逻辑。
