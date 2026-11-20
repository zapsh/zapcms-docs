# ZQuery 基础用法

`ZQuery` 是 ZAP CMS 的节点查询构建器，提供类似 WordPress 的查询语法。适用于栏目列表页、首页文章列表、侧边栏推荐等场景。

## 基本用法

```php
<?php
use app\ZQuery;

// 查询最新的10篇文章
$query = new ZQuery([
    'node_type'      => 'article',
    'nodes_per_page' => 10,
    'paged'          => 1,
]);

// 循环输出
if ($query->have_nodes()):
    while ($query->have_nodes()):
        $query->the_node();
        ?>
        <article>
            <h2><?php $query->the_title(); ?></h2>
            <p><?php $query->the_excerpt(200); ?></p>
            <a href="<?php $query->the_permalink(); ?>">阅读更多</a>
        </article>
        <?php
    endwhile;
endif;
```

## 查询参数

### 内容类型

```php
new ZQuery(['node_type' => 'article']);    // 文章
new ZQuery(['node_type' => 'product']);    // 产品
new ZQuery(['node_type' => 'page']);       // 页面
new ZQuery(['node_type' => 'faq']);        // FAQ
```

### 栏目筛选

```php
// 指定栏目
new ZQuery(['catalog_id' => 5]);

// 多个栏目
new ZQuery(['catalog_id__in' => [1, 2, 3]]);
```

### 分页

```php
new ZQuery([
    'nodes_per_page' => 12,  // 每页数量（默认12，最大100）
    'paged'          => 1,   // 页码（默认1）
]);
```

> `posts_per_page` 是旧参数名，仍然兼容（等同于 `nodes_per_page`）；新代码请统一使用 `nodes_per_page`。

### 排序

```php
new ZQuery([
    'orderby' => 'date',     // date | title | hits | sort_order | rand
    'order'   => 'DESC',     // ASC | DESC
]);
```

### 搜索

```php
new ZQuery([
    's' => '搜索关键词',  // 搜索标题、内容和摘要
]);
```

### 状态筛选

```php
new ZQuery([
    'status' => 'publish',  // publish | draft
]);
```

### ID 筛选

```php
new ZQuery([
    'include' => [1, 2, 3],  // 只要这些ID
    'exclude' => [4, 5, 6],  // 排除这些ID
]);
```

### 按 slug 查询

```php
new ZQuery([
    'slug' => 'hello-world',  // 按slug精确查找
]);
```

### 按时间筛选

```php
new ZQuery([
    'year'     => 2024,  // 年份
    'monthnum' => 1,     // 月份 (1-12)
]);
```

### 封面图筛选

```php
new ZQuery([
    'thumb_only' => true,  // 只返回有封面图的节点
]);
```

### 返回字段

```php
new ZQuery([
    'fields' => 'ids',  // 'all' 返回全部字段, 'ids' 只返回ID
]);
```

### 不统计总数

```php
new ZQuery([
    'no_found_rows' => true,  // 不执行 count 查询，提升性能
]);
```

## 元数据查询 (meta_query)

```php
new ZQuery([
    'node_type' => 'product',
    'meta_query' => [
        [
            'key'     => 'color',
            'value'   => 'red',
            'compare' => '=',
        ],
        [
            'key'     => 'price',
            'value'   => 100,
            'compare' => '>=',
            'type'    => 'NUMERIC',
        ],
    ],
]);
```

支持的比较操作符：`=`, `!=`, `>`, `>=`, `<`, `<=`, `LIKE`, `NOT LIKE`, `IN`, `NOT IN`, `BETWEEN`, `NOT BETWEEN`, `EXISTS`, `NOT EXISTS`

`type` 可选值：`CHAR`（默认）, `NUMERIC`, `DECIMAL`, `SIGNED`, `UNSIGNED`, `DATE`, `TIME`, `DATETIME`

## 查询结果

```php
$query = new ZQuery([...]);

// 获取结果数组
$result = $query->to_array();
// {
//     "nodes": [...],
//     "node_count": 12,
//     "found_nodes": 58,
//     "max_num_pages": 5,
//     "current_page": 1
// }

// 获取节点数量
$count = $query->node_count;

// 获取符合条件的总节点数
$total = $query->found_nodes;

// 获取最大页码
$pages = $query->max_num_pages;
```
