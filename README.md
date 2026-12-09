# Livraison Pro

منصة مجانية لتسيير الطرود والفريق: تسجيل الطرود، توزيعها على الموزعين، تتبع الحالة، والإحصائيات.
Plateforme gratuite de gestion des colis, des livreurs et des operations (AR / FR).

- الواجهة: HTML + CSS + JavaScript (مستضافة فابور على GitHub Pages)
- المعلومات: Google Sheets (عبر Google Apps Script، فابور)

## الأدوار

| الدور | شنو كيقدر يدير |
|---|---|
| مدير (admin) | كلشي: الطرود، الفريق، الإحصائيات |
| مسير (agent) | يزيد ويعدل الطرود ويوزعهم على الموزعين |
| موزع (livreur) | كيشوف غير الطرود ديالو وكيبدل الحالة ديالهم |
| بائع (vendeur) | اختياري: كيزيد الطرود ديالو وكيشوف الصافي ديالو |

## التثبيت خطوة بخطوة

### 1. Google Sheets + Apps Script
1. حل https://sheets.new وسمي الملف `Livraison`.
2. من الفوق: **Extensions > Apps Script**.
3. مسح الكود اللي كاين، ولصق المحتوى ديال `apps-script/Code.gs`، ومن بعد **Save**.
4. فوق، اختار الدالة `setup` وكليكي **Run**. Google غادي يطلب الإذن: **Review permissions > Advanced > Go to ... (unsafe) > Allow**. هادشي عادي حيت السكريبت ديالك نتا.
5. رجع للـ Sheet: غادي تلقى 4 ديال الأوراق: `Equipe`, `Colis`, `Villes`, `Historique`.
6. فالورقة `Equipe` بدل الرقم `0600000000` بالرقم ديالك، والكود `1234` بكود سري ديالك.

### 2. نشر الـ API
1. ف Apps Script: **Deploy > New deployment**.
2. Type: **Web app**.
3. Execute as: **Me** / Who has access: **Anyone**.
4. **Deploy** ومن بعد نسخ الرابط اللي كيسالي بـ `/exec`.
5. حط الرابط ف `config.js` فـ `API_URL`.

> إلا بدلتي الكود ديال Apps Script من بعد: **Deploy > Manage deployments > Edit > Version: New version > Deploy** باش يبقى نفس الرابط.

### 3. GitHub Pages
1. فالـ repo: **Settings > Pages**.
2. Source: **Deploy from a branch**، Branch: **main** و **/(root)**، ومن بعد **Save**.
3. من بعد دقيقة ولا جوج، الموقع غادي يكون فـ `https://USERNAME.github.io/livraison/`.

## الاستعمال
- زيد الموزعين والمسيرين من صفحة **الفريق** (كل واحد برقم الهاتف ديالو وكود سري).
- المدن وأثمنة التوصيل كيتبدلو مباشرة فالورقة `Villes`.
- أي واحد يقدر يتبع طرد بالرمز ديالو (مثلا `LP000001`) من صفحة الدخول، بلا ما يشوف الهاتف ولا العنوان.

## ملاحظات الأمان
- الكود ديال الموقع عمومي (GitHub Pages فابور كيتطلب repo عمومي)، ولكن المعلومات محفوظة فـ Google Sheets وماكيوصلش ليها حتى واحد بلا رقم الهاتف والكود السري.
- ماتشاركش الملف ديال Google Sheets مع شي حد ماخاصوش.
