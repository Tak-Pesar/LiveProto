# Troubleshooting

> Here we want to list the messages you can see when something goes wrong , why each one happens and what to do about it , every message on this page is written exactly like the library writes it , so you can search for it

---

## First look

1. Read the last lines of the [log](en/running.md#logs) file , `./Liveproto.log` by default
2. Make sure the log is not turned off , it follows the `error_reporting` of PHP

```php
error_reporting(E_ALL);
```

3. Look at the error log of PHP too , the error of a [handler](en/handlers.md) is written there with `error_log` and not in the log file of the library

> A line of the log file looks like this , the name of the part , the level , the time and the text

```text
Client ( Info )                 [ 2026/01/01 12:00:00 ] : Connect to IP : 149.154.167.51 on line 92
```

| Level | Used for |
|------------|------------|
| `Info` | The normal work of the library |
| `Notice` | Something you should know , like a reconnection |
| `Warning` | Something failed and the library continues |
| `Error` | Something failed and a request or a connection was lost |

---

## Loading the library

> These are thrown as `LogicException` by `src/loader.php` , before any of your code runs

- `Minimum PHP version required : 8.4.0`
  - Why : The PHP that runs the script is older
  - Fix : Install PHP `8.4` or higher , check with `php -v` , the web server can use another PHP than the terminal
- `PHP must be 64-bit`
  - Why : A 32-bit build of PHP
  - Fix : Install a 64-bit build
- `Extension gmp is not loaded`
  - Why : A required extension is missing , the name changes
  - Fix : Install and enable it , check with `php -m` , the list is in [Requirements](en/installation.md#requirements)

---

## Creating the client

- `ResourceName cannot be an empty string value`
  - Why : The name of the session is `''`
  - Fix : Give a name , or `null` for both arguments
- ``The `resourceName` and `storageDriver` parameters must both be null or both have string values``
  - Why : Only one of the two is `null`
  - Fix : Give both , or `null` for both to keep the session in the memory
- `The database mode is invalid ! It must be one of the modes of string , sqlite , mysql , postgresql , mongodb , redis , text !`
  - Why : The second argument is not the name of a driver
  - Fix : Use one of the names of [Database](en/database.md)
- `resourceName : must ...`
  - Why : The name of the session can not be the name of a table in that database
  - Fix : Follow the rule that the message says , only letters , digits and `_` work everywhere
- `Server parameter for mysql database is empty !`
  - Why : A [database setting](en/configuration.md#database-settings) of the driver is not set , the same for `Username` , `Password` and `Database` and for the other drivers
  - Fix : Set it in the settings
- `In the Settings , a valid value for the API ID has not been set`
  - Why : The API ID is zero or negative
  - Fix : Set the number you got from [my.telegram.org](https://my.telegram.org)
- `In the Settings , a valid value for the API HASH has not been set`
  - Why : The API HASH is not `32` characters
  - Fix : Copy it again
- ``The `type` parameter value must be set in the proxy``
  - Why : The [proxy](en/configuration.md#proxy) setting has no type , there are similar messages for `address`
  - Fix : Fix the proxy setting

---

## Connecting

- `Connection closed by remote host ( EOF ) !`
  - Why : The server or the proxy closed the connection
  - Fix : The client [reconnects](en/connection.md#reconnection) by itself , when it happens at the first connection check the network , the proxy and read [Filtered networks](en/connection.md#filtered-networks)
- `The server did not answer the handshake in time !`
  - Why : No answer while the auth key was being made
  - Fix : The same , and `HANDSHAKE_TIMEOUT` can be raised
- `The connection stalled in the middle of a packet !`
  - Why : A packet did not arrive completely in time
  - Fix : Read [Stalled connections](en/connection.md#stalled-connections)
- `The TLS handshake with the proxy failed !`
  - Why : The proxy did not accept the TLS hello
  - Fix : Check the address and the secret of the proxy
- `Proxy type ... is out of supported range : socks4 , socks4a , socks5 , socks5h , http , https , mtproxy`
  - Why : The type of the proxy is not one of these
  - Fix : Use one of them
- `The connection was completely closed !`
  - Why : A request was sent after the client was closed
  - Fix : Do not use the client after `stop()` or `disconnect()`
- `Fingerprint not found !`
  - Why : None of the public keys the server offered is known to the library
  - Fix : Update the library , and send the log when it repeats
- `Authentication failed !`
  - Why : Making the auth key did not finish
  - Fix : Run it again , and send the log when it repeats
- `The ID of the test data center must be less than 3`
  - Why : The [DC](en/configuration.md#dc) setting is `4` or `5` and [Test Mode](en/configuration.md#test-mode) is on , the test servers have `3` data centers
  - Fix : Fix the setting

- The errors of the class `Security` , like `Nonce from server is not equal to nonce !` or `Received msg key does not match with expected one !` , mean that an answer did not pass the checks of MTProto , while the auth key is being made the error is thrown , after that it is written in the log and the connection is made again
- `$client->connect()` throws after `CONNECT_ATTEMPTS` tries , the table of the error classes is in [Connection](en/connection.md#errors)

---

## Login

- The script waits and shows nothing
  - Why : It asks for the phone number in a terminal nobody sees
  - Fix : Log in once in the terminal , then run it in the background
- `Your account has a password !`
  - Why : Two-step verification is on
  - Fix : Enter the password in the next question
- `The phone code is invalid !`
  - Why : The code is wrong
  - Fix : Run it again and enter the new code
- `Cli login does not support the stage your account is logged into ( ... ) !`
  - Why : The login is in a step the terminal can not ask for
  - Fix : Finish the login in your code , read [Authorization](en/authorization.md)
- `login.php must be included from Client::start()`
  - Why : `src/login.php` was opened directly
  - Fix : Open the address of your own script , read [In the browser](en/running.md#in-the-browser)
- `One of the code / password / bot_token / web_token / email parameters must be entered in the sign_in method !`
  - Why : `sign_in` was called without an argument
  - Fix : Pass one of them

---

## Running

- `The process was stopped`
  - Why : A stop signal arrived , or the same script was started again with [Hot Reload](en/running.md#hot-reload) on
  - Fix : Nothing when you did it , otherwise find what starts the second copy , a cron job or a second request of the browser
- `⚠️ Previous process + one more process are in the execution queue...`
  - Why : Hot Reload is off , one copy is running and one is already waiting
  - Fix : Wait , or stop the running one
- `The start request has been queued for execution !`
  - Why : Hot Reload is off and this copy waits for the running one to end
  - Fix : Nothing , it starts after that
- `Signal handling requires pcntl extension !`
  - Why : The `pcntl` extension is not loaded , so `Ctrl+C` does not stop the client cleanly
  - Fix : Install `pcntl` , it does not exist on Windows
- `The session is not set up , I can not save new information !`
  - Why : The data of a session was saved before it was attached to a session
  - Fix : Send the log , it is not a mistake of your code

!> Two processes must never use one session at the same time , copy nothing from a session that is running and give each script its own session name

---

## Requests

- `You are not yet connected to send a request !`
  - Why : A method was called before `connect()` or `start()` , or after the client stopped
  - Fix : Connect first
- `Call to undefined function name()`
  - Why : The name is not a method of the schema , not a constructor and not a method of the client
  - Fix : Check the spelling and the namespace in the [TL document](https://tl.liveproto.dev) , a method of a newer layer needs a newer version of the library
- `Namespace (...) not found !`
  - Why : The string given to `$client(...)` has more than one `.` or `/`
  - Fix : Write it like `messages.sendMessage`
- `$name must be ... type , given ...`
  - Why : An argument is a TL object of another type
  - Fix : Pass the type the message says , read [TL Objects](en/objects.md)
- `A valid peer id was not found in your object`
  - Why : The object you gave as a peer has no id the library knows
  - Fix : Give the id , the username or an input peer
- An `RpcError` like `PEER_ID_INVALID`
  - Why : Telegram refused the request
  - Fix : Find the name in [RPC Errors](en/errors.md) , `getDescription()` gives the same text
- `FLOOD_WAIT_X`
  - Why : Too many requests , `X` is the number of the seconds
  - Fix : Wait , the client waits by itself up to the [Flood Sleep Threshold](en/configuration.md#flood-sleep-threshold)
- `File ... not found !`
  - Why : The path given to an upload does not exist
  - Fix : Give the right path , a relative path starts from the working directory

?> Note, A peer that the session has never seen can not be used by its numeric id , Telegram needs its access hash , turn on [Auto Cache Peers](en/configuration.md#auto-cache-peers) or use the username once

---

## Updates

- A handler is never called
  - Why : Its filters do not match , or the class or the function is declared after `start()`
  - Fix : Read the lines of `Updates` in the log , they say which check failed for which handler
- A handler is called and nothing happens
  - Why : It threw an exception
  - Fix : Look at the error log of PHP , or put a `try` and `catch` in the handler
- The updates of the time the connection was down never arrive
  - Why : [Receive Updates](en/configuration.md#receive-updates) is off
  - Fix : Turn it on
- The `#[Filter]` functions and classes are not called
  - Why : They are registered by `start()` , the script uses `connect()` alone
  - Fix : Use `start()` , or add them with `addHandler`
- Old updates arrive after a start
  - Why : The client was offline and recovers what it missed
  - Fix : This is the normal work of the library

---

## Asking for help

> When you ask in the [chat](https://t.me/LiveProtoChat) , send these

- The version of PHP and of the library , and your operating system
- The shortest script that shows the problem
- The full message of the error and the last lines of the log file

!> Remove your phone number , your API HASH , your bot token and your `text` sessions from everything you send , and never send a session file to anyone , it is the full access to the account

?> Note, A security problem is not for the chat , report it the way the `SECURITY.md` file of the repository says
