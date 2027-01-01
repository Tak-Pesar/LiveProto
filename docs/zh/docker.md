# Docker

> <mark>taknone/liveproto</mark> 镜像内置了 PHP `8.4`、必需的扩展、Composer 以及一份已安装好的 <mark>LiveProto</mark>，你只需要带上自己的脚本

---

## 镜像里有什么 :id=what-is-inside

| 内容 | 位置 | 说明 |
|------------|------------|------------|
| PHP `8.4`（CLI） | `/usr/local/bin/php` | 在 `php:8.4-cli` 自带扩展的基础上增加了 `gmp` , `zip` , `sockets` , `intl` 和 `pcntl` |
| Composer v2 | `/usr/local/bin/composer` | 容器内的任何用户都可以使用 |
| LiveProto | `/opt/liveproto` | 通过 Composer 安装，自动加载器位于 `/opt/liveproto/vendor/autoload.php` |
| 示例 | `/opt/liveproto/examples` | 与仓库 `examples` 目录中的文件相同 |
| 你的脚本 | `/app` | 工作目录，默认为空，等待挂载你的目录 |

?> `/opt/liveproto` 已加入 PHP 的 `include_path`，因此在容器的任何目录下 `require_once 'vendor/autoload.php';` 都能找到 Composer 的自动加载器

?> `memory_limit` 为 `-1`，与普通的 PHP CLI 一致，而原始的 `php:8.4-cli` 镜像会限制在 `128M`

---

## 获取镜像 :id=getting-the-image

安装 Docker 并用 `docker --version` 确认

> 拉取镜像

```bash
docker pull taknone/liveproto:latest
```

> 检查 PHP、Composer 和库

```bash
docker run --rm taknone/liveproto:latest php -v

docker run --rm taknone/liveproto:latest composer --version

docker run --rm taknone/liveproto:latest composer show --working-dir=/opt/liveproto taknone/liveproto
```

---

## 运行你的脚本 :id=running-your-script

为你的项目创建一个目录，并把脚本放进去，例如 `bot.php`

```php
<?php

require_once 'vendor/autoload.php';

use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();
$settings->setApiId(5368212);
$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');

$client = new Client('YourSessionName','sqlite',$settings);

$client->start();
```

> 然后在同一个目录下运行它

```bash
docker run --rm -it --init -v "$PWD":/app taknone/liveproto:latest php bot.php
```

- `-v "$PWD":/app` 把你的目录挂载到容器的工作目录，`sqlite` 和 `string` 会话都保存在那里，所以容器被删除后它们仍然留在你的磁盘上
- `-it` 为容器分配一个终端，登录时输入手机号、验证码和密码需要它
- `--init` 会把 `Ctrl+C` 和 `docker stop` 的信号传给 PHP，因此容器会立即停止

?> 注意：在 `PowerShell` 中用 `${PWD}` 代替 `"$PWD"`，在 `cmd` 中写 `%cd%`

?> 注意：在 Linux 上，容器创建的文件属于 `root`，加上 `--user "$(id -u):$(id -g)"` 就会以你自己的身份创建

!> 在容器里请用 `require_once 'vendor/autoload.php';` 加载库，示例中的 `file_exists('vendor/autoload.php')` 检查只会查看你自己的目录，当其中没有 `vendor` 目录时会去下载 Phar 文件

### 在后台运行 :id=in-the-background

先用上面的命令登录一次，然后把同一个脚本作为 detached 容器启动

```bash
docker run -d --init --name liveproto --restart unless-stopped -v "$PWD":/app taknone/liveproto:latest php bot.php
```

> 查看输出、停止它以及再次启动它

```bash
docker logs -f liveproto

docker stop liveproto

docker start liveproto
```

### 试用示例 :id=trying-the-examples

仓库中的示例已包含在镜像里，它们直接使用已安装的库运行

```bash
docker run --rm -it --init -w /opt/liveproto taknone/liveproto:latest php examples/bot-example.php
```

!> 这样创建的会话保存在容器内部，会随容器一起被删除，任何想保留的内容都请挂载你自己的目录

---

## Docker Compose

