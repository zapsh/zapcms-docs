# 数据库

## 概述

ZAP CMS 使用自研的数据库查询构建器，提供流畅的查询接口。推荐通过 `ZQuery` 类进行节点数据查询，使用 `DB` 门面进行通用查询。

## 数据库表结构

### 统一分类法设计

ZAP CMS 采用 WordPress 式统一 taxonomy：`zap_node` 一张表同时存储**内容节点**与**分类法项（栏目/标签）**，不存在独立的 `zap_catalog` / `zap_category` 表。

| 实体 | `node_type` | `mime_type` | 说明 |
| --- | --- | --- | --- |
| 内容 | `article` / `product` / `page` / `faq` / `download` / `image` / `video` 等 | 通常为空 | 文章、产品、单页等内容 |
| 栏目（分类项） | `category` | 该栏目收录的内容模型，如 `article` / `product` | 层级由 `parent_id` / `path` / `level` 维护 |
| 标签项 | `tag` | 通常为空 | `parent_id = 0`，扁平 |

`zapcms\services\Catalog` 继承 `Category` 基类并绑定到 `node` 表，查询时自动附加 `node_type = 'category'` 条件；`zap_node_relation.catalog_id` 为**分类项在 `zap_node` 中的 id**（历史字段名）。路由与分发详见 [路由系统](./routing.md)。

### zap_node（节点表）

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | int | 主键 |
| `author_id` | int | 作者 ID |
| `node_type` | varchar | 实体类型（内容模型或 `category` / `tag`） |
| `title` / `slug` | varchar | 标题 / URL 别名（唯一，路由按此匹配） |
| `excerpt` / `content` | text | 摘要 / 正文 |
| `keywords` | varchar | 关键词 |
| `description` | text | SEO 描述 |
| `image` | varchar | 封面图 |
| `mime_type` | varchar | 栏目对应的内容模型 |
| `status` | varchar | 状态（`publish` / `draft` 等） |
| `pub_time` / `update_time` / `add_time` | int | Unix 时间戳 |
| `hits` / `sort_order` / `is_top` | int | 浏览量 / 排序 / 置顶 |
| `comment_status` | varchar | 评论状态 |
| `comment_count` | int | 评论数 |
| `parent_id` / `path` / `level` | int / varchar / int | 分类法层级字段（分类项使用） |

### zap_node_meta（节点元数据表）

| 字段 | 类型 | 说明 |
|------|------|------|
| `meta_id` | int | 主键 |
| `object_id` | int | 关联 `zap_node.id` |
| `meta_name` | varchar | 元数据键名 |
| `meta_value` | text | 元数据值 |

### zap_node_relation（节点关系表）

| 字段 | 类型 | 说明 |
|------|------|------|
| `catalog_id` | int | 分类项节点 ID（联合主键之一） |
| `node_id` | int | 内容节点 ID（联合主键之一） |
| `level` | int | 层级 |

### 关键索引

| 表 | 索引 | 用途 |
| --- | --- | --- |
| `zap_node` | `idx_slug_unique (slug)` UNIQUE | 保证按 slug 路由命中唯一 |
| `zap_node` | `idx_status`、`idx_node_type`、`idx_author_id` | 发布状态与类型筛选 |
| `zap_node_meta` | `idx_object_meta (object_id, meta_name)` | 批量附加元数据 |
| `zap_node_relation` | 主键 `(catalog_id, node_id)`、`idx_node_id (node_id, catalog_id)` | 按栏目查内容与按内容反查栏目 |
| `zap_translations` | 主键 `(object_type, object_id, locale)`、`idx_locale_slug`、`idx_type_locale_slug` | 多语言译文与 slug 解析 |

上述表结构与索引统一由 `CreateTables.php` 定义；3.0 清除了全部 2.x 历史迁移，仅保留 `2026_12_30_000001_zap30_baseline` 基线迁移。全新安装（或 `php console zapcms:Install -f` 重建）按该结构建表并标记基线迁移已执行，存量站点通过 `php console zapcms:Migrate` 补齐 3.0 索引。

## 使用 DB 门面

