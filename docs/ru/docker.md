# Docker

> В образе <mark>taknone/liveproto</mark> уже есть PHP `8.4`, необходимые расширения, Composer и установленная копия <mark>LiveProto</mark>, от вас нужен только ваш скрипт

---

## Что внутри :id=what-is-inside

| Что | Где | Примечание |
|------------|------------|------------|
| PHP `8.4` (CLI) | `/usr/local/bin/php` | К расширениям `php:8.4-cli` добавлены `gmp`, `zip`, `sockets`, `intl` и `pcntl` |
| Composer v2 | `/usr/local/bin/composer` | Работает для любого пользователя контейнера |
| LiveProto | `/opt/liveproto` | Установлен через Composer, автозагрузчик находится в `/opt/liveproto/vendor/autoload.php` |
| Примеры | `/opt/liveproto/examples` | Те же файлы, что и в папке `examples` репозитория |
| Ваши скрипты | `/app` | Рабочая директория, она пуста и ждёт вашу папку |

?> `/opt/liveproto` добавлен в `include_path` PHP, поэтому `require_once 'vendor/autoload.php';` находит автозагрузчик Composer из любой папки контейнера

?> `memory_limit` равен `-1`, как в обычном PHP CLI, тогда как базовый образ `php:8.4-cli` останавливается на `128M`

---

## Получение образа :id=getting-the-image

Установите Docker и проверьте его командой `docker --version`

> Скачайте образ

```bash
docker pull taknone/liveproto:latest
```

> Проверьте PHP, Composer и библиотеку

```bash
docker run --rm taknone/liveproto:latest php -v

docker run --rm taknone/liveproto:latest composer --version

docker run --rm taknone/liveproto:latest composer show --working-dir=/opt/liveproto taknone/liveproto
```

---

## Запуск вашего скрипта :id=running-your-script

Создайте папку для проекта и положите в неё свой скрипт, например `bot.php`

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

> Затем запустите его из этой же папки

```bash
docker run --rm -it --init -v "$PWD":/app taknone/liveproto:latest php bot.php
```

- `-v "$PWD":/app` монтирует вашу папку в рабочую директорию контейнера, сессии `sqlite` и `string` сохраняются там же, поэтому они остаются на вашем диске после удаления контейнера
- `-it` даёт контейнеру терминал, он нужен, чтобы ввести номер телефона, код и пароль при входе
- `--init` передаёт `Ctrl+C` и сигнал от `docker stop` в PHP, поэтому контейнер останавливается сразу

?> Примечание: в `PowerShell` пишите `${PWD}` вместо `"$PWD"`, а в `cmd` пишите `%cd%`

?> Примечание: в Linux файлы, созданные контейнером, принадлежат `root`, добавьте `--user "$(id -u):$(id -g)"`, чтобы они создавались от вашего имени

!> В контейнере подключайте библиотеку через `require_once 'vendor/autoload.php';`, проверка `file_exists('vendor/autoload.php')` из примеров смотрит только в вашу папку и скачивает Phar-файл, если в ней нет папки `vendor`

### В фоне :id=in-the-background

Один раз войдите в аккаунт командой выше, затем запустите тот же скрипт как detached-контейнер

```bash
docker run -d --init --name liveproto --restart unless-stopped -v "$PWD":/app taknone/liveproto:latest php bot.php
```

> Смотрите вывод, останавливайте и запускайте его снова

```bash
docker logs -f liveproto

docker stop liveproto

docker start liveproto
```

### Пробуем примеры :id=trying-the-examples

Примеры из репозитория уже есть в образе, они запускаются рядом с установленной библиотекой

```bash
docker run --rm -it --init -w /opt/liveproto taknone/liveproto:latest php examples/bot-example.php
```

!> Сессия, созданная таким образом, живёт внутри контейнера и удаляется вместе с ним, монтируйте свою папку для всего, что хотите сохранить

---

## Docker Compose

