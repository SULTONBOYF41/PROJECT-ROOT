# Ruhshona raqamlashtirish loyihasi – qisqa qo'llanma (Uzbek tilida)

Ushbu hujjat `RUHSHONA DIGITALIZATION` monoreposi tarkibini va asosiy modullar vazifalarini batafsil tushuntiradi. Loyihada ikki asosiy qism mavjud:

- **backend/** – PostgreSQL bilan ishlovchi TypeScript/Express API, admin tizim uchun yagona ma'lumot markazi.
- **admin/** – Vite/React asosidagi boshqaruv paneli (Uzbek tili interfeysi, SCSS temasi, animatsiyalar va responsive tartiblar).

## 1. Backend tarkibi

| Papka/fayl | Vazifa |
|------------|--------|
| `src/server.ts` | Express ilovasini yaratadi, umumiy middleware'larni ulaydi (`helmet`, `cors`, `morgan`), `/health` endpointini va `/api` marshrutlarini ishga tushiradi. `startServer()` funksiyasi serverni yoqadi va `SIGINT/SIGTERM` signallarini ushlab, bazani toza yopadi. |
| `src/config/env.ts` | `.env` faylini o'qiydi, `zod` orqali majburiy sozlamalarni tekshiradi. `DB_*` hamda `JWT_SECRET`, `JWT_EXPIRES_IN` uchun default qiymatlar qo'yilgan, shuning uchun `.env` bo'lmasa ham dev rejimda server ishga tushadi. |
| `src/db/pool.ts` | PostgreSQL `Pool` obyektini sozlaydi, `query()` va `withTransaction()` yordamchi funksiyalarini taqdim etadi. |
| `src/services/userService.ts` | `getUsers()` filtrlash (qidiruv, rol, filial, manba), sahifalashni qo'llab-quvvatlaydi; `getUserById()` bitta foydalanuvchini qaytaradi. |
| `src/services/orderService.ts` | Buyurtmalar bilan ishlaydi: `getOrders()` (holat, filial, manba, sana bo'yicha filtrlash), `getOrderById()`, `updateOrderStatus()`, `getDashboardSummary()` va `getRecentNotifications()` funksiyalarini jamlaydi. |
| `src/services/adminAuthService.ts` | `admin_users` jadvalidan adminni topish, parolni `bcryptjs` bilan solishtirish, JWT generatsiya qilish va profilni qaytarish funksiyalari. |
| `src/controllers/authController.ts` | `/api/auth/login` va `/api/auth/me` endpointlarini boshqaradi. |
| `src/middlewares/authMiddleware.ts` | `Bearer` tokenni tekshiradi, muvoffaqiyatli bo'lsa `req.user`ga admin profilini joylaydi. |
| `src/routes/authRoutes.ts` | Autentifikatsiya marshrutlari. `POST /login` ochiq, `GET /me` token talab qiladi. |
| `db/schema.sql` | Ma'lumotlar bazasi sxemasi: `signup_source` maydonli `users`, `source` maydonli `orders`, hamda yangi `admin_users` jadvali. |
| `db/seed_admin.sql` | Demo administrator yaratish (email: `admin@ruhshona.uz`, parol: `Admin123!`). `psql -f` orqali qayta ishlaganda parol yangilanadi. |

### Asosiy API endpointlari

- `POST /api/auth/login` – Email/parol asosida kirish, JWT qaytaradi.
- `GET /api/auth/me` – Token orqali admin profilini qaytaradi.
- `GET /api/branches` – Filiallar ro'yxati.
- `GET /api/users` – qidiruv/rol/manba/filial bo'yicha sahifalangan mijozlar.
- `GET /api/users/:id` – mijoz kartasi.
- `GET /api/orders` – buyurtmalar (holat, manba, filial, sana diapazoni, qidiruv).
- `GET /api/orders/:id` – buyurtma tafsilotlari va mahsulotlar.
- `PATCH /api/orders/:id/status` – buyurtma holatini yangilash.
- `GET /api/orders/dashboard/summary` – boshqaruv paneli statistikasi + so'nggi buyurtmalar.
- `GET /api/orders/notifications/latest` – oxirgi buyurtma bildirishnomalari (top-6).

## 2. Admin (frontend) tarkibi

| Papka/fayl | Vazifa |
|------------|--------|
| `src/context/AuthContext.tsx` | JWT tokenni `localStorage`da saqlaydi, `login/logout` funksiyalarini taqdim etadi, profilni `/auth/me` orqali yuklaydi. |
| `src/components/ProtectedRoute.tsx` | Autentifikatsiya holatini tekshiradi, token bo'lmasa `/login` sahifasiga yo'naltiradi. |
| `src/pages/LoginPage.tsx` | Qizil gradientli login sahifasi (standart admin ma'lumotlari bilan to'ldirilgan). |
| `src/layouts/AdminLayout.tsx` | Sidebar + Topbar + kontent kombinatsiyasi, sidebar collapse rejimini boshqaradi. |
| `src/components/Sidebar.tsx` | Menyu: Boshqaruv paneli, Buyurtmalar, Mijozlar, Xodimlar, Ombor, Hisobotlar, Sozlamalar. Pastdagi “Chiqish” tugmasi `logout`ni chaqiradi. |
| `src/components/Topbar.tsx` | Filial filtratori, qidiruv, `NotificationBell`, `ProfileMenu`. Matnlar chapga tekislangan. |
| `src/components/NotificationBell.tsx` | `/orders/notifications/latest` dan so'nggi buyurtmalarni olib, drop-down ko'rinishida chiqaradi. |
| `src/components/ProfileMenu.tsx` | Profil belgisi, admin FIO/email/rolini ko'rsatadi, “Chiqish” tugmasi mavjud. |
| `src/pages/DashboardPage.tsx` | KPI kartalar, so'nggi buyurtmalar jadvalli ko'rinishi (manba ustuni). |
| `src/pages/OrdersPage.tsx` | Buyurtmalar jadvali: holat, manba, sana intervali, qidiruv, filial filtrlari. “Manba” ustuni buyurtmaning kelib chiqishini ko'rsatadi. |
| `src/pages/OrderDetailPage.tsx` | Buyurtma tafsiloti, manbasi, mahsulotlar ro'yxati va holatni o'zgartirish. |
| `src/pages/UsersPage.tsx` | Mijozlar jadvali: rol, manba (web/app/do'kon), filial va qidiruv bo'yicha filtrlash. |
| `src/pages/UserDetailPage.tsx` | Mijoz ma'lumotlari (telefon, filial, manba, rol, yaratilgan/oxirgi faollik). |
| `src/pages/SettingsPage.tsx` & `src/pages/EmployeesPage.tsx` | Hozircha “Tez orada” ko'rinishidagi bo'sh sahifalar. |
| `src/api/client.ts` | Axios konfiguratsiyasi, Authorization header uchun interceptor, token storage helper. |
| `src/api/admin.ts` | Backend bilan ishlovchi barcha funksiyalar (`login`, `fetchMe`, `fetchDashboard`, `fetchOrders`, `updateOrderStatus`, `fetchNotifications`, `fetchUsers`, ...). |

### Frontend funksionalligi

- Uzbek tilidagi UI, qizil mavzudagi dizayn, hover va shadow animatsiyalari.
- JWT asosida autentifikatsiya: `/login` sahifasi, token saqlash, `ProtectedRoute` orqali himoyalangan sahifalar.
- Yuqori panelda ishlaydigan bildirishnoma qo'ng'irog'i va profil menyusi.
- Buyurtmalar va mijozlar bo'limida “Manba” (do'kon, sayt, mobil ilova, Telegram, boshqalar) ko'rsatiladi va filtrlash mumkin.
- Sidebar collapse rejimi asosiy kontentni buzmasdan ishlaydi.
- “Xodimlar” hamda “Sozlamalar” menyu bandlari qo'shildi (mazmuni keyinchalik to'ldiriladi).

## 3. Ishga tushirish bo'yicha eslatmalar

1. **Backend**:
   ```bash
   cd backend
   npm install
   npm run dev
   ```
   - `.env` agar yaratilmagan bo'lsa ham, default qiymatlar bilan server ishlaydi.
   - Demo adminni qo'shish: `psql -h localhost -U postgres -d "Ruhshona Tort" -f db/seed_admin.sql`
     (email: `admin@ruhshona.uz`, parol: `Admin123!`).

2. **Frontend (admin panel)**:
   ```bash
   cd admin
   npm install
   npm run dev
   ```
   Brauzer: `http://localhost:5173`. Kerak bo'lsa `admin/.env` ichida `VITE_API_URL`ni o'zgartiring.

3. **Production build**:
   ```bash
   cd backend && npm run build
   cd ../admin && npm run build
   ```

## 4. Keyingi qadamlar uchun takliflar

- Admin rollarini kengaytirish (faqat o'qish, filial menejeri va hokazo).
- Telegram bot va mobil/veb talabalaridan real bildirishnomalar yuborish.
- “Xodimlar” va “Sozlamalar” sahifalarini ish haqi, ish jadvali va tizim sozlamalari bilan to'ldirish.
- Buyurtmalar va mijozlar uchun kengaytirilgan analitika hisobotlari.
- Avtomatlashtirilgan testlar (unit/integratsion) va CI/CD jarayonini yo'lga qo'yish.

Ushbu hujjat loyihaning asosiy komponentlarini tezda tushunish va yangi jamoa a'zolarini ishga jalb qilishga yordam beradi.
