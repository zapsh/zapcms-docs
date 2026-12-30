# 主题系统

## 概述

ZAP CMS 的主题位于 `themes/` 目录，每个主题是一个独立文件夹，包含模板、静态资源、配置文件与可选的设置页。系统内置两套主题：

| 主题 | 模板引擎 | 说明 |
| --- | --- | --- |
| `basic` | 原生 PHP | 默认主题，蓝色科技风格，Bootstrap 5 |
| `zap2026` | Twig | 商务宝蓝企业官网风格，基于 Bootstrap 5，含首页模块设置与内页统一视觉 |

两套主题共享同一套前台控制器、PageState、导航/小工具与 options 配置机制；`theme_file_is_exists()` 会自动尝试 `.php` 与 `.twig`，因此主题模板可以按需混用（PHP 引擎只渲染 `.php`/`.html`，Twig 引擎渲染 `.twig`）。

## 主题结构

```text
themes/zap2026/
├── theme.json                 # 主题元信息、默认选项、小工具区域（必需）
├── defaults.php               # 可选：PHP 数组形式默认选项（覆盖 theme.json.options）
├── screenshot.png             # 主题预览图
├── functions.php              # 前台自动加载：主题数据助手与 Hook::filter 注册
├── admin/
│   ├── settings.php           # 后台「主题设置」页内容（由核心视图 include）
│   └── functions.php          # 后台自动加载：保存/校验/缓存清理辅助函数
├── layout/
│   └── default.twig           # 主布局（basic 为 layout/default.php）
├── partials/                  # 公共片段：导航、页脚、面包屑、侧栏、分页等
├── index.twig                 # 首页
├── catalog.twig               # 通用栏目列表（配合 list_style）
├── article.twig / article_list.twig
├── product.twig / product_list.twig
├── download.twig / download_list.twig
├── faq.twig / faq-page.twig
├── page.twig / node.twig
├── search.twig / 404.twig
├── css/  js/  img/  fonts/    # 静态资源
```

## 主题配置 `theme.json`

```json
{
    "name": "zap2026",
    "label": "Zap2026 主题",
    "version": "1.1.0",
    "description": "基于 Twig 的现代企业官网主题",
    "author": "ZAP CMS",
    "options": {
        "zap2026_home.service_enabled": "1",
        "zap2026_home.product_limit": "4",
        "zap2026_home.news_orderby": "new"
    },
    "widget_areas": { "sidebar": "侧边栏" },
    "screenshot": "screenshot.png"
}
```

| 字段 | 说明 |
| --- | --- |
| `name` | 主题标识，对应 `themes/` 下的目录名 |
| `label` / `title` | 后台显示名称 |
| `version` / `description` / `author` | 主题版本与描述信息 |
| `options` | 主题默认选项键值对；**键名统一以主题名为前缀**（如 `basic_home.*`、`zap2026_home.*`） |
| `widget_areas` | 声明小工具区域，键为区域标识、值为显示名称 |
| `pages` | 可选：主题自定义页面标题映射（后台「主题自定义」使用） |
| `screenshot` | 主题列表卡片预览图 |

### `defaults.php`

大段 HTML 或结构化默认值可放在 `themes/{theme}/defaults.php`（返回 PHP 关联数组），由 `Theme::loadDefaults()` 与 `theme.json.options` 合并，**`defaults.php` 优先级更高**，避免 `theme.json` 过于膨胀。

### 选项加载与缓存

