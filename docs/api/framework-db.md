# Database & Connection API 参考

## DB 门面

`zap\DB` 提供静态方法访问数据库功能。

```php
namespace zap;

class DB
```

### 静态方法

#### `DB::table(string|array $table, ?string $alias = null): Query`

创建查询构建器实例。

```php
$query = DB::table('node');
$query = DB::table('node', 'n');
$query = DB::table(['node', 'n']);
```

#### `DB::connection(?string $name = null): Connection`

获取数据库连接实例。

```php
$conn = DB::connection();
$conn = DB::connection('mysql');
```

#### `DB::raw(string $value): Expression`

创建原始 SQL 表达式。

```php
$query->select(DB::raw('COUNT(*) as total'));
```

#### `DB::statement(string $query, array $bindings = []): bool`

执行原始 SQL 语句。

```php
DB::statement('UPDATE node SET hits = hits + 1 WHERE id = :id', ['id' => 1]);
```

#### `DB::select(string $query, array $bindings = []): array`

执行 SELECT 查询并返回结果。

```php
$rows = DB::select('SELECT * FROM node WHERE status = :status', ['status' => 'publish']);
```

## Connection

`zap\db\Connection` 管理数据库连接。

### 方法

| 方法 | 说明 |
|------|------|
| `select(string $query, array $bindings)` | 执行查询 |
| `insert(string $query, array $bindings)` | 执行插入 |
| `update(string $query, array $bindings)` | 执行更新 |
| `delete(string $query, array $bindings)` | 执行删除 |
| `statement(string $query, array $bindings)` | 执行语句 |
| `beginTransaction()` | 开始事务 |
| `commit()` | 提交事务 |
| `rollBack()` | 回滚事务 |
| `getPdo()` | 获取 PDO 实例 |
| `getLastInsertId()` | 获取最后插入ID |

### 事务示例

```php
$conn = DB::connection();

try {
    $conn->beginTransaction();
    
    DB::table('node')->insert([
        'title' => '新文章',
        'content' => '内容...',
    ]);
    
    $conn->commit();
} catch (\Exception $e) {
    $conn->rollBack();
    throw $e;
}
```
