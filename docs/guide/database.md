# 数据库

## 概述

ZAP CMS 使用自研的数据库查询构建器，提供流畅的查询接口。推荐通过 `ZQuery` 类进行节点数据查询，使用 `DB` 门面进行通用查询。

## 数据库表结构

### zap_node（节点表）

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | int | 主键 |
| `title` | varchar | 标题 |
| `slug` | varchar | URL 别名 |
| `content` | text | 正文内容 |
| `excerpt` | text | 摘要 |
| `image` | varchar | 封面图 |
| `author_id` | int | 作者ID |
| `pub_time` | datetime | 发布时间 |
| `update_time` | datetime | 更新时间 |
| `status` | varchar | 状态 (publish/draft) |
| `node_type` | varchar | 类型 (article/product/page/faq) |
| `comment_status` | tinyint | 评论状态 |
| `comment_count` | int | 评论数 |
| `hits` | int | 点击量 |
| `keywords` | varchar | 关键词/标签 |
| `sort_order` | int | 排序 |

### zap_node_meta（节点元数据表）

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | int | 主键 |
| `object_id` | int | 关联节点ID |
| `meta_name` | varchar | 元数据键名 |
| `meta_value` | text | 元数据值 |

### zap_node_relation（节点关系表）

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | int | 主键 |
| `node_id` | int | 节点ID |
| `catalog_id` | int | 栏目ID |
| `level` | int | 层级 |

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

框架的查询构建器 (`vendor/zapj/zap-php-framework/src/db/Query.php`) 支持以下方法：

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
