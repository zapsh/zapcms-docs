# ZQuery API 参考

`app\ZQuery` 是节点查询构建器，封装了节点表（`zap_node`）和元数据表（`zap_node_meta`）的复杂关联查询。

## 类签名

```php
namespace app;

class ZQuery
```

## 属性

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `$query` | `\zap\db\Query` | — | 底层查询构建器实例 |
| `$nodes` | `array` | `[]` | 查询结果节点数组 |
| `$node` | `array|null` | `null` | 当前节点数据 |
| `$node_count` | `int` | `0` | 当前页节点数 |
| `$current_node` | `int` | `-1` | 当前节点索引 |
| `$found_nodes` | `int` | `0` | 符合条件的总节点数 |
| `$max_num_pages` | `int` | `0` | 最大页码 |
| `$in_the_loop` | `bool` | `false` | 是否在循环中 |

## 构造函数

### `__construct(array $args = [])`

创建查询实例并执行查询。

**参数：**

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `node_type` | `string\|array` | `''` | 节点类型 |
| `catalog_id` | `int` | `null` | 栏目ID |
| `catalog_id__in` | `int[]` | `null` | 多个栏目ID |
| `nodes_per_page` | `int` | `12` | 每页数量（最大100） |
| `paged` | `int` | `1` | 当前页码 |
| `orderby` | `string` | `'date'` | 排序字段 |
| `order` | `string` | `'DESC'` | 排序方向 |
| `s` | `string` | `''` | 搜索关键词 |
| `status` | `string` | `'publish'` | 状态 |
| `include` | `int[]` | `null` | 只包含这些ID |
| `exclude` | `int[]` | `null` | 排除这些ID |
| `slug` | `string` | `''` | 按slug查询 |
| `year` | `int` | `null` | 年份筛选 |
| `monthnum` | `int` | `null` | 月份筛选 |
| `thumb_only` | `bool` | `false` | 只返回有封面图的 |
| `meta_query` | `array` | `null` | 元数据查询条件 |
| `fields` | `string` | `'all'` | 返回字段 |
| `no_found_rows` | `bool` | `false` | 不统计总数 |

> `posts_per_page` 是旧参数名，仍然兼容（等同于 `nodes_per_page`）；新代码请统一使用 `nodes_per_page`。

**示例：**

```php
$query = new ZQuery([
    'node_type'      => 'article',
    'catalog_id'     => 5,
    'nodes_per_page' => 10,
    'paged'          => 2,
    'orderby'        => 'date',
    'order'          => 'DESC',
]);
```

## 循环方法

### `have_nodes(): bool`

检查是否还有更多节点。当到达末尾时自动重置指针。

**返回：** 如果还有节点返回 `true`，否则返回 `false`。

```php
while ($query->have_nodes()): $query->the_node();
    // ...
endwhile;
```

### `the_node(): void`

将指针移到下一个节点，并自动加载节点的元数据。

```php
$query->the_node();
echo $query->get_the_title();
```

### `rewind_nodes(): void`

将节点指针重置回第一个节点。

### `reset_nodedata(): void`

重置当前节点数据。

## 标题方法

### `get_the_ID(): int`

获取当前节点的 ID。

### `the_ID(): void`

输出当前节点的 ID。

### `get_the_title(): string`

获取当前节点的标题。

### `the_title(): void`

输出当前节点的标题。

## 内容方法

### `get_the_content(): string`

获取当前节点的正文内容。

### `the_content(): void`

输出当前节点的正文内容。

### `get_the_excerpt(int $length = 200): string`

获取当前节点的摘要。默认截取 200 个字符。

**参数：**
- `$length` — 摘要长度（字符数）

### `the_excerpt(int $length = 200): void`

输出当前节点的摘要。

## 链接方法

### `get_permalink(): string`

获取当前节点的完整 URL。

### `the_permalink(): void`

输出当前节点的完整 URL。

## 日期方法

### `get_the_date(string $format = 'Y-m-d'): string`

获取当前节点的发布日期。

