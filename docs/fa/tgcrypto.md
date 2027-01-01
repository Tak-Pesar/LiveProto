# TgCrypto

> <mark>TgCrypto</mark> یک اکستنشن اختیاری PHP است که با Rust نوشته شده، رمزنگاری سنگین MTProto را از PHP بیرون می‌برد و <mark>LiveProto</mark> به محض بارگذاری آن، خودش شروع به استفاده از آن می‌کند

---

## چرا :id=why

تلگرام همه چیز را با `AES-256-IGE` رمزنگاری می‌کند، حالتی که اکستنشن OpenSSL در PHP ندارد، پس LiveProto مجبور است آن را در PHP بسازد و برای هر `16` بایت داده یک بار `openssl_encrypt` را فراخوانی می‌کند

با TgCrypto کل بافر با یک فراخوانی native رمزنگاری می‌شود، خروجی بایت به بایت یکسان است و فقط سرعت تغییر می‌کند

| کجا | بدون TgCrypto | با TgCrypto |
|------------|------------|------------|
| هر پکتی که ارسال یا دریافت می‌شود | یک حلقه‌ی PHP روی بلوک‌های `AES-256-ECB` | `tg_encrypt_ige` و `tg_decrypt_ige` |
| گفتگوهای محرمانه و فایل‌های رمزنگاری‌شده‌ی آن‌ها | همان حلقه‌ی PHP | `tg_encrypt_ige` و `tg_decrypt_ige` |
| ساخت auth key | همان حلقه‌ی PHP، `pq` با GMP تجزیه می‌شود | `tg_encrypt_ige`, `tg_decrypt_ige` و `tg_factorize` |

?> در یک اندازه‌گیری ساده، رمزنگاری و رمزگشایی `1` مگابایت به تعداد `20` بار با حلقه‌ی PHP حدود `2.02` ثانیه و با اکستنشن `0.22` ثانیه طول کشید، هرچه حساب‌ها و ترافیک بیشتری داشته باشید CPU بیشتری صرفه‌جویی می‌شود

---

## پیش‌نیازها :id=requirements

- `Linux`, `macOS` یا `Windows`، 64 بیتی
- `git` و `curl`
- فایل‌های توسعه‌ی PHP، دستور `php-config` باید کار کند
- `Clang` و `LLVM`، اگر نباشند نصب‌کننده آن‌ها را نصب می‌کند
- `Rust`، اگر نباشد نصب‌کننده آن را نصب می‌کند و toolchain نوع `nightly` توسط `rust-toolchain.toml` مخزن انتخاب می‌شود

> فایل‌های توسعه‌ی PHP تنها چیزی هستند که نصب‌کننده نصب نمی‌کند

```bash
# Debian / Ubuntu
sudo apt-get install -y php-dev

# Fedora
sudo dnf install -y php-devel

# Arch Linux and Homebrew already ship them with php
php-config --extension-dir
```

---

## نصب :id=installation

آسان‌ترین راه برای نصب و فعال کردن اکستنشن

```bash
git clone https://github.com/TakNone/tgcrypto && cd tgcrypto && sudo bash install.sh
```

نصب‌کننده این مراحل را خودش انجام می‌دهد

- وقتی `clang` پیدا نشود `Clang` و `LLVM` را با `apt-get`, `pacman`, `dnf` یا `Homebrew` نصب می‌کند
- وقتی `cargo` پیدا نشود `Rust` را با `rustup` نصب می‌کند، در غیر این صورت toolchain را به‌روز می‌کند
- اکستنشن را در حالت release می‌سازد
- آن را با نام `tgcrypto.so` در پوشه‌ی اکستنشن‌های PHP کپی می‌کند (در macOS با نام `tgcrypto.dylib` و در Windows با نام `tgcrypto.dll`)
- `extension=tgcrypto.so` را به `php.ini` بارگذاری‌شده اضافه می‌کند
- نسخه‌ی اکستنشن را چاپ می‌کند تا نشان دهد بارگذاری شده است

?> نکته، `rustup` هنگام نصب Rust یک سوال می‌پرسد، برای ادامه با نصب پیش‌فرض `Enter` را بزنید

!> نصب‌کننده فقط همان `php.ini` را ویرایش می‌کند که `php --ini` نشان می‌دهد، وقتی اسکریپت‌های خود را با PHP دیگری اجرا می‌کنید (نسخه‌ی دیگر، `php-fpm` ...) `extension=tgcrypto.so` را به `php.ini` همان هم اضافه کنید

