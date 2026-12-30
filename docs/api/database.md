# Database API 参考

ZAP CMS 数据库操作通过 `zap\DB` 门面类提供统一的数据库访问接口。

## DB 门面

`zap\DB` 是数据库操作的入口类，提供了连接管理和查询构建器工厂方法。

### `DB::table(string $table, ?string $alias = null): Query`

创建查询构建器实例。

**参数：**
- `$table` — 表名
- `$alias` — 表别名（可选）

**返回：** `zap\db\Query` 实例

**示例：**

```php
use zap\DB;

// 基础查询
$query = DB::table('node');

// 带别名
$query = DB::table('node', 'n');

// 带别名（数组形式）
$query = DB::table(['node', 'n']);
```

### `DB::connection(?string $name = null): Connection`

获取数据库连接实例。

### `DB::raw(string $value): Expression`

创建原始 SQL 表达式。

## 查询构建器 (Query)

详见 [Query Builder API 参考](./framework-query-builder.md)。

## 模型 (Model)

详见 [Model API 参考](./framework-model.md)。

## 节点模型

`zapcms\models\Node` 继承自 `zap\db\Model`，提供了对 `zap_node` 表的便捷操作。`zap_node` 同时承载内容节点与分类法项（栏目 `node_type='category'`、标签 `node_type='tag'`），详见 [数据库指南](../guide/database.md)。

### 常量

| 常量 | 值 | 说明 |
|------|-----|------|
| `STATUS_PUBLISH` | `'publish'` | 已发布状态 |
| `STATUS_DRAFT` | `'draft'` | 草稿状态 |

### 查询示例

```php
use zapcms\models\Node;

// 获取已发布文章
$articles = Node::where('status', Node::STATUS_PUBLISH)
    ->where('node_type', 'article')
    ->orderBy('pub_time', 'DESC')
    ->limit(10)
    ->get(FETCH_ASSOC);

// 查找单条记录
$node = Node::find(1);

// 搜索
$results = Node::where('title', 'LIKE', "%keyword%")
    ->where('status', Node::STATUS_PUBLISH)
    ->get(FETCH_ASSOC);
```

## 节点关系模型

`zapcms\models\NodeRelation` 管理内容节点与分类项（栏目）的关联关系，联合主键为 `(catalog_id, node_id)`，其中 `catalog_id` 是分类项在 `zap_node` 中的 id。

```php
use zapcms\models\NodeRelation;

// 获取节点的栏目路径
$paths = NodeRelation::where('node_id', $nodeId)
    ->orderBy('level', 'ASC')
    ->leftJoin(['node', 'n'], 'node_relation.catalog_id=n.id')
    ->select('n.title', 'n.id', 'n.slug')
    ->get(FETCH_ASSOC);

// 获取栏目下的节点
$nodes = NodeRelation::where('catalog_id', $catalogId)
    ->leftJoin(['node', 'n'], 'node_relation.node_id=n.id')
    ->get(FETCH_ASSOC);
```

## 全局常量

框架在全局命名空间中定义了以下常量，用于指定查询结果的获取模式：

| 常量 | 值 | 对应 PDO 常量 | 说明 |
|------|-----|--------------|------|
| `FETCH_ASSOC` | `2` | `PDO::FETCH_ASSOC` | 返回关联数组 |
| `FETCH_COLUMN` | `7` | `PDO::FETCH_COLUMN` | 返回单列值数组 |
| `FETCH_ROW` | `4` | `PDO::FETCH_NUM` | 返回数字索引数组 |

```php
// 关联数组
$rows = DB::table('node')->get(FETCH_ASSOC);

// 单列值
$titles = DB::table('node')->select('title')->get(FETCH_COLUMN);
```
