# SEO 优化

ZAP CMS 内置 SEO 友好功能，帮助搜索引擎更好地抓取和索引您的网站。

## 页面级 SEO

### 设置页面标题

在控制器或视图中设置：

```php
pageState()->title = '自定义页面标题 - 站点名称';
```

### 设置页面描述

```php
pageState()->description = '这是页面的描述，会出现在搜索结果中。';
```

### 设置关键词

```php
pageState()->keywords = '关键词1, 关键词2, 关键词3';
```

### 在模板中输出

```php
<head>
    <title><?= pageState()->title ?? '默认站点标题' ?></title>
    <meta name="description" content="<?= pageState()->description ?? '' ?>">
    <meta name="keywords" content="<?= pageState()->keywords ?? '' ?>">
    
    <!-- Open Graph -->
    <meta property="og:title" content="<?= pageState()->title ?? '' ?>">
    <meta property="og:description" content="<?= pageState()->description ?? '' ?>">
    <meta property="og:url" content="<?= pageState()->canonicalUrl ?? '' ?>">
    <?php if (!empty(pageState()->node['image'])): ?>
    <meta property="og:image" content="<?= pageState()->node['image'] ?>">
    <?php endif; ?>
</head>
```

## URL 优化

### 语义化 URL

ZAP CMS 自动使用节点的 `slug` 字段生成 URL：

- `/article/how-to-build-website` 而不是 `/index.php?id=123`
- `/products/digital-camera` 而不是 `/catalog.php?cat=5`

### Canonical URL

在模板中添加 Canonical 标签：

```php
<link rel="canonical" href="<?= site_url('/' . pageState()->node['slug']) ?>">
```

## Sitemap

ZAP CMS 支持自动生成 XML Sitemap，帮助搜索引擎发现所有页面。

## 结构化数据

可以在主题中添加 Schema.org 结构化数据：

```php
<script type="application/ld+json">
{
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": "<?= pageState()->node['title'] ?>",
    "datePublished": "<?= pageState()->node['pub_time'] ?>",
    "dateModified": "<?= pageState()->node['update_time'] ?>"
}
</script>
```

## 面包屑导航

面包屑导航对 SEO 和用户体验都很重要：

```php
<nav aria-label="breadcrumb">
    <ol class="breadcrumb">
        <li><a href="/">首页</a></li>
        <?php foreach (pageState()->catalogPaths as $path): ?>
        <li>
            <a href="<?= site_url("/{$path['slug']}") ?>">
                <?= $path['title'] ?>
            </a>
        </li>
        <?php endforeach; ?>
        <li class="active"><?= pageState()->node['title'] ?></li>
    </ol>
</nav>
```

## 最佳实践

1. **标题层次**：每个页面使用一个 `<h1>` 标签
2. **图片 ALT**：始终为图片添加 `alt` 属性
3. **Meta 描述**：每个页面设置独特的 meta description
4. **URL 结构**：保持 URL 简短且有意义
5. **移动友好**：确保主题支持响应式设计
6. **加载速度**：优化图片，使用缓存
