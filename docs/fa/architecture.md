# معماری

> اینجا توضیح می‌دهیم کتابخانه از چه پکیج‌هایی ساخته شده و هر کدام چه چیزی می‌آورد، قبل از تغییر دادن سورس کتابخانه این صفحه را بخوانید

---

## پکیج‌ها

> LiveProto به‌تنهایی کار نمی‌کند، کدی که اجرا می‌کنید از چهار پکیج ساخته شده و هر کدام مخزن خودش را دارد

| پکیج | چه چیزی می‌آورد |
|------------|------------|
| [taknone/liveproto](https://github.com/TakNone/LiveProto) | کلاینت، شبکه، رمزنگاری، نشست، آپدیت‌ها، فیلترها و متودهای کتابخانه، همین مخزنی که دارید می‌خوانید |
| [taknone/bootstrapper](https://github.com/TakNone/Bootstrapper) | فایل‌های اسکیمای TL (`api.tl`، `mtproto.tl`، `secret.tl`)، کامپایلری که آن‌ها را به `schema.bin` تبدیل می‌کند و کلاس‌هایی که آن را می‌خوانند، مثل `Tak\Liveproto\Tl\Schema` و `Tak\Liveproto\Tl\TLObject` |
| [taknone/asyncio](https://github.com/TakNone/Asyncio) | حلقه رویداد (Revolt یا Swoole)، سوکت‌ها، فایل‌ها، اتصال‌های دیتابیس و توابع کمکی مثل `async`، `delay` و `retry` |
| `taknone/attributes` | `Tak\Attributes\AttributesEngine` و `Tak\Attributes\ValidatorInterface`، این‌ها اعتبارسنج‌هایی مثل `#[Type('Message')]` را روی آرگومان‌های متودها اجرا می‌کنند |

- Bootstrapper از همان namespace یعنی `Tak\Liveproto\` استفاده می‌کند، پس کلاسی مثل `Tak\Liveproto\Tl\Schema` در پوشه‌ی `src` این مخزن نیست
- اسکیما و [لایه](fa/objects.md#لایه) در Bootstrapper تغییر می‌کنند، نه اینجا
- [phpseclib](https://github.com/phpseclib/phpseclib) تنها وابستگی دیگر Composer است و در `composer.json` به عنوان نیازمندی آمده