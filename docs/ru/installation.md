# Установка

Библиотеку можно установить с помощью Phar-файла, Composer, Docker или установщика на Bash

---

## Требования :id=requirements

| Требование | Примечание |
|------------|------------|
| PHP `8.4` или выше, 64-битный | Лучше всего запускать в CLI, веб-сервер тоже подходит |
| `openssl`, `gmp`, `json`, `xml`, `dom`, `filter`, `hash`, `zlib`, `fileinfo` | Обязательные расширения библиотеки, без них она отказывается загружаться |
| `sockets` | Требуется для [Asyncio](https://github.com/TakNone/Asyncio) |
| `pcntl` и `posix` | Необязательно, корректная остановка по `Ctrl+C` и [горячая перезагрузка](ru/configuration.md#hot-reload) |
| `swoole` | Необязательно, корутинный драйвер цикла событий |
| `tgcrypto` | Необязательно, более быстрое шифрование, читайте [TgCrypto](ru/tgcrypto.md) |
| `intl` | Необязательно, язык системы используется как [lang code](ru/configuration.md#lang-code) по умолчанию |

```bash
php -v

php -m
```

?> Примечание: образ [Docker](ru/docker.md) и [установщик на Bash](ru/installation.md#bash-installer) уже включают всё перечисленное; ни для одной из [баз данных сессий](ru/database.md) не нужны расширения вроде `PDO`

---

## Phar

Если нужен быстрый и простой старт, рекомендуется этот способ: библиотеку можно скачать в виде одного файла `liveproto.php`

?> Примечание: можно также использовать файл, который автоматически скачает последний phar-файл, будет автоматически обновлять его (`auto-update`) и подключать

```php
<?php

if(file_exists('liveproto.php') === false):
	copy('https://installer.liveproto.dev/liveproto.php','liveproto.php');
endif;

require_once 'liveproto.php';
```

?> Примечание: заменив `latest` на нужную версию, можно использовать любую версию, например:

```php
<?php

define('LP_VERSION','1.0.3');

if(file_exists('liveproto.php') === false):
	copy('https://installer.liveproto.dev/liveproto.php','liveproto.php');
endif;

require_once 'liveproto.php';
```

ИЛИ

```php
<?php

if(file_exists('liveproto-v1.0.5.phar') === false):
	copy('https://phar.liveproto.dev/v1.0.5/liveproto.phar','liveproto-v1.0.5.phar');
endif;

require_once 'liveproto-v1.0.5.phar';
```

---

## Composer

Установить библиотеку можно и следующей командой

> _Это лучший способ_

```bash
composer require taknone/liveproto
```

!> **Требуется Composer версии 2 и выше !**

И наконец, чтобы использовать библиотеку, подключите её так

```php
<?php

require_once 'vendor/autoload.php';
```

---

### Composer с нуля :id=composer-from-scratch

`taknone/bootstrapper` — это плагин Composer, который при установке библиотеки компилирует TL-схему Telegram; в первый раз Composer спрашивает разрешение, а с приведённым ниже `allow-plugins` больше не спрашивает

> Содержимое файла `composer.json`:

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

> Затем выполните эту команду

```bash
composer update
```

---

## На основе Docker :id=docker-based

Установите Docker и проверьте его командой `docker --version`

> Скачайте образ

```bash
docker pull taknone/liveproto:latest
```

> Запустите свой скрипт из его папки: PHP, Composer и библиотека уже находятся внутри образа

```bash
docker run --rm -it --init -v "$PWD":/app taknone/liveproto:latest php bot.php
```

> И подключите библиотеку в своём скрипте так

```php
<?php

require_once 'vendor/autoload.php';
```

> Или откройте интерактивную оболочку и запустите пример

```bash
docker run --rm -it -w /opt/liveproto taknone/liveproto:latest /bin/sh

php examples/bot-example.php
```

?> Примечание: на странице [Docker](ru/docker.md) описаны Docker Compose, сервисы баз данных, использование собственных пакетов и сборка собственного образа

---

## Установщик на Bash :id=bash-installer

Он находит пакетный менеджер вашей системы (`apt`, `dnf`, `yum`, `pacman`, `apk` или `brew`), устанавливает PHP с необходимыми расширениями и Composer, а затем устанавливает библиотеку через Composer в папку `library` вашего домашнего каталога (`~/library`)

> Запустите удалённый установочный скрипт

```bash
bash <(curl -Ls https://raw.githubusercontent.com/TakNone/LiveProto/master/install.sh)
```

> Затем подключите библиотеку из этой папки в своём скрипте

```php
<?php

require_once getenv('HOME').'/library/vendor/autoload.php';
```

---

## Плагины / Расширения :id=plugins-extensions

Они необязательны, и каждый устанавливается отдельно

- [TgCrypto](ru/tgcrypto.md) — расширение PHP, ускоряющее шифрование и расшифровку MTProto
- [PhpTgCalls](ru/phptgcalls.md) — голосовые чаты, прямые трансляции и личные звонки Telegram
