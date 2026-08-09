# 部署

## 生产环境部署

### 环境准备

```bash
# 服务器要求
- PHP >= 8.0
- MySQL >= 5.7
- Apache 2.4+ / Nginx 1.18+
- Composer
```

### 部署步骤

#### 1. 上传代码

```bash
# 使用 Git
git clone <repository-url> /var/www/zapcms

# 或使用 FTP/SCP 上传文件
```

#### 2. 安装依赖

```bash
cd /var/www/zapcms
composer install --no-dev --optimize-autoloader
```

#### 3. 配置环境

```bash
# 编辑配置文件
vi app/config/app.php
vi app/config/database.php
```

#### 4. 设置权限

```bash
# 设置目录权限
chmod -R 755 .
chmod -R 777 storage/
chmod -R 777 themes/
chmod -R 777 assets/
```

#### 5. 关闭调试模式

```php
// app/config/app.php
'debug' => false,
```

#### 6. 配置 Web 服务器

**Apache VirtualHost：**

```apache
<VirtualHost *:80>
    ServerName example.com
    DocumentRoot /var/www/zapcms

    <Directory /var/www/zapcms>
        AllowOverride All
        Require all granted
    </Directory>

    ErrorLog ${APACHE_LOG_DIR}/zapcms-error.log
    CustomLog ${APACHE_LOG_DIR}/zapcms-access.log combined
</VirtualHost>
```

**Nginx：**

```nginx
server {
    listen 80;
    server_name example.com;
    root /var/www/zapcms;

    index index.php;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.0-fpm.sock;
        fastcgi_index index.php;
        fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
        include fastcgi_params;
    }

    location ~ /\. {
        deny all;
    }

    location ~* \.(jpg|jpeg|png|gif|css|js|svg|ico)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
```

#### 7. 启用 HTTPS

推荐使用 Let's Encrypt 免费 SSL 证书：

```bash
certbot --nginx -d example.com -d www.example.com
```

## Docker 部署

项目包含 `Dockerfile`，可以使用 Docker 部署：

```bash
# 构建镜像
docker build -t zapcms .

# 运行容器
docker run -d \
    -p 80:80 \
    -v $(pwd):/var/www/html \
    --name zapcms \
    zapcms
```

## 性能优化

1. **启用 OPcache**：在 `php.ini` 中启用
2. **数据库索引**：确保 `zap_node` 表的 `slug`、`status`、`node_type` 字段有索引
3. **静态资源 CDN**：将 `assets/` 目录部署到 CDN
4. **页面缓存**：使用框架内置缓存系统
5. **Gzip 压缩**：在 Web 服务器中启用

## 备份策略

```bash
# 备份数据库
mysqldump -u root -p zapcms > backup.sql

# 备份文件
tar -czf zapcms-backup.tar.gz /var/www/zapcms

# 定期备份（crontab）
0 2 * * * mysqldump -u root -pPassword zapcms > /backup/zapcms_$(date +\%Y\%m\%d).sql
```
