# Класс Client

> Класс `Tak\Liveproto\Network\Client` это объект, с которым вы работаете, он хранит сессию, соединение и обработчики, и на нём вызывается каждый [raw-метод](ru/invoking.md) и [метод библиотеки](ru/methods.md)

```php
use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();

$client = new Client('session','sqlite',$settings);
```

?> Примечание: `Tak\Liveproto\API` это более короткое имя того же класса, поэтому `new \Tak\Liveproto\API('session','sqlite',$settings)` тоже работает

---

## Методы

- `__construct` => <kbd>void</kbd> : Инициализирует клиент Telegram

  - <kbd>string | null $resourceName</kbd> , идентификатор сохранённой сессии (или `null` для новой сессии, которая не будет сохранена)
  - <kbd>string | null $storageDriver</kbd> , режим работы (например, `"mysql"`, `"postgresql"`, `"mongodb"`, `"redis"`, `"sqlite"`, `"string"`, `"text"`) или `null`
  - <kbd>Settings $settings</kbd> , экземпляр настроек конфигурации

- `connect` => <kbd>void</kbd> : Устанавливает TCP-соединение с текущим дата-центром, создаёт ключ авторизации, если у сессии его ещё нет, и инициализирует соединение

  - <kbd>bool $reconnect = false</kbd> , принудительно переподключаться, если соединение уже установлено
  - <kbd>bool $reset = false</kbd> , создавать ли новый ключ авторизации при переподключении
  - <kbd>bool $origin = true</kbd> , является ли соединение основным, оно инициализируется и поддерживается пингами

- `init` => <kbd>void</kbd> : Отправляет `initConnection` с вашими настройками и сохраняет конфигурацию Telegram в `$client->config`, `connect` вызывает его сам

- `setDC` => <kbd>void</kbd> : Задаёт IP, порт и идентификатор дата-центра, вызывайте его до `connect`

  - <kbd>string $ip</kbd> , IPv4- или IPv6-адрес дата-центра
  - <kbd>int $port</kbd> , номер TCP-порта
  - <kbd>int $id</kbd> , числовой идентификатор дата-центра

- `changeDC` => <kbd>void</kbd> : Немедленно переносит основное соединение в другой дата-центр

  - <kbd>int $dc_id</kbd> , ID целевого дата-центра

- `switchDC` => <kbd>self</kbd> : Возвращает другой клиент, подключённый к дата-центру с тем же аккаунтом, основное соединение не меняется

  - <kbd>? int $dc_id = null</kbd> , ID целевого дата-центра (если не указан, дата-центры перебираются по кругу)
  - <kbd>bool $cdn = false</kbd> , предпочитать ли CDN-эндпоинт
  - <kbd>bool $media = false</kbd> , предназначено ли соединение для media
  - <kbd>bool $tcpo = false</kbd> , предназначено ли оно для соединения с поддержкой [обфускации транспорта](ru/enums.md#ProtocolType)
  - <kbd>bool $next = false</kbd> , переходить ли к «следующему» дата-центру в списке
  - <kbd>bool $renew = false</kbd> , создавать ли новое сокет-соединение
  - <kbd>int $expires_in = 0</kbd> , время (в секундах) для временной авторизации

- `getTemp` => <kbd>self</kbd> : Возвращает клиент с временным ключом авторизации, привязанным к постоянному

  - <kbd>int $dc_id</kbd> , ID целевого дата-центра
  - <kbd>int $expires_in</kbd> , TTL (в секундах) настроек временной авторизации

- `cleanAuthorizations` => <kbd>void</kbd> : Удаляет соединения, срок действия которых истёк

- `getAuthorizations` => <kbd>array</kbd> : Возвращает соединения, которые клиент открыл к дата-центрам

  - <kbd>mixed ...$filters</kbd> , необязательные фильтры для ограничения результата, например `id : 2` или `ip_address : '149.154.167.51'`

- `isAuthorized` => <kbd>bool</kbd> : Возвращает, авторизован ли клиент в данный момент (`Authentication::LOGIN`)

- `getStep` => <kbd>Authentication</kbd> : Возвращает enum текущего [шага авторизации](ru/enums.md#Authentication)

- `layer` => <kbd>int</kbd> : Возвращает номер слоя схемы API

  - <kbd>bool $secret = false</kbd> , возвращать ли слой «секретных чатов»

- `registerFilteredFunctions` => <kbd>void</kbd> : Добавляет каждую функцию вашего скрипта с атрибутом `#[Filter]` как [обработчик](ru/handlers.md), `start` вызывает его сам

- `registerFilteredClasses` => <kbd>void</kbd> : Создаёт объект каждого класса вашего скрипта с атрибутом `#[Filter]` и добавляет его как [обработчик](ru/handlers.md), `start` вызывает его сам

- `addHandler` => <kbd>object</kbd> : Добавляет колбэк-обработчик обновлений, возвращаемый объект позволяет добавить [middleware](ru/handlers.md#inline-fluent-builder-функциональный-стиль)

  - <kbd>object | callable $callback</kbd> , обработчик, который вызывается для входящих обновлений
  - <kbd>? string $unique = null</kbd> , необязательный ключ для идентификации этого обработчика
  - <kbd>Filter ...$filters</kbd> , фильтры обновлений, которые нужно применить

- `removeHandler` => <kbd>void</kbd> : Удаляет ранее добавленный обработчик

  - <kbd>object | callable $callback</kbd> , обработчик, который нужно удалить
  - <kbd>? string $unique = null</kbd> , уникальный ключ (если он был указан)

- `fetchUpdate` => <kbd>object</kbd> : Ждёт одно raw-обновление, у возвращаемого объекта есть `await()`, который возвращает обновление, и `cancel()`, который прекращает ожидание

  - <kbd>array $updates</kbd> , имена обновлений, которых вы ждёте, например `['updateNewMessage','updateNewChannelMessage']`
  - <kbd>? callable $callback = null</kbd> , колбэк для принятия или отклонения обновлений, обновление принимается, когда он возвращает `true`
  - <kbd>float $timeout = 0</kbd> , сколько секунд ждать обновления (0 = ждём, пока обновление не будет получено), по истечении времени `await()` выбрасывает исключение

- `start` => <kbd>void</kbd> : Подключается, при необходимости выполняет [авторизацию](ru/authorization.md), регистрирует обработчики и начинает получать обновления

  - <kbd>bool $run_until_disconnected = true</kbd> , запускать ли цикл событий здесь до остановки клиента, при `false` метод возвращает управление и ваш код продолжает работу

- `stop` => <kbd>void</kbd> : Завершает takeout-сессию, если она есть, отключается и снимает блокировку сессии

- `disconnect` => <kbd>void</kbd> : Корректно закрывает TCP-соединение и сохраняет сессию

---

## Свойства

| Свойство | Тип | Описание |
|------------|------------|------------|
| `$client->settings` | `Settings` | [Настройки](ru/configuration.md), которые вы передали клиенту |
| `$client->connected` | `bool` | Подключён ли клиент сейчас |
| `$client->config` | `object` | [config](https://tl.liveproto.dev/constructor/config) Telegram, доступен после `connect` |
| `$client->dcOptions` | `array` | Соединения, которые открыл клиент |
| `$client->takeoutid` | `int` | Идентификатор сессии [takeout](ru/configuration.md#takeout) или `0` |
