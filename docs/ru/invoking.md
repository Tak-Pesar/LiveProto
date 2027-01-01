# Вызов методов

?> Примечание: здесь объясняется, как именно использовать «сырые» [функции](https://tl.liveproto.dev/method) и напрямую обмениваться запросами между вашим клиентом и серверами Telegram

- Доступен каждый метод Telegram API, их список с параметрами находится в [справочнике TL](https://tl.liveproto.dev/method)
- Метод вроде `messages.sendMessage` вызывается как `$client->messages->sendMessage(...)`, а метод без пространства имён, например `invokeWithLayer`, вызывается напрямую как `$client->invokeWithLayer(...)`
- Параметры передаются по именам, точно так, как они записаны в схеме; необязательные можно пропустить, а флаг `true` передаётся как `true`
- Результат — это [объект TL](ru/objects.md), а ошибка Telegram выбрасывается как [RpcError](ru/errors.md)

---

## Объектно-ориентированная цепочка вызовов :id=object-oriented-method-chaining

```php
$peer = $client->get_input_peer('@LiveProtoChat');

$text = 'Hello <tg-emoji emoji-id = "5233599134019100925">👋</tg-emoji> | <a href = "https://t.me/LiveProto">LiveProto</a>';

list($message,$entities) = $client->html($text);

var_dump($client->messages->sendMessage(peer : $peer,message : $message,random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),entities : $entities));
```

---

```php
$peer = $client->get_input_peer('@LiveProtoChat');

$text = 'Hello [👋](tg://emoji?id=5233599134019100925) | [LiveProto](https://t.me/LiveProto)';

list($message,$entities) = $client->markdown($text);

$namespace = ($client->messages);

var_dump($namespace->sendMessage(peer : $peer,message : $message,random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),entities : $entities));
```

---

## Динамический вызов метода :id=dynamic-method-invocation

```php
$peer = $client->get_input_peer('@LiveProtoChat');

$text = '<u>Hello 👋</u> | <b>LiveProto</b>';

list($message,$entities) = $client->html($text);

var_dump($client('messages.sendMessage',['peer'=>$peer,'message'=>$message,'random_id'=>random_int(PHP_INT_MIN,PHP_INT_MAX),'entities'=>$entities]));
```

---

```php
$peer = $client->get_input_peer('@LiveProtoChat');

$text = '__Hello 👋__ | **LiveProto**';

list($message,$entities) = $client->markdown($text);

var_dump($client('messages/sendMessage',array('peer'=>$peer,'message'=>$message,'random_id'=>random_int(PHP_INT_MIN,PHP_INT_MAX),'entities'=>$entities)));
```

---

## Несколько запросов :id=multiple-requests

```php
$peers = ['@LiveProtoChat','@LiveProtoBot'];

$text = 'I am running the <a href = "https://t.me/LiveProto">LiveProto 🌱</a> library';

list($message,$entities) = $client->html($text);

$requests = array();

foreach($peers as $peer){
	$requests []= ['peer'=>$client->get_input_peer($peer),'message'=>$message,'random_id'=>random_int(PHP_INT_MIN,PHP_INT_MAX),'entities'=>$entities];
}

var_dump($client->messages->sendMessageMultiple(...$requests,responses : true,cooldown : 0.05));

$namespace = ($client->messages);

var_dump($namespace->sendMessageMultiple(['peer'=>$client->get_input_peer($peers[false]),'message'=>$message,'random_id'=>random_int(PHP_INT_MIN,PHP_INT_MAX),'entities'=>$entities],['peer'=>$client->get_input_peer($peers[true]),'message'=>$message,'random_id'=>random_int(PHP_INT_MIN,PHP_INT_MAX),'entities'=>$entities],responses : true));
```

---

```php
$peers = ['@LiveProtoChat','@LiveProtoBot'];

$text = 'I am running the [LiveProto 🌱](https://t.me/LiveProto) library';

list($message,$entities) = $client->markdown($text);

$requests = array();

foreach($peers as $peer){
	$requests []= ['peer'=>$client->get_input_peer($peer),'message'=>$message,'random_id'=>random_int(PHP_INT_MIN,PHP_INT_MAX),'entities'=>$entities];
}

var_dump($client('messages.sendMessageMultiple',[...$requests,'responses'=>true]));

var_dump($client('messages/sendMessageMultiple',[array('peer'=>$client->get_input_peer($peers[false]),'message'=>$message,'random_id'=>random_int(PHP_INT_MIN,PHP_INT_MAX),'entities'=>$entities),array('peer'=>$client->get_input_peer($peers[true]),'message'=>$message,'random_id'=>random_int(PHP_INT_MIN,PHP_INT_MAX),'entities'=>$entities),'responses'=>true]));
```

### Дополнительные параметры :id=additional-parameters

> В запросах можно использовать и другие параметры, которые обрабатывает библиотека и которые дают вам ряд возможностей

| Параметр | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `raw` | `Boolean` | `false` | Возвращает метод, не выполняя его; используется как параметр некоторых методов (например [`query:!X`](https://core.telegram.org/api/invoking)) |
| `response` | `Boolean` | `true` | Если false, результат запроса вам не нужен и вы не ждёте, пока Telegram сообщит ответ |
| `timeout` | `Integer` | `0` | Ноль отключает его, иначе это максимальное время (в секундах), в течение которого вы готовы ждать результат запроса |
| `floodwaitlimit` | `Integer` | `0` | Ноль отключает его, иначе это максимальное время, которое вы готовы ждать перед повторной отправкой запроса при ошибке flood wait |
| `messageid` | `Integer` | `Null` | Если null, библиотека сама создаёт message id запроса, иначе запрос отправляется с этим message id |
| `extra` | `mixed` | `Null` | Если null, отключено; иначе к ответу на конкретный запрос можно добавить дополнительные данные, они возвращаются в свойстве `extra` результата |

```php
$config = $client->help->getConfig(timeout : 10,extra : 'my config');

var_dump($config->extra);
```

!> Эти параметры должны иметь в точности тип из таблицы: `timeout` со значением `2.5` или `'10'` игнорируется, и используется значение по умолчанию

?> Примечание: если время flood wait превышает заданный максимум, запрос не отправляется повторно, вы получаете ошибку flood wait и должны обработать её сами; кроме того, из параметра `floodwaitlimit` и параметра [`floodSleepThreshold`](ru/configuration.md#flood-sleep-threshold) берётся большее значение

- Запрос, завершившийся внутренней ошибкой Telegram (код `500`), отправляется снова автоматически
- Когда `timeout` запроса истекает, выбрасывается `Tak\Asyncio\Errors\CancelledError`, и запрос повторно не отправляется
- Любая другая ошибка выбрасывается как [RpcError](ru/errors.md#handling-errors)

### Параметры нескольких запросов :id=parameters-of-multiple-requests

> Имя метода, оканчивающееся на `Multiple`, отправляет несколько запросов сразу: каждый аргумент — это массив параметров одного запроса, а результат — массив результатов в том же порядке

| Параметр | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `responses` | `Boolean` | `false` | Если false, запросы отправляются без ожидания их результатов |
| `queued` | `Boolean` | `false` | Если true, Telegram выполняет запросы один за другим в заданном вами порядке, читайте [Последовательные запросы](ru/invoking.md#sequential-requests) |
| `cooldown` | `Float` | `0` | Сколько секунд ждать между отправкой двух запросов |

---

#### Telegram Business

[invokeWithBusinessConnection](https://tl.liveproto.dev/method/invokeWithBusinessConnection) вызывает метод через подключение бота Telegram Business

```php
var_dump($client->messages->sendMessage(peer : $peer,message : 'A message is sent via Telegram Business Bot',random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),businessConnectionId : 'Abcd...'));
```

#### Отключение обновлений :id=disabling-updates

[invokeWithoutUpdates](https://tl.liveproto.dev/method/invokeWithoutUpdates) позволяет выполнить запрос, не подписывая используемое соединение на обновления (для файловых запросов это включено по умолчанию)

```php
$temp = $client->getTemp(dc_id : 2,expires_in : 24 * 60 * 60);

var_dump($temp->messages->sendMessage(peer : $peer,message : 'We will not track updates in this hypothetical connection',random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),receiveUpdates : false));
```

?> Примечание: это не то же самое, что настройка [Receive Updates](ru/configuration.md#receive-updates), оборачивается только этот один запрос

#### Последовательные запросы :id=sequential-requests

По умолчанию сервер обрабатывает параллельные запросы в произвольном порядке. Существуют два вспомогательных метода для случаев, когда клиенту нужно, чтобы определённые запросы были обработаны в определённом порядке, и он намерен отправить новый запрос до завершения предыдущего
Эти методы позволяют снизить задержку вызовов, требующих строгого порядка, поскольку клиенту не нужно ждать результата предыдущего вызова перед отправкой следующего в очереди, и он может отправить их все вместе

```php
$texts = ['1) First message','2) Second message','3) Third message'];

$inputPeer = $client->get_input_peer('@LiveProtoChat');

$requests = array(['peer'=>$inputPeer,'message'=>'🏁 Start sending messages','random_id'=>random_int(PHP_INT_MIN,PHP_INT_MAX)]);

foreach($texts as $message){
	$requests []= ['peer'=>$inputPeer,'message'=>$message,'random_id'=>random_int(PHP_INT_MIN,PHP_INT_MAX)];
}

var_dump($client->messages->sendMessageMultiple(...$requests,responses : true,queued : true));
```

#### Takeout API

Передайте подходящие флаги, чтобы разрешить использование соответствующих методов, как [» описано здесь](ru/configuration.md#Takeout); сессия takeout создаётся в `$client->start()`, когда настройка takeout является массивом, после чего передавайте `takeout : true` тем запросам, которые должны её использовать

```php
$telegram = $client->get_input_peer('+42777');

$messages = $client->messages->getHistory(
	peer : $telegram,
	offset_id : 0,
	offset_date : 0,
	add_offset : 0,
	limit : 200,
	max_id : 0, // This parameter works if the value is positive //
	min_id : 0, // This parameter works if the value is positive //
	hash : 0,
	takeout : true
);

var_dump($messages);
```

---

## Конструкторы :id=constructors

> Объекты, которые метод принимает в качестве параметра, создаются так же — по имени [конструктора](https://tl.liveproto.dev/constructor)

```php
$user = $client->inputPeerUser(user_id : 777000,access_hash : 0);

$media = $client->inputMediaDice(emoticon : '🎲');

var_dump($client->messages->sendMedia(peer : $client->get_input_peer('me'),media : $media,message : strval(null),random_id : random_int(PHP_INT_MIN,PHP_INT_MAX)));
```

?> Примечание: подробнее о том, что можно делать с этими объектами, читайте в разделе [Объекты TL](ru/objects.md)
