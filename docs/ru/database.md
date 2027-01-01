# База данных

?> Примечание: сессию и сведения о peer нужно где-то хранить, поэтому здесь описаны разные режимы хранения данных

> [!TIP]
> Все базы данных работают через нативные асинхронные драйверы [Asyncio](https://github.com/TakNone/Asyncio), вам не нужен ни `PDO`, ни какое-либо другое расширение для баз данных, а медленный запрос никогда не блокирует ваши обновления

> [!TIP]
> Для всех режимов к серверу можно добавить порт (например: `127.0.0.1:3307`)

| Режим | Где хранится | Что требуется |
|------------|------------|------------|
| [`mysql`](ru/database.md#mysql) | Таблица в вашей базе данных MySQL | Server, Username, Password, Database |
| [`postgresql`](ru/database.md#postgresql) | Таблица в вашей базе данных PostgreSQL | Server, Username, Password, Database |
| [`mongodb`](ru/database.md#mongodb) | Коллекция в вашей базе данных MongoDB | Server, Database |
| [`redis`](ru/database.md#redis) | Хеш на вашем сервере Redis | Server |
| [`sqlite`](ru/database.md#sqlite) | Файл `YourSessionName.db` рядом со скриптом | Ничего |
| [`string`](ru/database.md#string) | Файл `YourSessionName.session` рядом со скриптом | Ничего |
| [`text`](ru/database.md#text) | Нигде, текст вы храните сами | Текст сессии |
| [`null`](ru/database.md#memory) | Только в оперативной памяти | Ничего |

- Второй параметр клиента — это режим, а первый — имя сессии; настройки сервера описаны в разделе [Настройки базы данных](ru/configuration.md#database-settings)
- Для баз данных имя сессии становится именем таблицы или коллекции, поэтому в нём допустимы только буквы, цифры и `_`, и начинаться оно должно с буквы
- Каждое имя сессии — это один аккаунт; чтобы запустить несколько аккаунтов, используйте разные имена, читайте раздел [Конкурентность](ru/concurrency.md#multiple-accounts)
- Помимо авторизации, сессия хранит peer, которые видел клиент; именно это позволяет позже использовать id или имя пользователя, читайте [`get_input_peer`](ru/methods.md#get_input_peer)

!> Сессия даёт полный доступ к аккаунту: храните файл сессии и базу данных в безопасности и никогда никому их не передавайте

## MySQL

База данных MySQL сейчас является самым оптимальным вариантом, и я рекомендую именно её

```php
use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();

/* Telegram Settings */
$settings->setApiId(5368212);
$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');

/* If you want to use MySQL */
$settings->setServer('localhost');
$settings->setUsername('Username');
$settings->setPassword('Password');
$settings->setDatabase('DatabaseName');

$client = new Client('YourSessionName','mysql',$settings);
```

## PostgreSQL

PostgreSQL работает так же, как MySQL: сессия хранится в таблице, названной по имени вашей сессии

```php
use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();

/* Telegram Settings */
$settings->setApiId(5368212);
$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');

/* If you want to use PostgreSQL */
$settings->setServer('localhost');
$settings->setUsername('Username');
$settings->setPassword('Password');
$settings->setDatabase('DatabaseName');

$client = new Client('YourSessionName','postgresql',$settings);
```

## MongoDB

Сессия хранится как один документ в коллекции, названной по имени вашей сессии, а каждый peer — это отдельный документ

?> Имя пользователя и пароль здесь необязательны, не указывайте их, если вашему серверу не нужна аутентификация

```php
use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();

/* Telegram Settings */
$settings->setApiId(5368212);
$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');

/* If you want to use MongoDB */
$settings->setServer('localhost');
$settings->setUsername('Username');
$settings->setPassword('Password');
$settings->setDatabase('DatabaseName');

$client = new Client('YourSessionName','mongodb',$settings);
```

## Redis

Сессия хранится в хеше, названном по имени вашей сессии; это очень быстро, но не забудьте включить персистентность на сервере Redis, если не хотите потерять сессию после перезапуска

?> Имя пользователя и пароль здесь необязательны, а database — это номер базы данных Redis (по умолчанию `0`)

```php
use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();

/* Telegram Settings */
$settings->setApiId(5368212);
$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');

/* If you want to use Redis */
$settings->setServer('localhost');
$settings->setPassword('Password');
$settings->setDatabase('0');

$client = new Client('YourSessionName','redis',$settings);
```

## SQLite

Базу данных SQLite легко настроить, и она удобна для тестирования

!> Файл читается и записывается движком на чистом PHP, не открывайте этот же файл другой программой SQLite, пока работает ваш клиент

?> Файл называется `YourSessionName.db` и лежит в рабочем каталоге; с `$settings->setDatabase('./folder/file')` это будет `./folder/file.db`, и несколько сессий могут использовать этот один файл

```php
use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();

/* Telegram Settings */
$settings->setApiId(5368212);
$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');

$client = new Client('YourSessionName','sqlite',$settings);
```

## String

В этом случае база данных хранится одной строкой в файле с расширением `.session`, это очень удобно для быстрого старта

> [!TIP]
> В качестве имени сессии здесь можно указать путь к файлу (например: `./folder/file`)

```php
use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();

/* Telegram Settings */
$settings->setApiId(5368212);
$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');

$client = new Client('YourSessionName','string',$settings);
```

## Text

После запуска и входа в аккаунт можно получить всю сессию в виде текстовой строки, использовать её вместо имени сессии и хранить где угодно

!> Клиент, работающий в режиме `text`, ничего не сохраняет: увиденные им peer и изменения сессии теряются при остановке; если они нужны, получите текст заново через `strval($client)`

```php
use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();

/* Telegram Settings */
$settings->setApiId(5368212);
$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');

$client = new Client('YourSessionName','string',$settings);

/*
 * Your client must be authenticated here
 */
 
if($client->isAuthorized()){

	/* For example, save this string anywhere you want */
	$textString = strval($client);

	/* Then grab the same textString from wherever you saved it and use it */
	$client = new Client($textString,'text',$settings);
}
```

## Память :id=memory

Если вы не хотите, чтобы сессия хранилась где-либо, кроме оперативной памяти, этот вариант для вас

!> И имя сессии, и тип хранилища **должны быть равны null**

?> На мой взгляд, это полезно только для [тестовых серверов Telegram](ru/testservers.md)

```php
use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();

/* Telegram Settings */
$settings->setApiId(5368212);
$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');

$client = new Client(null,null,$settings);
```

### Список задач :id=task-list
- [x] Инфраструктура для добавления пользовательских баз данных
  - [ ] Добавить её в настройки клиента
- [x] Поддержка различных баз данных
  - [x] Postgresql
  - [x] SQLite3
  - [x] MongoDB
  - [x] MySQL
  - [x] Redis