- 启用主题时 `ThemeController::activationTheme()` 调用 `Theme::saveThemeOptions()`：合并 `theme.json.options` 与 `defaults.php`，逐项 `Option::upsert` 入库，并把归属键列表写入 `{theme}.option_keys`；同时清理 `options_{theme}` / `_opts_{theme}` 分组缓存。
- 前台读取：`option('zap2026_home.product_limit', 4)`（Twig 中同样可调用 `option()`）；`Theme::instance()->getOptions($theme)` 一次性批量读取主题全部归属键并以默认值兜底。
- `Theme::ownedOptionKeys($theme)` 返回主题拥有的选项键，用于后台保存白名单及卸载主题时清理选项，避免误删其它主题或全局配置。
- 当前启用主题保存在 `options` 表 `website.theme`；前台请求时 `Startup` 写入 `config('config.theme')`，后台为 `false` 时主题辅助函数回落到 `option('website.theme')`，主题预览时自动指向预览主题。

## 主题设置页

后台「外观 → 主题设置」由 `app/zapcms/views/theme/settings.php` 渲染，并直接 `include themes/{主题}/admin/settings.php`；`ThemeController::settings()` 在 POST 时统一记录审计日志。主题设置页采用**自包含式**约定：

1. 在 `admin/settings.php` 顶部自行处理 POST（字段白名单、长度限制、范围校验、`javascript:` / `vbscript:` / `data:` 危险协议拦截），采用 PRG（POST → Redirect → GET）避免重复提交；
2. 使用 `\zapcms\services\Option::upsert()` 写入选项；若新增了配置项，需同步并入 `{theme}.option_keys` 归属列表，否则 `Theme::getOptions()` 读不到；
3. 写入后清理 `options_{theme}`、`_opts_{theme}` 等分组缓存（如 `zap2026` 的 `options_zap2026_home` / `_opts_zap2026_home`）；
4. `admin/functions.php` 由 `Bootstrap::initAdminEnv()` 在后台启动时自动加载，可放置图标规范化、安全 URL、分类树选项、缓存清理等辅助函数。

内置主题的设置页均提供模块标签页（`basic` / `zap2026` 的服务项目、关于我们、精选产品、最新动态），其中「精选产品 / 最新动态」支持显示开关、标题/英文眉标、「查看全部」文案与自定义链接、来源分类（含子分类，未选时自动链接）、展示数量（1–12）与排序方式（浏览量 `hits` / 置顶 `top` / 最新 `new`）。

> **图标兼容性**：后台使用 FontAwesome 6.4.2，前台 `basic` 与 `zap2026` 加载 `themes/{theme}/css/font-awesome.min.css`（FontAwesome 4.7.0）。主题设置中保存的图标类应规范化为 FA4.7 可用类名（如 `fa fa-cog`，而非 `fa-solid fa-gear`）。

## 前台 `functions.php`

启用主题的 `functions.php` 由 `app/Startup.php` 自动加载，适合注册主题数据助手与钩子。以 `zap2026` 为例，通过 `zapcms\Hook::filter` 声明数据扩展点，模板中用 `apply_filters` 取数：

```php
defined('IN_ZAPCMS') && !defined('IN_ZAPCMS_ADMIN') or die('No permission');

\zapcms\Hook::filter('zap2026_home_data', static function ($value) {
    return my_theme_home_data();   // 首页模块数据
});

\zapcms\Hook::filter('zap2026_list_items', static function ($nodes, $ctx = []) {
    return my_theme_enrich_list($nodes, $ctx); // 价格、摘要、封面图、搜索高亮
});
```

```twig
{% set home = apply_filters('zap2026_home_data', {}) %}
{% set items = apply_filters('zap2026_list_items', nodes, { keyword: keyword }) %}
```

`zap2026` 已提供四个主题过滤器：`zap2026_home_data`（首页数据）、`zap2026_sidebar_data`（侧栏导航）、`zap2026_list_items`（列表项增强，`$ctx` 可传 `keyword` 生成安全 `<mark>` 高亮）、`zap2026_detail_data`（详情页上下文：分类、上下篇、相关推荐、产品图集等）。详见 [Hooks 钩子](./hooks.md)。

## 模板解析约定

### 栏目列表页

`CatalogController::resolveCatalogTemplate()` 按以下优先级解析模板：