**参数：**
- `$format` — PHP 日期格式

### `the_date(string $format = 'Y-m-d'): void`

输出当前节点的发布日期。

### `get_the_time(string $format = 'H:i:s'): string`

获取当前节点的发布时间。

### `the_time(string $format = 'H:i:s'): void`

输出当前节点的发布时间。

### `get_the_modified_date(string $format = 'Y-m-d'): string`

获取当前节点的最后修改日期。

### `the_modified_date(string $format = 'Y-m-d'): void`

输出当前节点的最后修改日期。

## 作者方法

### `get_the_author(): string`

获取当前节点的作者名称。

### `the_author(): void`

输出当前节点的作者名称。

## 缩略图方法

### `get_the_thumbnail(): string`

获取当前节点的封面图 URL。

### `the_thumbnail(): void`

输出当前节点的封面图 URL。

### `has_thumbnail(): bool`

检查当前节点是否有封面图。

**返回：** 有封面图返回 `true`，否则返回 `false`。

## 元数据方法

### `get_node_meta(string $key): mixed`

获取当前节点指定 key 的元数据值。

**参数：**
- `$key` — 元数据键名

**返回：** 元数据值，如果不存在返回 `null`。

### `the_meta(string $key): void`

输出当前节点指定 key 的元数据值。

### `has_meta(string $key): bool`

检查当前节点是否有指定 key 的元数据。

### `get_all_meta(): array`

获取当前节点的所有元数据。

**返回：** 关联数组 `['key' => 'value', ...]`

## 栏目方法

### `get_the_catalogs(): array`

获取当前节点所属的栏目列表。

**返回：** 栏目数组，每项包含 `id`、`title`、`slug` 等字段。

### `the_catalogs(): void`

输出当前节点的栏目信息。

## 标签方法

### `get_the_tags(): array`

获取当前节点的标签列表（来自 `keywords` 字段）。

**返回：** 标签数组。

### `the_tags(string $separator = ', '): void`

输出当前节点的标签。

**参数：**
- `$separator` — 分隔符，默认 `, `

## 状态方法

### `is_published(): bool`

检查当前节点是否已发布。

### `get_node_type(): string`

获取当前节点的类型。

### `comments_open(): bool`

检查当前节点的评论是否开启。

### `get_comment_count(): int`

获取当前节点的评论数。

### `get_hits(): int`

获取当前节点的点击量。

## 结果方法

### `to_array(): array`

返回查询结果的数组形式。

**返回：**

```php
[
    'nodes'          => [...],  // 节点数组
    'node_count'     => 12,     // 当前页节点数
    'found_nodes'    => 58,     // 符合条件的总节点数
    'max_num_pages'  => 5,      // 最大页码
    'current_page'   => 1,      // 当前页码
]
```

## 完整示例

```php
<?php
use app\ZQuery;

// 查询最新的5篇文章
$query = new ZQuery([
    'node_type'      => 'article',
    'nodes_per_page' => 5,
    'paged'          => 1,
]);

// 结果信息
echo "共 {$query->found_nodes} 篇文章，";
echo "当前第 {$query->node_count} 篇";

// 循环输出
if ($query->have_nodes()):
    while ($query->have_nodes()):
        $query->the_node();
        ?>
        <article class="post-card">
            <?php if ($query->has_thumbnail()): ?>
                <img src="<?php $query->the_thumbnail(); ?>" 
                     alt="<?php $query->get_the_title(); ?>">
            <?php endif; ?>
            
            <h3>
                <a href="<?php $query->the_permalink(); ?>">
                    <?php $query->the_title(); ?>
                </a>
            </h3>
            
            <div class="meta">
                <span><?php $query->the_date('Y-m-d'); ?></span>
                <span><?php $query->the_author(); ?></span>
                <span><?php $query->get_hits(); ?> 次阅读</span>
            </div>
            
            <p><?php $query->the_excerpt(150); ?></p>
        </article>
        <?php
    endwhile;
endif;
?>
```
