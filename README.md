# Логин система – React + Firebase

## Стартиране

1. **Създай проект** в https://console.firebase.google.com → добави **Web app** (иконката `</>`).
   Копирай `.env.example` като `.env` и попълни стойностите от config-а на приложението.
2. **Authentication → Get started → Sign-in method** → включи **Email/Password**.
3. **Authentication → Settings → User actions**: провери, че **Email enumeration protection** е включена.
4. **Authentication → Templates**: отвори „Email address verification“ → молив → **Customize action URL**
   → `http://localhost:5173/auth/action` → Save. Това важи за всички шаблони, включително „Password reset“.
   Така линковете от имейлите водят към твоите страници, а не към тези на Firebase.
5. **Firestore Database → Create database** (production mode) → таб **Rules** → постави
   съдържанието на `firestore.rules` → **Publish**.
6. **Защита от ботове (Cloudflare Turnstile)**:
   - В `.env`: `VITE_TURNSTILE_SITE_KEY` и `VITE_CAPTCHA_URL=http://localhost:8787`.
   - Във втори терминал (тестов secret, винаги минава):
     `npx wrangler dev worker/index.js --var TURNSTILE_SECRET:1x0000000000000000000000000000000AA --var ORIGIN:http://localhost:5173`
7. `npm install`, след това `npm run dev`.
8. **Админ:** Firestore → колекция `users` → твоя документ → смени полето `role` на `admin`.
   Конзолата заобикаля правилата, а потребителите от сайта не могат да направят това.

## Къде е всяко изискване

| Изискване | Къде |
|---|---|
| Регистрация (име, имейл, парола) | `src/pages/Register.jsx` |
| Профили в база | Firestore колекция `users/{uid}`, записва се в `Register.jsx` |
| Потвърждение на имейл | `sendEmailVerification` в `Register.jsx`, обработка в `src/pages/AuthAction.jsx` |
| Вход / изход | `src/pages/Login.jsx`, `src/components/Header.jsx` |
| Забравена парола | `ForgotPassword.jsx`, нова парола в `AuthAction.jsx` |
| Запазване на сесията („Запомни ме“) | `setPersistence` в `Login.jsx`, `onAuthStateChanged` в `AuthContext.jsx` |
| Защита на страниците | `src/components/ProtectedRoute.jsx` |
| Защита на базата (Security Rules) | `firestore.rules` |
| Защита от ботове | Cloudflare Turnstile (`Turnstile.jsx`, `worker/index.js`), honeypot поле и проверка за твърде бързо попълване в `Register.jsx` |
| Допълнителни мерки (6.00) | сила на паролата, проверка за изтекли пароли, смяна на паролата с потвърждение на старата, ограничаване на опитите за вход, изход при неактивност, роли user/admin, лог на входовете, защита от изброяване на имейли, правила, забраняващи смяна на ролята |

> Двуфакторна автентикация и политика за пароли на сървъра изискват ъпгрейд към
> Identity Platform (Authentication → Settings). Не са задължителни за проекта.
