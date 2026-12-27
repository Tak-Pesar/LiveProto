# TgCrypto

> <mark>TgCrypto</mark> is an optional PHP extension written in Rust , it takes the heavy cryptography of MTProto out of PHP and <mark>LiveProto</mark> starts using it by itself as soon as it is loaded

---

## Why

Telegram encrypts everything with `AES-256-IGE` , a mode that the OpenSSL extension of PHP does not have , so LiveProto has to build it in PHP and calls `openssl_encrypt` once for every `16` bytes of data

With TgCrypto the whole buffer is encrypted by one native call , the output is byte for byte the same and only the speed changes

| Where | Without TgCrypto | With TgCrypto |
|------------|------------|------------|
| Every packet that is sent or received | A PHP loop over `AES-256-ECB` blocks | `tg_encrypt_ige` and `tg_decrypt_ige` |
| Secret chats and their encrypted files | The same PHP loop | `tg_encrypt_ige` and `tg_decrypt_ige` |
| Creating an auth key | The same PHP loop , `pq` is factorized with GMP | `tg_encrypt_ige` , `tg_decrypt_ige` and `tg_factorize` |

?> In a simple measurement , encrypting and decrypting `1` MB for `20` times took `2.02` seconds with the PHP loop and `0.22` seconds with the extension , the more accounts and the more traffic you have , the more CPU it saves

---

## Requirements

- `Linux` , `macOS` or `Windows` , 64-bit
- `git` and `curl`
- The development files of PHP , the `php-config` command must work
- `Clang` and `LLVM` , the installer installs them when they are missing
- `Rust` , the installer installs it when it is missing and the `nightly` toolchain is selected by the `rust-toolchain.toml` of the repository

> The development files of PHP are the only thing that the installer does not install

```bash
# Debian / Ubuntu
sudo apt-get install -y php-dev

# Fedora
sudo dnf install -y php-devel

# Arch Linux and Homebrew already ship them with php
php-config --extension-dir
```

---

## Installation

The easiest way to install and enable the extension

```bash
git clone https://github.com/TakNone/tgcrypto && cd tgcrypto && sudo bash install.sh
```

The installer does these steps by itself

- Installs `Clang` and `LLVM` with `apt-get` , `pacman` , `dnf` or `Homebrew` when `clang` is not found
- Installs `Rust` with `rustup` when `cargo` is not found , otherwise it updates the toolchain
- Builds the extension in release mode
- Copies it into the extension directory of PHP as `tgcrypto.so` ( `tgcrypto.dylib` on macOS and `tgcrypto.dll` on Windows )
- Adds `extension=tgcrypto.so` to the loaded `php.ini`
- Prints the version of the extension to show that it is loaded

?> Note, `rustup` asks one question when it installs Rust , press `Enter` to continue with the default installation

!> The installer only edits the `php.ini` that `php --ini` shows , when you run your scripts with another PHP ( another version , `php-fpm` ... ) add `extension=tgcrypto.so` to its own `php.ini` too

### Manual

You can also do the steps of the installer yourself

```bash
git clone https://github.com/TakNone/tgcrypto
cd tgcrypto

cargo build --release

sudo cp target/release/libtgcrypto.so "$(php-config --extension-dir)/tgcrypto.so"
```

> Then add this line to your `php.ini` , its path is shown by `php --ini`

```ini
extension=tgcrypto.so
```

?> Note, You can also load it only for one run without touching `php.ini` , like `php -d extension=/path/to/tgcrypto/target/release/libtgcrypto.so bot.php`

### Docker

The [image of LiveProto](en/docker.md) is based on `php:8.4-cli` , so the extension can be built on top of it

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

> Build it and run your script with the new image

```bash
docker build -t liveproto-tgcrypto .

docker run --rm -it --init -v "$PWD":/app liveproto-tgcrypto php bot.php
```

---

## Checking

```bash
php -m | grep tgcrypto

php --ri tgcrypto

php -r "print('Version : '.TGCRYPTO_VERSION.PHP_EOL);"
```

