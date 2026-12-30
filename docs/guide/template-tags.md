# 模板标签

ZAP CMS 提供丰富的模板标签，用于在视图中输出节点数据。以下标签在 ZQuery 循环中使用。

## 循环方法

### have_nodes()

检查是否还有更多节点。循环结束时自动重置。

```php
<?php while ($query->have_nodes()): $query->the_node(); ?>
    <!-- 输出节点内容 -->
<?php endwhile; ?>
```

### the_node()

将指针移动到下一个节点，并自动加载节点的元数据。

### rewind_nodes()

将指针重置到第一个节点。

### reset_nodedata()

重置当前节点数据，通常在循环结束后使用。

## 标题标签

### get_the_title() / the_title()

获取/输出节点标题。

```php
<h2><?php $query->the_title(); ?></h2>
<!-- 或 -->
<h2><?= htmlspecialchars($query->get_the_title()) ?></h2>
```

### the_ID()

输出节点 ID。

```php
<div id="node-<?php $query->the_ID(); ?>">
```

### get_the_ID()

获取节点 ID。

```php
$id = $query->get_the_ID();
```

## 内容标签

### get_the_content() / the_content()

获取/输出节点正文内容。

```php
<div class="content">
    <?php $query->the_content(); ?>
</div>
```

### get_the_excerpt($length = 200) / the_excerpt($length = 200)

获取/输出节点摘要。可选参数指定长度。

```php
<p><?php $query->the_excerpt(150); ?></p>
```

## 链接标签

### get_permalink() / the_permalink()

获取/输出节点完整 URL。

```php
<a href="<?php $query->the_permalink(); ?>">
    <?php $query->the_title(); ?>
</a>
```

## 日期标签

### get_the_date($format = 'Y-m-d') / the_date($format = 'Y-m-d')

获取/输出发布日期。

```php
<span><?php $query->the_date('Y年m月d日'); ?></span>
```

### get_the_time($format = 'H:i:s') / the_time($format = 'H:i:s')

获取/输出发布时间。

### get_the_modified_date($format = 'Y-m-d') / the_modified_date($format = 'Y-m-d')

获取/输出最后修改日期。

## 作者标签

### get_the_author() / the_author()

获取/输出作者名称（从用户表查询）。

```php
<span>作者: <?php $query->the_author(); ?></span>
```

## 缩略图标签

### get_the_thumbnail($width = 300, $height = 200) / the_thumbnail($width = 300, $height = 200, $alt = '', $class = 'img-responsive')

获取/输出封面缩略图 URL 或完整 `<img>` 标签（尺寸参数可选）。

```php
<img src="<?= $query->get_the_thumbnail(300, 200) ?>" alt="<?= e($query->get_the_title()) ?>">
<!-- 或直接输出带 alt/class 的 img 标签 -->
<?php $query->the_thumbnail(300, 200, $query->get_the_title()); ?>
```

### has_thumbnail()

检查是否有封面图。

```php
<?php if ($query->has_thumbnail()): ?>
    <?php $query->the_thumbnail(); ?>
<?php endif; ?>
```

## 元数据标签

### get_node_meta($key)

获取指定 key 的元数据值。

```php
$color = $query->get_node_meta('color');
$price = $query->get_node_meta('price');
```

### the_meta($key)

输出指定 key 的元数据值。

```php
<span>价格: ¥<?php $query->the_meta('price'); ?></span>
```

### has_meta($key)

检查是否存在指定 key 的元数据。

```php
<?php if ($query->has_meta('discount')): ?>
    <span class="badge">特价</span>
<?php endif; ?>
```

### get_all_meta()

获取当前节点的所有元数据。

```php
$allMeta = $query->get_all_meta();
foreach ($allMeta as $key => $value) {
    echo "$key: $value";
}
```

## 栏目标签

### get_the_catalogs() / the_catalogs($sep = ', ')

获取/输出节点所属栏目列表。

```php
<?php foreach ($query->get_the_catalogs() as $catalog): ?>
    <a href="<?= site_url("/{$catalog['slug']}") ?>">
        <?= e($catalog['title']) ?>
    </a>
<?php endforeach; ?>
```

## 标签/关键词

### get_the_tags() / the_tags($before = '', $sep = ', ', $after = '')

获取/输出节点标签（来自 keywords 字段）。

```php
<span>标签: <?php $query->the_tags('', ', '); ?></span>

<!-- 或获取数组 -->
<?php $tags = $query->get_the_tags(); ?>
```

## 状态检查

### is_published()

检查节点是否已发布。

```php
<?php if ($query->is_published()): ?>
    <span class="badge badge-success">已发布</span>
<?php endif; ?>
```

### get_node_type()

获取节点类型。

```php
<?php $type = $query->get_node_type(); ?>
```

### comments_open()

检查评论是否开启。

### get_comment_count()

获取评论数。

### get_hits()

获取点击量。

## 分页与结果统计

| 方法 | 说明 |
| --- | --- |
| `get_nodes()` | 返回当前页节点数组 |
| `found_nodes()` | 返回符合条件的节点总数 |
| `max_num_pages()` | 返回总页数 |
| `current_page()` | 返回当前页码 |
| `has_next_page()` / `has_prev_page()` | 是否存在下一页 / 上一页 |
| `pagination($options = [])` | 生成分页 HTML |

```php
<?php if ($query->have_nodes()): ?>
    <?php while ($query->have_nodes()): $query->the_node(); ?>
        <h2><?php $query->the_title(); ?></h2>
    <?php endwhile; ?>
    <?= $query->pagination() ?>
<?php endif; ?>
```

> 上述循环方法适用于 PHP 主题或自定义 PHP 视图。Twig 主题（如 `zap2026`）由控制器直接传入 `nodes` / `page` 等变量，配合 `node_url(node)`、`thumb(src, w, h)`、`breadcrumb()`、`nav_menu()`、`apply_filters()` 等 Twig 函数渲染，详见 [视图系统](./views.md) 与 [主题系统](./theme-system.md)。

