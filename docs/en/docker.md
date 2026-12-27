# Docker

> The <mark>taknone/liveproto</mark> image has PHP `8.4` , the required extensions , Composer and an installed copy of <mark>LiveProto</mark> inside , you only bring your script

---

## What is inside

| Thing | Where | Note |
|------------|------------|------------|
| PHP `8.4` ( CLI ) | `/usr/local/bin/php` | `gmp` , `zip` , `sockets` , `intl` and `pcntl` are added to the extensions of `php:8.4-cli` |
| Composer v2 | `/usr/local/bin/composer` | Works for any user of the container |
| LiveProto | `/opt/liveproto` | Installed with Composer , the autoloader is `/opt/liveproto/vendor/autoload.php` |
| Examples | `/opt/liveproto/examples` | The same files as the `examples` folder of the repository |
| Your scripts | `/app` | The working directory , it is empty and waits for your folder |

?> `/opt/liveproto` is in the `include_path` of PHP , so `require_once 'vendor/autoload.php';` finds the autoloader of Composer from every folder of the container

?> The `memory_limit` is `-1` like a normal PHP CLI , the plain `php:8.4-cli` image stops at `128M`

---

## Getting the image

Install Docker and verify `docker --version`

> Pull the image

```bash
docker pull taknone/liveproto:latest
```

> Check PHP , Composer and the library

```bash
docker run --rm taknone/liveproto:latest php -v

docker run --rm taknone/liveproto:latest composer --version

docker run --rm taknone/liveproto:latest composer show --working-dir=/opt/liveproto taknone/liveproto
```

---

## Running your script

Create a folder for your project and put your script in it , for example `bot.php`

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

> Then run it from the same folder

```bash
docker run --rm -it --init -v "$PWD":/app taknone/liveproto:latest php bot.php
```

- `-v "$PWD":/app` puts your folder in the working directory of the container , the `sqlite` and `string` sessions are saved there , so they stay on your disk when the container is removed
- `-it` gives the container a terminal , you need it to enter the phone number , the code and the password while logging in
- `--init` passes `Ctrl+C` and the signal of `docker stop` to PHP , so the container stops at once

?> Note, In `PowerShell` write `${PWD}` instead of `"$PWD"` and in `cmd` write `%cd%`

?> Note, On Linux the files that the container creates belong to `root` , add `--user "$(id -u):$(id -g)"` to create them as yourself

!> Load the library with `require_once 'vendor/autoload.php';` in the container , the `file_exists('vendor/autoload.php')` check of the examples only looks inside your own folder and downloads the Phar file when there is no `vendor` folder in it

### In the background

Log in once with the command above , then start the same script as a detached container

```bash
docker run -d --init --name liveproto --restart unless-stopped -v "$PWD":/app taknone/liveproto:latest php bot.php
```

> Follow the output , stop it and start it again

```bash
docker logs -f liveproto

docker stop liveproto

docker start liveproto
```

### Trying the examples

The examples of the repository are in the image , they run next to the installed library

```bash
docker run --rm -it --init -w /opt/liveproto taknone/liveproto:latest php examples/bot-example.php
```

!> A session that is created like this lives inside the container and is deleted with it , mount your own folder for anything that you want to keep

---

## Docker Compose