> Or from inside your script

```php
var_dump(extension_loaded('tgcrypto'));
```

---

## Using it in LiveProto

There is nothing to enable and nothing to change in your code

- `Tak\Liveproto\Crypto\Aes` checks for `tg_encrypt_ige` and `tg_decrypt_ige` on every call and `Tak\Liveproto\Crypto\Factorizator` checks for `tg_factorize`
- When the extension is loaded they are used , when it is not the pure PHP code runs
- The result is the same in both cases , so your sessions keep working when you add or remove the extension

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

?> Note, The `composer.json` of LiveProto only suggests `ext-tgcrypto` , when you want your own project to refuse to install without it , add `"ext-tgcrypto" : "*"` to the `require` of your `composer.json`

---

## Functions

The extension does not have any class , it adds three functions and one constant to PHP and you can use them directly as well

- `tg_encrypt_ige` => <kbd>string</kbd> : Encrypts with `AES-256-IGE`

  - <kbd>string $plain</kbd> , the data , it is padded with zero bytes up to a multiple of `16`
  - <kbd>string $key</kbd> , the key , exactly `32` bytes
  - <kbd>string $iv</kbd> , the initialization vector , exactly `32` bytes

- `tg_decrypt_ige` => <kbd>string</kbd> : Decrypts with `AES-256-IGE`

  - <kbd>string $cipher</kbd> , the encrypted data
  - <kbd>string $key</kbd> , the key , exactly `32` bytes
  - <kbd>string $iv</kbd> , the initialization vector , exactly `32` bytes

- `tg_factorize` => <kbd>array</kbd> : Returns the prime factors of a number in ascending order , for the `pq` of Telegram they are `p` and `q`

  - <kbd>int $pq</kbd> , the number to factorize

- `TGCRYPTO_VERSION` => <kbd>string</kbd> : The version of the loaded extension

```php
$key = random_bytes(32);
$iv = random_bytes(32);

$encrypted = tg_encrypt_ige('Hello from LiveProto !',$key,$iv);

$decrypted = tg_decrypt_ige($encrypted,$key,$iv);

var_dump(rtrim($decrypted,chr(0)));

list($p,$q) = tg_factorize(0x17ED48941A08F981);

var_dump($p === 0x494C553B,$q === 0x53911073);
```

!> The `$key` and the `$iv` must be exactly `32` bytes , the extension does not throw for another length , it stops the whole PHP process , LiveProto always passes the right sizes so this only matters when you call the functions yourself

?> The padding is not removed while decrypting , a text of `22` bytes comes back as `32` bytes with zero bytes at its end

---

## Testing

The repository has its own tests , they also print how long each of them takes

```bash
php -f run-tests.php
```

> To compare it with the pure PHP code of LiveProto on your own server , run this file once before and once after installing the extension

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

## Updating and removing

- To update , run `git pull` in the folder of the repository and run `sudo bash install.sh` again
- After you upgrade PHP to another version , run the installer again , an extension is built for one version of PHP
- To remove , delete the `extension=tgcrypto.so` line from `php.ini` and delete the file from the extension directory , LiveProto goes back to the pure PHP code

---

## Problems

| Message | Reason | What to do |
|------------|------------|------------|
| `Could not determine PHP extension directory via php-config` | The development files of PHP are missing | Install `php-dev` or `php-devel` |
| `Unsupported Linux distribution. Please install LLVM & Clang manually` | The installer does not know your package manager | Install `clang` and `llvm` yourself and run it again |
| `extension is not loaded. Check your configuration` | The line went to the `php.ini` of another PHP | Compare `php --ini` with the PHP that runs your scripts |
| `extension is not loaded. Check your configuration` and a file named `(none)` appears | Your PHP runs without a `php.ini` | Create a `php.ini` in the path that `php --ini` shows , add `extension=tgcrypto.so` to it and delete the `(none)` file |
| `Unable to load dynamic library 'tgcrypto.so'` | It was built for another version of PHP | Run the installer again |
