# Конфигурация

> Здесь объясняется, как настраивается <mark>клиент LiveProto</mark>

---

## Настройки :id=settings

Прежде всего нужно задать настройки по своему вкусу

?> Примечание: для старта нужны только `API ID` и `API HASH`, у всего остального есть значения по умолчанию, а код ниже просто показывает все настройки в одном месте

```php
use Tak\Liveproto\Tl\Schema;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();


/* Telegram Settings */
$settings->setApiId(5368212);
$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');
$settings->setDeviceModel('PC 64bit');
$settings->setSystemVersion('4.14.186');
$settings->setAppVersion('1.28.5');
$settings->setSystemLangCode('en-US');
$settings->setLangPack('android');
$settings->setLangCode('en-US');


/* LiveProto Settings ( optional ) */
$settings->setHotReload(false);
$settings->setFloodSleepThreshold(120);
$settings->setReceiveUpdates(false);
$settings->setMaxConnections(10);
$settings->setMinConnections(5);
$settings->setMediaWorkers(3);
$settings->setParallelDownloads(8);
$settings->setParallelUploads(10);
$settings->setAutoCachePeers(false);
$settings->setAutoReconnect(true);
$settings->setIPv6(false);
$settings->setTestMode(false);
$settings->setDC(1);
$settings->setProtocol(Tak\Liveproto\Enums\ProtocolType::FULL);
$settings->setProxy(type : 'socks5',address : '127.0.0.1:443',username : 'ProxyUser',password : 'ProxyPassword');
$settings->setTakeout(message_users : true,message_chats : true,message_megagroups : true,message_channels : true);
$params = Schema::create('jsonObject',[
	'value'=>array(
		Schema::create('jsonObjectValue',[
			'key'=>'tz_offset',
			'value'=>Schema::create('jsonNumber',[
				'value'=>(float) (new DateTime('now',new DateTimeZone(date_default_timezone_get())))->getOffset()
			])
		])
	)
]);
$settings->setParams($params);
$settings->setSaveTime(3);
$settings->setHideLog(false);
$settings->setMaxSizeLog(10 * 1024 * 1024);
$settings->setPathLog('Liveproto.log');


/* If you want to use MySQL / PostgreSQL / MongoDB / Redis */
$settings->setServer('localhost');
$settings->setUsername('Username');
$settings->setPassword('Password');
$settings->setDatabase('DatabaseName');
```

- Каждый метод `set` возвращает объект настроек, поэтому вызовы можно объединять в цепочку, например `$settings->setApiId(5368212)->setApiHash('...')`
- Имена нечувствительны к регистру, и у каждой настройки есть также метод `get`, например `$settings->getApiId()`
- Настройку можно записывать и читать и как свойство, например `$settings->hideLog = true`

---

## API ID

- Тип: `Integer` <kbd style="color : red">обязательный</kbd>
- По умолчанию: `21724`

Если параметр не задан, по умолчанию используется api id официального клиента; сюда указывается API ID, полученный на https://my.telegram.org

?> Примечание: после первого запуска значение хранится в [сессии](ru/database.md), и в дальнейшем используется сохранённое

