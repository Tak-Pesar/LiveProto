# TgCrypto

> <mark>TgCrypto</mark> это необязательное расширение PHP, написанное на Rust, оно выносит тяжёлую криптографию MTProto из PHP, а <mark>LiveProto</mark> начинает использовать его сам, как только оно загружено

---

## Зачем :id=why

Telegram шифрует всё с помощью `AES-256-IGE`, а такого режима в расширении OpenSSL для PHP нет, поэтому LiveProto приходится реализовывать его на PHP и вызывать `openssl_encrypt` один раз на каждые `16` байт данных

С TgCrypto весь буфер шифруется одним нативным вызовом, результат совпадает байт в байт, меняется только скорость

| Где | Без TgCrypto | С TgCrypto |
|------------|------------|------------|
| Каждый отправленный или полученный пакет | Цикл на PHP по блокам `AES-256-ECB` | `tg_encrypt_ige` и `tg_decrypt_ige` |
| Секретные чаты и их зашифрованные файлы | Тот же цикл на PHP | `tg_encrypt_ige` и `tg_decrypt_ige` |
| Создание auth key | Тот же цикл на PHP, `pq` раскладывается на множители через GMP | `tg_encrypt_ige`, `tg_decrypt_ige` и `tg_factorize` |

?> В простом замере шифрование и расшифровка `1` МБ `20` раз заняли `2.02` секунды с циклом на PHP и `0.22` секунды с расширением, чем больше у вас аккаунтов и трафика, тем больше CPU оно экономит

---

## Требования :id=requirements

- `Linux`, `macOS` или `Windows`, 64-bit
- `git` и `curl`
- Файлы разработки PHP, команда `php-config` должна работать
- `Clang` и `LLVM`, установщик ставит их, если их нет
- `Rust`, установщик ставит его, если его нет, а тулчейн `nightly` выбирается файлом `rust-toolchain.toml` из репозитория

> Файлы разработки PHP это единственное, что установщик не ставит

```bash
# Debian / Ubuntu
sudo apt-get install -y php-dev

# Fedora
sudo dnf install -y php-devel

# Arch Linux and Homebrew already ship them with php
php-config --extension-dir
```

---

## Установка :id=installation

Самый простой способ установить и включить расширение

```bash
git clone https://github.com/TakNone/tgcrypto && cd tgcrypto && sudo bash install.sh
```

Установщик сам выполняет эти шаги

- Устанавливает `Clang` и `LLVM` через `apt-get`, `pacman`, `dnf` или `Homebrew`, если `clang` не найден
- Устанавливает `Rust` через `rustup`, если `cargo` не найден, иначе обновляет тулчейн
- Собирает расширение в режиме release
- Копирует его в директорию расширений PHP под именем `tgcrypto.so` (`tgcrypto.dylib` в macOS и `tgcrypto.dll` в Windows)
- Добавляет `extension=tgcrypto.so` в загруженный `php.ini`
- Выводит версию расширения, чтобы показать, что оно загружено

?> Примечание: `rustup` задаёт один вопрос при установке Rust, нажмите `Enter`, чтобы продолжить со стандартной установкой

!> Установщик правит только тот `php.ini`, который показывает `php --ini`, если вы запускаете скрипты другим PHP (другая версия, `php-fpm` ...), добавьте `extension=tgcrypto.so` и в его `php.ini`

### Вручную :id=manual

Шаги установщика можно выполнить и самостоятельно

```bash
git clone https://github.com/TakNone/tgcrypto
cd tgcrypto

cargo build --release

sudo cp target/release/libtgcrypto.so "$(php-config --extension-dir)/tgcrypto.so"
```

> Затем добавьте эту строку в свой `php.ini`, путь к нему показывает `php --ini`

```ini
extension=tgcrypto.so
```

?> Примечание: расширение можно загрузить и только на один запуск, не трогая `php.ini`, например `php -d extension=/path/to/tgcrypto/target/release/libtgcrypto.so bot.php`

### Docker

[Образ LiveProto](ru/docker.md) основан на `php:8.4-cli`, поэтому расширение можно собрать поверх него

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

> Соберите его и запустите свой скрипт с новым образом

```bash
docker build -t liveproto-tgcrypto .

docker run --rm -it --init -v "$PWD":/app liveproto-tgcrypto php bot.php
```

---

## Проверка :id=checking

```bash
php -m | grep tgcrypto

php --ri tgcrypto

php -r "print('Version : '.TGCRYPTO_VERSION.PHP_EOL);"
```

> Или изнутри вашего скрипта

```php
var_dump(extension_loaded('tgcrypto'));
```

---

