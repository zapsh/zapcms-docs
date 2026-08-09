# PageState 页面状态

`PageState` 是主题开发中最重要的类，提供了当前页面的所有状态信息。通过全局辅助函数 `pageState()` 获取实例。

## 属性参考

| 属性 | 类型 | 说明 |
|------|------|------|
| `$nodeId` | int | 当前节点ID |
| `$node` | array | 当前节点数据 |
| `$nodeType` | string | 当前节点类型 |
| `$nodeMimeType` | string | 当前节点MIME类型 |
| `$catalog` | array | 当前栏目数据 |
| `$catalogPaths` | array | 面包屑路径 |
| `$subCatalogList` | array | 子栏目列表 |
| `$title` | string | 页面标题 |
| `$description` | string | 页面描述 |
| `$keywords` | string | 页面关键词 |

## 常用方法

### getCatalog()

获取当前请求对应的栏目信息。

```php
pageState()->getCatalog();
```

### getSearchSidebarMenu()

获取搜索页侧边栏菜单。

```php
$menu = pageState()->getSearchSidebarMenu();
```

## 使用示例

### 获取页面标题

```php
<title><?= pageState()->title ?? '默认标题' ?></title>
```

### 获取当前节点数据

```php
$node = pageState()->node;
echo $node['title'];
echo $node['content'];
echo $node['image'];
echo $node['pub_time'];
echo $node['hits'];
```

### 生成面包屑导航

```php
<nav class="breadcrumb">
    <?php foreach (pageState()->catalogPaths as $path): ?>
        <a href="<?= site_url("/{$path['slug']}") ?>">
            <?= $path['title'] ?>
        </a>
    <?php endforeach; ?>
</nav>
```

### 生成侧边栏菜单

```php
<ul class="sidebar-menu">
    <?php foreach (pageState()->subCatalogList as $catalog): ?>
        <li>
            <a href="<?= site_url("/{$catalog['slug']}") ?>">
                <?= $catalog['title'] ?>
            </a>
        </li>
    <?php endforeach; ?>
</ul>
```

### SEO 标签

```php
<head>
    <title><?= pageState()->title ?? '站点名称' ?></title>
    <meta name="description" content="<?= pageState()->description ?? '' ?>">
    <meta name="keywords" content="<?= pageState()->keywords ?? '' ?>">
</head>
```