### دستی :id=manual

می‌توانید مراحل نصب‌کننده را خودتان هم انجام دهید

```bash
git clone https://github.com/TakNone/tgcrypto
cd tgcrypto

cargo build --release

sudo cp target/release/libtgcrypto.so "$(php-config --extension-dir)/tgcrypto.so"
```

> سپس این خط را به `php.ini` خود اضافه کنید، مسیر آن را `php --ini` نشان می‌دهد

```ini
extension=tgcrypto.so
```

?> نکته، می‌توانید آن را فقط برای یک اجرا و بدون دست زدن به `php.ini` هم بارگذاری کنید، مثل `php -d extension=/path/to/tgcrypto/target/release/libtgcrypto.so bot.php`

### Docker

[ایمیج LiveProto](fa/docker.md) بر پایه‌ی `php:8.4-cli` است، پس اکستنشن را می‌توان روی آن ساخت

```dockerfile
FROM taknone/liveproto:latest

RUN set -eux; \
	apt-get update; \
	apt-get install -y --no-install-recommends clang llvm-dev libclang-dev; \
	rm -rf /var/lib/apt/lists/*; \
	curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y --profile minimal --default-toolchain nightly; \
	. "$HOME/.cargo/env"; \
	git clone https://github.com/TakNone/tgcrypto /tmp/tgcrypto; \
	cd /tmp/tgcrypto; \
	cargo build --release; \
	cp target/release/libtgcrypto.so "$(php-config --extension-dir)/tgcrypto.so"; \
	docker-php-ext-enable tgcrypto; \
	rm -rf /tmp/tgcrypto "$HOME/.cargo" "$HOME/.rustup"
```

> آن را بسازید و اسکریپت خود را با ایمیج جدید اجرا کنید

```bash
docker build -t liveproto-tgcrypto .

docker run --rm -it --init -v "$PWD":/app liveproto-tgcrypto php bot.php
```

---

## بررسی :id=checking

```bash
php -m | grep tgcrypto

php --ri tgcrypto

php -r "print('Version : '.TGCRYPTO_VERSION.PHP_EOL);"
```

> یا از داخل اسکریپت خودتان

```php
var_dump(extension_loaded('tgcrypto'));
```

---

## استفاده از آن در LiveProto :id=using-it-in-liveproto

چیزی برای فعال کردن و چیزی برای تغییر در کد شما وجود ندارد

- `Tak\Liveproto\Crypto\Aes` در هر فراخوانی وجود `tg_encrypt_ige` و `tg_decrypt_ige` را بررسی می‌کند و `Tak\Liveproto\Crypto\Factorizator` وجود `tg_factorize` را بررسی می‌کند
- وقتی اکستنشن بارگذاری شده باشد از آن‌ها استفاده می‌شود، وقتی نباشد کد خالص PHP اجرا می‌شود
- نتیجه در هر دو حالت یکسان است، پس با اضافه یا حذف کردن اکستنشن نشست‌های شما همچنان کار می‌کنند

```php
<?php

require_once 'vendor/autoload.php';

use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();
$settings->setApiId(5368212);
$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');

if(extension_loaded('tgcrypto') === false):
	error_log('TgCrypto is not loaded , the pure PHP encryption is used');
endif;

$client = new Client('YourSessionName','sqlite',$settings);

$client->start();
```

?> نکته، `composer.json` کتابخانه‌ی LiveProto فقط `ext-tgcrypto` را پیشنهاد می‌کند (suggest)، اگر می‌خواهید پروژه‌ی خودتان بدون آن نصب نشود `"ext-tgcrypto" : "*"` را به بخش `require` در `composer.json` خود اضافه کنید

---

## توابع :id=functions

این اکستنشن هیچ کلاسی ندارد، سه تابع و یک ثابت به PHP اضافه می‌کند و می‌توانید مستقیم هم از آن‌ها استفاده کنید

- `tg_encrypt_ige` => <kbd>string</kbd> : با `AES-256-IGE` رمزنگاری می‌کند

  - <kbd>string $plain</kbd> , داده، تا مضربی از `16` با بایت‌های صفر padding می‌شود
  - <kbd>string $key</kbd> , کلید، دقیقا `32` بایت
  - <kbd>string $iv</kbd> , initialization vector، دقیقا `32` بایت

- `tg_decrypt_ige` => <kbd>string</kbd> : با `AES-256-IGE` رمزگشایی می‌کند

  - <kbd>string $cipher</kbd> , داده‌ی رمزنگاری‌شده
  - <kbd>string $key</kbd> , کلید، دقیقا `32` بایت
  - <kbd>string $iv</kbd> , initialization vector، دقیقا `32` بایت

