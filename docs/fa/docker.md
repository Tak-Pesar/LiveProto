# Docker

> ایمیج <mark>taknone/liveproto</mark> شامل PHP `8.4`، اکستنشن‌های الزامی، Composer و یک نسخه‌ی نصب‌شده از <mark>LiveProto</mark> است، شما فقط اسکریپت خودتان را می‌آورید

---

## چه چیزهایی داخل آن است :id=what-is-inside

| مورد | مسیر | توضیح |
|------------|------------|------------|
| PHP `8.4` (CLI) | `/usr/local/bin/php` | `gmp`, `zip`, `sockets`, `intl` و `pcntl` به اکستنشن‌های `php:8.4-cli` اضافه شده‌اند |
| Composer v2 | `/usr/local/bin/composer` | برای هر کاربری در کانتینر کار می‌کند |
| LiveProto | `/opt/liveproto` | با Composer نصب شده است، autoloader در `/opt/liveproto/vendor/autoload.php` قرار دارد |
| مثال‌ها | `/opt/liveproto/examples` | همان فایل‌های پوشه‌ی `examples` مخزن |
| اسکریپت‌های شما | `/app` | پوشه‌ی کاری، خالی است و منتظر پوشه‌ی شماست |

?> `/opt/liveproto` در `include_path` پی‌اچ‌پی قرار دارد، پس `require_once 'vendor/autoload.php';` از هر پوشه‌ای در کانتینر autoloader مربوط به Composer را پیدا می‌کند

?> مقدار `memory_limit` مثل یک PHP CLI معمولی `-1` است، ایمیج ساده‌ی `php:8.4-cli` روی `128M` متوقف می‌شود

---

## دریافت ایمیج :id=getting-the-image

Docker را نصب کنید و با `docker --version` از نصب آن مطمئن شوید

> ایمیج را pull کنید

```bash
docker pull taknone/liveproto:latest
```

> PHP، Composer و کتابخانه را بررسی کنید

```bash
docker run --rm taknone/liveproto:latest php -v

docker run --rm taknone/liveproto:latest composer --version

docker run --rm taknone/liveproto:latest composer show --working-dir=/opt/liveproto taknone/liveproto
```

---

## اجرای اسکریپت شما :id=running-your-script

یک پوشه برای پروژه‌ی خود بسازید و اسکریپت‌تان را در آن بگذارید، برای مثال `bot.php`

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

> سپس آن را از همان پوشه اجرا کنید

```bash
docker run --rm -it --init -v "$PWD":/app taknone/liveproto:latest php bot.php
```

- `-v "$PWD":/app` پوشه‌ی شما را در پوشه‌ی کاری کانتینر قرار می‌دهد، نشست‌های `sqlite` و `string` همان‌جا ذخیره می‌شوند، پس با حذف کانتینر روی دیسک شما باقی می‌مانند
- `-it` به کانتینر یک ترمینال می‌دهد، برای وارد کردن شماره تلفن، کد و رمز عبور هنگام ورود به آن نیاز دارید
- `--init` کلید `Ctrl+C` و سیگنال `docker stop` را به PHP می‌رساند، پس کانتینر بلافاصله متوقف می‌شود

?> نکته، در `PowerShell` به جای `"$PWD"` بنویسید `${PWD}` و در `cmd` بنویسید `%cd%`

?> نکته، در لینوکس فایل‌هایی که کانتینر می‌سازد متعلق به `root` هستند، برای اینکه با کاربر خودتان ساخته شوند `--user "$(id -u):$(id -g)"` را اضافه کنید

!> در کانتینر کتابخانه را با `require_once 'vendor/autoload.php';` بارگذاری کنید، بررسی `file_exists('vendor/autoload.php')` در مثال‌ها فقط داخل پوشه‌ی خود شما را نگاه می‌کند و وقتی پوشه‌ی `vendor` در آن نباشد فایل Phar را دانلود می‌کند

### در پس‌زمینه :id=in-the-background

یک بار با دستور بالا وارد شوید، سپس همان اسکریپت را به شکل یک کانتینر detached اجرا کنید

```bash
docker run -d --init --name liveproto --restart unless-stopped -v "$PWD":/app taknone/liveproto:latest php bot.php
```

> خروجی را دنبال کنید، آن را متوقف کنید و دوباره اجرا کنید

```bash
docker logs -f liveproto

docker stop liveproto

docker start liveproto
```

### امتحان کردن مثال‌ها :id=trying-the-examples

مثال‌های مخزن داخل ایمیج هستند و در کنار کتابخانه‌ی نصب‌شده اجرا می‌شوند

```bash
docker run --rm -it --init -w /opt/liveproto taknone/liveproto:latest php examples/bot-example.php
```

!> نشستی که به این شکل ساخته می‌شود داخل کانتینر است و همراه با آن حذف می‌شود، برای هر چیزی که می‌خواهید نگه دارید پوشه‌ی خودتان را mount کنید

---

## Docker Compose

