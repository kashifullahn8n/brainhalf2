# BrainHalf Frontend - Next.js 16 Application

This is the frontend for BrainHalf, a privacy-first AI career and document productivity platform. Built with Next.js 16 (App Router), React 19, TypeScript, and Tailwind CSS.

## 🚀 Features

- **Next.js 16** with App Router for optimal performance
- **TypeScript** for type safety
- **Tailwind CSS 4** for utility-first styling
- **Framer Motion** for animations
- **Zustand** for state management
- **Lucide React** for icons
- **PDF processing** with pdf-lib, jsPDF, html2canvas
- **SEO optimized** with automatic sitemap and robots.txt
- **Internationalization** support with i18n
- **Authentication** with Google OAuth and JWT

## 📁 Project Structure

```
frontend/
├── src/
│   ├── app/                    # Next.js 16 App Router pages
│   │   ├── (routes)/          # All application routes
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Home page
│   │   └── globals.css        # Global styles
│   ├── components/            # Reusable React components
│   ├── views/                 # Page-level components
│   ├── services/              # API services
│   ├── store/                 # Zustand stores
│   ├── context/               # React contexts
│   ├── hooks/                 # Custom React hooks
│   ├── lib/                   # Utility libraries
│   └── types/                 # TypeScript type definitions
├── public/                    # Static assets
├── package.json              # Dependencies
├── next.config.ts            # Next.js configuration
├── tailwind.config.js        # Tailwind CSS configuration
└── tsconfig.json             # TypeScript configuration
```

## 🛠 Development

### Prerequisites
- Node.js 20+ and npm/yarn
- Backend API running (see backend README)

### Installation

```bash
cd frontend
npm install
```

### Environment Setup

Copy the example environment file:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your configuration:
```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
```

### Running the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production

```bash
npm run build
npm start
```

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Environment Variables for Production
- `NEXT_PUBLIC_API_URL`: Your production backend URL (e.g., https://api.brainhalf.com)
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID`: Google OAuth client ID
- `NEXT_PUBLIC_GA_ID`: Google Analytics measurement ID (optional)

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## 📦 Key Dependencies

- **Next.js 16**: React framework with App Router
- **React 19**: Latest React version
- **TypeScript**: Type safety
- **Tailwind CSS 4**: Utility-first CSS framework
- **Framer Motion**: Animation library
- **Zustand**: State management
- **Lucide React**: Icon library
- **pdf-lib**: PDF manipulation
- **axios**: HTTP client

## 🔧 Configuration Files

- `next.config.ts`: Next.js configuration with optimized settings
- `tailwind.config.js`: Tailwind CSS customization
- `postcss.config.mjs`: PostCSS configuration
- `eslint.config.js`: ESLint configuration
- `tsconfig.json`: TypeScript configuration

## 🎯 Performance Optimization

- **Image Optimization**: Automatic with Next.js Image component
- **Code Splitting**: Automatic route-based code splitting
- **Lazy Loading**: Dynamic imports for heavy components
- **Partial Prerendering**: Hybrid rendering for optimal performance
- **Edge Runtime**: API routes run on Vercel Edge Network

## 📄 License

MIT License - see the [LICENSE](../LICENSE) file for details.

## 🤝 Contributing

Please read [CONTRIBUTING.md](../CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

## 🆘 Support

For support, email support@brainhalf.com or create an issue in the GitHub repository.
