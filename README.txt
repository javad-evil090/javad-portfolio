JAVAD PORTFOLIO — GITHUB PAGES EDITION

این نسخه برای انتشار رایگان سایت با GitHub Pages آماده شده است.
ظاهر اصلی سایت حفظ شده و بخش پروژه‌ها از فایل projects.json خوانده می‌شود.

روش انتشار سایت:
1) وارد GitHub شو و یک Repository بساز (مثلاً javad-portfolio).
2) تمام محتویات همین پوشه را در ریشه Repository آپلود کن؛ index.html باید در ریشه باشد.
3) در Settings > Pages، گزینه Deploy from a branch را انتخاب کن.
4) Branch را روی main و Folder را روی /(root) قرار بده و Save کن.
5) آدرس سایت پس از فعال شدن Pages در همان صفحه نمایش داده می‌شود.

روش افزودن عکس بازی:
1) در Repository پوشه assets بساز.
2) عکس کاور را داخل assets آپلود کن؛ مثلاً assets/my-game-cover.jpg
3) در projects.json یک پروژه به آرایه projects اضافه کن و مسیر عکس را در image بنویس.

روش افزودن فایل دانلود بازی (پیشنهادی):
1) در Repository بخش Releases > Draft a new release را باز کن.
2) یک Tag مثل v1.0.0 و عنوان نسخه بساز.
3) فایل ZIP یا APK بازی را در قسمت Attach binaries by dropping them here آپلود کن و Release را منتشر کن.
4) لینک فایل Release را در downloads[].url داخل projects.json قرار بده.

نمونه projects.json:
{
  "projects": [
    {
      "title": "My Game",
      "titleFa": "بازی من",
      "category": "Game",
      "version": "v1.0.0",
      "tags": "PC / DEMO",
      "desc": "A short game description.",
      "descFa": "توضیح کوتاه بازی.",
      "image": "assets/my-game-cover.jpg",
      "published": true,
      "downloads": [
        { "label": "دانلود نسخه ویندوز", "url": "https://github.com/USERNAME/REPOSITORY/releases/download/v1.0.0/MyGame.zip" }
      ]
    }
  ]
}

نکات مهم:
- USERNAME و REPOSITORY و نام فایل و Tag را با اطلاعات واقعی خودت عوض کن.
- GitHub Pages فقط سایت استاتیک را میزبانی می‌کند؛ فایل بازی را در Releases بگذار، نه در فایل‌های سایت.
- بازدیدکننده فقط لینک دانلود می‌بیند؛ امکان آپلود عمومی وجود ندارد.
- برای تغییر سایت یا اضافه‌کردن پروژه، projects.json و عکس را در GitHub ویرایش/آپلود کن؛ بعد از انتشار خودکار به‌روزرسانی می‌شود.
- فایل‌های بازی حجیم را با توجه به محدودیت‌های فعلی GitHub Releases و قوانین GitHub منتشر کن.


گالری رندرهای Blender (افزوده‌شده):
1) در ریشه Repository وارد پوشه assets شوید و پوشه 3d-renders را بسازید.
2) همه عکس‌های JPG/JPEG/PNG/WEBP/GIF/AVIF را می‌توانید هم‌زمان در این پوشه آپلود کنید.
3) لازم نیست فایل JSON را دستی ویرایش کنید؛ گالری با خواندن فهرست عمومی همین پوشه در GitHub به‌صورت خودکار عکس‌ها را نمایش می‌دهد.
4) نام فایل‌ها را ترجیحاً مرتب بگذارید (مثلاً render-001.png، render-002.webp).
5) پس از Commit، سایت را رفرش کنید؛ با لمس هر عکس، تصویر بزرگ باز می‌شود.
توجه: پوشه باید در مخزن عمومی با مسیر دقیق assets/3d-renders و شاخه main باشد.


گالری ویدئوها (افزوده‌شده):
1) در ریشه Repository وارد assets شوید و پوشه‌ای با نام دقیق videos بسازید.
2) فایل‌های ویدئویی MP4 یا WebM را داخل assets/videos آپلود کنید.
3) پس از Commit، سایت فهرست پوشه را از GitHub می‌خواند و ویدئوها را خودکار در بخش Video Showcase نمایش می‌دهد.
4) با لمس کارت هر ویدئو، پلیر باز می‌شود و امکان پخش، توقف و تمام‌صفحه وجود دارد.
5) برای سازگاری بهتر، MP4 با کدک H.264 و صدای AAC پیشنهاد می‌شود. فایل‌های حجیم را در صورت نیاز در GitHub Releases قرار بده و لینک آن‌ها را به‌صورت جداگانه به پروژه اضافه کن.
توجه: فایل‌های مخزن GitHub محدودیت حجم دارند؛ برای فایل‌های بزرگ‌تر از حد مجاز مخزن از پوشه videos استفاده نکن. ویدئوها را عمومی نگه دار تا سایت بتواند آن‌ها را نمایش دهد.


فیلترهای دسته‌بندی نمونه‌کار (به‌روزرسانی):
- همه: پروژه‌های بازی/کدنویسی/سایر به‌همراه گالری رندرها و ویدئوها نمایش داده می‌شود.
- بازی‌ها: فقط پروژه‌های بازی نمایش داده می‌شوند.
- رندرهای سه‌بعدی: فقط گالری عکس‌های assets/3d-renders نمایش داده می‌شود.
- ویدئوها: فقط گالری ویدئوهای assets/videos نمایش داده می‌شود.
- کدنویسی و سایر: فقط پروژه‌های همان دسته نمایش داده می‌شوند.
Portfolio filters: All, Games, 3D Renders, Videos, and Code. The Other filter has been removed. Each category displays only its matching section; All displays every section.
