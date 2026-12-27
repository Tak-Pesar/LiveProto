# TL Objects

> Everything that you send to Telegram and everything that comes back is an object of the [TL schema](https://tl.liveproto.dev) , here we explain how to create them and how to read them

---

## Three kinds of names

| Kind | Example | What it is |
|------------|------------|------------|
| [Method](https://tl.liveproto.dev/#/method) | `messages.sendMessage` | A request that you send , read [Invoking](en/invoking.md) |
| [Constructor](https://tl.liveproto.dev/#/constructor) | `inputPeerUser` | One exact shape of an object |
| [Type](https://tl.liveproto.dev/#/type) | `InputPeer` | A group of constructors , a parameter of the type `InputPeer` accepts any of `inputPeerUser` , `inputPeerChat` , `inputPeerChannel` ... |

?> Note, The page of each method in the [TL reference](https://tl.liveproto.dev) shows its parameters , the type of each one and the type of its result

---

## Creating an object

> Call the name of the constructor on the client , with its parameters by name

```php
$geo = $client->inputGeoPoint(lat : 35.6892,long : 51.3890);

$media = $client->inputMediaGeoPoint(geo_point : $geo);

$client->messages->sendMedia(peer : $client->get_input_peer('me'),media : $media,message : strval(null),random_id : random_int(PHP_INT_MIN,PHP_INT_MAX));
```

- A constructor without a namespace is called directly , like `$client->inputPeerSelf()`
- A constructor of the secret chats schema is in the `secret` namespace , like `$client->secret->decryptedMessageMediaEmpty()`
- The same works on an update inside a [handler](en/handlers.md) , like `$update->inputPeerSelf()`

| Type in the schema | Value in PHP |
|------------|------------|
| `int` , `long` | `int` |
| `double` | `float` |
| `string` , `bytes` | `string` |
| `Bool` | `bool` |
| `true` ( a flag ) | `true` to set it , `null` or leaving it out to not set it |
| `Vector<X>` | An `array` of that type |
| A parameter with `flags.N?` | Optional , leave it out or pass `null` |
| Any other type | An object of one of its constructors |

!> A wrong type or a missing required parameter is found before the request is sent and an error tells you which parameter it was

---

## Reading an object

> The fields are read as properties

```php
$me = $client->get_me();

var_dump($me->id,$me->first_name,$me->username);

var_dump($me->premium);

var_dump($me->getClass()); // user
```

- An optional field that Telegram did not send is `null` , and a `true` flag that is not set is `false` , so you can use them without `isset`
- `getClass()` returns the name of the constructor , it is how you know which shape of a type you have
- `Instance::is` checks it for you , with one or more names

```php
use Tak\Liveproto\Utils\Instance;

$chat = $client->get_peer('@LiveProto');

if(Instance::is($chat,'channel','channelForbidden')){
	echo 'It is a channel or a supergroup';
} elseif($chat->getClass() === 'chat'){
	echo 'It is a basic group';
}
```

| Method | Returns |
|------------|------------|
| `getClass()` | The name of the constructor , like `messages.dialogsSlice` |
| `getType()` | The name of its type , like `messages.Dialogs` |
| `toArray()` | All the fields as an array , with the name of the constructor in the `_` key |
| `json_encode($object)` | The same array as a JSON |
| `strval($object)` or `echo $object` | A readable tree of the fields , useful for debugging |
| `getClient()` | The client that the object came from |

```php
$config = $client->help->getConfig();

echo json_encode($config->toArray(),JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
```

?> Note, A field of the `bytes` type is a binary string , so it may not be a valid text for a JSON

---

## Results that are not objects

- A method whose result is `Bool` returns a PHP `bool`
- A method whose result is a `Vector` returns an `array`
- Every other method returns an object

```php
$exists = $client->account->checkUsername(username : 'LiveProto');

var_dump($exists); // bool

$users = $client->users->getUsers(id : array($client->inputUserSelf()));

var_dump(count($users)); // int(1)
```

---

## Updates

> Many methods , like sending a message , return an [Updates](https://tl.liveproto.dev/#/type/Updates) object , it is the same thing that your [handlers](en/handlers.md) receive , and the new message is inside its `updates`

```php
$result = $client->send_content('me','Hello');

foreach($result->updates ?? array() as $update){
	if(Instance::is($update,'updateNewMessage','updateNewChannelMessage')){
		var_dump($update->message->id);
	}
}
```

?> Note, For a simple text message Telegram can answer with the short form `updateShortSentMessage` , then the id is directly in `$result->id`

---

## Layer

> The library is built on one layer of the schema and you can ask which one

```php
var_dump($client->layer());

var_dump($client->layer(secret : true));
```

- The schema is updated with the new versions of the library , so update the library to get the new methods of Telegram
- The schema is compiled once by [Bootstrapper](https://github.com/TakNone/Bootstrapper) when the library is installed , nothing is parsed while your script is running
