# vnpost-web

Giao diện web cho 4 hệ thống VNPOST Map. Angular 16.2, TypeScript 5.1, RxJS 7.8, không dùng thư viện UI ngoài.

```
src/app/
  core/     singleton: interceptor JWT, lưu token
  api/      client gọi 4 backend, kiểu dữ liệu
  shared/   component dùng chung, tự viết
  pages/    map (HT1), moderation (HT2), appeal (HT3), admin (HT4), tải lazy theo route
```

## Chạy

Cần Node 18 (`nvm use`).

```bash
npm install
npm start          # http://localhost:4200, gọi backend ở localhost:8081-8084
npm test           # Karma + Jasmine
npm run test:ci    # chạy một lần trên Chrome headless, như CI
npm run build
```

Địa chỉ backend nằm trong `src/environments/`. Đây là URL công khai, không đặt secret ở đây.
