# 🎬 ELITE FILM — Vercel Deploy Qo'llanmasi

Ushbu loyiha **React 19 + TypeScript + Vite + Tailwind CSS + Google Firebase Firestore** texnologiyalarida yaratilgan.

---

## 🚀 1-USUL: GitHub orqali Vercel-ga yuklash (Eng qulay va avtomatik)

1. **Loyiha fayllarini GitHub-ga yuklang**:
   - Google AI Studio menyusidan loyihani **ZIP** qilib yuklab oling yoki to'g'ridan-to'g'ri **GitHub**ga export qiling.
   - O'z GitHub hisobingizda yangi repozitoriya ochib fayllarni yuklang (`git push`).

2. **Vercel-ga kiring**:
   - [vercel.com](https://vercel.com) saytiga kiring va GitHub profilingiz orqali kiring.
   - **"Add New..."** -> **"Project"** tugmasini bosing.
   - GitHub'dagi `elitefilm` repozitoriyangiz yonidagi **"Import"** tugmasini bosing.

3. **Deploy qilish**:
   - **Framework Preset**: `Vite` (Vercel buni o'zi avtomatik aniqlaydi)
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **"Deploy"** tugmasini bosing.
   - 30 soniyada saytingiz tayyor bo'ladi va sizga bepul `https://sizning-saytingiz.vercel.app` domeni beriladi!

---

## ⚡ 2-USUL: Vercel CLI orqali (Terminalda 1 ta buyruq bilan)

Kompyuteringiz terminalida (loyiha papkasida) quyidagilarni bajaring:

```bash
# 1. Vercel dasturini o'rnating
npm install -g vercel

# 2. Deploy qiling
vercel --prod
```

---

## 📁 Loyiha tarkibi
- `vercel.json` — SPA routing va havolalarni to'g'ri ishlashini ta'minlovchi konfiguratsiya.
- `firebase-applet-config.json` — Ma'lumotlar bazasi va autentifikatsiya konfiguratsiyasi.
- `src/` — Barcha dastur kodlari va komponentlar.
- `dist/` — Ishga tayyor kompyuterlashtirilgan fayllar.
