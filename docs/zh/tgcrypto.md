# TgCrypto

> <mark>TgCrypto</mark> 是一个用 Rust 编写的可选 PHP 扩展，它把 MTProto 中繁重的加密运算从 PHP 中移出，<mark>LiveProto</mark> 在它被加载后会自动开始使用它

---

## 为什么需要它 :id=why

Telegram 使用 `AES-256-IGE` 加密所有内容，而 PHP 的 OpenSSL 扩展并没有这种模式，所以 LiveProto 只能用 PHP 来实现它，每 `16` 字节数据就要调用一次 `openssl_encrypt`

有了 TgCrypto，整个缓冲区只需一次原生调用就能完成加密，输出逐字节相同，变化的只有速度

| 场景 | 没有 TgCrypto | 使用 TgCrypto |
|------------|------------|------------|
| 发送或接收的每一个数据包 | 在 PHP 中循环处理 `AES-256-ECB` 分组 | `tg_encrypt_ige` 和 `tg_decrypt_ige` |
| 私密聊天及其加密文件 | 同样的 PHP 循环 | `tg_encrypt_ige` 和 `tg_decrypt_ige` |
| 创建 auth key | 同样的 PHP 循环，`pq` 用 GMP 分解 | `tg_encrypt_ige` , `tg_decrypt_ige` 和 `tg_factorize` |

?> 在一次简单的测量中，对 `1` MB 数据加密并解密 `20` 次，PHP 循环耗时 `2.02` 秒，而扩展耗时 `0.22` 秒，账号越多、流量越大，节省的 CPU 就越多

---

## 环境要求 :id=requirements

- `Linux` , `macOS` 或 `Windows`，64 位
- `git` 和 `curl`
- PHP 的开发文件，`php-config` 命令必须可用
- `Clang` 和 `LLVM`，缺少时安装脚本会自动安装
- `Rust`，缺少时安装脚本会自动安装，`nightly` 工具链由仓库中的 `rust-toolchain.toml` 选定

> PHP 的开发文件是安装脚本唯一不会安装的东西

```bash
# Debian / Ubuntu
sudo apt-get install -y php-dev

# Fedora
sudo dnf install -y php-devel

# Arch Linux and Homebrew already ship them with php
php-config --extension-dir
```

---

## 安装 :id=installation

安装并启用扩展最简单的方式

```bash
git clone https://github.com/TakNone/tgcrypto && cd tgcrypto && sudo bash install.sh
```

安装脚本会自动完成以下步骤

- 找不到 `clang` 时，用 `apt-get` , `pacman` , `dnf` 或 `Homebrew` 安装 `Clang` 和 `LLVM`
- 找不到 `cargo` 时，用 `rustup` 安装 `Rust`，否则更新工具链
- 以 release 模式构建扩展
- 把它以 `tgcrypto.so` 的名字复制到 PHP 的扩展目录（macOS 上为 `tgcrypto.dylib`，Windows 上为 `tgcrypto.dll`）
- 把 `extension=tgcrypto.so` 添加到已加载的 `php.ini` 中
- 输出扩展的版本，以表明它已被加载

?> 注意：`rustup` 在安装 Rust 时会询问一个问题，按 `Enter` 即可使用默认安装继续

!> 安装脚本只会修改 `php --ini` 显示的那个 `php.ini`，如果你用另一个 PHP（其他版本、`php-fpm` ...）运行脚本，请在它自己的 `php.ini` 中也加上 `extension=tgcrypto.so`

### 手动安装 :id=manual

你也可以自己执行安装脚本所做的步骤

```bash
git clone https://github.com/TakNone/tgcrypto
cd tgcrypto

cargo build --release

sudo cp target/release/libtgcrypto.so "$(php-config --extension-dir)/tgcrypto.so"
```

> 然后把这一行添加到你的 `php.ini`，它的路径可以通过 `php --ini` 查看

```ini
extension=tgcrypto.so
```

?> 注意：你也可以只在某一次运行时加载它而不改动 `php.ini`，例如 `php -d extension=/path/to/tgcrypto/target/release/libtgcrypto.so bot.php`

### Docker

[LiveProto 的镜像](zh/docker.md)基于 `php:8.4-cli`，因此可以在它之上构建这个扩展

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

> 构建它并用新镜像运行你的脚本

```bash
docker build -t liveproto-tgcrypto .

docker run --rm -it --init -v "$PWD":/app liveproto-tgcrypto php bot.php
```

---

## 检查 :id=checking

```bash
php -m | grep tgcrypto

php --ri tgcrypto

php -r "print('Version : '.TGCRYPTO_VERSION.PHP_EOL);"
```

> 或者在你的脚本内部检查