## Использование в LiveProto :id=using-it-in-liveproto

Ничего не нужно включать и ничего не нужно менять в вашем коде

- `Tak\Liveproto\Crypto\Aes` при каждом вызове проверяет наличие `tg_encrypt_ige` и `tg_decrypt_ige`, а `Tak\Liveproto\Crypto\Factorizator` проверяет наличие `tg_factorize`
- Если расширение загружено, используются они, если нет, выполняется код на чистом PHP
- Результат в обоих случаях одинаков, поэтому ваши сессии продолжают работать, когда вы добавляете или убираете расширение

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

?> Примечание: `composer.json` библиотеки LiveProto только предлагает `ext-tgcrypto` (suggest), если вы хотите, чтобы ваш проект отказывался устанавливаться без него, добавьте `"ext-tgcrypto" : "*"` в `require` своего `composer.json`

---

## Функции :id=functions

В расширении нет классов, оно добавляет в PHP три функции и одну константу, и ими можно пользоваться напрямую

- `tg_encrypt_ige` => <kbd>string</kbd> : Шифрует с помощью `AES-256-IGE`

  - <kbd>string $plain</kbd> , данные, они дополняются нулевыми байтами до длины, кратной `16`
  - <kbd>string $key</kbd> , ключ, ровно `32` байта
  - <kbd>string $iv</kbd> , вектор инициализации, ровно `32` байта

- `tg_decrypt_ige` => <kbd>string</kbd> : Расшифровывает с помощью `AES-256-IGE`

  - <kbd>string $cipher</kbd> , зашифрованные данные
  - <kbd>string $key</kbd> , ключ, ровно `32` байта
  - <kbd>string $iv</kbd> , вектор инициализации, ровно `32` байта

- `tg_factorize` => <kbd>array</kbd> : Возвращает простые множители числа в порядке возрастания, для `pq` Telegram это `p` и `q`

  - <kbd>int $pq</kbd> , число, которое нужно разложить на множители

- `TGCRYPTO_VERSION` => <kbd>string</kbd> : Версия загруженного расширения

```php
$key = random_bytes(32);
$iv = random_bytes(32);

$encrypted = tg_encrypt_ige('Hello from LiveProto !',$key,$iv);

$decrypted = tg_decrypt_ige($encrypted,$key,$iv);

var_dump(rtrim($decrypted,chr(0)));

list($p,$q) = tg_factorize(0x17ED48941A08F981);

var_dump($p === 0x494C553B,$q === 0x53911073);
```

!> `$key` и `$iv` должны быть ровно `32` байта, при другой длине расширение не выбрасывает исключение, а останавливает весь процесс PHP, LiveProto всегда передаёт правильные размеры, так что это важно только тогда, когда вы вызываете функции сами

?> При расшифровке дополнение не удаляется, текст из `22` байт возвращается как `32` байта с нулевыми байтами в конце

---

## Тестирование :id=testing

В репозитории есть собственные тесты, они также выводят, сколько времени занимает каждый из них

```bash
php -f run-tests.php
```

> Чтобы сравнить расширение с кодом LiveProto на чистом PHP на своём сервере, запустите этот файл один раз до и один раз после установки расширения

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

## Обновление и удаление :id=updating-and-removing

- Чтобы обновить, выполните `git pull` в папке репозитория и снова запустите `sudo bash install.sh`
- После обновления PHP до другой версии запустите установщик ещё раз, расширение собирается под одну версию PHP
- Чтобы удалить, уберите строку `extension=tgcrypto.so` из `php.ini` и удалите файл из директории расширений, LiveProto вернётся к коду на чистом PHP

---

## Проблемы :id=problems

| Сообщение | Причина | Что делать |
|------------|------------|------------|
| `Could not determine PHP extension directory via php-config` | Отсутствуют файлы разработки PHP | Установите `php-dev` или `php-devel` |
| `Unsupported Linux distribution. Please install LLVM & Clang manually` | Установщик не знает ваш пакетный менеджер | Установите `clang` и `llvm` самостоятельно и запустите его снова |
| `extension is not loaded. Check your configuration` | Строка попала в `php.ini` другого PHP | Сравните `php --ini` с тем PHP, который запускает ваши скрипты |
| `extension is not loaded. Check your configuration` и появляется файл с именем `(none)` | Ваш PHP работает без `php.ini` | Создайте `php.ini` по пути, который показывает `php --ini`, добавьте в него `extension=tgcrypto.so` и удалите файл `(none)` |
| `Unable to load dynamic library 'tgcrypto.so'` | Оно было собрано под другую версию PHP | Запустите установщик ещё раз |