```php
use zap\DB;

// 基础查询
$nodes = DB::table('node')
    ->where('status', '=', 'publish')
    ->where('node_type', '=', 'article')
    ->orderBy('pub_time', 'DESC')
    ->limit(10)
    ->get(FETCH_ASSOC);

// JOIN 查询
$results = DB::table('node_relation', 'nr')
    ->leftJoin(['node', 'n'], 'nr.node_id=n.id')
    ->where('nr.catalog_id', $catalogId)
    ->select('n.title', 'n.slug', 'n.image')
    ->get(FETCH_ASSOC);

// 聚合查询
$count = DB::table('node')
    ->where('status', '=', 'publish')
    ->count();
```

## 查询构建器方法

框架的查询构建器 (`vendor/zapsh/zap-php-framework/src/db/Query.php`) 支持以下方法：

### 基础查询

| 方法 | 说明 |
|------|------|
| `table($table, $alias)` | 设置表名和别名 |
| `select(...$columns)` | 选择字段 |
| `where($column, $operator, $value, $boolean)` | 添加 WHERE 条件 |
| `orWhere($column, $operator, $value)` | 添加 OR WHERE 条件 |
| `whereIn($column, $values)` | WHERE IN 条件 |
| `whereNotIn($column, $values)` | WHERE NOT IN 条件 |
| `whereNull($column)` | WHERE IS NULL |
| `whereNotNull($column)` | WHERE IS NOT NULL |
| `whereBetween($column, $values)` | WHERE BETWEEN |
| `whereRaw($sql, $bindings, $boolean)` | 原生 WHERE SQL |
| `orWhereRaw($sql, $bindings)` | 原生 OR WHERE SQL |

### JOIN

| 方法 | 说明 |
|------|------|
| `join($table, $first, $operator, $second)` | INNER JOIN |
| `leftJoin($table, $first, $operator, $second)` | LEFT JOIN |
| `rightJoin($table, $first, $operator, $second)` | RIGHT JOIN |

### 排序与分页

| 方法 | 说明 |
|------|------|
| `orderBy($column, $direction)` | 排序 |
| `orderByRaw($expression, $bindings)` | 原生排序 |
| `groupBy(...$columns)` | 分组 |
| `having($column, $operator, $value)` | HAVING 条件 |
| `limit($value)` | 限制条数 |
| `offset($value)` | 偏移量 |

### 执行查询

| 方法 | 说明 |
|------|------|
| `get($fetchType)` | 获取结果集 |
| `first($fetchType)` | 获取第一条 |
| `count($column)` | 统计数量 |
| `sum($column)` | 求和 |
| `avg($column)` | 平均值 |
| `max($column)` | 最大值 |
| `min($column)` | 最小值 |
| `exists()` | 是否存在 |
| `pluck($value, $key)` | 获取键值对 |

### 写入操作

| 方法 | 说明 |
|------|------|
| `insert($data)` | 插入数据 |
| `insertGetId($data)` | 插入并返回ID |
| `update($data)` | 更新数据 |
| `delete($id)` | 删除数据 |

### 参数绑定

框架只支持**命名绑定**（`:name` 格式），不支持 `?` 占位符。这是为了避免 PDO 混合绑定导致的 HY093 错误。

```php
// ✅ 正确：命名绑定
$q->whereRaw('status = :status AND hits > :hits', [
    'status' => 'publish',
    'hits'   => 100,
]);

// ❌ 错误：不要使用 ? 占位符
$q->whereRaw('status = ? AND hits > ?', ['publish', 100]);
```

### 获取模式

框架定义了全局常量指定获取模式：

| 常量 | 值 | 说明 |
|------|-----|------|
| `FETCH_ASSOC` | `2` | 关联数组 |
| `FETCH_COLUMN` | `7` | 单列值数组 |
| `FETCH_ROW` | `4` | 数字索引数组 |

```php
// 获取关联数组
$rows = $query->get(FETCH_ASSOC);

// 获取单列值
$ids = $query->select('id')->get(FETCH_COLUMN);
```

## 使用模型

```php
use zap\cms\models\Node;

// 查询
$nodes = Node::where('status', 'publish')
    ->where('node_type', 'article')
    ->orderBy('pub_time', 'DESC')
    ->limit(10)
    ->get(FETCH_ASSOC);

// 单条
$node = Node::find(1);

// 创建
$id = Node::create([
    'title'     => '新文章',
    'content'   => '内容...',
    'node_type' => 'article',
    'status'    => 'publish',
]);

// 更新
Node::where('id', 1)->update(['title' => '新标题']);
```