!> Если ваш клиент не [официальный](ru/configuration.md#Params), использовать **API ID** [официального](ru/configuration.md#Params) клиента опасно

## API HASH

- Тип: `String` <kbd style="color : red">обязательный</kbd>
- По умолчанию: `3e0cb5efcd52300aec5994fdfc5bdc16`

Если параметр не задан, по умолчанию используется api hash официального клиента; сюда указывается API HASH, полученный на https://my.telegram.org, он всегда состоит из `32` символов

!> Если ваш клиент не [официальный](ru/configuration.md#Params), использовать **API HASH** [официального](ru/configuration.md#Params) клиента опасно

## Device Model

- Тип: `String` <kbd>необязательный</kbd>
- По умолчанию: `$OperatingSystemName`

По умолчанию php_uname('s')

## System Version

- Тип: `String` <kbd>необязательный</kbd>
- По умолчанию: `$ReleaseName`

По умолчанию php_uname('r')

## App Version

- Тип: `String` <kbd>необязательный</kbd>
- По умолчанию: `0.26.8.1721-universal`

По умолчанию используется версия [официального](ru/configuration.md#Params) приложения

## System Lang Code

- Тип: `String` <kbd>необязательный</kbd>
- По умолчанию: `$Locale`

Если включено расширение intl, используется локаль системы, иначе значение по умолчанию 'en-US'

## Lang Pack

- Тип: `String` <kbd>необязательный</kbd>
- По умолчанию: `android`

!> **Чтобы пользоваться этой возможностью, у вас должен быть [официальный](ru/configuration.md#Params) клиент !**

## Lang Code

- Тип: `String` <kbd>необязательный</kbd>
- По умолчанию: `$Locale`

Если включено расширение intl, используется язык системы, иначе значение по умолчанию 'en'

## Hot Reload

- Тип: `Boolean` <kbd>необязательный</kbd>
- По умолчанию: `True`

Если параметр равен false, предыдущий процесс блокирует сессию и не даёт запустить её повторно

?> Примечание: говоря точнее, при false выполняется один процесс, ещё один ждёт в очереди, а последующие запуски отменяются; при true при каждом запуске скрипта предыдущий процесс отключается и завершается, а новый процесс запускается с новым скриптом и обновлённым кодом

- Для остановки предыдущего процесса нужно расширение `posix`, а для обработки сигналов (`Ctrl+C`, `SIGTERM`, `SIGHUP`) — расширение `pcntl`
- [Сессии](ru/database.md) `text` и сессии в памяти не блокируются вовсе
- Подробнее читайте в разделе [Запуск](ru/running.md#hot-reload)

## Flood Sleep Threshold

- Тип: `Integer` <kbd>необязательный</kbd>
- По умолчанию: `120`

Если возникает ошибка FLOOD и время ожидания меньше заданного значения, запрос будет отправлен повторно через X секунд; если же время flood wait больше заданного, вы получите ошибку

## Receive Updates

- Тип: `Boolean` <kbd>необязательный</kbd>
- По умолчанию: `True`

Если параметр равен false, клиент не запрашивает у Telegram пропущенные обновления (`updates.getDifference`), когда соединение восстанавливается после [переподключения](ru/connection.md)

?> Примечание: чтобы отправить один запрос, не подписывая его соединение на обновления, передайте этому запросу `receiveUpdates : false`, подробнее в разделе [Вызов методов](ru/invoking.md#disabling-updates)

## Max Connections

- Тип: `Integer` <kbd>необязательный</kbd>
- По умолчанию: `10`

Задаёт максимальное число соединений для медиа, от `1` до `100`

!> Увеличение числа соединений помогает только тогда, когда клиент одновременно отправляет или скачивает несколько файлов

## Min Connections

- Тип: `Integer` <kbd>необязательный</kbd>
- По умолчанию: `5`

!> Старайтесь не занижать его слишком сильно, иначе возможны проблемы со скоростью отправки и с отправкой медиа

Минимальное число соединений, необходимое для медиа-соединений, от `1` до значения [Max Connections](ru/configuration.md#max-connections)

## Media Workers

- Тип: `Integer` <kbd>необязательный</kbd>
- По умолчанию: `3`

!> Более высокие значения могут увеличить скорость скачивания, но также увеличат нагрузку на CPU, расход памяти и число одновременных сетевых соединений

Максимальное число групп запросов, одновременно ожидающих ответа при скачивании файла; в каждой группе столько запросов, сколько задано в [Parallel Downloads](ru/configuration.md#parallel-downloads)

## Parallel Downloads

- Тип: `Integer` <kbd>необязательный</kbd>
- По умолчанию: `8`

Число запросов, отправляемых одновременно при скачивании файла, от `1` до `100`

!> Увеличение этого значения не всегда увеличивает скорость скачивания и может вызвать проблемы

## Parallel Uploads

- Тип: `Integer` <kbd>необязательный</kbd>
- По умолчанию: `10`

Число запросов, отправляемых одновременно при отправке файла, от `1` до `100`

!> Увеличение этого значения может заметно повысить потребление ресурсов, но может и увеличить скорость отправки

## Auto Cache Peers

- Тип: `Boolean` <kbd>необязательный</kbd>
- По умолчанию: `False`

Если true, клиент при каждом запуске сначала кеширует все peer, чтобы при их поиске не было пробелов

?> Лично я рекомендую включать это для юзерботов

!> У ботов этот процесс может занять много времени из-за большого числа обновлений. Сначала убедитесь, что это вам подходит, и только потом включайте

## Auto Reconnect

- Тип: `Boolean` <kbd>необязательный</kbd>
- По умолчанию: `True`

Если true, клиент сам переподключается сразу после потери соединения и продолжает попытки, пока сеть не вернётся; если false, он переподключается только тогда, когда вы отправляете следующий запрос

?> В обоих случаях сессия остаётся той же, а запросы, ожидавшие ответа, отправляются снова после переподключения, подробнее в разделе [Соединение](ru/connection.md)

## IPv6

- Тип: `Boolean` <kbd>необязательный</kbd>
- По умолчанию: `False`

Если значение false, используются адреса Telegram версии IP 4 (ipv4), а если true — версии IP 6 (ipv6)

!> Примечание: позже изменить это нельзя ! То, что задано в первый раз, больше не меняется

## Takeout

- Тип: `...Mixed` <kbd>необязательный</kbd>
- По умолчанию: `False`

Можно передать всё, что принимает в качестве параметров метод [initTakeoutSession](https://tl.liveproto.dev/method/account.initTakeoutSession)

!> Примечание: чтобы включить его, можно передать и пустой массив, например `$settings->setTakeout(array())`

## Test Mode

- Тип: `Boolean` <kbd>необязательный</kbd>
- По умолчанию: `False`

Если параметр равен true, вы будете подключены к [тестовым серверам Telegram](ru/testservers.md)

## DC

- Тип: `Integer` <kbd>необязательный</kbd>
- По умолчанию: `0 | Random`

Укажите номер дата-центра, к которому хотите подключиться, от `1` до `5` (от `1` до `3` на [тестовых серверах](ru/testservers.md)), при `0` один из них выбирается случайно

?> Примечание: используется только при создании сессии, после входа Telegram сам переводит клиент в дата-центр аккаунта

## Protocol

- Тип: `ProtocolType` <kbd>необязательный</kbd>
- По умолчанию: `ProtocolType::FULL`

Задаёт [`protocol`](ru/enums.md#ProtocolType) tcp-соединения

?> Примечание: с `MTPROXY` протокол всегда `ProtocolType::OBFUSCATED`, что бы вы здесь ни указали

## Proxy

- Тип: `String | ...String` <kbd>необязательный</kbd>

`SOCKS5`, `SOCKS5H`, `HTTP` и `HTTPS`: нужно передать аргументы `type` и `address`, параметры `username` и `password` необязательны

`SOCKS4` и `SOCKS4A`: нужно передать аргументы `type` и `address`, параметр `user` необязателен

`MTPROXY`: нужно передать аргументы `type`, `address` и `secret`

!> Возможные значения параметра type: `SOCKS5`, `SOCKS5H`, `SOCKS4`, `SOCKS4A`, `HTTP`, `HTTPS`, `MTPROXY`

?> **TLS** включается добавлением буквы `s` в конец типа прокси, например (без учёта регистра): `SOCKS5s`, `SOCKS4s`, `HTTPs`

| Тип | Что делает |
|------------|------------|
| `socks5` | SOCKS5, `username` и `password` необязательны |
| `socks5h` | SOCKS5, при котором имена разрешает сам прокси |
| `socks4`, `socks4a` | SOCKS4 и SOCKS4a, `user` необязателен |
| `http` | HTTP `CONNECT`, `username` и `password` необязательны |
| `https` | HTTP `CONNECT` поверх TLS до прокси, то, что браузеры называют HTTPS-прокси |
| `socks5s`, `socks4s` | SOCKS поверх TLS до прокси |
| `mtproxy` | MTProxy с обычным секретом, секретом `dd` или `ee` (fake TLS), в hex или base64 |

```php
$settings->setProxy(type : 'socks4',address : '127.0.0.1:443',user : 'ProxyUser');

$settings->setProxy(url : 'socks5://<username>:<password>@127.0.0.1:443');

$settings->setProxy('socks5h://<username>:<password>@proxy.example.com:1080');

$settings->setProxy(type : 'mtproxy',url : 'https://t.me/proxy?server=127.0.0.1&port=443&secret=<secret>');

$settings->setProxy('tg://proxy?server=127.0.0.1&port=443&secret=<secret>');

$settings->setProxy(type : 'https',address : '127.0.0.1:443');

$settings->setProxy(type : 'https',address : 'proxy.example.com:8443',cafile : '/path/to/ca.pem');

$settings->setProxy(type : 'http',address : '127.0.0.1:80',username : 'ProxyUser',password : 'ProxyPassword');
```

- Одиночная строка читается как `url`, ссылка с `secret` — это `MTPROXY`
- Адрес — это только `ip:port`, без схемы и без имени пользователя и пароля; ip может быть IPv4, IPv6 вида `[2001:db8::1]:1080` или именем хоста
- Сертификат TLS-прокси проверяется; для частного центра сертификации передайте `cafile`, а чтобы пропустить проверку — `verify : false`, оба параметра используются только TLS-типами
- Неверный адрес приводит к исключению при чтении настроек, неверный тип завершается ошибкой в `connect()` с постоянной `NetworkError`, ещё до открытия какого-либо соединения

!> Прокси, отклонивший имя пользователя или пароль, — это постоянная ошибка, клиент не продолжает повторять попытки, подробнее в разделе [Соединение](ru/connection.md)

## Params

- Тип: `Object | JSONValue` <kbd>необязательный</kbd>
- По умолчанию: `Null`

Этот параметр используется только для официальных клиентов, он отправляется как `params` в [initConnection](https://tl.liveproto.dev/method/initConnection) и должен быть объектом [JSONValue](https://tl.liveproto.dev/type/JSONValue), как в коде выше

## Save Time

- Тип: `Integer | Float` <kbd>необязательный</kbd>
- По умолчанию: `3`

Значение задаётся в секундах, по истечении этого времени ваши данные сохраняются в базу данных, от `1` до `60`

?> Примечание: сессия также сохраняется сразу при отключении клиента

## Hide Log

- Тип: `Boolean` <kbd>необязательный</kbd>
- По умолчанию: `False`

Если значение true, логи больше не выводятся, файл лога по-прежнему пишется

## Max Size Log

- Тип: `Integer` <kbd>необязательный</kbd>
- По умолчанию: `10 * 1024 * 1024 | 10MB`

Параметр задаётся в байтах: когда размер файла лога достигает этого значения, файл автоматически удаляется; при `0` файл лога не пишется вовсе

## Path Log

- Тип: `String` <kbd>необязательный</kbd>
- По умолчанию: `Liveproto.log`

Можно задать путь к файлу, в который сохраняются логи

?> Примечание: лог подчиняется `error_reporting` в PHP, при `error_reporting(0)` ничего не выводится и ничего не записывается

## Настройки базы данных :id=database-settings

Они используются только теми [базами данных сессий](ru/database.md), которые работают на сервере

### Server

- Тип: `String` <kbd>необязательный</kbd>
- По умолчанию: `localhost`

IP сервера, на котором находится база данных, к нему можно добавить порт (например: `127.0.0.1:3307`)

### Username

- Тип: `String` <kbd style="color : red">обязательный</kbd>

Имя пользователя базы данных, необязательно для MongoDB и Redis

### Password

- Тип: `String` <kbd style="color : red">обязательный</kbd>

Пароль базы данных, необязателен для MongoDB и Redis

### Database

- Тип: `String` <kbd>необязательный</kbd>
- По умолчанию: `$Username`

Имя базы данных, по умолчанию берётся значение имени пользователя базы данных (для Redis это номер базы данных, а для SQLite — путь к файлу без `.db`)

---

## Переменные окружения :id=environment-variables

Настройка, которую вы не задали в коде, ищется в переменных окружения; имя переменной — это имя настройки без каких-либо разделителей, в нижнем или верхнем регистре

```bash
APIID=5368212 APIHASH=87fb8a7a6dc103f87e2e27a30868ce86 HIDELOG=true php bot.php
```

| Значение переменной | Что получает настройка |
|------------|------------|
| Число вроде `5368212` | Integer |
| `true` или `false` | Boolean |
| JSON вроде `{"type":"socks5","address":"127.0.0.1:1080"}` | Array |
| Всё остальное | String |

?> Примечание: сеть и память клиента настраиваются собственными переменными, читайте разделы [Тонкая настройка](ru/connection.md#tuning) и [Память](ru/running.md#memory)
