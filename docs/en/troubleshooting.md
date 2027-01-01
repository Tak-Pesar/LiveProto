# Troubleshooting

> Here we want to list what can go wrong , why each one happens and what to do about it , the library says what is wrong in its own message , so this page explains the reasons and does not repeat the exact texts

---

## First look

1. Read the last lines of the [log](en/running.md#logs) file
2. Make sure the log is not turned off , it follows the `error_reporting` of PHP
3. Look at the error log of PHP too , the error of a [handler](en/handlers.md) is written there with `error_log` and not in the log file of the library

---

## Loading the library

> The library checks these when it is loaded , before any of your code runs

- The version of PHP is too old
  - Why : The PHP that runs the script is older
  - Fix : Install the version of the [requirements](en/installation.md#requirements) , check with `php -v` , the web server can use another PHP than the terminal
- PHP is not 64-bit
  - Why : A 32-bit build of PHP
  - Fix : Install a 64-bit build
- A required extension is not loaded
  - Why : It is not installed or not enabled
  - Fix : Install and enable it , check with `php -m` , the list is in [Requirements](en/installation.md#requirements)

---

## Creating the client

- The name of the session is empty
  - Why : The name of the session is `''`
  - Fix : Give a name , or `null` for both arguments
- Only one of the session name and the database mode is given
  - Why : Only one of the two is `null`
  - Fix : Give both , or `null` for both to keep the session in the memory
- The database mode is refused
  - Why : The second argument is not the name of a driver
  - Fix : Use one of the names of [Database](en/database.md)
- The name of the session is refused
  - Why : The name of the session can not be the name of a table in that database
  - Fix : Follow the rule that the message says , only letters , digits and `_` work everywhere
- A database setting is empty
  - Why : A [database setting](en/configuration.md#database-settings) of the driver is not set
  - Fix : Set it in the settings
- The API ID is refused
  - Why : The API ID is zero or negative
  - Fix : Set the number you got from [my.telegram.org](https://my.telegram.org)
- The API HASH is refused
  - Why : The API HASH is not `32` characters
  - Fix : Copy it again
- The proxy setting is refused
  - Why : A field of the [proxy](en/configuration.md#proxy) setting is missing , or its type is not supported
  - Fix : Fix the proxy setting

---

## Connecting

- The connection is closed by the other side
  - Why : The server or the proxy closed the connection
  - Fix : The client [reconnects](en/connection.md#reconnection) by itself , when it happens at the first connection check the network , the proxy and read [Filtered networks](en/connection.md#filtered-networks)
- The first connection runs out of time
  - Why : No answer while the auth key was being made
  - Fix : The same , and the timeout can be raised , read [Tuning](en/connection.md#tuning)
- The connection stalls in the middle of a packet
  - Why : A packet did not arrive completely in time
  - Fix : Read [Stalled connections](en/connection.md#stalled-connections)
- The TLS handshake with the proxy fails
  - Why : The proxy did not accept the TLS hello
  - Fix : Check the address and the secret of the proxy
- A request is refused because the connection is closed
  - Why : A request was sent after the client was closed
  - Fix : Do not use the client after `stop()` or `disconnect()`
- The server offers a key the library does not know
  - Why : None of the public keys the server offered is known to the library
  - Fix : Update the library , and send the log when it repeats
- Making the auth key fails
  - Why : Making the auth key did not finish
  - Fix : Run it again , and send the log when it repeats
- The data center is refused
  - Why : The data center of the [DC](en/configuration.md#dc) setting does not exist on the test servers and [Test Mode](en/configuration.md#test-mode) is on
  - Fix : Fix the setting

- A security error means that an answer did not pass the checks of MTProto , while the auth key is being made the error is thrown , after that it is written in the log and the connection is made again
- The first connection throws after a limited number of tries , the table of the error classes is in [Connection](en/connection.md#errors)

---

## Login

- The script waits and shows nothing
  - Why : It asks for the phone number in a terminal nobody sees
  - Fix : Log in once in the terminal , then run it in the background
- The login asks for a password
  - Why : Two-step verification is on
  - Fix : Enter the password in the next question
- The code is refused
  - Why : The code is wrong
  - Fix : Run it again and enter the new code
- The terminal can not continue the login
  - Why : The login is in a step the terminal can not ask for
  - Fix : Finish the login in your code , read [Authorization](en/authorization.md)
- The login page does not open
  - Why : The file of the login page was opened directly
  - Fix : Open the address of your own script , read [In the browser](en/running.md#in-the-browser)

---

## Running

- The process stops by itself
  - Why : A stop signal arrived , or the same script was started again with [Hot Reload](en/running.md#hot-reload) on
  - Fix : Nothing when you did it , otherwise find what starts the second copy , a cron job or a second request of the browser
- A new copy waits and does not start
  - Why : Hot Reload is off and this copy waits for the running one to end
  - Fix : Nothing , it starts after that
- `Ctrl+C` does not stop the client cleanly
  - Why : The `pcntl` extension is not loaded
  - Fix : Install `pcntl` , it does not exist on Windows

!> Two processes must never use one session at the same time , copy nothing from a session that is running and give each script its own session name

---

## Requests

- A request is refused because the client is not connected
  - Why : A method was called before `connect()` or `start()` , or after the client stopped
  - Fix : Connect first
- The name of a method is not found
  - Why : The name is not a method of the schema , not a constructor and not a method of the client
  - Fix : Check the spelling and the namespace in the [TL document](https://tl.liveproto.dev) , a method of a newer layer needs a newer version of the library
- An argument is refused because of its type
  - Why : An argument is a TL object of another type
  - Fix : Pass the type the message says , read [TL Objects](en/objects.md)
- A peer is refused
  - Why : The object you gave as a peer has no id the library knows
  - Fix : Give the id , the username or an input peer
- An `RpcError` like `PEER_ID_INVALID`
  - Why : Telegram refused the request
  - Fix : Find the name in [RPC Errors](en/errors.md) , `getDescription()` gives the same text
- `FLOOD_WAIT_X`
  - Why : Too many requests , `X` is the number of the seconds
  - Fix : Wait , the client waits by itself up to the [Flood Sleep Threshold](en/configuration.md#flood-sleep-threshold)
- A file is not found
  - Why : The path given to an upload does not exist
  - Fix : Give the right path , a relative path starts from the working directory

?> Note, A peer that the session has never seen can not be used by its numeric id , Telegram needs its access hash , turn on [Auto Cache Peers](en/configuration.md#auto-cache-peers) or use the username once

---

## Updates

- A handler is never called
  - Why : Its filters do not match , or the class or the function is declared after `start()`
  - Fix : Read the log , it says which check failed for which handler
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