- `tg_factorize` => <kbd>array</kbd> : عوامل اول یک عدد را به ترتیب صعودی برمی‌گرداند، برای `pq` تلگرام این‌ها همان `p` و `q` هستند

  - <kbd>int $pq</kbd> , عددی که باید تجزیه شود

- `TGCRYPTO_VERSION` => <kbd>string</kbd> : نسخه‌ی اکستنشن بارگذاری‌شده

```php
$key = random_bytes(32);
$iv = random_bytes(32);

$encrypted = tg_encrypt_ige('Hello from LiveProto !',$key,$iv);

$decrypted = tg_decrypt_ige($encrypted,$key,$iv);

var_dump(rtrim($decrypted,chr(0)));

list($p,$q) = tg_factorize(0x17ED48941A08F981);

var_dump($p === 0x494C553B,$q === 0x53911073);
```

!> مقدار `$key` و `$iv` باید دقیقا `32` بایت باشد، اکستنشن برای طول دیگر خطا پرتاب نمی‌کند، بلکه کل پردازه‌ی PHP را متوقف می‌کند، LiveProto همیشه اندازه‌های درست را می‌دهد پس این موضوع فقط وقتی مهم است که خودتان توابع را فراخوانی کنید

?> هنگام رمزگشایی padding حذف نمی‌شود، یک متن `22` بایتی به شکل `32` بایت با بایت‌های صفر در انتهای آن برمی‌گردد

---

## تست :id=testing

مخزن تست‌های خودش را دارد، این تست‌ها زمان اجرای هر کدام را هم چاپ می‌کنند

```bash
php -f run-tests.php
```

> برای مقایسه‌ی آن با کد خالص PHP در LiveProto روی سرور خودتان، این فایل را یک بار قبل و یک بار بعد از نصب اکستنشن اجرا کنید

```php
<?php

require_once 'vendor/autoload.php';

use Tak\Liveproto\Crypto\Aes;

$key = random_bytes(32);
$iv = random_bytes(32);
$data = random_bytes(1024 * 1024);

$start = microtime(true);

for($i = 0;$i < 20;$i++):
	Aes::decrypt(Aes::encrypt($data,$key,$iv),$key,$iv);
endfor;

echo 'TgCrypto : ' , is_callable('tg_encrypt_ige') ? 'Yes' : 'No' , PHP_EOL;

echo 'It took ' , microtime(true) - $start , ' seconds' , PHP_EOL;
```

---

## به‌روزرسانی و حذف :id=updating-and-removing

- برای به‌روزرسانی، در پوشه‌ی مخزن `git pull` را اجرا کنید و دوباره `sudo bash install.sh` را اجرا کنید
- بعد از ارتقای PHP به نسخه‌ی دیگر، نصب‌کننده را دوباره اجرا کنید، هر اکستنشن برای یک نسخه از PHP ساخته می‌شود
- برای حذف، خط `extension=tgcrypto.so` را از `php.ini` پاک کنید و فایل را از پوشه‌ی اکستنشن‌ها حذف کنید، LiveProto به کد خالص PHP برمی‌گردد

---

## مشکلات :id=problems

| پیام | دلیل | چه باید کرد |
|------------|------------|------------|
| `Could not determine PHP extension directory via php-config` | فایل‌های توسعه‌ی PHP وجود ندارند | `php-dev` یا `php-devel` را نصب کنید |
| `Unsupported Linux distribution. Please install LLVM & Clang manually` | نصب‌کننده package manager شما را نمی‌شناسد | `clang` و `llvm` را خودتان نصب کنید و دوباره آن را اجرا کنید |
| `extension is not loaded. Check your configuration` | خط به `php.ini` یک PHP دیگر اضافه شده است | `php --ini` را با PHP ای که اسکریپت‌های شما را اجرا می‌کند مقایسه کنید |
| `extension is not loaded. Check your configuration` و فایلی با نام `(none)` ظاهر می‌شود | PHP شما بدون `php.ini` اجرا می‌شود | در مسیری که `php --ini` نشان می‌دهد یک `php.ini` بسازید، `extension=tgcrypto.so` را به آن اضافه کنید و فایل `(none)` را حذف کنید |
| `Unable to load dynamic library 'tgcrypto.so'` | برای نسخه‌ی دیگری از PHP ساخته شده است | نصب‌کننده را دوباره اجرا کنید |
