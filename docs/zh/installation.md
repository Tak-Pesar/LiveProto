# 安装

你可以通过 Phar 文件、Composer、Docker 或 Bash 安装脚本来安装这个库

---

## 环境要求 :id=requirements

| 要求 | 说明 |
|------------|------------|
| PHP `8.4` 或更高版本，64 位 | CLI 是运行它的最佳环境，Web 服务器也可以 |
| `openssl` , `gmp` , `json` , `xml` , `dom` , `filter` , `hash` , `zlib` , `fileinfo` | 库必需的扩展，缺少它们时库会拒绝加载 |
| `sockets` | [Asyncio](https://github.com/TakNone/Asyncio) 所必需 |
| `pcntl` 和 `posix` | 可选，用于通过 `Ctrl+C` 干净地停止以及[热重载](zh/configuration.md#hot-reload) |
| `swoole` | 可选，事件循环的协程驱动 |
| `tgcrypto` | 可选，更快的加密，请阅读 [TgCrypto](zh/tgcrypto.md) |
| `intl` | 可选，系统语言会被用作默认的 [lang code](zh/configuration.md#lang-code) |

```bash
php -v

php -m
```

?> 注意：[Docker](zh/docker.md) 镜像和 [Bash 安装脚本](zh/installation.md#bash-installer)已经包含以上全部内容；任何一种[会话数据库](zh/database.md)都不需要 `PDO` 之类的数据库扩展

---

## Phar

如果想快速、轻松地开始，推荐使用这种方式，你可以把库下载为单个文件 `liveproto.php`

?> 注意：你也可以使用一个文件来自动为你下载最新的 phar 文件，甚至自动更新（`auto-update`）并将其包含进来

```php
<?php

if(file_exists('liveproto.php') === false):
	copy('https://installer.liveproto.dev/liveproto.php','liveproto.php');
endif;

require_once 'liveproto.php';
```

?> 注意：把 `latest` 改成你想要的版本，就可以使用任意版本，例如：

```php
<?php

define('LP_VERSION','1.0.3');

if(file_exists('liveproto.php') === false):
	copy('https://installer.liveproto.dev/liveproto.php','liveproto.php');
endif;

require_once 'liveproto.php';
```

或者

```php
<?php

if(file_exists('liveproto-v1.0.5.phar') === false):
	copy('https://phar.liveproto.dev/v1.0.5/liveproto.phar','liveproto-v1.0.5.phar');
endif;

require_once 'liveproto-v1.0.5.phar';
```

---

## Composer

你也可以使用下面的命令来安装这个库

> _这是最好的方式_

```bash
composer require taknone/liveproto
```

!> **需要 Composer v2 及以上版本！**

最后，按照下面的代码使用这个库

```php
<?php

require_once 'vendor/autoload.php';
```

---

### 从零开始使用 Composer :id=composer-from-scratch

`taknone/bootstrapper` 是一个 Composer 插件，它会在安装库时编译 Telegram 的 TL schema；Composer 第一次会征求你的许可，加上下面的 `allow-plugins` 之后就不会再询问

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

> 然后运行这条命令

```bash
composer update
```

---

## 基于 Docker :id=docker-based

安装 Docker 并用 `docker --version` 确认

> 拉取镜像

```bash
docker pull taknone/liveproto:latest
```

> 在脚本所在的目录中运行它，PHP、Composer 和这个库都已经包含在镜像里

```bash
docker run --rm -it --init -v "$PWD":/app taknone/liveproto:latest php bot.php
```

> 并在脚本中这样加载库

```php
<?php

require_once 'vendor/autoload.php';
```

> 或者进入交互式 shell 并运行示例

```bash
docker run --rm -it -w /opt/liveproto taknone/liveproto:latest /bin/sh

php examples/bot-example.php
```

?> 注意：[Docker](zh/docker.md) 页面介绍了 Docker Compose、数据库服务、如何使用你自己的包以及如何构建你自己的镜像

---

## Bash 安装脚本 :id=bash-installer

它会找到你系统的包管理器（ `apt` , `dnf` , `yum` , `pacman` , `apk` 或 `brew` ），安装 PHP 及所需扩展和 Composer，然后用 Composer 把库安装到你主目录下的 `library` 文件夹（ `~/library` ）

> 运行远程安装脚本

```bash
bash <(curl -Ls https://raw.githubusercontent.com/TakNone/LiveProto/master/install.sh)
```

> 然后在脚本中从该文件夹加载库

```php
<?php

require_once getenv('HOME').'/library/vendor/autoload.php';
```

---

## 插件 / 扩展 :id=plugins-extensions

以下内容是可选的，各自单独安装

- [TgCrypto](zh/tgcrypto.md)，一个加速 MTProto 加密和解密的 PHP 扩展
- [PhpTgCalls](zh/phptgcalls.md)，Telegram 的语音聊天、直播和私人通话