1. `catalog-{slug}`（slug 仅保留 ASCII 字母数字 `-` `_`）
2. `catalog-{id}`
3. 按内容模型与栏目 `list_style`：
   - 页面型栏目（`page`）：直接使用 `page` 模板，展示栏目节点自身正文而非下级节点列表；
   - `faq` / `download` 模型：使用 `{mime}_list`（如 `faq_list`、`download_list`），回退 `{mime}`；
   - 非 `card` 的 `list_style` 且存在 `catalog` 模板：统一使用 `catalog.twig` / `catalog.php`；
   - 其它：`{mime}_list` → `{mime}`；
4. `catalog`（兜底）。

### 列表样式 `list_style`

栏目「列表显示样式」保存在栏目 `node_meta.list_style`，未设置时文章/其它默认 `list`、产品默认 `card`：

| 值 | 说明 |
| --- | --- |
| `card` | 卡片网格（产品列表默认，保留商城插件钩子） |
| `list` | 纯文字列表 |
| `list_image` | 左图右文横向列表 |
| `list_multi_image` | 多图图片墙 |
| `mixed` | 首条特推 + 图文/纯文字列表 |

`mixed` 模式另有两项元数据：`list_style_mixed_mode`（`image` 左图右文 / `text` 纯文字，默认 `image`）与 `list_style_mixed_feature`（`on` 首条特推 / `off` 无特推，默认 `on`）。模板从视图变量 `listStyle`、`listMixedMode`、`listMixedFeature` 读取。

模板可用变量：`nodes`（已附加 `node_meta`、`tags` 与翻译）、`page`（`zap\helpers\Pagination` 分页器，`page.render()|raw` 输出）、`listStyle` 等；`list_image` 与 `mixed` 模式还会为短摘要节点生成 `list_excerpt`。

### 详情页

`RenderTakeover::renderNode()` 解析：

- `page` 模型 → `page` 模板；`faq` 模型 → `faq-page` 模板；其它模型 → `{mime}` 模板（如 `article`、`product`、`download`），不存在则回退 `node` 模板。
- 调用前若节点缺少 `meta`，会自动通过 `Node::loadMeta()` 补齐，因此 `download` / `video` 等没有独立控制器方法的模型也能在模板中读取 `node.meta`。

## 小工具与静态资源

在 `theme.json` 声明 `widget_areas` 后，模板中调用 `widget('sidebar')`（Twig / PHP 通用）输出区域 HTML，`widget_areas()` 获取全部区域。

```php
// PHP 模板
<link rel="stylesheet" href="<?= theme_url('css/style.css') ?>">
<?php theme_asset('js/app.js'); ?>
```

```twig
{# Twig 模板：theme_asset 返回带 ?v= 文件修改时间号的 URL #}
<link rel="stylesheet" href="{{ theme_asset('css/zap2026.css') }}">
```

| 函数 | 说明 |
| --- | --- |
| `theme_url($path = null)` | 返回当前主题资源 URL |
| `theme_asset($path)` | PHP 中直接输出 URL；Twig 中返回带版本号（缓存刷新）的 URL |
| `theme_path($path = null)` | 返回主题文件磁盘路径 |
| `theme_file_is_exists($name, $extList = null)` | 检查模板是否存在，默认依次尝试 `.php` / `.twig` |

## 创建自定义主题

1. 复制 `themes/basic`（PHP）或 `themes/zap2026`（Twig）为新目录，修改 `theme.json` 的 `name`、`label`、`version`、`options` 键前缀（统一以新主题名为前缀）与 `screenshot.png`。
2. 按实际需求调整 `layout/default.*`、`partials/` 与页面模板；需要自定义设置页时新增 `admin/settings.php`（及 `admin/functions.php`）。
3. 在主题 `functions.php` 中注册需要的数据钩子，使用 `theme_url()` / `theme_asset()` 引用资源。
4. 到后台「外观 → 主题管理」启用新主题；系统会自动写入默认选项并清理分组缓存。
