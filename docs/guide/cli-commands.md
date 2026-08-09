# CLI 命令

ZAP CMS 提供命令行工具用于常见管理任务。

## 使用方式

```bash
php cli.php <command>
```

## 可用命令

### 缓存管理

```bash
# 清除视图缓存
php cli.php cache:clear

# 清除路由缓存
php cli.php route:clear

# 清除所有缓存
php cli.php cache:clear-all
```

### 主题管理

```bash
# 列出所有主题
php cli.php theme:list

# 激活主题
php cli.php theme:activate my-theme
```

### 数据库

```bash
# 运行数据库迁移
php cli.php migrate

# 数据库回滚
php cli.php migrate:rollback
```
