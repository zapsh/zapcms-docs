# 视图系统

## 视图概述

ZAP CMS 使用原生 PHP 作为模板引擎，视图文件位于 `themes/{主题名}/` 目录下。这种方式性能极高，无需学习额外的模板语法。

## 布局系统

### 定义布局

布局文件位于 `themes/{主题名}/layouts/` 目录：

```php
<!-- themes/basic/layouts/main.php -->
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <title><?= pageState()->title ?? 'ZAP CMS' ?></title>
    <meta name="description" content="<?= pageState()->description ?? '' ?>">
    <meta name="keywords" content="<?= pageState()->keywords ?? '' ?>">
    <link rel="stylesheet" href="/assets/css/style.css">
</head>
<body>
    <?php $this->insert('partials/_header'); ?>
    
    <main class="container">
        <?= $this->section('content') ?>
    </main>
    
    <?php $this->insert('partials/_footer'); ?>
    <script src="/assets/js/app.js"></script>
</body>
</html>
```

### 使用布局

在视图文件中声明使用的布局：

```php
<?php $this->layout('layouts/main'); ?>

<?php $this->start('content'); ?>
<div class="page-content">
    <h1><?= $title ?></h1>
    <?= $content ?>
</div>
<?php $this->stop(); ?>
```

### 插入部分视图

```php
<?php $this->insert('partials/_header'); ?>
<?php $this->insert('partials/_sidebar'); ?>
```

## 主题文件命名规范

| 文件 | 用途 |
|------|------|
| `article.php` | 文章详情页模板 |
| `article_list.php` | 文章列表页模板（可选） |
| `product.php` | 产品详情页模板 |
| `product_list.php` | 产品列表页模板（可选） |
| `page.php` | 单页面模板 |
| `node.php` | 通用节点模板 |
| `catalog.php` | 栏目列表页模板 |
| `search.php` | 搜索结果页模板 |

系统会优先使用带 `_list` 后缀的列表模板，如果不存在则使用默认模板。

## 传递数据到视图

### 在控制器中

```php
view('article', [
    'title'   => '文章标题',
    'content' => '文章内容',
    'date'    => '2024-01-01',
]);
```

### 使用 ZQuery 循环

```php
<?php
use app\ZQuery;

$query = new ZQuery([
    'node_type'      => 'article',
    'posts_per_page' => 10,
]);
?>

<?php if ($query->have_nodes()): ?>
    <?php while ($query->have_nodes()): $query->the_node(); ?>
        <article>
            <h2><?php $query->the_title(); ?></h2>
            <p><?php $query->the_excerpt(200); ?></p>
        </article>
    <?php endwhile; ?>
<?php endif; ?>
```

### 使用 PageState

```php
<?php
// 页面状态对象全局可用
$state = pageState();

echo $state->title;           // 页面标题
echo $state->description;     // 页面描述
echo $state->keywords;        // 页面关键词
echo $state->nodeId;          // 当前节点ID
echo $state->nodeType;        // 当前节点类型
print_r($state->catalogPaths); // 面包屑路径
print_r($state->subCatalogList); // 侧边栏菜单
```

## 全局辅助函数

在视图中可以使用的辅助函数：

| 函数 | 说明 |
|------|------|
| `pageState()` | 获取页面状态对象 |
| `base_url($path)` | 获取基础 URL |
| `site_url($path)` | 获取站点 URL |
| `asset_url($path)` | 获取静态资源 URL |
| `theme_url($path)` | 获取主题资源 URL |
