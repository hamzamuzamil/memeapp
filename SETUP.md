# Setup Guide for MemeGen

## Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Set Up Supabase**
   - Create account at [supabase.com](https://supabase.com)
   - Create new project
   - Go to SQL Editor and run `lib/supabase-migrations.sql`
   - Create storage bucket named `memes` (public, with RLS enabled)

3. **Configure Environment**
   - Copy `.env.local.example` to `.env.local`
   - Add your Supabase credentials
   - (Optional) Add AI API keys

4. **Run Development Server**
   ```bash
   npm run dev
   ```

## Important Notes

### API Routes Authentication

The API routes in this app rely on Supabase Row Level Security (RLS) policies for authentication. When making API calls from client components, the Supabase client automatically includes the user session.

For production, you may want to enhance API route security by:
- Verifying JWT tokens in middleware
- Adding rate limiting
- Implementing proper session validation

### Storage Setup

Make sure to:
1. Create a storage bucket in Supabase named `memes`
2. Set it as public
3. Enable RLS policies
4. Configure CORS if needed

### AI API Keys

The app works without AI API keys using fallback template-based generation. For better results:
- Sign up for Supermeme.ai API
- Add your API key to `.env.local`
- The app will automatically use the API when available

### Environment Variables

Required:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Optional:
- `SUPERMEME_API_KEY`
- `SIGNUM_API_KEY`
- `NEXT_PUBLIC_APP_URL` (defaults to localhost:3000)

## Troubleshooting

### "Unauthorized" errors
- Check Supabase project settings
- Verify RLS policies are enabled
- Check user authentication status

### Image upload fails
- Verify storage bucket exists and is public
- Check file size (max 10MB)
- Verify file format (JPG, PNG)

### Meme generation fails
- Check API keys if using external APIs
- App will fallback to template-based generation
- Check browser console for errors

## Production Deployment

1. **Vercel** (Recommended)
   - Push to GitHub
   - Import in Vercel
   - Add environment variables
   - Deploy

2. **Update Supabase Settings**
   - Add production URL to allowed redirect URLs
   - Update CORS settings
   - Verify RLS policies

3. **Enable Moderation**
   - Set up moderation workflow
   - Configure auto-approval rules if needed
   - Set up reporting notifications

## Security Checklist

- [ ] RLS policies enabled on all tables
- [ ] Storage bucket permissions configured
- [ ] Environment variables secured
- [ ] Rate limiting enabled (recommended)
- [ ] Content moderation active
- [ ] HTTPS enabled
- [ ] CORS configured properly