В репозитории есть файл [compose.yaml](https://github.com/TakNone/LiveProto/blob/main/compose.yaml), положите его рядом со своим скриптом

```bash
curl -LO https://raw.githubusercontent.com/TakNone/LiveProto/main/compose.yaml
```

> Это сервис, который запускает ваш скрипт, папка с файлом `compose.yaml` монтируется в `/app`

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

> Один раз войдите в аккаунт в терминале, затем нажмите `Ctrl+C`

```bash
docker compose run --rm liveproto
```

> Запустите его в фоне и смотрите вывод

```bash
docker compose up -d

docker compose logs -f liveproto
```

> Перезапустите его после изменения скрипта или остановите всё

```bash
docker compose restart liveproto

docker compose down
```

?> Примечание: он запускает `bot.php`, чтобы запустить другой файл, создайте файл `.env` рядом с `compose.yaml` и напишите в нём `LIVEPROTO_SCRIPT=another.php`

?> Примечание: любая другая команда работает так же, например `docker compose run --rm liveproto php another.php` или `docker compose run --rm liveproto composer --version`

---

## Сервисы баз данных :id=database-services

В файле `compose.yaml` также есть сервер для каждой [базы данных](ru/database.md), которую поддерживает LiveProto, они выключены, пока вы не запросите их через profile

| Profile | Образ | Сервер в вашем скрипте | Драйвер хранилища |
|------------|------------|------------|------------|
| `mysql` | `mysql:8.4` | `mysql` | `mysql` |
| `postgresql` | `postgres:17` | `postgresql` | `postgresql` |
| `mongodb` | `mongo:8.0` | `mongodb` | `mongodb` |
| `redis` | `redis:8` | `redis` | `redis` |

> Запустите свой скрипт вместе с MySQL

```bash
docker compose --profile mysql up -d
```

Скрипт ждёт, пока сервер будет готов, имя сервиса служит адресом сервера, а имя пользователя, пароль и имя базы данных передаются вашему скрипту через переменные окружения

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

> У Redis нет имени пользователя, а база данных задаётся числом

```php
$settings->setServer('redis');
$settings->setPassword(getenv('DB_PASSWORD'));
$settings->setDatabase('0');

$client = new Client('YourSessionName','redis',$settings);
```

Имя пользователя, пароль и база данных по умолчанию равны `liveproto`, задайте свои значения в файле `.env` до первого запуска

```ini
COMPOSE_PROFILES=mysql
DB_USERNAME=liveproto
DB_PASSWORD=YourPassword
DB_DATABASE=liveproto
```

?> Примечание: с `COMPOSE_PROFILES` в файле `.env` параметр `--profile` больше не нужен, `docker compose run --rm liveproto` и `docker compose up -d` запускают и базу данных

?> Серверы не публикуют никаких портов на вашей машине, к ним могут обращаться только контейнеры из этого файла `compose.yaml`, данные хранятся в томах `mysql`, `postgresql`, `mongodb` и `redis`

!> Сервер сохраняет имя пользователя и пароль своего первого запуска, если позже изменить их в `.env`, действующими останутся старые, `docker compose down -v` удаляет тома и **все сессии внутри них**

---

## Ваши собственные пакеты :id=your-own-packages

Если вашему проекту нужны другие пакеты, сделайте его Composer-проектом, Composer из образа установит их в вашу папку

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

> Затем выполните эти команды

```bash
docker run --rm -it -v "$PWD":/app taknone/liveproto:latest composer update

docker run --rm -it -v "$PWD":/app taknone/liveproto:latest composer require vendor/package
```

!> Как только рядом с вашим скриптом появляется папка `vendor`, используется она, а не та, что в `/opt/liveproto`, поэтому `taknone/liveproto` должен быть и в вашем `composer.json`

---

## Ваш собственный образ :id=your-own-image

Чтобы добавить расширение PHP или что-то ещё, соберите образ на основе этого

```dockerfile
FROM taknone/liveproto:latest

RUN set -eux; \
	docker-php-ext-install -j"$(nproc)" bcmath
```

```bash
docker build -t my-liveproto .

docker run --rm -it --init -v "$PWD":/app my-liveproto php bot.php
```

?> Примечание: в `compose.yaml` замените `image: taknone/liveproto:latest` на `build: .`, чтобы собрать и использовать этот `Dockerfile`

> Расширение [TgCrypto](ru/tgcrypto.md#docker) добавляется таким же образом

### Сборка из исходников :id=building-from-the-source

```bash
git clone https://github.com/TakNone/LiveProto && cd LiveProto

docker build -t taknone/liveproto:latest .
```

---

## Обновление :id=updating

Библиотека устанавливается при сборке образа, скачайте образ заново, чтобы получить новую версию, и пересоздайте контейнер

```bash
docker pull taknone/liveproto:latest

docker compose up -d
```
