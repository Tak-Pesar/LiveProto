# Architecture

> Here we want to explain which packages the library is built from and what each one brings , read it before you change the source of the library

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