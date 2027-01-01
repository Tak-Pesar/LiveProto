# Объекты TL

> Всё, что вы отправляете в Telegram, и всё, что приходит в ответ, — это объекты [TL-схемы](https://tl.liveproto.dev); здесь объясняется, как их создавать и как читать

---

## Три вида имён :id=three-kinds-of-names

| Вид | Пример | Что это |
|------------|------------|------------|
| [Метод](https://tl.liveproto.dev/method) | `messages.sendMessage` | Запрос, который вы отправляете, читайте [Вызов методов](ru/invoking.md) |
| [Конструктор](https://tl.liveproto.dev/constructor) | `inputPeerUser` | Одна конкретная форма объекта |
| [Тип](https://tl.liveproto.dev/type) | `InputPeer` | Группа конструкторов: параметр типа `InputPeer` принимает любой из `inputPeerUser`, `inputPeerChat`, `inputPeerChannel` ... |

?> Примечание: на странице каждого метода в [справочнике TL](https://tl.liveproto.dev) показаны его параметры, тип каждого из них и тип результата

---

## Создание объекта :id=creating-an-object

> Вызовите имя конструктора на клиенте, передав параметры по именам

```php
$geo = $client->inputGeoPoint(lat : 35.6892,long : 51.3890);

$media = $client->inputMediaGeoPoint(geo_point : $geo);

$client->messages->sendMedia(peer : $client->get_input_peer('me'),media : $media,message : strval(null),random_id : random_int(PHP_INT_MIN,PHP_INT_MAX));
```

- Конструктор без пространства имён вызывается напрямую, например `$client->inputPeerSelf()`
- Конструкторы схемы секретных чатов находятся в пространстве имён `secret`, например `$client->secret->decryptedMessageMediaEmpty()`
- То же самое работает на обновлении внутри [обработчика](ru/handlers.md), например `$update->inputPeerSelf()`

| Тип в схеме | Значение в PHP |
|------------|------------|
| `int`, `long` | `int` |
| `double` | `float` |
| `string`, `bytes` | `string` |
| `Bool` | `bool` |
| `true` (флаг) | `true`, чтобы установить его, `null` или пропуск, чтобы не устанавливать |
| `Vector<X>` | `array` значений этого типа |
| Параметр с `flags.N?` | Необязательный, пропустите его или передайте `null` |
| Любой другой тип | Объект одного из его конструкторов |

!> Неверный тип или отсутствующий обязательный параметр обнаруживаются до отправки запроса, и ошибка сообщает, какой именно это параметр

---

## Чтение объекта :id=reading-an-object

> Поля читаются как свойства

```php
$me = $client->get_me();

var_dump($me->id,$me->first_name,$me->username);

var_dump($me->premium);

var_dump($me->getClass()); // user
```

- Необязательное поле, которое Telegram не прислал, равно `null`, а неустановленный флаг `true` равен `false`, поэтому ими можно пользоваться без `isset`
- `getClass()` возвращает имя конструктора, по нему вы понимаете, какая форма типа у вас в руках
- `Instance::is` выполняет эту проверку за вас, по одному или нескольким именам

```php
use Tak\Liveproto\Utils\Instance;

$chat = $client->get_peer('@LiveProto');

if(Instance::is($chat,'channel','channelForbidden')){
	echo 'It is a channel or a supergroup';
} elseif($chat->getClass() === 'chat'){
	echo 'It is a basic group';
}
```

| Метод | Возвращает |
|------------|------------|
| `getClass()` | Имя конструктора, например `messages.dialogsSlice` |
| `getType()` | Имя его типа, например `messages.Dialogs` |
| `toArray()` | Все поля в виде массива, с именем конструктора в ключе `_` |
| `json_encode($object)` | Тот же массив в виде JSON |
| `strval($object)` или `echo $object` | Читаемое дерево полей, удобно для отладки |
| `getClient()` | Клиент, от которого получен объект |

```php
$config = $client->help->getConfig();

echo json_encode($config->toArray(),JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
```

?> Примечание: поле типа `bytes` — это бинарная строка, поэтому оно может не быть корректным текстом для JSON

---

## Результаты, которые не являются объектами :id=results-that-are-not-objects

- Метод, результат которого `Bool`, возвращает `bool` PHP
- Метод, результат которого `Vector`, возвращает `array`
- Все остальные методы возвращают объект

```php
$exists = $client->account->checkUsername(username : 'LiveProto');

var_dump($exists); // bool

$users = $client->users->getUsers(id : array($client->inputUserSelf()));

var_dump(count($users)); // int(1)
```

---

## Обновления :id=updates

> Многие методы, например отправка сообщения, возвращают объект [Updates](https://tl.liveproto.dev/type/Updates); это то же самое, что получают ваши [обработчики](ru/handlers.md), а новое сообщение находится внутри его `updates`

```php
$result = $client->send_content('me','Hello');

foreach($result->updates ?? array() as $update){
	if(Instance::is($update,'updateNewMessage','updateNewChannelMessage')){
		var_dump($update->message->id);
	}
}
```

?> Примечание: на простое текстовое сообщение Telegram может ответить краткой формой `updateShortSentMessage`, тогда id находится прямо в `$result->id`

---

## Слой :id=layer

> Библиотека собрана на одном слое схемы, и вы можете узнать, на каком именно

```php
var_dump($client->layer());

var_dump($client->layer(secret : true));
```

- Схема обновляется вместе с новыми версиями библиотеки, поэтому, чтобы получить новые методы Telegram, обновите библиотеку
- Схема компилируется один раз при установке библиотеки с помощью [Bootstrapper](https://github.com/TakNone/Bootstrapper), во время работы вашего скрипта ничего не разбирается
