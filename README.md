# Cofounder Admin

A Next.js admin dashboard built with Material UI and Axios.

## Tech Stack

- **Next.js 14** - React framework with App Router
- **Material UI (MUI)** - Component library
- **Axios** - HTTP client with global interceptor for token refresh

## Features

- ✅ Next.js 14 with App Router (JavaScript, no TypeScript)
- ✅ Material UI integration with custom theme
- ✅ Global Axios interceptor with automatic token refresh
- ✅ Responsive dashboard layout
- ✅ Login page with form handling
- ✅ Protected routes support

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── layout.js           # Root layout with theme provider
│   ├── page.js             # Home/landing page
│   ├── login/
│   │   └── page.js         # Login page
│   └── dashboard/
│       └── page.js         # Dashboard page
├── lib/
│   └── axios.js            # Axios instance with interceptors
└── theme/
    ├── index.js            # Theme exports
    ├── theme.js            # MUI theme configuration
    └── ThemeProvider.js    # Theme provider component
```

## Axios Interceptor

The Axios interceptor (`src/lib/axios.js`) handles:

- **Automatic token attachment** - Adds Bearer token to all requests
- **Token refresh** - Automatically refreshes expired access tokens
- **Request queuing** - Queues failed requests during token refresh
- **Logout handling** - Redirects to login on refresh failure

### Usage

```javascript
import axiosInstance, { storeTokens, clearTokens } from '@/lib/axios';

// Make authenticated requests
const response = await axiosInstance.get('/api/users');

// Store tokens after login
storeTokens(accessToken, refreshToken);

// Clear tokens on logout
clearTokens();
```

### API Configuration

Set your API base URL in `.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api
```

## Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api
```

## License

MIT
