# توسعه

> اینجا توضیح می‌دهیم چطور روی سورس خود کتابخانه کار کنید، چطور آن را بگیرید، هر نوع تغییر کجا انجام می‌شود و چطور قبل از فرستادن تغییرتان آن را بررسی کنید، اول [معماری](fa/architecture.md) را بخوانید

---

## گرفتن سورس

> به همه‌ی [پیش‌نیازها](fa/installation.md#پیشنیازها) نیاز دارید، به‌علاوه‌ی `git` و [Composer](https://getcomposer.org)

```bash
git clone https://github.com/TakNone/LiveProto.git

cd LiveProto

composer install
```

- `composer install` وابستگی‌های `composer.json` را در پوشه‌ی `vendor` می‌آورد و Bootstrapper اسکیما را کامپایل می‌کند
- بعد از آن، اسکریپتی که در ریشه‌ی کلون باشد می‌تواند کتابخانه را با `require 'vendor/autoload.php';` بارگذاری کند و همان نسخه‌ی شما از پوشه‌ی `src` اجرا می‌شود

!> این مخزن `composer.lock` ندارد، پس `composer install` جدیدترین نسخه‌هایی از وابستگی‌ها را می‌گیرد که `composer.json` قبول می‌کند

---

## مخزن

> هر نام لینکی به فایل‌های فعلی است، پس همان‌جا را نگاه کنید، نه یک کپی در این صفحه

| مسیر | چه چیزی است |
|------------|------------|
| [src](https://github.com/TakNone/LiveProto/tree/main/src) | کتابخانه |
| [examples](https://github.com/TakNone/LiveProto/tree/main/examples) | اسکریپت‌های کاملی که از کتابخانه استفاده می‌کنند |
| [docs](https://github.com/TakNone/LiveProto/tree/main/docs) | همین وب‌سایت |

---

## کجا را تغییر دهیم

> کاری را که می‌خواهید انجام دهید در این جدول پیدا کنید، هر مسیر سورس فعلی را باز می‌کند و ستون آخر صفحه‌ای از مستندات است که بعد از آن باید به‌روز شود

| می‌خواهید | بروید به | بعد به‌روز کنید |
|------------|------------|------------|
| یک متود کتابخانه اضافه کنید یا تغییر دهید | [src/Tl/Methods](https://github.com/TakNone/LiveProto/tree/main/src/Tl/Methods) | [متودها](fa/methods.md) |
| یک رویداد اضافه کنید | [src/Filters/Events](https://github.com/TakNone/LiveProto/tree/main/src/Filters/Events) | [مدیریت آپدیت‌ها](fa/handlers.md#انواع-رویداد-اختصاصی) و [باند متودها](fa/bound.md) |
| یک فیلتر attribute اضافه کنید | [src/Filters/Filter](https://github.com/TakNone/LiveProto/tree/main/src/Filters/Filter) | [مدیریت آپدیت‌ها](fa/handlers.md#attribute-های-فیلتر-آپدیت) |
| یک فیلتر interface اضافه کنید | [src/Filters/Interfaces](https://github.com/TakNone/LiveProto/tree/main/src/Filters/Interfaces) | [مدیریت آپدیت‌ها](fa/handlers.md#interface-های-فیلتر-آپدیت) |
| یک تنظیم اضافه کنید | [src/Utils](https://github.com/TakNone/LiveProto/tree/main/src/Utils) | [پیکربندی](fa/configuration.md) |
| یک دیتابیس نشست اضافه کنید | [src/Database](https://github.com/TakNone/LiveProto/tree/main/src/Database) | [دیتابیس](fa/database.md) |
| یک پروتکل ترنسپورت اضافه کنید | [src/Network/Protocols](https://github.com/TakNone/LiveProto/tree/main/src/Network/Protocols) | [پیکربندی](fa/configuration.md#protocol) |
| توضیح یک خطای RPC را اضافه کنید | [src/Errors](https://github.com/TakNone/LiveProto/tree/main/src/Errors) | [خطاهای RPC](fa/errors.md) |

- اسکیما و لایه در مخزن [Bootstrapper](https://github.com/TakNone/Bootstrapper) تغییر می‌کنند، حلقه رویداد، سوکت‌ها و اتصال‌های دیتابیس در مخزن [Asyncio](https://github.com/TakNone/Asyncio)

### متودهای کتابخانه

> هر فایل این پوشه یک trait از کلاینت است، پس یک متود public از یک trait به متودی از کلاینت تبدیل می‌شود

- داخل یک trait، `$this` همان کلاینت است، پس متودهای خام و بقیه‌ی متودهای کتابخانه روی آن فراخوانی می‌شوند
- نام متودهای کتابخانه به شکل `snake_case` نوشته می‌شود
- یک trait جدید باید به کلاسی که از بقیه‌ی trait ها استفاده می‌کند هم اضافه شود
- آرگومانی که باید یک آبجکت TL از نوع مشخصی باشد یک attribute اعتبارسنج می‌گیرد، متودی که چنین attribute هایی دارد `protected` تعریف می‌شود تا هنگام فراخوانی از بیرون بررسی شوند

### رویدادها و فیلترها

> رویداد و فیلتر attribute کلاس‌هایی هستند که هر آپدیت را دریافت می‌کنند و وقتی آپدیت برای آن‌ها نباشد `false` برمی‌گردانند، فیلتر interface یک interface خالی است و بررسی آن جای دیگری نوشته می‌شود

- رویداد آبجکتی را برمی‌گرداند که هندلر دریافت می‌کند
- فیلتر attribute وقتی آپدیت قبول شود خود آپدیت را برمی‌گرداند
- فیلتر interface سه تغییر لازم دارد: interface خالی جدید، بررسی آن و نام آن در فهرست `implements` آبجکتی که هندلر دریافت می‌کند، چون PHP نوع آن آبجکت را بررسی می‌کند

### دیتابیس‌های نشست

> درایور کلاسی است که این دو interface را پیاده‌سازی می‌کند

[gist: AbstractDB.php](https://raw.githubusercontent.com/TakNone/LiveProto/refs/heads/main/src/Database/AbstractDB.php ':include :type=code')

[gist: AbstractPeers.php](https://raw.githubusercontent.com/TakNone/LiveProto/refs/heads/main/src/Database/AbstractPeers.php ':include :type=code')

- درایور جدید باید به کلاسی که نشست را بارگذاری و ذخیره می‌کند هم اضافه شود، این کلاس خودش درایورها را پیدا نمی‌کند

---

## بررسی یک تغییر

!> این مخزن نه تست خودکار دارد، نه تحلیل ایستا و نه ورک‌فلویی که روی pull request اجرا شود، پس هر تغییر دستی بررسی می‌شود

1. سینتکس فایل‌هایی را که تغییر داده‌اید با `php -l` بررسی کنید
2. اسکریپتی را اجرا کنید که از چیزی که تغییر داده‌اید استفاده می‌کند، اسکریپت‌های پوشه‌ی [examples](https://github.com/TakNone/LiveProto/tree/main/examples) شروع خوبی هستند، و از [سرورهای آزمایشی](fa/testservers.md) استفاده کنید تا به حساب واقعی نیاز نباشد
3. [لاگ](fa/running.md#لاگها) آن اجرا را بخوانید

---

## انتشار

> انتشار دستی انجام می‌شود، ورک‌فلوی انتشار از تب Actions در GitHub با یک تگ اجرا می‌شود، این خود همان ورک‌فلو است

[gist: php.yml](https://raw.githubusercontent.com/TakNone/LiveProto/refs/heads/main/.github/workflows/php.yml ':include :type=code')
