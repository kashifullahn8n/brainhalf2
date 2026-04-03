# 🚀 Vercel Deployment Guide

This guide walks you through deploying the BrainHalf frontend to Vercel.

## Prerequisites

1. **Vercel Account**: Sign up at [vercel.com](https://vercel.com)
2. **GitHub Repository**: Your code should be on GitHub
3. **Domain**: Optional, but recommended (brainhalf.com)

## Deployment Steps

### 1. Connect Repository to Vercel

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click "Add New" → "Project"
3. Import your GitHub repository: `kashifullah2/brainhalf`
4. Select the `frontend` directory as the root directory

### 2. Configure Environment Variables

Add the following environment variables in Vercel dashboard:

#### Required Variables:
```
NEXT_PUBLIC_API_URL=https://api.brainhalf.com  # Your Lightsail backend URL
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
NEXT_PUBLIC_APP_NAME=BrainHalf
NEXT_PUBLIC_APP_ENVIRONMENT=production
```

#### Optional Variables (for analytics):
```
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX  # Google Analytics 4
NEXT_PUBLIC_SENTRY_DSN=your-sentry-dsn
```

### 3. Configure Build Settings

Vercel will automatically detect Next.js and use these settings:

- **Framework Preset**: Next.js
- **Build Command**: `npm run build`
- **Output Directory**: `.next`
- **Install Command**: `npm install`

### 4. Custom Domain Setup (Optional)

1. In Vercel project settings, go to "Domains"
2. Add your domain: `brainhalf.com`
3. Follow DNS configuration instructions:
   - Add A record pointing to Vercel's IP addresses
   - Or add CNAME record to `cname.vercel-dns.com`

### 5. Environment-Specific Deployments

#### Production (main branch)
- Automatic deployments on push to `main`
- Domain: `brainhalf.com`
- Environment: `production`

#### Preview (feature branches)
- Automatic deployments for PRs
- Domain: `*.vercel.app`
- Environment: `preview`

#### Development (develop branch)
- Automatic deployments on push to `develop`
- Domain: `dev.brainhalf.vercel.app`
- Environment: `development`

## Environment Configuration

### Production Environment
```bash
# Vercel Dashboard → Project → Settings → Environment Variables
NEXT_PUBLIC_API_URL=https://api.brainhalf.com
NEXT_PUBLIC_GOOGLE_CLIENT_ID=production-client-id.apps.googleusercontent.com
NEXT_PUBLIC_APP_ENVIRONMENT=production
NEXT_PUBLIC_SITE_URL=https://brainhalf.com
```

### Development Environment
```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_GOOGLE_CLIENT_ID=development-client-id.apps.googleusercontent.com
NEXT_PUBLIC_APP_ENVIRONMENT=development
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## Performance Optimization

### 1. Enable Edge Functions
- API routes automatically run on Vercel Edge Network
- Configure in `next.config.ts` with `runtime: 'edge'` for specific routes

### 2. Image Optimization
- Next.js Image Optimization is automatically enabled on Vercel
- Images are served from Vercel's global CDN
- Configure remote patterns in `next.config.ts`

### 3. Caching Strategy
- Static assets: 1 year cache (configured in `vercel.json`)
- HTML pages: Revalidate based on ISR settings
- API responses: Configure cache headers

### 4. Monitoring
- **Vercel Analytics**: Built-in performance monitoring
- **Web Vitals**: Automatic Core Web Vitals tracking
- **Error Tracking**: Connect to Sentry or similar service

## Deployment Commands

### Manual Deployment via CLI
```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy to production
vercel --prod

# Deploy preview
vercel

# Link project
vercel link
```

### GitHub Actions (Optional)
Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy to Vercel
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID}}
          vercel-project-id: ${{ secrets.PROJECT_ID}}
```

## Troubleshooting

### Common Issues

#### 1. Build Failures
```bash
# Check build logs in Vercel dashboard
# Common causes:
# - Missing environment variables
# - TypeScript errors
# - Dependency conflicts
```

#### 2. Environment Variables Not Loading
- Ensure variables are added to correct environment (Production/Preview/Development)
- Redeploy after adding new variables
- Check spelling and case sensitivity

#### 3. CORS Issues
- Ensure `NEXT_PUBLIC_API_URL` is correctly set
- Backend must allow requests from your Vercel domain
- Check browser console for CORS errors

#### 4. Image Optimization Errors
- Verify `next.config.ts` has correct `images.remotePatterns`
- Check that images are served over HTTPS
- Ensure image domains are allowed

## Monitoring & Analytics

### 1. Vercel Analytics
- Go to Vercel dashboard → Analytics
- Monitor Core Web Vitals
- Track page views and performance

### 2. Error Tracking
```bash
# Install Sentry
npm install @sentry/nextjs

# Configure in next.config.ts
const { withSentryConfig } = require('@sentry/nextjs');
```

### 3. Performance Monitoring
- Use `next/script` for third-party scripts
- Implement `next/headers` for cache control
- Monitor bundle size with `@next/bundle-analyzer`

## Rollback Procedure

1. Go to Vercel dashboard → Deployments
2. Find the deployment to rollback to
3. Click "..." → "Promote to Production"
4. Confirm rollback

## Cost Optimization

### Vercel Hobby Plan (Free)
- 100GB bandwidth/month
- Unlimited serverless functions
- Automatic SSL certificates
- Custom domains
- Sufficient for 10k+ monthly visitors

### When to Upgrade
- Bandwidth exceeds 100GB/month
- Need more concurrent builds
- Require advanced security features
- Need team collaboration features

## Security Best Practices

1. **Environment Variables**: Never commit sensitive data
2. **API Keys**: Use Vercel secrets for sensitive keys
3. **CORS**: Configure allowed origins
4. **HTTPS**: Automatic with Vercel
5. **Security Headers**: Configured in `next.config.ts`

## Support

- **Vercel Documentation**: https://vercel.com/docs
- **Next.js Deployment**: https://nextjs.org/docs/deployment
- **GitHub Issues**: Report deployment issues
- **Email**: support@brainhalf.com

---

**Last Updated**: April 2026  
**Maintained by**: BrainHalf DevOps Team