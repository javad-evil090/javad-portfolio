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
