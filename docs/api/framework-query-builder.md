# Query Builder API 参考

`zap\db\Query` 是底层查询构建器，提供流畅的 SQL 构建接口。

## 类签名

```php
namespace zap\db;

class Query
```

## 查询构建方法

### `table(string|array $table, ?string $alias = null): self`

设置查询表。

```php
$q->table('node');
$q->table('node', 'n');
$q->table(['node', 'n']);
```

### `select(...$columns): self`

选择查询字段。

```php
$q->select('id', 'title', 'slug');
$q->select(['id', 'title', 'slug']);
```

### `where(string $column, string $operator, $value, string $boolean = 'AND'): self`

添加 WHERE 条件。

```php
$q->where('status', '=', 'publish');
$q->where('hits', '>', 100);
$q->where('title', 'LIKE', '%keyword%');
```

### `orWhere(string $column, string $operator, $value): self`

添加 OR WHERE 条件。

```php
$q->where('status', '=', 'publish')
  ->orWhere('status', '=', 'draft');
```

### `whereIn(string $column, array $values): self`

WHERE IN 条件。

```php
$q->whereIn('id', [1, 2, 3]);
```

### `whereNotIn(string $column, array $values): self`

WHERE NOT IN 条件。

### `whereNull(string $column): self`

WHERE IS NULL 条件。

### `whereNotNull(string $column): self`

WHERE IS NOT NULL 条件。

### `whereBetween(string $column, array $values): self`

WHERE BETWEEN 条件。

```php
$q->whereBetween('pub_time', ['2024-01-01', '2024-12-31']);
```

### `whereRaw(string $sql, array $bindings = [], string $boolean = 'AND'): self`

添加原始 WHERE 条件（支持命名绑定）。

```php
$q->whereRaw('status = :status AND hits > :hits', [
    'status' => 'publish',
    'hits'   => 100,
]);
```

### `orWhereRaw(string $sql, array $bindings = []): self`

添加 OR 原始 WHERE 条件。

```php
$q->whereRaw('status = :status', ['status' => 'publish'])
  ->orWhereRaw('hits > :hits', ['hits' => 500]);
```

## JOIN 方法

### `join(string|array $table, string $first, string $operator, string $second): self`

INNER JOIN。

```php
$q->join('node_meta', 'node_meta.object_id', '=', 'node.id');
$q->join(['node_meta', 'nm'], 'nm.object_id', '=', 'n.id');
```

### `leftJoin(string|array $table, string $first, string $operator, string $second): self`

LEFT JOIN。

### `rightJoin(string|array $table, string $first, string $operator, string $second): self`

RIGHT JOIN。

## 排序与分组

### `orderBy(string $column, string $direction = 'ASC'): self`

添加排序。

```php
$q->orderBy('pub_time', 'DESC');
$q->orderBy('sort_order', 'ASC');
```

### `orderByRaw(string $expression, array $bindings = []): self`

添加原始排序表达式（支持子查询）。

```php
$q->orderByRaw('(SELECT meta_value FROM node_meta WHERE object_id = node.id AND meta_name = :name)', 
    ['name' => 'sort_order']);
```

### `groupBy(...$columns): self`

添加分组。

```php
$q->groupBy('node_type');
$q->groupBy('node_type', 'status');
```

### `having(string $column, string $operator, $value): self`

HAVING 条件。

## 分页

### `limit(int $value): self`

限制查询结果数量。

```php
$q->limit(10);
```

### `offset(int $value): self`

设置偏移量。

```php
$q->limit(10)->offset(20);  // 第3页
```

## 执行查询

### `get(int $fetchType = FETCH_ASSOC): array`

执行查询并返回结果集。

```php
$rows = $q->get(FETCH_ASSOC);    // 关联数组
$ids  = $q->get(FETCH_COLUMN);   // 单列值
```

### `first(int $fetchType = FETCH_ASSOC): ?array`

返回第一条结果。

```php
$row = $q->first();
```

### `count(string $column = '*'): int`

统计记录数。

```php
$total = DB::table('node')->where('status', 'publish')->count();
```

### `sum(string $column): float`

求和。

### `avg(string $column): float`

平均值。

### `max(string $column): mixed`

最大值。

### `min(string $column): mixed`

最小值。

### `exists(): bool`

检查是否存在匹配记录。

```php
if (DB::table('node')->where('slug', $slug)->exists()) {
    // slug 已存在
}
```

### `pluck(string $value, ?string $key = null): array`

获取键值对。

```php
$titles = DB::table('node')->pluck('title', 'id');
// [1 => 'Title 1', 2 => 'Title 2', ...]
```

## 写入操作

### `insert(array $data): bool`

插入记录。

```php
DB::table('node')->insert([
    'title'     => '新文章',
    'content'   => '正文内容',
    'node_type' => 'article',
    'status'    => 'publish',
]);
```

### `insertGetId(array $data): int`

插入记录并返回自增ID。

```php
$id = DB::table('node')->insertGetId([
    'title' => '新文章',
    // ...
]);
```

### `update(array $data): int`

更新记录。返回影响行数。

```php
DB::table('node')
    ->where('id', 1)
    ->update(['title' => '新标题']);
```

### `delete(int $id = null): int`

删除记录。返回影响行数。

```php
// 按ID删除
DB::table('node')->delete(1);

// 按条件删除
DB::table('node')->where('status', 'draft')->delete();
```

## 参数绑定说明

框架**仅支持命名绑定**（`:name` 格式），不支持 `?` 占位符。

```php
// ✅ 正确：命名绑定
$q->whereRaw('status = :status AND type = :type', [
    'status' => 'publish',
    'type'   => 'article',
]);

// ❌ 错误：? 占位符
$q->whereRaw('status = ? AND type = ?', ['publish', 'article']);
```