仓库中有一个 [compose.yaml](https://github.com/TakNone/LiveProto/blob/main/compose.yaml) 文件，把它放在你的脚本旁边

```bash
curl -LO https://raw.githubusercontent.com/TakNone/LiveProto/main/compose.yaml
```

> 这是运行你脚本的服务，`compose.yaml` 文件所在的目录会被挂载到 `/app`

```yaml
services:

  liveproto:
    image: taknone/liveproto:latest
    init: true
    tty: true
    stdin_open: true
    restart: unless-stopped
    working_dir: /app
    volumes:
      - ./:/app
    command: php ${LIVEPROTO_SCRIPT:-bot.php}
```

> 先在终端里登录一次，然后按 `Ctrl+C`

```bash
docker compose run --rm liveproto
```

> 在后台启动它并查看输出

```bash
docker compose up -d

docker compose logs -f liveproto
```

> 修改脚本后重启它，或者停止所有服务

```bash
docker compose restart liveproto

docker compose down
```

?> 注意：它运行的是 `bot.php`，要运行其他文件，请在 `compose.yaml` 旁边创建一个 `.env` 文件并写入 `LIVEPROTO_SCRIPT=another.php`

?> 注意：其他任何命令的用法都一样，例如 `docker compose run --rm liveproto php another.php` 或 `docker compose run --rm liveproto composer --version`

---

## 数据库服务 :id=database-services

`compose.yaml` 文件还为 LiveProto 支持的每一种[数据库](zh/database.md)准备了服务器，在你通过 profile 启用之前它们都是关闭的

| Profile | 镜像 | 脚本中的服务器地址 | 存储驱动 |
|------------|------------|------------|------------|
| `mysql` | `mysql:8.4` | `mysql` | `mysql` |
| `postgresql` | `postgres:17` | `postgresql` | `postgresql` |
| `mongodb` | `mongo:8.0` | `mongodb` | `mongodb` |
| `redis` | `redis:8` | `redis` | `redis` |

> 让你的脚本和 MySQL 一起启动

```bash
docker compose --profile mysql up -d
```

脚本会等到服务器就绪后再运行，服务名就是服务器地址，用户名、密码和数据库名会以环境变量的形式传给你的脚本

```php
<?php

require_once 'vendor/autoload.php';

use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();
$settings->setApiId(5368212);
$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');

$settings->setServer('mysql');
$settings->setUsername(getenv('DB_USERNAME'));
$settings->setPassword(getenv('DB_PASSWORD'));
$settings->setDatabase(getenv('DB_DATABASE'));

$client = new Client('YourSessionName','mysql',$settings);

$client->start();
```

> Redis 没有用户名，数据库是一个数字

```php
$settings->setServer('redis');
$settings->setPassword(getenv('DB_PASSWORD'));
$settings->setDatabase('0');

$client = new Client('YourSessionName','redis',$settings);
```

默认的用户名、密码和数据库都是 `liveproto`，请在第一次启动之前在 `.env` 文件中设置你自己的值

```ini
COMPOSE_PROFILES=mysql
DB_USERNAME=liveproto
DB_PASSWORD=YourPassword
DB_DATABASE=liveproto
```

?> 注意：在 `.env` 文件中设置 `COMPOSE_PROFILES` 之后就不再需要 `--profile` 了，`docker compose run --rm liveproto` 和 `docker compose up -d` 也会一并启动数据库

?> 这些服务器不会在你的机器上发布任何端口，只有这个 `compose.yaml` 文件中的容器可以访问它们，数据保存在 `mysql` , `postgresql` , `mongodb` 和 `redis` 这几个 volume 中

!> 服务器会保留第一次启动时的用户名和密码，之后即使你在 `.env` 中修改它们，有效的仍然是旧值，`docker compose down -v` 会删除这些 volume 以及**其中的所有会话**

---

## 使用你自己的包 :id=your-own-packages

当你的项目需要其他包时，把它做成一个 Composer 项目，镜像中的 Composer 会把它们安装到你的目录里

> `composer.json` 文件内容：

```json
{
    "require": {
        "taknone/liveproto": "*",
        "taknone/bootstrapper": "*"
    },
    "config": {
        "allow-plugins": {
            "taknone/bootstrapper": true
        }
    }
}
```

> 然后运行这些命令

```bash
docker run --rm -it -v "$PWD":/app taknone/liveproto:latest composer update

docker run --rm -it -v "$PWD":/app taknone/liveproto:latest composer require vendor/package
```

!> 只要你的脚本旁边有 `vendor` 目录，就会使用它而不是 `/opt/liveproto` 中的那个，所以 `taknone/liveproto` 也必须写在你自己的 `composer.json` 里

---

## 构建你自己的镜像 :id=your-own-image

要添加 PHP 扩展或其他任何东西，请在这个镜像的基础上构建一个新镜像

```dockerfile
FROM taknone/liveproto:latest

RUN set -eux; \
	docker-php-ext-install -j"$(nproc)" bcmath
```

```bash
docker build -t my-liveproto .

docker run --rm -it --init -v "$PWD":/app my-liveproto php bot.php
```

?> 注意：在 `compose.yaml` 中把 `image: taknone/liveproto:latest` 替换为 `build: .`，即可构建并使用这个 `Dockerfile`

> [TgCrypto](zh/tgcrypto.md#docker) 扩展也是用同样的方式添加的

### 从源码构建 :id=building-from-the-source

```bash
git clone https://github.com/TakNone/LiveProto && cd LiveProto

docker build -t taknone/liveproto:latest .
```

---

## 更新 :id=updating

库是在构建镜像时安装的，要获取新版本，请重新拉取镜像并重新创建容器

```bash
docker pull taknone/liveproto:latest

docker compose up -d
```
