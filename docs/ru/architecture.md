# Архитектура

> Здесь объясняется, как устроена библиотека, какая часть за что отвечает и какой путь в коде проходят запрос и обновление, прочитайте эту страницу, прежде чем менять исходный код библиотеки

---

## Пакеты :id=packages

> LiveProto работает не один: код, который вы запускаете, состоит из четырёх пакетов, и у каждого свой репозиторий

| Пакет | Что он даёт |
|------------|------------|
| [taknone/liveproto](https://github.com/TakNone/LiveProto) | Клиент, сеть, шифрование, сессия, обновления, фильтры и методы библиотеки, это репозиторий, который вы сейчас читаете |
| [taknone/bootstrapper](https://github.com/TakNone/Bootstrapper) | Файлы TL-схемы (`api.tl`, `mtproto.tl`, `secret.tl`), компилятор, который превращает их в `schema.bin`, и классы, которые его читают, например `Tak\Liveproto\Tl\Schema` и `Tak\Liveproto\Tl\TLObject` |
| [taknone/asyncio](https://github.com/TakNone/Asyncio) | Цикл событий (Revolt или Swoole), сокеты, файлы, соединения с базами данных и вспомогательные функции вроде `async`, `delay` и `retry` |
| `taknone/attributes` | `Tak\Attributes\AttributesEngine` и `Tak\Attributes\ValidatorInterface`, они запускают валидаторы вроде `#[Type('Message')]` на аргументах методов |

- Bootstrapper использует то же пространство имён `Tak\Liveproto\`, поэтому класса вроде `Tak\Liveproto\Tl\Schema` нет в папке `src` этого репозитория
- Схема и [слой](ru/objects.md#layer) меняются в Bootstrapper, а не здесь
- [phpseclib](https://github.com/phpseclib/phpseclib) это единственная другая зависимость Composer, она указана в `composer.json`

---

## Папки :id=folders

> Вся библиотека находится в папке `src`, пространство имён каждой папки: `Tak\Liveproto\<Folder>`

| Папка | Что внутри |
|------------|------------|
| `src/Network` | `Client`, соединение (`TcpClient`, `TcpTransport`), обмен ключами (`Handshake`, `PlainSender`), зашифрованные сообщения (`Sender`) и прокси поверх TLS (`TlsHandshake`, `TlsSocket`) |
| `src/Network/Protocols` | По одному классу на каждый транспорт: `TcpFull`, `TcpAbridged`, `TcpIntermediate`, `TcpPaddedIntermediate`, `TcpObfuscated` и `Http` |
| `src/Tl` | `Caller`, который превращает ваши вызовы в запросы, `MTRequest`, то есть один запрос в канале, и `Pagination` |
| `src/Tl/Methods` | [Методы библиотеки](ru/methods.md) клиента, по одному трейту на каждую группу |
| `src/Handlers` | `Updates`, который упорядочивает обновления и вызывает ваши обработчики, и `Events`, то есть объект, который получает ваш обработчик |
| `src/Filters` | Атрибут `Filter`, события, фильтры-атрибуты, фильтры-интерфейсы и `Middleware` |
| `src/Database` | `Session`, `Content`, `CachedPeers` и драйверы (`MySQL`, `PostgreSQL`, `MongoDB`, `Redis`, `SQLite`) |
| `src/Crypto` | `Aes`, `AuthKey`, `Rsa`, `Factorizator`, `Obfuscation`, `Password` и `Rle` |
| `src/Ipc` | `SessionLocker` и `SignalHandler`, блокировка сессии и сигналы |
| `src/Errors` | `RpcError`, `NetworkError`, `TransportError`, `Security` и `errors.json` |
| `src/Enums` | [Перечисления](ru/enums.md) |
| `src/Utils` | `Settings`, `Logging`, `Binary`, `Instance`, `Helper`, `Tools`, `StringTools`, `Memory` и `TlsHello` |
| `src/Attributes` | Валидатор `Type` |

- `src/loader.php` загружается через Composer, он проверяет версию PHP и расширения и объявляет псевдонимы `Tak\Liveproto\API` (`Network\Client`), `Tak\Liveproto\Handler` (`Filters\Filter`) и `Tak\Liveproto\Errors` (`Errors\RpcError`)
- `src/login.php` это страница входа в [браузере](ru/running.md#in-the-browser), она работает, только когда её подключает `$client->start()`

---

## Клиент :id=client

> `Tak\Liveproto\Network\Client` это единственный класс, который вы создаёте сами, он наследует `Tak\Liveproto\Tl\Caller`, и вот что он создаёт в конструкторе

| Объект | Класс | Задача |
|------------|------------|------------|
| Лог | `Utils\Logging` | Читает настройки лога |
| Блокировка | `Ipc\SignalHandler` или `Ipc\SessionLocker` | Следит, чтобы с сессией работал один процесс, выбирается настройкой [Hot Reload](ru/configuration.md#hot-reload), для сессий `text` и сессий в памяти не создаётся |
| Сессия | `Database\Session` | Загружает и сохраняет данные сессии через выбранный [драйвер](ru/database.md) |
| Обработчик | `Handlers\Updates` | Хранит ваши обработчики и состояние обновлений |

> А вот что делает `$client->start()`, в таком порядке

1. Берёт блокировку сессии
2. Подключается: `connect()` открывает транспорт, создаёт новый ключ авторизации (auth key) через `Handshake`, если у сессии его нет, создаёт `Sender` и отправляет `initConnection` внутри `invokeWithLayer` вместе с `help.getConfig`
3. Выполняет вход, если сессия не авторизована: в CLI через вопросы в терминале, в браузере через страницу входа
4. Регистрирует функции и классы с атрибутом `#[Filter]`
5. Открывает takeout-сессию, если задана настройка [Takeout](ru/configuration.md#takeout)
6. Загружает состояние обновлений
7. Заполняет кеш peer-ов, если включён [Auto Cache Peers](ru/configuration.md#auto-cache-peers)
8. Запускает цикл событий до остановки клиента, если только вы не вызвали `start(false)`

?> Примечание: сам по себе `connect()` выполняет только шаг `2`, поэтому у скрипта, который использует `connect` и `disconnect`, нет ни блокировки, ни вопросов для входа, ни зарегистрированных обработчиков

---

## Запрос :id=request

> Это путь вызова вроде `$client->messages->sendMessage(...)` от вашего кода до Telegram и обратно

```mermaid
flowchart LR
	A[Caller] --> B[MTRequest]
	B --> C[Sender]
	C --> D[TcpTransport]
	D --> E((Telegram))
```

| Шаг | Где | Что происходит |
|------------|------------|------------|
| 1 | `Tl\Caller` | `messages` не является настоящим свойством, `__get` возвращает объект `Properties`, который запоминает пространство имён |
| 2 | `Properties::__call` | Имя ищется в схеме через `Schema::method`, а [дополнительные параметры](ru/invoking.md#additional-parameters) библиотеки извлекаются из аргументов |
| 3 | `Properties::__call` | Если вы об этом попросили, запрос оборачивается в `invokeWithTakeout`, `invokeWithoutUpdates`, `invokeAfterMsg` или `invokeWithBusinessConnection` |
| 4 | `Tl\MTRequest` | Запрос получает бинарное представление и future для своего ответа |
| 5 | `Network\Sender` | Запрос получает message id и sequence number, шифруется ключом авторизации и ставится в очередь, затем записывается в транспорт |
| 6 | `Network\TcpTransport` | Класс [протокола](ru/configuration.md#protocol) оформляет пакет через `encode`, а `TcpClient` записывает его в сокет |
| 7 | `Network\Sender` | Цикл приёма читает пакет, `decode` протокола снимает обрамление, пакет расшифровывается, и `rpc_result` завершает future запроса |
| 8 | `Properties::__call` | Ответ возвращается вам, либо выбрасывается `RpcError` |

- Если имя не является методом схемы, через `Schema::constructor` создаётся конструктор с таким именем, так работает `$client->inputPeerSelf()`
- Если это и не конструктор, вызывается метод клиента с таким именем, а после этого вы получаете `Call to undefined function name()`
- `FLOOD_WAIT` не длиннее [Flood Sleep Threshold](ru/configuration.md#flood-sleep-threshold), ошибка с кодом `500` и `Timeout` повторяются внутри шага `8`, вы их не видите
- Методы библиотеки вроде `$client->send_content(...)` это обычные методы PHP в трейтах из `src/Tl/Methods`, они вызывают raw-методы тем же способом
- Что делает `Sender`, когда соединение обрывается, описано в разделе [Соединение](ru/connection.md)

---

## Обновление :id=update

> Telegram отправляет обновления по тому же соединению, вот как одно из них доходит до вашего обработчика

```mermaid
flowchart LR
	A((Telegram)) --> B[Sender]
	B --> C[Updates]
	C --> D[Filters]
	D --> E[Handler]
```

| Шаг | Где | Что происходит |
|------------|------------|------------|
| 1 | `Network\Sender` | Сообщение, которое не является ответом на запрос, передаётся в `Updates::processUpdate` |
| 2 | `Handlers\Updates` | Контейнер раскрывается (`updates`, `updatesCombined`, `updateShort` ...), и access hash пользователей и чатов сохраняются |
| 3 | `Updates::applyUpdate` | `seq`, `qts` и `pts` сравниваются с сохранённым состоянием, повторное обновление пропускается, а пропущенное запускает восстановление через `updates.getDifference` или `updates.getChannelDifference` |
| 4 | `Updates::broadcastUpdate` | Для каждого обработчика сначала проверяются [интерфейсы](ru/handlers.md#update-filter-interfaces) его параметров, затем его [атрибуты](ru/handlers.md#update-filter-attributes) |
| 5 | `Filters\Events` | Событие вроде `NewMessage` копирует обновление в объект `Handlers\Events` и добавляет к нему [привязанные методы](ru/bound.md) |
| 6 | `Filters\Middleware` | [Middleware](ru/handlers.md#middlewares) обработчика могут изменить аргументы или остановить вызов |
| 7 | Ваш обработчик | Вызывается через `async`, поэтому медленный обработчик не блокирует следующее обновление |

- Каждый обработчик получает собственную копию обновления
- Исключение внутри обработчика перехватывается и записывается через `error_log`, клиент продолжает работать
- Строки `Update Accepted`, `Update Skipped` и `Update Missed` в [логе](ru/running.md#logs) появляются на шаге `3`

---

## Сессия :id=session

> `Database\Session` владеет всем, что должно пережить перезапуск: ключом авторизации, дата-центром, состоянием обновлений и кешем peer-ов

| Класс | Задача |
|------------|------------|
| `Database\Session` | Выбирает драйвер по аргументу `storageDriver` клиента, загружает данные и сохраняет то, что изменилось |
| `Database\Content` | Данные сессии в памяти, остальная библиотека читает и пишет их как массив или объект |
| `Database\CachedPeers` | Кеш пользователей, чатов и каналов |
| `Database\AbstractDB` и `Database\AbstractPeers` | Два интерфейса, которые реализует каждый драйвер базы данных |

- Адреса дата-центров Telegram, для основных серверов и для [тестовых серверов](ru/testservers.md), записаны в `Database\Session`
- Драйверы используют соединения Asyncio, поэтому никакое расширение PHP для баз данных не нужно

?> Примечание: чтобы добавить или изменить что-то в одной из этих частей, переходите к разделу [Разработка](ru/development.md)
