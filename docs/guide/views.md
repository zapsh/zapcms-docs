# 视图系统

## 概述

ZAP CMS 的视图层由框架 `zap\view\View` 提供，**同时支持原生 PHP 模板与 Twig 模板**，按模板文件扩展名（`.php` / `.twig` / `.html`）自动选择渲染引擎：

| 内置主题 | 模板引擎 | 模板目录 |
| --- | --- | --- |
| `basic`（默认） | 原生 PHP | `themes/basic/`（`*.php`） |
| `zap2026` | Twig | `themes/zap2026/`（`*.twig`） |

`theme_file_is_exists('article')` 会自动尝试 `.php`、`.twig`，因此同一套控制器逻辑可无缝驱动两种主题的模板。

> 若主题使用 `.twig` 模板，需安装 `twig/twig`（Composer 依赖已包含）。Twig 编译缓存位于 `var/cache/twig`，清理 `var/cache` 可强制重编译。

## 模板查找与渲染

控制器通过 `view($template, $data)` 或 `View::make($template, $data)` 渲染模板；主题模板优先于后台视图目录。模板名不含扩展名，如 `view('article', ['node' => $node])` 会按当前主题解析 `themes/{theme}/article.php` 或 `themes/{theme}/article.twig`。

前台模板命名约定（详见 [主题系统](./theme-system.md)）：

| 模板名 | 用途 |
| --- | --- |
| `layout/default` | 主布局（公共 `<head>`、导航、页脚） |
| `index` | 站点首页 |
| `article` / `article_list` | 文章详情 / 文章列表 |
| `product` / `product_list` | 产品详情 / 产品列表 |
| `download` / `download_list` | 下载详情 / 下载列表 |
| `category` / `faq` / `faq-page` | 栏目分类 / FAQ 列表 / FAQ 详情 |
| `page` / `node` | 单页 / 通用节点兜底 |
| `catalog` | 通用栏目列表（配合 `list_style`） |
| `search` / `404` | 搜索结果 / 404 页面 |

`RenderTakeover` 提供按内容模型与页面类型的接管钩子（如 `node_render_product`、`catalog_render_article`、`home_render`、`search_render`、`not_found_render`），插件/模块可在不修改核心控制器的情况下接管渲染。

## PHP 模板（`basic`）

### 主布局

```php
<!-- themes/basic/layout/default.php -->
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <title><?= pageState()->pageTitle ?></title>
    <?php echo $this->partial('partials/_head'); ?>
</head>
<body>
    <?php echo $this->partial('partials/_navbar', ['catalogMenu' => nav_menu('top')]); ?>
    <?php echo $this->block('content'); ?>
    <?php echo $this->partial('partials/_footer'); ?>
</body>
</html>
```

### 子模板声明布局与区块

```php
<?php
defined('IN_ZAPCMS') or die('No permission to access');
$this->extend('layout/default');
$this->beginBlock('content');
?>
<article>
    <h1><?= e($node['title']) ?></h1>
    <div class="entry-content"><?= $node['content'] ?></div>
</article>
<?php $this->endBlock(); ?>
```

PHP 视图对象方法：

| 方法 | 说明 |
| --- | --- |
| `$this->extend($name)` | 声明继承的布局模板 |
| `$this->beginBlock($name)` / `$this->endBlock()` | 定义内容区块 |
| `$this->block($name)` | 在布局中输出指定区块 |
| `$this->partial($name, $data = [])` | 引入部分视图并返回 HTML |

## Twig 模板（`zap2026`）

### 主布局

```twig
{# themes/zap2026/layout/default.twig #}
{% set layoutState = pageState %}
{% set layoutMenu = nav_menu('top') %}
<!DOCTYPE html>
<html lang="{{ html_lang() }}">
<head>
    <meta charset="utf-8">
    <title>{{ layoutState.pageTitle }}</title>
</head>
<body>
    {% include 'partials/_navbar.twig' %}
    <div class="z-page-main">{% block content %}{% endblock %}</div>
    {% include 'partials/_footer.twig' %}
</body>
</html>
```

