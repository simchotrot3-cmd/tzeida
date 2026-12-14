# צידה לדרך: הקמה במסלול חינמי

## איך זה בנוי (ולמה לא נטליפיי)
- **האתר** = קבצים סטטיים בתיקיית `public`. מתארח ב-Cloudflare Pages: רוחב פס ובקשות ללא הגבלה בתוכנית החינמית.
- **הנתונים** = טבלה ב-Supabase (מסד נתונים + התחברות). הגולשים לא פונים אליו בכלל.
- **העבודה הכבדה** (גילוי, כפילויות, ייצוא) רצה ב-GitHub Actions, מחוץ לאתר ובלי מכסת קרדיטים של האתר.
- **זרימה:** גילוי שבועי -> `pending` -> אתם מאשרים -> ייצוא יומי ל-`places.json` -> האתר מתעדכן.

## הקמה (כ-20 דקות, חד פעמי)
1. **Supabase:** פתחו פרויקט חינמי. ב-SQL Editor הריצו את `supabase/schema.sql` אחרי שהחלפתם `PUT_YOUR_EMAIL_HERE` במייל שלכם.
2. **GitHub:** צרו ריפו והעלו אליו את כל התיקייה. ב-Settings -> Secrets -> Actions הוסיפו:
   - `SUPABASE_URL` (מ-Project Settings -> API)
   - `SUPABASE_SERVICE_KEY` (המפתח service_role; לא להדביק בשום קובץ או צ'אט)
3. **Cloudflare Pages:** Connect to Git -> בחרו את הריפו. Build command: ריק. Output directory: `public`.
4. **הפעלה ראשונה:** ב-GitHub -> Actions -> `discover-weekly` -> Run workflow. אחרי דקות יופיעו מקומות בטבלה.

## איך מאשרים מקום (עד שנבנה אזור ניהול)
ב-Supabase -> Table Editor -> `places`: מיינו לפי `score` יורד, בדקו מקום (יש `source_url` ו-`image_url` לתמונה מוצעת), ושנו `status` ל-`published`. אפשר להוסיף `description`, `tip`, `duration`. תגיות כמו `kids`, `couple`, `eu` נכתבות במערך `tags`. למחרת בבוקר (או ידנית דרך `publish-data`) המקום באתר.

## הערות
- `drive_min` הוא הערכה גסה לפי קו אווירי. כדאי לתקן ידנית במקומות שאתם מאשרים.
- התמונות מוצעות מ-Wikimedia Commons כשיש, וצריך לוודא שאין בהן אנשים ולהציג קרדיט.
- ה-workflow היומי נוגע במסד ומונע את ההשהיה של Supabase החינמי אחרי שבוע ללא פעילות.
