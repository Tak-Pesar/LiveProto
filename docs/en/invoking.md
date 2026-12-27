# Invoking

?> Note, Here we want to explain to you how exactly you can use raw [functions](https://tl.liveproto.dev/#/method) and directly exchange your requests between your client and Telegram servers

- Every method of the Telegram API is available , the list with the parameters of each one is in the [TL reference](https://tl.liveproto.dev/#/method)
- A method like `messages.sendMessage` is called as `$client->messages->sendMessage(...)` and a method without a namespace like `invokeWithLayer` is called directly as `$client->invokeWithLayer(...)`
- The parameters are passed by name , exactly as they are in the schema , the optional ones can be left out and a `true` flag is passed as `true`
- The result is a [TL object](en/objects.md) and an error of Telegram is thrown as an [RpcError](en/errors.md)

---

## Object-Oriented Method Chaining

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

## Dynamic Method Invocation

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

## Multiple Requests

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

### Additional Parameters

> You can use other parameters in your requests, which are managed by the library and provide you with a number of options

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `raw` | `Boolean` | `false` | Gets the method without executing it , Used as parameters ( like [`query:!X`](https://core.telegram.org/api/invoking) ) of some methods |
| `response` | `Boolean` | `true` | If it is false, it means you are not looking for the result of your request and are not waiting for Telegram to notify you of the answer |
| `timeout` | `Integer` | `0` | If zero, it is disabled, otherwise it specifies the maximum time ( in seconds ) you want to wait for the request result |
| `floodwaitlimit` | `Integer` | `0` | If zero, it is disabled, otherwise you specify the maximum time you want to wait before resending the request if a flood wait error is encountered |
| `messageid` | `Integer` | `Null` | If null, the library creates the message id of the request itself, otherwise the request is sent with this message id |
| `extra` | `mixed` | `Null` | If null, it is disabled, otherwise you can add additional information to the response to a specific request , it is returned in the `extra` property of the result |

```php
$config = $client->help->getConfig(timeout : 10,extra : 'my config');

var_dump($config->extra);
```

!> These parameters must have exactly the type of the table , a `timeout` of `2.5` or `'10'` is ignored and the default value is used

?> Note, If the flood wait time exceeds the maximum time set, we will not resend it and you will encounter a flood wait error and you will have to handle it yourself , And we also consider the maximum value you set between the `floodwaitlimit` parameter and the [`floodSleepThreshold`](en/configuration.md#flood-sleep-threshold) parameter

- A request that fails with an internal error of Telegram ( code `500` ) is sent again by itself
- When the `timeout` of a request is over , a `Tak\Asyncio\Errors\CancelledError` is thrown and the request is not sent again
- Every other error is thrown as an [RpcError](en/errors.md#handling-errors)

### Parameters Of Multiple Requests

> A method name that ends with `Multiple` sends several requests at once , each argument is the array of the parameters of one request and the result is the array of the results in the same order

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `responses` | `Boolean` | `false` | If it is false, the requests are sent without waiting for their results |
| `queued` | `Boolean` | `false` | If it is true, Telegram runs the requests one after another in the order you gave , read [Sequential Requests](en/invoking.md#sequential-requests) |
| `cooldown` | `Float` | `0` | The seconds to wait between sending two requests |

---

#### Telegram Business

The [invokeWithBusinessConnection](https://tl.liveproto.dev/#/method/invokeWithBusinessConnection) invoke a method using a Telegram Business Bot connection

```php
var_dump($client->messages->sendMessage(peer : $peer,message : 'A message is sent via Telegram Business Bot',random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),businessConnectionId : 'Abcd...'));
```

#### Disabling updates

The [invokeWithoutUpdates](https://tl.liveproto.dev/#/method/invokeWithoutUpdates) can be used to invoke a request without subscribing the used connection for updates ( this is enabled by default for file queries )

```php
$temp = $client->getTemp(dc_id : 2,expires_in : 24 * 60 * 60);

var_dump($temp->messages->sendMessage(peer : $peer,message : 'We will not track updates in this hypothetical connection',random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),receiveUpdates : false));
```

?> Note, This is different from the [Receive Updates](en/configuration.md#receive-updates) setting , it only wraps this one request

#### Sequential Requests

By default, the server processes parallel requests in arbitrary order. Two helper methods exist for cases when the client needs certain requests to be processed in a certain order and intends to send a new request before the previous one is completed
These methods allow reducing the latency for calls which require strict ordering, since the client doesn't have to wait for the result of the previous method call before sending the next one in the queue, and can just send them all together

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

pass the appropriate flags to enable usage of the corresponding methods, as [» described](en/configuration.md#Takeout) , the takeout session is created by `$client->start()` when the takeout setting is an array , then pass `takeout : true` to the requests that should use it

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

## Constructors

> The objects that a method needs as a parameter are created the same way , by the name of the [constructor](https://tl.liveproto.dev/#/constructor)

```php
$user = $client->inputPeerUser(user_id : 777000,access_hash : 0);

$media = $client->inputMediaDice(emoticon : '🎲');

var_dump($client->messages->sendMedia(peer : $client->get_input_peer('me'),media : $media,message : strval(null),random_id : random_int(PHP_INT_MIN,PHP_INT_MAX)));
```

?> Note, Read more about what you can do with these objects in [TL Objects](en/objects.md)
