# Installation

You can install the library and use it in two ways, the first way is to use Phar File and the second way is to use Composer

---

## Requirements

| Requirement | Note |
|------------|------------|
| PHP `8.4` or higher , 64-bit | The CLI is the best place to run it , a web server works too |
| `openssl` , `gmp` , `json` , `xml` , `dom` , `filter` , `hash` , `zlib` , `fileinfo` | Required extensions of the library , it refuses to load without them |
| `sockets` | Required by [Asyncio](https://github.com/TakNone/Asyncio) |
| `pcntl` and `posix` | Optional , clean stop with `Ctrl+C` and the [hot reload](en/configuration.md#hot-reload) |
| `swoole` | Optional , coroutine driver of the event loop |
| `tgcrypto` | Optional , faster encryption , read [TgCrypto](en/tgcrypto.md) |
| `intl` | Optional , the language of the system is used as the default [lang code](en/configuration.md#lang-code) |

```bash
php -v

php -m
```

?> Note, The [Docker](en/docker.md) image and the [Bash Installer](en/installation.md#bash-installer) bring all of them , you do not need a database extension like `PDO` for any of the [session databases](en/database.md)

---

## Phar

If you want to have a quick and easy start, it is recommended to use this method, you can download library in the form of a single file as `liveproto.php`

?> Note, You can also use a file to automatically download the latest phar file for you and even update it automatically (`auto-update`) and include it

```php
<?php

if(file_exists('liveproto.php') === false):
	copy('https://installer.liveproto.dev/liveproto.php','liveproto.php');
endif;

require_once 'liveproto.php';
```

?> Note, By changing `latest` to the version you want, you can use any version for example :

```php
<?php

define('LP_VERSION','1.0.3');

if(file_exists('liveproto.php') === false):
	copy('https://installer.liveproto.dev/liveproto.php','liveproto.php');
endif;

require_once 'liveproto.php';
```

OR

```php
<?php

if(file_exists('liveproto-v1.0.5.phar') === false):
	copy('https://phar.liveproto.dev/v1.0.5/liveproto.phar','liveproto-v1.0.5.phar');
endif;

require_once 'liveproto-v1.0.5.phar';
```

---

## Composer

You can also use the following command line to install the library

> _This is the best way_

```bash
composer require taknone/liveproto
```

!> **Composer v2+ is required !**

And finally, follow the code below to use the library

```php
<?php

require_once 'vendor/autoload.php';
```

---

### Composer from scratch 

`taknone/bootstrapper` is a Composer plugin that compiles the TL schema of Telegram when the library is installed , Composer asks for your permission the first time and with the `allow-plugins` below it does not ask

> `composer.json` file content :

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

> Then run this command line

```bash
composer update
```

---

## Docker Based

Install Docker and verify `docker --version`

> Pull the image

```bash
docker pull taknone/liveproto:latest
```

> Run your script from its own folder , PHP , Composer and the library are already inside the image

```bash
docker run --rm -it --init -v "$PWD":/app taknone/liveproto:latest php bot.php
```

> And load the library like this in your script

```php
<?php

require_once 'vendor/autoload.php';
```

> Or try an interactive shell & Run example

```bash
docker run --rm -it -w /opt/liveproto taknone/liveproto:latest /bin/sh

php examples/bot-example.php
```

?> Note, The [Docker](en/docker.md) page explains Docker Compose , the database services , using your own packages and building your own image

---

## Bash Installer

It finds the package manager of your system ( `apt` , `dnf` , `yum` , `pacman` , `apk` or `brew` ) , installs PHP with the required extensions and Composer , then installs the library with Composer in the `library` folder of your home directory ( `~/library` )

> Run the remote install script

```bash
bash <(curl -Ls https://raw.githubusercontent.com/TakNone/LiveProto/master/install.sh)
```

> Then load the library from that folder in your script

```php
<?php

require_once getenv('HOME').'/library/vendor/autoload.php';
```

---

## Plugins / Extensions

These are optional and each of them is installed separately

- [TgCrypto](en/tgcrypto.md) , a PHP extension that speeds up the encryption and decryption of MTProto
- [PhpTgCalls](en/phptgcalls.md) , voice chats , live streams and private calls of Telegram