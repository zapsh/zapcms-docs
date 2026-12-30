# CLI 命令

ZAP CMS 通过项目根目录的 `console` 入口提供命令行工具：

```bash
php console list                  # 列出全部可用命令
php console zapcms:Install -h     # 查看某个命令的帮助与参数
```

命令类位于 `app/zapcms/commands/`（前缀 `zapcms:`）与 `app/commands/`（前缀 `app:`）。

## 可用命令

| 命令 | 说明 |
| --- | --- |
| `zapcms:Install` | 命令行安装（创建配置与数据表、管理员；`-f` 重建并重装） |
| `zapcms:Migrate` | 执行数据库迁移；`-s` 查看状态，`-m` 标记全部为已执行，`-r` 回滚最后一批（`--batch=N` 指定批次） |
| `zapcms:CreateSchema` | 根据 `CreateTables.php` 创建表结构 |
| `zapcms:DropTable` | 删除数据表（慎用） |
| `zapcms:UpdateBaseData` | 更新/重建/导出基础数据 |
| `zapcms:ResetPassword` | 重置后台管理员密码 |
| `zapcms:IssueApiToken` | 为后台管理员签发/吊销 API Bearer Token |
| `zapcms:QueueWorker` | 运行队列 Worker |
| `zapcms:SyncModuleRoutes` | 根据已启用模块的 `mod.json` 重新生成 `config/module.php` |
| `zapcms:MakePublic` | 创建 `public/` 目录与资源软链接（public 部署模式） |

## 常用示例

### 安装

```bash
php console zapcms:Install -t sqlite
php console zapcms:Install --db-type=mysql --db-name=zap_cms --db-user=root \
    --admin-password=your_password --admin-email=admin@example.com
```

`-t/--db-type` 支持 `mysql|sqlite`，`-k/--app-key` 可指定 64 位 hex 密钥（留空自动生成）。

### 表结构与基础数据

3.0 清除了全部 2.x 历史迁移，仅保留 `2026_12_30_000001_zap30_baseline` 基线迁移。`CreateTables.php` + `CreateBaseData.php` 定义全新安装结构，并写入 3.0 基线迁移记录；存量站点升级时运行迁移补齐索引与菜单图标：

```bash
php console zapcms:Migrate -s       # 查看迁移状态
php console zapcms:Migrate          # 执行 3.0 基线迁移（存量站点升级）
php console zapcms:Install -f       # 备份数据后按最新结构重建安装（会清空数据）
php console zapcms:UpdateBaseData -f # 仅重置系统配置数据
```

### 基础数据

```bash
php console zapcms:UpdateBaseData -f          # 强制更新系统配置
php console zapcms:UpdateBaseData -f -d       # 同时重建演示内容
php console zapcms:UpdateBaseData -e          # 导出全部表为 CreateTables.php + CreateBaseData.php
```

### 管理员与 API Token

```bash
php console zapcms:ResetPassword -l                       # 列出管理员
php console zapcms:ResetPassword -u admin -p new_password # 按用户名重置密码
php console zapcms:IssueApiToken                          # 交互式签发/吊销 Token
```

### 队列 Worker

```bash
php console zapcms:QueueWorker --queue=default --tries=3 --timeout=60
php console zapcms:QueueWorker --once                      # 仅处理一条后退出
```

生产环境建议使用 supervisor 常驻守护，可通过 `--stop-after`、`--max-jobs` 控制长运行周期。

### 模块路由与 public 部署

```bash
php console zapcms:SyncModuleRoutes
php console zapcms:MakePublic --htaccess
```
