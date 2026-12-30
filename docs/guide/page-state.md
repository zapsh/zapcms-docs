# PageState 页面状态

`PageState` 是主题开发中最常用的类，承载当前请求对应的节点、栏目、SEO、导航状态与主题设置。通过全局辅助函数 `pageState()` 获取实例（Twig 中为全局变量 `pageState`）。

## 常用属性

`PageState` 实现 `ArrayAccess`，既可按属性也可按数组下标访问（如 `pageState()->node` 与 `pageState()['node']`）：

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `$nodeId` | int | 当前节点/栏目 ID |
| `$node` | array | 当前节点数据（详情页含 `meta` 自定义字段） |
| `$nodeType` | string | 当前节点类型（如 `node` / `catalog`） |
| `$nodeMimeType` | string | 当前内容模型（如 `article` / `product` / `faq` / `download`） |
| `$catalog` | array | 当前栏目数据 |
| `$catalogPaths` | array | 从根到叶的栏目路径（面包屑数据） |
| `$subCatalogList` | array | 侧栏栏目数据 |
| `$pageTitle` | string | 页面 `<title>`（布局未设置时自动补全） |
| `$pageKeywords` | string | 页面关键词 |
| `$pageDescription` | string | 页面描述 |
| `$title` / `$description` / `$keywords` | string | 兼容旧主题的 SEO 字段别名 |
| `$is404` / `$isSearch` | bool | 404 / 搜索结果页标记 |

## 常用方法

| 方法 | 说明 |
| --- | --- |
| `getCatalog($key = null)` | 加载当前请求对应的栏目信息 |
| `getNavMenu($key = 'top')` | 获取指定位置的菜单树（含 `active` 高亮标记） |
| `getSidebarMenu($position = 'left')` | 获取侧栏菜单树 |
| `getCatalogSidebarMenu()` | 获取栏目侧边栏菜单数据 |
| `getSearchSidebarMenu()` | 获取搜索页侧边栏菜单 |
| `themeSetting($key, $default = null)` | 读取当前主题设置项 |
| `hasThemeSetting($key)` | 判断主题设置项是否存在 |
| `hasSubCatalogs()` / `firstSubCatalog()` | 是否存在子栏目 / 取第一个子栏目 |
| `getLatestNews($limit = 4)` | 获取缓存的最新文章 |
| `nodeUrl(array $node)` | 生成节点 URL（等同 `smart_node_url()`） |
| `setPageTitle(string $title)` | 设置页面标题 |
| `printMeta()` / `printAlternateLinks()` | 输出 SEO meta / 多语言 alternate 链接 |

### 前台模板惰性辅助函数

导航、面包屑、侧栏数据在模板渲染时才按需计算并带请求级缓存，无需控制器预取：

```php
<?= breadcrumb() ?>                     // 面包屑 HTML（无内容返回空串）
breadcrumb_items()                      // 面包屑数组（自定义渲染）
category_nav()                          // 侧栏栏目导航数据
catalog_path()                          // 从根到叶的栏目路径
nav_menu('top')                         // 顶部菜单树（含 active 标记）
nav_menu('footer')                      // 页脚菜单树
catalog_menu_data('top')                // 按菜单 id 或位置 key 取菜单树
echo catalog_menu('top', $options)      // 输出菜单 HTML
widget('sidebar')                       // 输出小工具区域 HTML
```

Twig 中同名函数均可直接调用，例如 `breadcrumb()`、`nav_menu('top')`、`catalog_path()`、`widget('sidebar')`：

```twig
{{ breadcrumb() }}
{% set menu = nav_menu('top') %}
{% set paths = catalog_path() %}
{{ widget('sidebar') }}
```

> `MenuItem::resolve()` 返回的 `id` 为**目标节点/栏目 ID**（不是菜单行 ID），另有 `menu_item_id`、`ref_id`、`title`、`url`、`target`、`item_type`、`children` 等字段。调用 `catalog_path()` 会回填 `pageState.catalogPaths`，使详情页的 `nav_menu('top')` 激活状态也能准确匹配所属栏目。

## 使用示例

### 获取页面标题与节点数据

```php
$state = pageState();
echo $state->pageTitle;
echo $state->pageKeywords;
echo $state->pageDescription;

$node = $state->node;
echo $node['title'];
echo $node['content'];
echo $node['image'];
echo $node['pub_time'];
echo $node['hits'];
```

### 生成面包屑导航

```php
<?= breadcrumb() ?>

<!-- 或自定义渲染 -->
<nav class="breadcrumb">
    <?php foreach (breadcrumb_items() as $item): ?>
        <a href="<?= $item['url'] ?>"><?= e($item['title']) ?></a>
    <?php endforeach; ?>
</nav>
```

### 生成侧栏栏目导航

```php
<?php foreach (category_nav() as $branch): ?>
    <h4><?= e($branch['title']) ?></h4>
    <ul>
    <?php foreach ($branch['children'] as $item): ?>
        <li><a href="<?= $item['url'] ?>"><?= e($item['title']) ?></a></li>
    <?php endforeach; ?>
    </ul>
<?php endforeach; ?>
```

主题可通过 `Hook::filter` 覆写侧栏数据（如 `zap2026_sidebar_data`），按当前栏目/页面动态生成更贴合的导航，详见 [主题系统](./theme-system.md)。
