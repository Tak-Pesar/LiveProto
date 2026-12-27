# Concurrency

> <mark>LiveProto</mark> is asynchronous , a request does not block the script while it waits for Telegram , but you write it like a normal line of code , here we explain what that means for your own code

---

## How it works

- The library runs on the event loop of [Asyncio](https://github.com/TakNone/Asyncio) , on Fibers ( Revolt ) or on Coroutines ( Swoole )
- When a line like `$client->get_me()` waits for the answer , the event loop runs the other things , the updates , the pings and the other handlers
- Every [handler](en/handlers.md) runs in its own task , so many updates are handled at the same time and a slow handler does not stop the others
- Everything is still one thread , so only one piece of your code runs at a moment and you do not need locks for your variables

---

## Waiting without blocking

!> Never use `sleep` , `usleep` or any blocking function in your code , it stops the whole client , the updates and the pings included

```php
use function Tak\Asyncio\delay;

#[Filter(new NewMessage())]
function reminder(Incoming & IsPrivate $update) : void {
	$update->reply('I will remind you in a minute');
	delay(60);
	$update->reply('One minute is over');
}
```

- `delay` takes seconds , it can be a fraction like `0.5`
- The same is true for the slow things of your own , use the async clients of Asyncio for HTTP , files and databases in place of `file_get_contents` , `curl` and `PDO` when they can take a long time

---

## Running things at the same time

> `async` starts a function in the background and returns a future , `await` waits for the results

```php
use function Tak\Asyncio\async;

use function Tak\Asyncio\await;

$futures = array();

foreach(['@LiveProto','@LiveProtoChat','@TakNone'] as $username){
	$futures[$username] = async($client->get_full_peer(...),$username);
}

$results = await($futures);

var_dump($results['@LiveProto']->about);
```

- The three requests are sent together and the total time is the time of the slowest one
- The keys of the array are kept in the results
- An error of one of the functions is thrown by `await`
- For the same method with different parameters there is a shorter way , the `Multiple` suffix of [Invoking](en/invoking.md#multiple-requests)

```php
$future = async(fn() : object => $client->help->getConfig());

$config = $future->await();
```

---

## Background tasks

> Start the client without blocking , add your own tasks and then run the event loop yourself

```php
use Tak\Asyncio\Loop;

use function Tak\Asyncio\async;

use function Tak\Asyncio\delay;

$client->start(run_until_disconnected : false);

async(function() use($client) : void {
	while($client->connected){
		$client->send_content('me','I am alive , '.date('H:i:s'));
		delay(3600);
	}
});

Loop::run();
```

- `start(run_until_disconnected : false)` does the login and registers the handlers and then returns
- `Loop::run()` keeps the script alive and the updates arrive while it is running

---

## Multiple accounts

> Each account is a client with its own session name , start all of them without blocking and run the event loop once

```php
use Tak\Asyncio\Loop;

use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Filters\Events\NewMessage;

$clients = array();

foreach(['first','second','third'] as $name){
	$client = new Client($name,'sqlite',$settings);
	$client->addHandler(function(object $update) use($name) : void {
		echo $name,' got a message',PHP_EOL;
	},$name,new NewMessage());
	$client->start(run_until_disconnected : false);
	$clients[$name] = $client;
}

Loop::run();
```

- The login of each account is asked one after another the first time
- A function with a `#[Filter]` attribute is registered on **every** client that starts , inside it `$update->getClient()` tells you which account the update belongs to
- To give each account its own handlers , add them with `addHandler` like the example , with a different `unique` name for each closure
- The settings object can be shared , the API ID and the API HASH of each account are kept in its own session

---

## The driver of the event loop

| Driver | When it is used |
|------------|------------|
| Swoole | When the `swoole` extension is loaded and the script runs in the CLI ( not on Windows ) |
| Revolt | In every other case |

```php
use Tak\Asyncio\Loop;

Loop::set('revolt');

echo Loop::name();
```

- `Loop::set` must be called before anything else uses the loop , or set the `ASYNCIO_DRIVER` environment variable to `revolt` or `swoole`

!> With the Swoole driver a code that waits for something must run inside a coroutine , so put your main code in `Loop::queue` and call `Loop::run()` after it , this form works on both drivers

```php
use Tak\Asyncio\Loop;

Loop::queue(static function() use($settings) : void {
	$client = new Client('YourSessionName','sqlite',$settings);
	$client->start();
});

Loop::run();
```