> **变量作用域提示**：Twig 布局顶层的 `{% set %}` 与子模板共享作用域。布局内临时变量请使用 `layout*` / `seo*` 等前缀，避免覆盖控制器传入的 `node`、`nodeId`、`nodes` 等数据（例如顶层 `{% set node = ... %}` 会丢失详情页的 `node.meta`）。

### 子模板继承

```twig
{% extends 'layout/default.twig' %}
{% block content %}
    <h1 class="entry-title">{{ node.title }}</h1>
    <div class="entry-content">{{ node.content|raw }}</div>
{% endblock %}
```

## 模板函数

### PHP 模板可用助手

| 函数 | 说明 |
| --- | --- |
| `pageState()` | 获取 `PageState` 页面状态对象 |
| `site_url($path)` / `base_url($path)` / `home_url()` | 站点 / 入口 / 首页 URL |
| `locale_site_url($path)` / `append_url_suffix($url)` | 多语言 URL 与伪静态后缀 |
| `theme_url($path)` / `theme_asset($path)` / `theme_path($path)` | 主题资源 URL（输出 / 返回）与磁盘路径 |
| `theme_file_is_exists($name)` | 检查主题模板是否存在（`.php` / `.twig`） |
| `option($key, $default = null)` | 读取配置项（options 表） |
| `node_url` / `smart_node_url($node)` | 节点链接 |
| `breadcrumb()` / `breadcrumb_items()` | 面包屑 HTML / 数组 |
| `category_nav()` / `catalog_path()` | 侧栏栏目导航 / 从根到叶的栏目路径 |
| `nav_menu($key = 'top')` / `catalog_menu($key, $options)` | 菜单树 / 菜单 HTML |
| `widget($area)` / `widget_areas()` | 小工具区域 HTML / 区域列表 |
| `ad_items($code)` / `ad_groups($type)` | 链接管理广告位条目 |
| `thumb($file, $width, $height)`（Twig）/ `\zapcms\helpers\ThumbHelper::thumb(...)`（PHP） | 生成缩略图 URL |

`PageTwigExtension` 将常用助手注入 Twig 全局对象与函数：`pageState` 全局对象，`theme_url`、`theme_asset`（带 `?v=` 文件修改时间版本号）、`option`、`option_json`、`option_array`、`node_url`、`smart_node_url`、`thumb`、`node_config`、`__t`、`lang_json`、`breadcrumb`、`breadcrumb_items`、`category_nav`、`catalog_path`、`nav_menu`、`catalog_menu_data`、`catalog_menu`、`hook`、`apply_filters`、`widget`、`widget_areas`、`ad_groups`、`ad_items`、`html_lang`、`number_format` 等。

> `hook()` / `apply_filters()` 与 `print_styles()` / `print_scripts()` 返回标记 `is_safe=html`，模板中无需 `|raw`；`option()` 默认按文本自动转义，输出 HTML 内容时需显式 `|raw`。

### 在 Twig 中渲染列表数据

列表控制器会向模板传入 `nodes`、`page`、`listStyle`（以及 `mixed` 模式下的 `listMixedMode`、`listMixedFeature`）：

```twig
{% for node in nodes %}
    <a href="{{ node_url(node) }}">{{ node.title }}</a>
    <small>{{ node.pub_time|date('Y-m-d') }} · {{ node.hits }} 次浏览</small>
{% else %}
    <p>暂无内容</p>
{% endfor %}
{% if page.total() > page.perPage() %}{{ page.render()|raw }}{% endif %}
```

主题可在 `functions.php` 中通过 `Hook::filter` 补充派生数据（如价格、摘要、封面图），模板用 `apply_filters('主题名_list_items', nodes, ctx)` 获取；详见 [主题系统](./theme-system.md)。PHP 模板中仍可直接使用 `app\ZQuery` 的循环方法，详见 [模板标签](./template-tags.md)。
