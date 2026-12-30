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
│     (应用启动 / 路由解析 / 分发)           │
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
- 加载站点选项、主题与模块引导脚本
- 解析 URL 路径与固定链接
- 将请求分发到对应控制器（内容为 `zap_node` 统一 slug 解析，无传统中间件管道）
- 统一处理 404 与异常

### 3. 路由系统

ZAP CMS 的路由基于 URL 路径自动映射：

| URL | 控制器 | 方法 |
|-----|--------|------|
| `/` | IndexController | `index()` |
| `/demo-news-09.html` | NodeController | `_invoke()` → `article()` |
| `/demo-product-08.html` | NodeController | `_invoke()` → `product()` |
| `/news.html` | CatalogController | `index()` |
| `/search?q=xxx` | SearchController | `index()` |

路由解析流程：
1. `Router::dispatch()` 去子目录前缀与 `.html` 后缀，剥离语言前缀；
2. `parseUrlPath()` 依次处理模块前缀、栏目前缀与「控制器/方法」约定（命中控制器则跳过 slug 查询）；
3. 未命中控制器时 `initRoute()` 在统一的 `zap_node` 表中按固定链接或 `slug` 查找已发布节点；
4. `serveNode()` 对内容节点统一累加 `hits`，再按 `node_type` 分发：`category` / `tag` → `CatalogController`，其它内容 → `NodeController::{node_type}`（或专属控制器 / `RenderTakeover` 接管）。

详见 [路由系统](./routing.md)。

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

ZAP CMS 采用统一分类法设计，内容与栏目/标签共用一张 `zap_node` 表：

- **zap_node**: 以 `node_type` 区分内容（`article`/`product`/`page`/`faq`/`download` 等）与分类法项（`category`/`tag`）；分类项通过 `parent_id`/`path`/`level` 维护层级，`mime_type` 表示栏目收录的内容模型，`slug` 全局唯一；
- **zap_node_meta**: 存储节点与栏目的扩展元数据（键值对，如 `list_style`、`price`）；
- **zap_node_relation**: 存储内容与分类项的多对多关系（`catalog_id` 为分类项节点 id，`node_id` 为内容节点 id）。

推荐使用 `ZQuery` 进行数据查询，它封装了复杂的关联查询逻辑；详细字段与索引见 [数据库](./database.md)。
