# Development

> Here we want to explain how to work on the source of the library itself , how to get it , where each kind of change goes and how to check your change before you send it , read [Architecture](en/architecture.md) first

---

## Getting the source

> You need everything of the [requirements](en/installation.md#requirements) , plus `git` and [Composer](https://getcomposer.org)

```bash
git clone https://github.com/TakNone/LiveProto.git

cd LiveProto

composer install
```

- `composer install` brings the dependencies of `composer.json` into the `vendor` folder and Bootstrapper compiles the schema
- After that a script in the root of the clone can load the library with `require 'vendor/autoload.php';` and it runs your copy of the `src` folder

!> The repository has no `composer.lock` , so `composer install` takes the newest versions of the dependencies that `composer.json` accepts

---

## Repository

> Every name is a link to the current files , so look there and not at a copy on this page

| Path | What it is |
|------------|------------|
| [src](https://github.com/TakNone/LiveProto/tree/main/src) | The library |
| [examples](https://github.com/TakNone/LiveProto/tree/main/examples) | Complete scripts that use the library |
| [docs](https://github.com/TakNone/LiveProto/tree/main/docs) | This website |

---

## Where to change

> Find what you want to do in this table , every path opens the current source and the last column is the page of the docs to update after it

| You want to | Go to | Then update |
|------------|------------|------------|
| Add or change a library method | [src/Tl/Methods](https://github.com/TakNone/LiveProto/tree/main/src/Tl/Methods) | [Methods](en/methods.md) |
| Add an event | [src/Filters/Events](https://github.com/TakNone/LiveProto/tree/main/src/Filters/Events) | [Update Handlers](en/handlers.md#custom-event-types) and [Bound Methods](en/bound.md) |
| Add an attribute filter | [src/Filters/Filter](https://github.com/TakNone/LiveProto/tree/main/src/Filters/Filter) | [Update Handlers](en/handlers.md#update-filter-attributes) |
| Add an interface filter | [src/Filters/Interfaces](https://github.com/TakNone/LiveProto/tree/main/src/Filters/Interfaces) | [Update Handlers](en/handlers.md#update-filter-interfaces) |
| Add a setting | [src/Utils](https://github.com/TakNone/LiveProto/tree/main/src/Utils) | [Configuration](en/configuration.md) |
| Add a session database | [src/Database](https://github.com/TakNone/LiveProto/tree/main/src/Database) | [Database](en/database.md) |
| Add a transport protocol | [src/Network/Protocols](https://github.com/TakNone/LiveProto/tree/main/src/Network/Protocols) | [Configuration](en/configuration.md#protocol) |
| Add the description of an RPC error | [src/Errors](https://github.com/TakNone/LiveProto/tree/main/src/Errors) | [RPC Errors](en/errors.md) |

- The schema and the layer are changed in the [Bootstrapper](https://github.com/TakNone/Bootstrapper) repository , the event loop , the sockets and the database connections in the [Asyncio](https://github.com/TakNone/Asyncio) repository

### Library methods

> Each file of the folder is a trait of the client , so a public method of a trait becomes a method of the client

- Inside a trait , `$this` is the client , so the raw methods and the other library methods are called on it
- The names of the library methods are written in `snake_case`
- A new trait must also be added to the class that uses the other traits
- An argument that must be a TL object of a specific type gets a validator attribute , a method with such attributes is declared `protected` so that they are checked when it is called from outside

### Events and filters

> An event and an attribute filter are classes that receive every update and return `false` when it is not for them , an interface filter is an empty interface and its check is written somewhere else

- An event returns the object that the handler receives
- An attribute filter returns the update itself when it passes
- An interface filter needs three changes , the new empty interface , its check and its name in the `implements` list of the object that the handler receives , because PHP checks the type of that object

### Session databases

> A driver is a class that implements these two interfaces

[gist: AbstractDB.php](https://raw.githubusercontent.com/TakNone/LiveProto/refs/heads/main/src/Database/AbstractDB.php ':include :type=code')

[gist: AbstractPeers.php](https://raw.githubusercontent.com/TakNone/LiveProto/refs/heads/main/src/Database/AbstractPeers.php ':include :type=code')

- A new driver must also be added to the class that loads and saves the session , it does not find the drivers by itself

---

## Checking a change

!> This repository has no automated tests , no static analysis and no workflow that runs on a pull request , so a change is checked by hand

1. Check the syntax of the files you changed with `php -l`
2. Run a script that uses what you changed , the scripts of the [examples](https://github.com/TakNone/LiveProto/tree/main/examples) folder are a good start , and use the [Test Servers](en/testservers.md) so that a real account is not needed
3. Read the [log](en/running.md#logs) of the run

---

## Releases

> A release is made by hand , the release workflow is started from the Actions tab of GitHub with a tag , this is the workflow itself

[gist: php.yml](https://raw.githubusercontent.com/TakNone/LiveProto/refs/heads/main/.github/workflows/php.yml ':include :type=code')
