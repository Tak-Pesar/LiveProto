# Конкурентность

> <mark>LiveProto</mark> асинхронна: запрос не блокирует скрипт, пока ждёт ответа Telegram, но пишется он как обычная строка кода; здесь объясняется, что это значит для вашего собственного кода

---

## Как это работает :id=how-it-works

- Библиотека работает на цикле событий [Asyncio](https://github.com/TakNone/Asyncio), на Fibers (Revolt) или на корутинах (Swoole)
- Пока строка вроде `$client->get_me()` ждёт ответа, цикл событий выполняет остальное: обновления, пинги и другие обработчики
- Каждый [обработчик](ru/handlers.md) выполняется в собственной задаче, поэтому множество обновлений обрабатывается одновременно, и медленный обработчик не останавливает остальные
- Всё это по-прежнему один поток, поэтому в каждый момент выполняется только один фрагмент вашего кода, и блокировки для переменных не нужны

---

## Ожидание без блокировки :id=waiting-without-blocking

!> Никогда не используйте в своём коде `sleep`, `usleep` или любую другую блокирующую функцию: она останавливает весь клиент, включая обновления и пинги

```php
use function Tak\Asyncio\delay;

#[Filter(new NewMessage())]
function reminder(Incoming & IsPrivate $update) : void {
	$update->reply('I will remind you in a minute');
	delay(60);
	$update->reply('One minute is over');
}
```

- `delay` принимает секунды, значение может быть дробным, например `0.5`
- То же относится к вашим собственным медленным операциям: когда они могут занять много времени, используйте асинхронные клиенты Asyncio для HTTP, файлов и баз данных вместо `file_get_contents`, `curl` и `PDO`

---

## Одновременное выполнение :id=running-things-at-the-same-time

> `async` запускает функцию в фоне и возвращает future, `await` ждёт результаты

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

- Три запроса отправляются вместе, и общее время равно времени самого медленного из них
- Ключи массива сохраняются в результатах
- Ошибка одной из функций выбрасывается из `await`
- Для одного и того же метода с разными параметрами есть способ короче — суффикс `Multiple` из раздела [Вызов методов](ru/invoking.md#multiple-requests)

```php
$future = async(fn() : object => $client->help->getConfig());

$config = $future->await();
```

---

## Фоновые задачи :id=background-tasks

> Запустите клиент без блокировки, добавьте собственные задачи, а затем сами запустите цикл событий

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

- `start(run_until_disconnected : false)` выполняет вход, регистрирует обработчики и возвращает управление
- `Loop::run()` поддерживает работу скрипта, и обновления приходят, пока он выполняется

---

## Несколько аккаунтов :id=multiple-accounts

> Каждый аккаунт — это клиент со своим именем сессии; запустите их все без блокировки и один раз запустите цикл событий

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

- При первом запуске данные для входа каждого аккаунта запрашиваются по очереди
- Функция с атрибутом `#[Filter]` регистрируется на **каждом** запускаемом клиенте, внутри неё `$update->getClient()` показывает, какому аккаунту принадлежит обновление
- Чтобы дать каждому аккаунту собственные обработчики, добавляйте их через `addHandler`, как в примере, с разным именем `unique` для каждого замыкания
- Объект настроек можно использовать общий: API ID и API HASH каждого аккаунта хранятся в его собственной сессии

---

## Драйвер цикла событий :id=the-driver-of-the-event-loop

| Драйвер | Когда используется |
|------------|------------|
| Swoole | Когда загружено расширение `swoole` и скрипт запущен в CLI (не в Windows) |
| Revolt | Во всех остальных случаях |

```php
use Tak\Asyncio\Loop;

Loop::set('revolt');

echo Loop::name();
```

- `Loop::set` нужно вызвать до того, как что-либо ещё начнёт использовать цикл, либо задайте переменной окружения `ASYNCIO_DRIVER` значение `revolt` или `swoole`

!> С драйвером Swoole код, который чего-то ждёт, должен выполняться внутри корутины, поэтому поместите основной код в `Loop::queue` и вызовите `Loop::run()` после него; такая форма работает с обоими драйверами

```php
use Tak\Asyncio\Loop;

Loop::queue(static function() use($settings) : void {
	$client = new Client('YourSessionName','sqlite',$settings);
	$client->start();
});

Loop::run();
```
