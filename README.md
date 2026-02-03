# 🎨 PlagCheck Frontend

[![React](https://img.shields.io/badge/React-18.3-blue.svg)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6.0-purple.svg)](https://vitejs.dev)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-cyan.svg)](https://tailwindcss.com)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**PlagCheck Frontend** adalah antarmuka pengguna modern untuk sistem deteksi plagiarisme dan konten AI. Dibangun dengan React 18, Vite, dan TailwindCSS untuk pengalaman yang cepat dan responsif.

---

## ✨ Fitur Utama

| Fitur | Deskripsi |
|-------|-----------|
| 🏠 **Landing Page** | Homepage dengan text editor untuk cek plagiarisme |
| 📊 **Result Page** | Tampilan hasil dengan highlight plagiarisme & AI |
| 👤 **User Dashboard** | Dashboard pengguna dengan statistik |
| 📜 **History** | Riwayat pengecekan dengan pagination |
| 💳 **Pricing & Checkout** | Halaman pricing dan pembayaran |
| 🛡️ **Admin Panel** | Panel admin lengkap dengan sidebar |
| 🔐 **Authentication** | Login, Register dengan JWT |
| 📱 **Responsive** | Mobile-first design |

---

## 🏗️ Arsitektur Project

```
frontend/
├── public/                     # Static assets
├── src/
│   ├── components/
│   │   ├── layout/             # Layout components
│   │   │   ├── Header.jsx      # Main navigation
│   │   │   ├── AdminLayout.jsx # Admin sidebar layout
│   │   │   └── ProtectedRoute.jsx
│   │   ├── shared/             # Reusable components
│   │   └── ui/                 # UI primitives
│   ├── context/
│   │   └── AuthContext.jsx     # Authentication state
│   ├── hooks/                  # Custom React hooks
│   ├── pages/
│   │   ├── public/             # Public pages
│   │   │   ├── Home.jsx        # Landing + text input
│   │   │   ├── Result.jsx      # Check results
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Pricing.jsx
│   │   │   └── Checkout.jsx
│   │   ├── user/               # Protected user pages
│   │   │   ├── Dashboard.jsx
│   │   │   ├── History.jsx
│   │   │   └── Profile.jsx
│   │   └── admin/              # Admin-only pages
│   │       ├── Dashboard.jsx
│   │       ├── Users.jsx
│   │       ├── Plans.jsx
│   │       ├── Payments.jsx
│   │       ├── Corpus.jsx
│   │       └── Settings.jsx
│   ├── services/
│   │   └── api.js              # API client (Axios)
│   ├── utils/                  # Helper functions
│   ├── App.jsx                 # Main app + routing
│   ├── main.jsx                # Entry point
│   └── index.css               # Global styles
├── .env.example
├── vite.config.js
├── tailwind.config.js
└── package.json
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm atau yarn
- Backend API running (lihat [api_plagcheck](https://github.com/muris11/api_plagcheck))

### Installation

```bash
# Clone repository
git clone https://github.com/muris11/frontend_plagcheck.git
cd frontend_plagcheck

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit VITE_API_URL sesuai backend kamu

# Run development server
npm run dev
```

### Akses Aplikasi

- **Development**: http://localhost:3000
- **Preview Build**: `npm run preview`

---

## 📄 Pages & Routes

### 🌐 Public Routes

| Route | Page | Deskripsi |
|-------|------|-----------|
| `/` | Home | Landing page dengan text input |
| `/result/:checkId` | Result | Hasil pengecekan plagiarisme |
| `/login` | Login | Halaman login |
| `/register` | Register | Halaman registrasi |
| `/pricing` | Pricing | Daftar paket berlangganan |
| `/checkout/:planId` | Checkout | Proses pembayaran |

### 👤 User Routes (Protected)

| Route | Page | Deskripsi |
|-------|------|-----------|
| `/dashboard` | Dashboard | Dashboard pengguna |
| `/history` | History | Riwayat pengecekan |
| `/profile` | Profile | Profil & settings |

### 🛡️ Admin Routes (Admin Only)

| Route | Page | Deskripsi |
|-------|------|-----------|
| `/admin` | Dashboard | Admin dashboard & stats |
| `/admin/users` | Users | Manajemen pengguna |
| `/admin/plans` | Plans | Manajemen paket |
| `/admin/payments` | Payments | Review pembayaran |
| `/admin/corpus` | Corpus | Manajemen dokumen corpus |
| `/admin/settings` | Settings | Konfigurasi sistem |

---

## 🔧 Configuration

### Environment Variables

```env
# API Base URL
VITE_API_URL=http://localhost:8000

# App Configuration
VITE_APP_NAME=PlagCheck
VITE_APP_VERSION=1.0.0

# Feature Flags
VITE_ENABLE_DARK_MODE=false
VITE_ENABLE_PWA=false
```

### Vite Configuration

```javascript
// vite.config.js highlights
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  },
  build: {
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom', 'axios'],
          charts: ['recharts'],
          ui: ['lucide-react']
        }
      }
    }
  }
})
```

---

## 🧩 Key Components

### AuthContext
```jsx
// Penggunaan
import { useAuth } from './context/AuthContext';

function MyComponent() {
  const { user, login, logout, loading } = useAuth();
  // ...
}
```

### ProtectedRoute
```jsx
// User route
<ProtectedRoute>
  <Dashboard />
</ProtectedRoute>

// Admin-only route
<ProtectedRoute allowAdminOnly={true}>
  <AdminDashboard />
</ProtectedRoute>
```

### API Service
```jsx
import { publicApi, authApi, premiumApi, adminApi } from './services/api';

// Public check
const result = await publicApi.submitCheck(text);

// Authenticated check
const result = await premiumApi.submitCheck(text);
```

---

## 📦 Scripts

| Script | Command | Deskripsi |
|--------|---------|-----------|
| Dev | `npm run dev` | Start development server |
| Build | `npm run build` | Build for production |
| Preview | `npm run preview` | Preview production build |
| Lint | `npm run lint` | Run ESLint |

---

## 🎨 Styling

Project menggunakan **TailwindCSS** dengan konfigurasi custom:

```javascript
// tailwind.config.js
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // Custom colors, fonts, etc.
    }
  }
}
```

---

## 📦 Deployment

### Build Production

```bash
# Build
npm run build

# Output di folder dist/
```

### cPanel
1. Upload isi folder `dist/` ke `public_html`
2. Tambahkan `.htaccess` untuk SPA routing:
```apache
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^ index.html [L]
```

### Vercel / Netlify
```bash
# Vercel
npx vercel

# Netlify
npx netlify deploy --prod
```

---

## 🔗 Related

- **Backend API**: [api_plagcheck](https://github.com/muris11/api_plagcheck)

---

## 📄 License

MIT License - lihat [LICENSE](LICENSE) untuk detail.

---

## 👨‍💻 Author

**Muris** - [@muris11](https://github.com/muris11)

---

## 🙏 Acknowledgments

- [React](https://react.dev/) - UI Library
- [Vite](https://vitejs.dev/) - Build tool
- [TailwindCSS](https://tailwindcss.com/) - CSS framework
- [React Router](https://reactrouter.com/) - Routing
- [Axios](https://axios-http.com/) - HTTP client
- [Recharts](https://recharts.org/) - Charts
- [Lucide](https://lucide.dev/) - Icons
