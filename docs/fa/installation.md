# نصب

می‌توانید کتابخانه را با فایل Phar، با Composer، با Docker یا با نصب‌کننده‌ی Bash نصب کنید

---

## پیش‌نیازها :id=requirements

| پیش‌نیاز | توضیح |
|------------|------------|
| PHP نسخه‌ی `8.4` یا بالاتر، 64 بیتی | CLI بهترین جا برای اجرای آن است، وب سرور هم کار می‌کند |
| `openssl`, `gmp`, `json`, `xml`, `dom`, `filter`, `hash`, `zlib`, `fileinfo` | اکستنشن‌های الزامی کتابخانه، بدون آن‌ها کتابخانه بارگذاری نمی‌شود |
| `sockets` | مورد نیاز [Asyncio](https://github.com/TakNone/Asyncio) |
| `pcntl` و `posix` | اختیاری، توقف تمیز با `Ctrl+C` و [hot reload](fa/configuration.md#hot-reload) |
| `swoole` | اختیاری، درایور coroutine برای حلقه رویداد |
| `tgcrypto` | اختیاری، رمزنگاری سریع‌تر، صفحه‌ی [TgCrypto](fa/tgcrypto.md) را بخوانید |
| `intl` | اختیاری، زبان سیستم به عنوان [lang code](fa/configuration.md#lang-code) پیش‌فرض استفاده می‌شود |

```bash
php -v

php -m
```

?> نکته، ایمیج [داکر](fa/docker.md) و [نصب‌کننده‌ی Bash](fa/installation.md#bash-installer) همه‌ی این‌ها را با خود می‌آورند، برای هیچ‌کدام از [دیتابیس‌های نشست](fa/database.md) به اکستنشن دیتابیس مثل `PDO` نیاز ندارید

---

## Phar

اگر شروعی سریع و آسان می‌خواهید این روش پیشنهاد می‌شود، می‌توانید کتابخانه را در قالب یک فایل واحد با نام `liveproto.php` دانلود کنید

?> نکته، همچنین می‌توانید از فایلی استفاده کنید که آخرین فایل phar را خودکار برای شما دانلود کند، حتی آن را خودکار به‌روز کند (`auto-update`) و include کند

```php
<?php

if(file_exists('liveproto.php') === false):
	copy('https://installer.liveproto.dev/liveproto.php','liveproto.php');
endif;

require_once 'liveproto.php';
```

?> نکته، با تغییر `latest` به نسخه‌ی مورد نظرتان می‌توانید از هر نسخه‌ای استفاده کنید، برای مثال:

```php
<?php

define('LP_VERSION','1.0.3');

if(file_exists('liveproto.php') === false):
	copy('https://installer.liveproto.dev/liveproto.php','liveproto.php');
endif;

require_once 'liveproto.php';
```

یا

```php
<?php

if(file_exists('liveproto-v1.0.5.phar') === false):
	copy('https://phar.liveproto.dev/v1.0.5/liveproto.phar','liveproto-v1.0.5.phar');
endif;

require_once 'liveproto-v1.0.5.phar';
```

---

## Composer

برای نصب کتابخانه می‌توانید از خط فرمان زیر هم استفاده کنید

> _این بهترین روش است_

```bash
composer require taknone/liveproto
```

!> **Composer نسخه‌ی 2 به بالا الزامی است !**

و در نهایت برای استفاده از کتابخانه کد زیر را به کار ببرید

```php
<?php

require_once 'vendor/autoload.php';
```

---

### Composer از صفر :id=composer-from-scratch

`taknone/bootstrapper` یک پلاگین Composer است که هنگام نصب کتابخانه اسکیمای TL تلگرام را کامپایل می‌کند، Composer بار اول از شما اجازه می‌گیرد و با `allow-plugins` زیر دیگر سوال نمی‌کند

> محتوای فایل `composer.json`:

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

> سپس این خط فرمان را اجرا کنید

```bash
composer update
```

---

## بر پایه‌ی Docker :id=docker-based

Docker را نصب کنید و با `docker --version` از نصب آن مطمئن شوید

> ایمیج را دریافت کنید

```bash
docker pull taknone/liveproto:latest
```

> اسکریپت خود را از پوشه‌ی خودش اجرا کنید، PHP و Composer و کتابخانه از قبل داخل ایمیج هستند

```bash
docker run --rm -it --init -v "$PWD":/app taknone/liveproto:latest php bot.php
```

> و کتابخانه را به این شکل در اسکریپت خود بارگذاری کنید

```php
<?php

require_once 'vendor/autoload.php';
```

> یا یک شل تعاملی را امتحان کنید و مثال را اجرا کنید

```bash
docker run --rm -it -w /opt/liveproto taknone/liveproto:latest /bin/sh

php examples/bot-example.php
```

?> نکته، صفحه‌ی [داکر](fa/docker.md) موارد Docker Compose، سرویس‌های دیتابیس، استفاده از پکیج‌های خودتان و ساخت ایمیج خودتان را توضیح می‌دهد

---

## نصب‌کننده‌ی Bash :id=bash-installer

این اسکریپت package manager سیستم شما را پیدا می‌کند (`apt`, `dnf`, `yum`, `pacman`, `apk` یا `brew`)، PHP را همراه با اکستنشن‌های لازم و Composer نصب می‌کند و سپس کتابخانه را با Composer در پوشه‌ی `library` در home directory شما (`~/library`) نصب می‌کند

> اسکریپت نصب را از راه دور اجرا کنید

```bash
bash <(curl -Ls https://raw.githubusercontent.com/TakNone/LiveProto/master/install.sh)
```

> سپس کتابخانه را از همان پوشه در اسکریپت خود بارگذاری کنید

```php
<?php

require_once getenv('HOME').'/library/vendor/autoload.php';
```

---

## پلاگین‌ها / اکستنشن‌ها :id=plugins-extensions

این موارد اختیاری هستند و هر کدام جداگانه نصب می‌شوند

- [TgCrypto](fa/tgcrypto.md)، یک اکستنشن PHP که رمزنگاری و رمزگشایی MTProto را سریع‌تر می‌کند
- [PhpTgCalls](fa/phptgcalls.md)، گفتگوهای صوتی، پخش زنده و تماس‌های خصوصی تلگرام
