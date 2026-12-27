# Running

> Here we want to explain how to run your script , how to keep it alive and what the library does around it , the lock of the session , the signals , the logs and the memory

---

## In the terminal

This is the recommended way , the script runs until you stop it

```bash
php bot.php
```

- The first time `$client->start()` asks for the phone number or the bot token , the code and the password in the terminal
- After that the session is saved and nothing is asked
- `Ctrl+C` stops it cleanly , the client disconnects and the session is saved

> To keep it running after you close the terminal , use any tool you like

```bash
nohup php bot.php > /dev/null 2>&1 &
```

```ini
[Unit]
Description=LiveProto Bot
After=network-online.target

[Service]
WorkingDirectory=/home/user/bot
ExecStart=/usr/bin/php bot.php
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

?> Note, Log in once in the terminal before you run it in the background , because nobody is there to answer the questions , and read [Docker](en/docker.md) to run it in a container

!> The `sqlite` and the `string` sessions are saved in the working directory , so always run the script from the same folder

---

## In the browser

When the script is opened from a web server , `$client->start()` shows a login page in place of the questions of the terminal

- Open the address of the script , enter the phone number or the bot token , then the code and the password
- When the login is finished , the answer is sent to the browser and the script keeps running in the background to receive the updates
- How long it stays alive depends on your server , add `set_time_limit(0);` at the top of the script and make sure the server does not stop long requests
- Opening the address again does not start a second copy , read [Hot Reload](en/running.md#hot-reload)

!> The login page is open to anyone who knows the address of the script while the session is not logged in , log in right after you upload it and keep the session file out of the reach of the web

?> Note, A shared host usually stops a script after some seconds or minutes , a server where you can use the terminal is the right place for a client that must always be online

---

## Hot Reload

> The library makes sure that only one process works with a session at a time , because two processes with the same session break each other , this is what the [Hot Reload](en/configuration.md#hot-reload) setting controls

| Hot Reload | When you run the script again |
|------------|------------|
| `true` ( default ) | The previous process is stopped and the new one takes its place , so you just run the script again after you change your code |
| `false` | The new process waits until the previous one ends and then starts , a third one exits at once |

- It is done by `$client->start()` , it does not apply to a script that only uses `connect` and `disconnect`
- Stopping the previous process needs the `posix` extension
- The lock is a small file in the temporary folder of the system , its name is made from the session name and the path of the script
- The `text` sessions and the memory sessions are not locked

---

## Signals

> With the `pcntl` extension and Hot Reload enabled , the client answers the signals of the system

| Signal | What happens |
|------------|------------|
| `SIGINT` ( `Ctrl+C` ) , `SIGTERM` , `SIGQUIT` , `SIGTSTP` ( `Ctrl+Z` ) | The client stops , the takeout session is finished , the connection is closed and the session is saved |
| `SIGHUP` | The client reconnects |

```bash
kill -HUP 12345
```

?> Note, Without `pcntl` a warning is written in the log and the signals end the process the way PHP does by default , the session is still saved every few seconds by the [Save Time](en/configuration.md#save-time) setting

---

## Stopping from the code

```php
#[Filter(new NewMessage(new Command('shutdown'),new Chats(7605884183)))]
function shutdown(Incoming $update) : void {
	$update->reply('Bye');
	$update->getClient()->stop();
}
```

- `stop` finishes the takeout session , disconnects , saves the session and releases the lock
- `disconnect` only closes the connection and saves the session

---

## Logs

> The library writes what it does in a log file and prints it in the terminal

| Setting | Default | Description |
|------------|------------|------------|
| [Path Log](en/configuration.md#path-log) | `./Liveproto.log` | The file of the log |
| [Max Size Log](en/configuration.md#max-size-log) | `10` MB | The file is deleted and started again when it reaches this size , `0` turns the file off |
| [Hide Log](en/configuration.md#hide-log) | `false` | `true` stops printing in the terminal , the file is still written |

```php
$settings->setHideLog(true);
$settings->setMaxSizeLog(5 * 1024 * 1024);
$settings->setPathLog('./logs/client.log');
```

- The log follows the `error_reporting` of PHP , `error_reporting(0)` turns all of it off and removing `E_NOTICE` or `E_WARNING` hides the lines of that level
- An exception inside a [handler](en/handlers.md) does not stop the client , its message is written with `error_log` , so look at the error log of PHP when a handler does nothing
- When you ask for help , the last lines of the log file are the most useful thing to send , but remove your phone number and your tokens from it

---

## Memory

> A client that runs for weeks should not grow , the library frees the memory by itself while it runs and you can tune it with these environment variables

| Name | Default | Meaning |
|------------|------------|------------|
| `GC_INTERVAL` | `60` | Seconds between two runs of the garbage collector of PHP |
| `GC_GROWTH` | `8388608` | The garbage collector also runs when the memory grows by this many bytes |
| `GC_SLACK` | `16777216` | The free memory of PHP is given back to the system when it passes this many bytes |
| `GC_SWEEP` | `300` | Seconds between two cleanups of the unused parts of the schema |

```php
putenv('GC_INTERVAL=30');
```

- Set them before the client starts
- The library does not change the `memory_limit` of PHP , the CLI has no limit by default and a web server usually has one

---

## Updating

```bash
composer update taknone/liveproto
```

- The schema of Telegram is compiled again by itself after the update
- With the `liveproto.php` file of the [Phar](en/installation.md#phar) method there is nothing to do , it keeps the Phar file up to date by itself
- The sessions stay valid , you do not log in again
