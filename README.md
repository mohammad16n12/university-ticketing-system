# 🎓 سامانه یکپارچه تیکتینگ و ارجاع درخواست‌های دانشجویی

پورتال جامع ثبت، پیگیری و مدیریت درخواست‌های دانشجویی دانشگاه صنعتی نوشیروانی بابل با قابلیت ارجاع بین واحدها، مکاتبات دوطرفه و ثبت خودکار تاریخچه عملیات (Audit Log).

## ✨ قابلیت‌های کلیدی

- **کنترل دسترسی مبتنی بر نقش (RBAC):** تفکیک کامل پنل دانشجو و کنسول مدیریت (Admin Console) با احراز هویت JWT.
- **صدور کد رهگیری اختصاصی:** تولید خودکار کد پیگیری منحصربه‌فرد (`NIT-XXXXXX`) برای هر درخواست و نمایش نوار پیشرفت وضعیت.
- **ارجاع بین‌واحدی و مکاتبات:** امکان ارجاع تیکت میان واحدهای مختلف دانشگاه، ثبت پاسخ رسمی و تغییر خودکار وضعیت.
- **ثبت تاریخچه ممیزی (Audit Trail):** ثبت دقیق تمام تغییرات وضعیت، ارجاعات و پاسخ‌ها به همراه نام عامل و زمان اجرا.
- **مدیریت پویا (CRUD):** تعریف و مدیریت واحدهای سازمانی و موضوعات تیکت از طریق پنل ادمین.
- **رابط کاربری مدرن:** طراحی واکنش‌گرا (Responsive) با پشتیبانی از حالت روشن و تاریک (Dark/Light Mode).

## 🛠 فناوری‌های استفاده‌شده

| بخش          | تکنولوژی‌ها                                                                       |
| :----------- | :-------------------------------------------------------------------------------- |
| **Backend**  | Python, Django, Django REST Framework (DRF), SimpleJWT, drf-spectacular (Swagger) |
| **Frontend** | React, TypeScript, Vite, Tailwind CSS, TanStack React Query, Zustand, Axios       |
| **Database** | SQLite (Development) / PostgreSQL-ready                                           |

## 🚀 راهنمای اجرای پروژه

### ۱. راه‌اندازی Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # در ویندوز: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env      # مقادیر محیطی را تنظیم کنید
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

مستندات API (Swagger) پس از اجرا در آدرس `http://127.0.0.1:8000/api/docs/` در دسترس است.

### ۲. راه‌اندازی Frontend

```bash
cd frontend
npm install
npm run dev
```

رابط کاربری روی آدرس `http://localhost:5173/` اجرا می‌شود.

## 👥 اعضای تیم و تقسیم وظایف

| نام عضو          | نقش در پروژه                 | حوزه مسئولیت                                               |
| :--------------- | :--------------------------- | :--------------------------------------------------------- |
| **محمد نوربخش**  | Backend Lead & DevOps        | زیرساخت Django، احراز هویت JWT، مدیریت واحدها و معماری Git |
| **معین نوروزی**  | Backend Core & QA            | موتور تیکتینگ، ارجاع، مکاتبات، Audit Log و تست‌های خودکار  |
| **فاطمه رحمانی** | Frontend Lead & UI/UX        | زیرساخت React/Vite، صفحه ورود، تم روز/شب و داشبورد دانشجو  |
| **آرین محسنی**   | Frontend Admin & Integration | هوک‌های React Query، پنل مدیریت ادمین و اتصال نهایی سیستم  |
