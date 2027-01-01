# Architecture

> Here we want to explain how the library is built , which part does what and how a request and an update travel through the code , read it before you change the source of the library

---

## Packages

> LiveProto is not alone , the code you run is made of four packages and each one has its own repository

| Package | What it brings |
|------------|------------|
| [taknone/liveproto](https://github.com/TakNone/LiveProto) | The client , the network , the encryption , the session , the updates , the filters and the library methods , this is the repository you are reading |
| [taknone/bootstrapper](https://github.com/TakNone/Bootstrapper) | The TL schema files ( `api.tl` , `mtproto.tl` , `secret.tl` ) , the compiler that turns them into `schema.bin` and the classes that read it , like `Tak\Liveproto\Tl\Schema` and `Tak\Liveproto\Tl\TLObject` |
| [taknone/asyncio](https://github.com/TakNone/Asyncio) | The event loop ( Revolt or Swoole ) , the sockets , the files , the database connections and the helpers like `async` , `delay` and `retry` |
| `taknone/attributes` | `Tak\Attributes\AttributesEngine` and `Tak\Attributes\ValidatorInterface` , they run the validators like `#[Type('Message')]` on the arguments of the methods |

- Bootstrapper uses the same `Tak\Liveproto\` namespace , so a class like `Tak\Liveproto\Tl\Schema` is not in the `src` folder of this repository
- The schema and the [layer](en/objects.md#layer) are changed in Bootstrapper , not here
- [phpseclib](https://github.com/phpseclib/phpseclib) is the only other Composer dependency , it is required by `composer.json`

---

## Folders

> Everything of the library is in the `src` folder and the namespace of each folder is `Tak\Liveproto\<Folder>`

| Folder | What is inside |
|------------|------------|
| `src/Network` | `Client` , the connection ( `TcpClient` , `TcpTransport` ) , the key exchange ( `Handshake` , `PlainSender` ) , the encrypted messages ( `Sender` ) and the proxy over TLS ( `TlsHandshake` , `TlsSocket` ) |
| `src/Network/Protocols` | One class for each transport , `TcpFull` , `TcpAbridged` , `TcpIntermediate` , `TcpPaddedIntermediate` , `TcpObfuscated` and `Http` |
| `src/Tl` | `Caller` that turns your calls into requests , `MTRequest` that is one request on the wire and `Pagination` |
| `src/Tl/Methods` | The [library methods](en/methods.md) of the client , one trait for each group |
| `src/Handlers` | `Updates` that orders the updates and calls your handlers , `Events` that is the object your handler receives |
| `src/Filters` | The `Filter` attribute , the events , the attribute filters , the interface filters and `Middleware` |
| `src/Database` | `Session` , `Content` , `CachedPeers` and the drivers ( `MySQL` , `PostgreSQL` , `MongoDB` , `Redis` , `SQLite` ) |
| `src/Crypto` | `Aes` , `AuthKey` , `Rsa` , `Factorizator` , `Obfuscation` , `Password` and `Rle` |
| `src/Ipc` | `SessionLocker` and `SignalHandler` , the lock of the session and the signals |
| `src/Errors` | `RpcError` , `NetworkError` , `TransportError` , `Security` and `errors.json` |
| `src/Enums` | The [enumerations](en/enums.md) |
| `src/Utils` | `Settings` , `Logging` , `Binary` , `Instance` , `Helper` , `Tools` , `StringTools` , `Memory` and `TlsHello` |
| `src/Attributes` | The `Type` validator |

- `src/loader.php` is loaded by Composer , it checks the version of PHP and the extensions and defines the aliases `Tak\Liveproto\API` ( `Network\Client` ) , `Tak\Liveproto\Handler` ( `Filters\Filter` ) and `Tak\Liveproto\Errors` ( `Errors\RpcError` )
- `src/login.php` is the login page of the [browser](en/running.md#in-the-browser) , it only works when it is included by `$client->start()`

---

## Client

> `Tak\Liveproto\Network\Client` is the only class you create , it extends `Tak\Liveproto\Tl\Caller` and this is what it builds in the constructor

| Object | Class | Job |
|------------|------------|------------|
| Log | `Utils\Logging` | Reads the log settings |
| Locker | `Ipc\SignalHandler` or `Ipc\SessionLocker` | Keeps one process on a session , chosen by the [Hot Reload](en/configuration.md#hot-reload) setting , not created for the `text` and the memory sessions |
| Session | `Database\Session` | Loads and saves the data of the session with the chosen [driver](en/database.md) |
| Handler | `Handlers\Updates` | Keeps your handlers and the state of the updates |

> And this is what `$client->start()` does , in this order

1. Takes the lock of the session
2. Connects , `connect()` opens the transport , makes a new auth key with `Handshake` when the session does not have one , creates the `Sender` and sends `initConnection` inside `invokeWithLayer` with `help.getConfig`
3. Logs in when the session is not authorized , with the questions of the terminal in the CLI or with the login page in the browser
4. Registers the functions and the classes that have the `#[Filter]` attribute
5. Opens the takeout session when the [Takeout](en/configuration.md#takeout) setting is set
6. Loads the state of the updates
7. Fills the cache of the peers when [Auto Cache Peers](en/configuration.md#auto-cache-peers) is on
8. Runs the event loop until the client is stopped , unless you call `start(false)`

?> Note, `connect()` alone does step `2` only , so a script that uses `connect` and `disconnect` has no lock , no login questions and no registered handlers

---

## Request

> This is the way of a call like `$client->messages->sendMessage(...)` from your code to Telegram and back

```mermaid
flowchart LR
	A[Caller] --> B[MTRequest]
	B --> C[Sender]
	C --> D[TcpTransport]
	D --> E((Telegram))
```

| Step | Where | What happens |
|------------|------------|------------|
| 1 | `Tl\Caller` | `messages` is not a real property , `__get` returns a `Properties` object that remembers the namespace |
| 2 | `Properties::__call` | The name is looked up in the schema with `Schema::method` , the [additional parameters](en/invoking.md#additional-parameters) of the library are taken out of the arguments |
| 3 | `Properties::__call` | The request is wrapped when you asked for it , `invokeWithTakeout` , `invokeWithoutUpdates` , `invokeAfterMsg` or `invokeWithBusinessConnection` |
| 4 | `Tl\MTRequest` | The request gets its binary form and a future for its answer |
| 5 | `Network\Sender` | The request gets a message id and a sequence number , it is encrypted with the auth key and queued , then written to the transport |
| 6 | `Network\TcpTransport` | The class of the [protocol](en/configuration.md#protocol) frames the packet with `encode` and `TcpClient` writes it to the socket |
| 7 | `Network\Sender` | The receive loop reads a packet , `decode` of the protocol unframes it , the packet is decrypted and the `rpc_result` completes the future of the request |
| 8 | `Properties::__call` | The answer is returned to you , or the `RpcError` is thrown |

- When the name is not a method of the schema , a constructor with that name is created with `Schema::constructor` , this is how `$client->inputPeerSelf()` works
- When it is not a constructor either , a method of the client with that name is called , and after that you get `Call to undefined function name()`
- A `FLOOD_WAIT` that is not longer than the [Flood Sleep Threshold](en/configuration.md#flood-sleep-threshold) , an error with the code `500` and a `Timeout` are tried again inside step `8` , you do not see them
- The library methods like `$client->send_content(...)` are normal PHP methods in the traits of `src/Tl/Methods` , they call the raw methods the same way
- What the `Sender` does when the connection drops is explained in [Connection](en/connection.md)

---

## Update

> Telegram sends the updates on the same connection , this is how one of them reaches your handler

```mermaid
flowchart LR
	A((Telegram)) --> B[Sender]
	B --> C[Updates]
	C --> D[Filters]
	D --> E[Handler]
```

| Step | Where | What happens |
|------------|------------|------------|
| 1 | `Network\Sender` | A message that is not the answer of a request is given to `Updates::processUpdate` |
| 2 | `Handlers\Updates` | The container is opened ( `updates` , `updatesCombined` , `updateShort` ... ) and the access hashes of the users and the chats are saved |
| 3 | `Updates::applyUpdate` | `seq` , `qts` and `pts` are compared with the saved state , a repeated update is skipped and a missing one starts the recovery with `updates.getDifference` or `updates.getChannelDifference` |
| 4 | `Updates::broadcastUpdate` | For each handler , the [interfaces](en/handlers.md#update-filter-interfaces) of its parameters are checked first , then its [attributes](en/handlers.md#update-filter-attributes) |
| 5 | `Filters\Events` | An event like `NewMessage` copies the update into a `Handlers\Events` object and adds the [bound methods](en/bound.md) to it |
| 6 | `Filters\Middleware` | The [middlewares](en/handlers.md#middlewares) of the handler can change the arguments or stop the call |
| 7 | Your handler | It is called with `async` , so a slow handler does not block the next update |

- Every handler gets its own copy of the update
- An exception inside a handler is caught and written with `error_log` , the client keeps running
- The lines `Update Accepted` , `Update Skipped` and `Update Missed` of the [log](en/running.md#logs) come from step `3`

---

## Session

> `Database\Session` owns everything that must survive a restart , the auth key , the data center , the state of the updates and the cached peers

| Class | Job |
|------------|------------|
| `Database\Session` | Chooses the driver from the `storageDriver` argument of the client , loads the data and saves what changed |
| `Database\Content` | The data of the session in memory , the rest of the library reads and writes it like an array or an object |
| `Database\CachedPeers` | The cache of the users , the chats and the channels |
| `Database\AbstractDB` and `Database\AbstractPeers` | The two interfaces every database driver implements |

- The addresses of the data centers of Telegram , for the main servers and for the [test servers](en/testservers.md) , are written in `Database\Session`
- The drivers use the connections of Asyncio , so no database extension of PHP is needed

?> Note, To add or change something in one of these parts , continue with [Development](en/development.md)