```php
var_dump(extension_loaded('tgcrypto'));
```

---

## 在 LiveProto 中使用 :id=using-it-in-liveproto

不需要启用任何东西，也不需要修改你的代码

- `Tak\Liveproto\Crypto\Aes` 在每次调用时都会检查 `tg_encrypt_ige` 和 `tg_decrypt_ige` 是否存在，`Tak\Liveproto\Crypto\Factorizator` 则检查 `tg_factorize`
- 扩展已加载时就使用它们，未加载时则运行纯 PHP 代码
- 两种情况下结果相同，所以添加或移除扩展后你的会话仍然可以正常使用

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

?> 注意：LiveProto 的 `composer.json` 只是建议安装 `ext-tgcrypto`，如果你希望自己的项目在缺少它时拒绝安装，请在你的 `composer.json` 的 `require` 中添加 `"ext-tgcrypto" : "*"`

---

## 函数 :id=functions

这个扩展没有任何类，它向 PHP 添加了三个函数和一个常量，你也可以直接使用它们

- `tg_encrypt_ige` => <kbd>string</kbd> : 使用 `AES-256-IGE` 加密

  - <kbd>string $plain</kbd> , 数据，会用零字节填充到 `16` 的倍数
  - <kbd>string $key</kbd> , 密钥，必须正好 `32` 字节
  - <kbd>string $iv</kbd> , 初始化向量，必须正好 `32` 字节

- `tg_decrypt_ige` => <kbd>string</kbd> : 使用 `AES-256-IGE` 解密

  - <kbd>string $cipher</kbd> , 加密后的数据
  - <kbd>string $key</kbd> , 密钥，必须正好 `32` 字节
  - <kbd>string $iv</kbd> , 初始化向量，必须正好 `32` 字节

- `tg_factorize` => <kbd>array</kbd> : 按升序返回一个数的质因数，对 Telegram 的 `pq` 来说就是 `p` 和 `q`

  - <kbd>int $pq</kbd> , 要分解的数

- `TGCRYPTO_VERSION` => <kbd>string</kbd> : 已加载扩展的版本

```php
$key = random_bytes(32);
$iv = random_bytes(32);

$encrypted = tg_encrypt_ige('Hello from LiveProto !',$key,$iv);

$decrypted = tg_decrypt_ige($encrypted,$key,$iv);

var_dump(rtrim($decrypted,chr(0)));

list($p,$q) = tg_factorize(0x17ED48941A08F981);

var_dump($p === 0x494C553B,$q === 0x53911073);
```

!> `$key` 和 `$iv` 必须正好是 `32` 字节，长度不对时扩展不会抛出异常，而是会终止整个 PHP 进程，LiveProto 始终传入正确的长度，所以只有在你自己调用这些函数时才需要注意

?> 解密时不会去掉填充，一段 `22` 字节的文本解密后会得到 `32` 字节，末尾带有零字节

---

## 测试 :id=testing

仓库自带测试，测试还会输出每一项的耗时

```bash
php -f run-tests.php
```

> 要在你自己的服务器上把它和 LiveProto 的纯 PHP 代码进行比较，请在安装扩展之前和之后各运行一次这个文件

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

## 更新与移除 :id=updating-and-removing

- 要更新，请在仓库目录中运行 `git pull`，然后再次运行 `sudo bash install.sh`
- 把 PHP 升级到其他版本之后，请重新运行安装脚本，扩展是针对某一个 PHP 版本构建的
- 要移除，请从 `php.ini` 中删除 `extension=tgcrypto.so` 这一行，并从扩展目录中删除该文件，LiveProto 会回到纯 PHP 代码

---

## 常见问题 :id=problems

| 提示信息 | 原因 | 解决办法 |
|------------|------------|------------|
| `Could not determine PHP extension directory via php-config` | 缺少 PHP 的开发文件 | 安装 `php-dev` 或 `php-devel` |
| `Unsupported Linux distribution. Please install LLVM & Clang manually` | 安装脚本不认识你的包管理器 | 自行安装 `clang` 和 `llvm`，然后重新运行 |
| `extension is not loaded. Check your configuration` | 那一行被写进了另一个 PHP 的 `php.ini` | 对比 `php --ini` 与实际运行你脚本的 PHP |
| `extension is not loaded. Check your configuration` 并且出现了一个名为 `(none)` 的文件 | 你的 PHP 没有使用 `php.ini` | 在 `php --ini` 显示的路径下创建一个 `php.ini`，把 `extension=tgcrypto.so` 加进去，并删除 `(none)` 文件 |
| `Unable to load dynamic library 'tgcrypto.so'` | 它是为另一个版本的 PHP 构建的 | 重新运行安装脚本 |
