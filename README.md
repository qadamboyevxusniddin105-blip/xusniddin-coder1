# xusniddin coder

Shaxsiy blog: React + Vite + Tailwind, ma'lumotlar Firebase (Firestore) da.

- Sayt: https://qadamboyevxusniddin105-blip.github.io/xusniddin-coder1/
- Admin panel: https://qadamboyevxusniddin105-blip.github.io/xusniddin-coder1/admin.html

`main` branchiga push qilinganda GitHub Actions saytni build qilib GitHub Pages'ga joylaydi.

## Admin panel

- **Tahlil** — kunlik ko'rishlar grafigi, eng ko'p o'qilgan postlar, so'nggi xabarlar.
- **Postlar** — yangi post yozish (EN / UZ / RU), tahrirlash, qoralama qilish, o'chirish.
- **Xabarlar** — o'quvchilar qoldirgan fikrlar: qidirish, email orqali javob yozish, o'chirish.

Kirish Google akkaunt orqali. Ruxsat berilgan akkaunt `src/lib/adminConfig.ts` va
`firestore.rules` dagi `isAdmin()` da yozilgan — ikkalasini birga o'zgartiring.

### Bir martalik Firebase sozlamalari

[Firebase Console](https://console.firebase.google.com/) → `starry-spirit-lhh41` loyihasi:

1. **Firestore Database** → `ai-studio-xusniddincoder-…` bazasi → **Rules** →
   `firestore.rules` faylidagi matnni joylang → **Publish**.
2. **Authentication** → **Sign-in method** → **Google** → yoqing.
3. **Authentication** → **Settings** → **Authorized domains** →
   `qadamboyevxusniddin105-blip.github.io` ni qo'shing.

## Lokal ishga tushirish

```bash
npm install
npm run dev
```

Firebase emulyatorlari bilan sinash (Java 21 va `firebase-tools@14` kerak):

```bash
firebase emulators:start --only firestore,auth --project starry-spirit-lhh41
VITE_USE_EMULATORS=true npm run dev
```