مخزن یک فایل [compose.yaml](https://github.com/TakNone/LiveProto/blob/main/compose.yaml) دارد، آن را کنار اسکریپت خود بگذارید

```bash
curl -LO https://raw.githubusercontent.com/TakNone/LiveProto/main/compose.yaml
```

> این سرویسی است که اسکریپت شما را اجرا می‌کند، پوشه‌ی فایل `compose.yaml` روی `/app` قرار می‌گیرد (mount می‌شود)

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

> یک بار در ترمینال خود وارد شوید، سپس `Ctrl+C` را بزنید

```bash
docker compose run --rm liveproto
```

> آن را در پس‌زمینه اجرا کنید و خروجی را دنبال کنید

```bash
docker compose up -d

docker compose logs -f liveproto
```

> بعد از تغییر اسکریپت آن را ری‌استارت کنید، یا همه چیز را متوقف کنید

```bash
docker compose restart liveproto

docker compose down
```

?> نکته، این سرویس `bot.php` را اجرا می‌کند، برای اجرای فایل دیگر یک فایل `.env` کنار `compose.yaml` بسازید و `LIVEPROTO_SCRIPT=another.php` را در آن بنویسید

?> نکته، هر دستور دیگری هم به همین شکل کار می‌کند، مثل `docker compose run --rm liveproto php another.php` یا `docker compose run --rm liveproto composer --version`

---

## سرویس‌های دیتابیس :id=database-services

فایل `compose.yaml` برای هر [دیتابیسی](fa/database.md) که LiveProto پشتیبانی می‌کند یک سرور هم دارد، تا وقتی با یک profile آن‌ها را نخواهید خاموش هستند

| Profile | ایمیج | سرور در اسکریپت شما | درایور ذخیره‌سازی |
|------------|------------|------------|------------|
| `mysql` | `mysql:8.4` | `mysql` | `mysql` |
| `postgresql` | `postgres:17` | `postgresql` | `postgresql` |
| `mongodb` | `mongo:8.0` | `mongodb` | `mongodb` |
| `redis` | `redis:8` | `redis` | `redis` |

> اسکریپت خود را همراه با MySQL اجرا کنید

```bash
docker compose --profile mysql up -d
```

اسکریپت تا آماده شدن سرور صبر می‌کند، نام سرویس همان آدرس سرور است و نام کاربری، رمز عبور و نام دیتابیس به شکل متغیر محیطی به اسکریپت شما داده می‌شوند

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

> برای Redis نام کاربری وجود ندارد و دیتابیس یک عدد است

```php
$settings->setServer('redis');
$settings->setPassword(getenv('DB_PASSWORD'));
$settings->setDatabase('0');

$client = new Client('YourSessionName','redis',$settings);
```

نام کاربری، رمز عبور و دیتابیس پیش‌فرض همگی `liveproto` هستند، قبل از اولین اجرا مقدار خودتان را در فایل `.env` تنظیم کنید

```ini
COMPOSE_PROFILES=mysql
DB_USERNAME=liveproto
DB_PASSWORD=YourPassword
DB_DATABASE=liveproto
```

?> نکته، با `COMPOSE_PROFILES` در فایل `.env` دیگر به `--profile` نیاز ندارید، `docker compose run --rm liveproto` و `docker compose up -d` دیتابیس را هم اجرا می‌کنند

?> سرورها هیچ پورتی را روی دستگاه شما منتشر نمی‌کنند، فقط کانتینرهای همین فایل `compose.yaml` به آن‌ها دسترسی دارند، داده‌ها در volume های `mysql`, `postgresql`, `mongodb` و `redis` نگهداری می‌شوند

!> هر سرور نام کاربری و رمز عبور اولین اجرای خود را نگه می‌دارد، وقتی بعدا آن‌ها را در `.env` تغییر دهید همچنان مقادیر قدیمی معتبر هستند، `docker compose down -v` همه‌ی volume ها و **همه‌ی نشست‌های داخل آن‌ها** را حذف می‌کند

---

## پکیج‌های خودتان :id=your-own-packages

وقتی پروژه‌ی شما به پکیج‌های دیگری نیاز دارد آن را به یک پروژه‌ی Composer تبدیل کنید، Composer داخل ایمیج آن‌ها را در پوشه‌ی شما نصب می‌کند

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

> سپس این دستورها را اجرا کنید

```bash
docker run --rm -it -v "$PWD":/app taknone/liveproto:latest composer update

docker run --rm -it -v "$PWD":/app taknone/liveproto:latest composer require vendor/package
```

!> به محض اینکه یک پوشه‌ی `vendor` کنار اسکریپت شما باشد، به جای پوشه‌ی داخل `/opt/liveproto` از آن استفاده می‌شود، پس `taknone/liveproto` باید در `composer.json` خود شما هم باشد

---

## ایمیج خودتان :id=your-own-image

برای اضافه کردن یک اکستنشن PHP یا هر چیز دیگر، یک ایمیج بر پایه‌ی همین ایمیج بسازید

```dockerfile
FROM taknone/liveproto:latest

RUN set -eux; \
	docker-php-ext-install -j"$(nproc)" bcmath
```

```bash
docker build -t my-liveproto .

docker run --rm -it --init -v "$PWD":/app my-liveproto php bot.php
```

?> نکته، در `compose.yaml` عبارت `image: taknone/liveproto:latest` را با `build: .` جایگزین کنید تا این `Dockerfile` ساخته و استفاده شود

> اکستنشن [TgCrypto](fa/tgcrypto.md#docker) هم به همین روش اضافه می‌شود

### ساخت از روی سورس :id=building-from-the-source

```bash
git clone https://github.com/TakNone/LiveProto && cd LiveProto

docker build -t taknone/liveproto:latest .
```

---

## به‌روزرسانی :id=updating

کتابخانه هنگام ساخت ایمیج نصب می‌شود، برای گرفتن نسخه‌ی جدیدتر ایمیج را دوباره pull کنید و کانتینر را از نو بسازید

```bash
docker pull taknone/liveproto:latest

docker compose up -d
```
