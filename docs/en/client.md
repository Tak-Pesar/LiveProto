# Client Class

> The `Tak\Liveproto\Network\Client` class is the object you work with , it holds the session , the connection and the handlers , and every [raw method](en/invoking.md) and [library method](en/methods.md) is called on it

```php
use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();

$client = new Client('session','sqlite',$settings);
```

?> Note, `Tak\Liveproto\API` is a shorter name of the same class , so `new \Tak\Liveproto\API('session','sqlite',$settings)` works too

---

## methods

- `__construct` => <kbd>void</kbd> : Initializes the Telegram client

  - <kbd>string | null $resourceName</kbd> , the saved session identifier ( or `null` for a new session which is not going to be saved )
  - <kbd>string | null $storageDriver</kbd> , the operation mode (e.g. `"mysql"`, `"postgresql"`, `"mongodb"`, `"redis"`, `"sqlite"`, `"string"`, `"text"`) or `null`
  - <kbd>Settings $settings</kbd> , an instance of configuration settings

- `connect` => <kbd>void</kbd> : Establishes a TCP connection to the current data center , creates the auth key if the session does not have one and initializes the connection

  - <kbd>bool $reconnect = false</kbd> , whether to force a reconnection if already connected
  - <kbd>bool $reset = false</kbd> , whether to create a new auth key on reconnect
  - <kbd>bool $origin = true</kbd> , whether it is the main connection , it is initialized and kept alive with pings

- `init` => <kbd>void</kbd> : Sends `initConnection` with your settings and keeps the configuration of Telegram in `$client->config` , it is called by `connect` by itself

- `setDC` => <kbd>void</kbd> : Sets the IP, port and identifier for a data center , call it before `connect`

  - <kbd>string $ip</kbd> , the DC’s IPv4 or IPv6 address
  - <kbd>int $port</kbd> , the TCP port number
  - <kbd>int $id</kbd> , the DC’s numeric identifier

- `changeDC` => <kbd>void</kbd> : Immediately moves the main connection to a different data center

  - <kbd>int $dc_id</kbd> , the target data center ID

- `switchDC` => <kbd>self</kbd> : Returns another client that is connected to a data center with the same account , the main connection does not change

  - <kbd>? int $dc_id = null</kbd> , target DC ID (omit to cycle)
  - <kbd>bool $cdn = false</kbd> , whether to prefer a CDN endpoint
  - <kbd>bool $media = false</kbd> , whether this is for a media connection
  - <kbd>bool $tcpo = false</kbd> , whether this is for supports connection with [transport obfuscation](en/enums.md#ProtocolType)
  - <kbd>bool $next = false</kbd> , whether to move to the “next” DC in list
  - <kbd>bool $renew = false</kbd> , whether to create new socket connection
  - <kbd>int $expires_in = 0</kbd> , time ( in seconds ) for temporary auth

- `getTemp` => <kbd>self</kbd> : Retrieves a client with a temporary auth key that is bound to the permanent one

  - <kbd>int $dc_id</kbd> , target DC ID
  - <kbd>int $expires_in</kbd> , TTL ( in seconds ) of the temporary auth settings

- `cleanAuthorizations` => <kbd>void</kbd> : Deletes connections that have expired

- `getAuthorizations` => <kbd>array</kbd> : Returns the connections the client has opened to the data centers

  - <kbd>mixed ...$filters</kbd> , optional filter(s) to restrict results , like `id : 2` or `ip_address : '149.154.167.51'`

- `isAuthorized` => <kbd>bool</kbd> : Returns whether the client is currently authorized ( `Authentication::LOGIN` )

- `getStep` => <kbd>Authentication</kbd> : Returns the current [authentication step](en/enums.md#Authentication) enum

- `layer` => <kbd>int</kbd> : Returns the layer number of the API schema

  - <kbd>bool $secret = false</kbd> , whether to return the “secret chat” layer

- `registerFilteredFunctions` => <kbd>void</kbd> : Adds every function of your script that has a `#[Filter]` attribute as a [handler](en/handlers.md) , `start` calls it by itself

- `registerFilteredClasses` => <kbd>void</kbd> : Creates an object of every class of your script that has a `#[Filter]` attribute and adds it as a [handler](en/handlers.md) , `start` calls it by itself

- `addHandler` => <kbd>object</kbd> : Adds an update‐handler callback , the returned object lets you add a [middleware](en/handlers.md#inline-fluent-builder-functional-style)

  - <kbd>object | callable $callback</kbd> , the handler to invoke on incoming updates
  - <kbd>? string $unique = null</kbd> , an optional key to identify this handler
  - <kbd>Filter ...$filters</kbd> , update‐filter(s) to apply

- `removeHandler` => <kbd>void</kbd> : Removes a previously added handler

  - <kbd>object | callable $callback</kbd> , the handler to remove
  - <kbd>? string $unique = null</kbd> , the unique key ( if one was provided )

- `fetchUpdate` => <kbd>object</kbd> : Waits for one raw update , the returned object has `await()` which returns the update and `cancel()` which stops waiting

  - <kbd>array $updates</kbd> , the names of the updates you are waiting for , like `['updateNewMessage','updateNewChannelMessage']`
  - <kbd>? callable $callback = null</kbd> , a callback to accept or reject updates , the update is accepted when it returns `true`
  - <kbd>float $timeout = 0</kbd> , seconds to wait for updates ( 0 = We will wait until the update is received ) , `await()` throws when the time is over

- `start` => <kbd>void</kbd> : Connects , does the [authorization](en/authorization.md) if it is needed , registers the handlers and starts receiving updates

  - <kbd>bool $run_until_disconnected = true</kbd> , whether to run the event loop here until the client stops , with `false` the method returns and your code continues

- `stop` => <kbd>void</kbd> : Finishes the takeout session if there is one , disconnects and releases the lock of the session

- `disconnect` => <kbd>void</kbd> : Gracefully closes the TCP connection and saves the session

---

## properties

| Property | Type | Description |
|------------|------------|------------|
| `$client->settings` | `Settings` | The [settings](en/configuration.md) you passed to the client |
| `$client->connected` | `bool` | Whether the client is connected now |
| `$client->config` | `object` | The [config](https://tl.liveproto.dev/#/constructor/config) of Telegram , available after `connect` |
| `$client->dcOptions` | `array` | The connections the client has opened |
| `$client->takeoutid` | `int` | The id of the [takeout](en/configuration.md#takeout) session , or `0` |

---

## String Session

Converting the client to a string gives you the session as a text , you can keep it anywhere and use it later with the `text` [mode](en/database.md#text)

```php
$client->connect();

$session = strval($client);

$other = new Client($session,'text',$settings);
```

!> Anyone who has this text has full access to the account , keep it like a password

---

## Waiting for an update

> An example of `fetchUpdate` , it waits up to one minute for the next private message of one user

```php
$waiting = $client->fetchUpdate(
	updates : ['updateNewMessage'],
	callback : fn(object $update) : bool => $update->message->getPeerId() === 777000,
	timeout : 60
);

try {
	$update = $waiting->await();
	var_dump($update->message->message);
} catch(\Throwable $error){
	echo 'Nothing arrived';
}
```

?> Note, The updates arrive only while the event loop is running , so use it inside a handler or in a code that runs beside `start` , read more in [Concurrency](en/concurrency.md)