The repository has a [compose.yaml](https://github.com/TakNone/LiveProto/blob/main/compose.yaml) file , put it next to your script

```bash
curl -LO https://raw.githubusercontent.com/TakNone/LiveProto/main/compose.yaml
```

> This is the service that runs your script , the folder of the `compose.yaml` file is mounted on `/app`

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

> Log in once in your terminal , then press `Ctrl+C`

```bash
docker compose run --rm liveproto
```

> Start it in the background and follow the output

```bash
docker compose up -d

docker compose logs -f liveproto
```

> Restart it after you change your script , or stop everything

```bash
docker compose restart liveproto

docker compose down
```

?> Note, It runs `bot.php` , to run another file create a `.env` file next to `compose.yaml` and write `LIVEPROTO_SCRIPT=another.php` in it

?> Note, Any other command works the same way , like `docker compose run --rm liveproto php another.php` or `docker compose run --rm liveproto composer --version`

---

## Database services

The `compose.yaml` file also has a server for every [database](en/database.md) that LiveProto supports , they are turned off until you ask for them with a profile

| Profile | Image | Server in your script | Storage driver |
|------------|------------|------------|------------|
| `mysql` | `mysql:8.4` | `mysql` | `mysql` |
| `postgresql` | `postgres:17` | `postgresql` | `postgresql` |
| `mongodb` | `mongo:8.0` | `mongodb` | `mongodb` |
| `redis` | `redis:8` | `redis` | `redis` |

> Start your script together with MySQL

```bash
docker compose --profile mysql up -d
```

The script waits until the server is ready , the name of the service is the address of the server and the username , the password and the name of the database are given to your script as environment variables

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

> For Redis there is no username and the database is a number

```php
$settings->setServer('redis');
$settings->setPassword(getenv('DB_PASSWORD'));
$settings->setDatabase('0');

$client = new Client('YourSessionName','redis',$settings);
```

The default username , password and database are all `liveproto` , set your own in the `.env` file before the first start

```ini
COMPOSE_PROFILES=mysql
DB_USERNAME=liveproto
DB_PASSWORD=YourPassword
DB_DATABASE=liveproto
```

?> Note, With `COMPOSE_PROFILES` in the `.env` file you do not need `--profile` anymore , `docker compose run --rm liveproto` and `docker compose up -d` start the database too

?> The servers do not publish any port on your machine , only the containers of this `compose.yaml` file can reach them , the data is kept in the `mysql` , `postgresql` , `mongodb` and `redis` volumes

!> A server keeps the username and the password of its first start , when you change them later in `.env` the old ones are still the valid ones , `docker compose down -v` deletes the volumes and **all the sessions inside them**

---

## Your own packages

When your project needs other packages , make it a Composer project , the Composer of the image installs them into your folder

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

> Then run these command lines

```bash
docker run --rm -it -v "$PWD":/app taknone/liveproto:latest composer update

docker run --rm -it -v "$PWD":/app taknone/liveproto:latest composer require vendor/package
```

!> As soon as there is a `vendor` folder next to your script it is used instead of the one in `/opt/liveproto` , so `taknone/liveproto` must be in your own `composer.json` too

---

## Your own image

To add a PHP extension or anything else , build an image on top of this one

```dockerfile
FROM taknone/liveproto:latest

RUN set -eux; \
	docker-php-ext-install -j"$(nproc)" bcmath
```

```bash
docker build -t my-liveproto .

docker run --rm -it --init -v "$PWD":/app my-liveproto php bot.php
```

?> Note, In `compose.yaml` replace `image: taknone/liveproto:latest` with `build: .` to build and use this `Dockerfile`

> The [TgCrypto](en/tgcrypto.md#docker) extension is added the same way

### Building from the source

```bash
git clone https://github.com/TakNone/LiveProto && cd LiveProto

docker build -t taknone/liveproto:latest .
```

---

## Updating

The library is installed while the image is built , pull the image again to get the newer version and create the container again

```bash
docker pull taknone/liveproto:latest

docker compose up -d
```

---

## Problems

| What you see | Reason | What to do |
|------------|------------|------------|
| The script does not wait for the phone number or the code | The container has no terminal | Add `-it` , or use `docker compose run --rm liveproto` |
| You have to log in again after every start | Your folder is not mounted , the session stayed in the removed container | Add `-v "$PWD":/app` and keep the `.db` or `.session` file |
| `docker stop` takes `10` seconds | PHP is the first process of the container and does not get the signal | Add `--init` , or `init: true` in Compose |
| `Class "Tak\Liveproto\Network\Client" not found` | Your folder has its own `vendor` without LiveProto | Add `taknone/liveproto` to your `composer.json` and run `composer update` |
| A `liveproto.php` file appears in your folder | The script used the `file_exists` check and downloaded the Phar file | Use `require_once 'vendor/autoload.php';` directly |
| You can not edit or delete the session file on Linux | It was created by `root` | Add `--user "$(id -u):$(id -g)"` |
| `Access denied` or `Authentication failed` from the database | The password in `.env` was changed after the first start | Use the first password , or delete the volume |
