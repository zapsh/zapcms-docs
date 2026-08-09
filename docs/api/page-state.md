# PageState API 参考

`app\PageState` 是页面状态管理类，提供当前请求的所有上下文信息。

## 类签名

```php
namespace app;

class PageState
```

## 获取实例

```php
// 全局辅助函数
$state = pageState();
```

## 属性

| 属性 | 类型 | 说明 |
|------|------|------|
| `$nodeId` | `int` | 当前节点ID |
| `$node` | `array` | 当前节点完整数据 |
| `$nodeType` | `string` | 当前节点类型 |
| `$nodeMimeType` | `string` | 当前节点的MIME类型 |
| `$catalog` | `array` | 当前栏目数据 |
| `$catalogPaths` | `array` | 面包屑导航路径 |
| `$subCatalogList` | `array` | 子栏目列表 |
| `$title` | `string` | 页面标题 |
| `$description` | `string` | 页面描述 |
| `$keywords` | `string` | 页面关键词 |

## 方法

### `getCatalog(): void`

解析当前请求，获取对应的栏目信息。

设置 `$this->catalog` 属性。

### `getSearchSidebarMenu(): array`

获取搜索页的侧边栏菜单。

**返回：** 栏目列表数组。

## 使用示例

### 在布局中输出 SEO 标签

```php
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title><?= pageState()->title ?? '默认标题' ?></title>
    <meta name="description" content="<?= pageState()->description ?? '' ?>">
    <meta name="keywords" content="<?= pageState()->keywords ?? '' ?>">
</head>
```

### 在视图中使用节点数据

```php
<?php
$state = pageState();
$node = $state->node;
?>

<h1><?= htmlspecialchars($node['title']) ?></h1>
<div class="meta">
    <span>发布时间: <?= $node['pub_time'] ?></span>
    <span>阅读: <?= $node['hits'] ?>次</span>
</div>
<div class="content">
    <?= $node['content'] ?>
</div>
```

### 面包屑导航

```php
<nav class="breadcrumb">
    <a href="/">首页</a>
    <?php foreach (pageState()->catalogPaths as $item): ?>
        <span>/</span>
        <a href="<?= site_url("/{$item['slug']}") ?>">
            <?= $item['title'] ?>
        </a>
    <?php endforeach; ?>
    <?php if (!empty(pageState()->node['title'])): ?>
        <span>/</span>
        <span><?= pageState()->node['title'] ?></span>
    <?php endif; ?>
</nav>
```

### 侧边栏菜单

```php
<ul class="sidebar">
    <?php foreach (pageState()->subCatalogList as $catalog): ?>
        <li>
            <a href="<?= site_url("/{$catalog['slug']}") ?>">
                <?= $catalog['title'] ?>
            </a>
        </li>
    <?php endforeach; ?>
</ul>
```

### 判断当前页面类型

```php
<?php if (pageState()->nodeType === 'article'): ?>
    <!-- 文章页面特有内容 -->
<?php elseif (pageState()->nodeType === 'product'): ?>
    <!-- 产品页面特有内容 -->
<?php endif; ?>
```
