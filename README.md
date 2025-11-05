# MemeGen - AI-Powered Meme Generator

A modern, full-featured web application for creating hilarious memes using AI. Upload product images or describe your product/service, and watch AI transform them into viral memes with multi-language support and easy social sharing.

## 🚀 Features

- **AI-Powered Meme Generation**: Generate memes from images or text descriptions using AI
- **Multi-Language Support**: English, Urdu, Hindi, Roman Urdu, Arabic, and more
- **Regional Content**: Browse trending memes by region and language
- **Social Sharing**: Share memes on Facebook, Instagram, Twitter/X, TikTok, WhatsApp, LinkedIn, Pinterest
- **User Authentication**: Secure authentication with Supabase (Google, GitHub, Twitter)
- **Meme History**: Track all your created memes
- **Content Moderation**: Built-in safety checks for inappropriate content
- **Dark/Light Mode**: Beautiful themes with system preference detection
- **3D Animations**: Eye-catching 3D hero section and micro-interactions
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript
- **Styling**: TailwindCSS with custom theme
- **Animations**: Framer Motion, CSS animations
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **AI Integration**: Supermeme.ai API (with fallback support)
- **Social Sharing**: react-share
- **UI Components**: Custom components with Lucide icons

## 📋 Prerequisites

- Node.js 18+ and npm/yarn
- Supabase account (free tier works)
- (Optional) Supermeme.ai API key for enhanced meme generation

## 🔧 Setup Instructions

### 1. Clone and Install

```bash
cd memeapp
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run the migration file: `lib/supabase-migrations.sql`
3. Create a storage bucket named `memes`:
   - Go to Storage → Create Bucket
   - Name: `memes`
   - Make it public
   - Enable RLS (Row Level Security)

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# AI Meme Generation APIs (Optional)
SUPERMEME_API_KEY=your_supermeme_api_key
SIGNUM_API_KEY=your_signum_api_key

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
memeapp/
├── app/
│   ├── api/              # API routes
│   ├── auth/             # Authentication pages
│   ├── meme/             # Individual meme pages
│   ├── memes/            # Browse memes page
│   ├── history/          # User history page
│   ├── layout.tsx        # Root layout
│   ├── page.tsx          # Home page
│   └── globals.css       # Global styles
├── components/
│   ├── ui/               # Reusable UI components
│   ├── hero-3d.tsx       # 3D hero section
│   ├── meme-generator.tsx
│   ├── meme-card.tsx
│   ├── meme-preview.tsx
│   ├── social-share.tsx
│   ├── trending-memes.tsx
│   ├── navbar.tsx
│   └── footer.tsx
├── lib/
│   ├── supabase.ts       # Supabase client
│   ├── supabase-migrations.sql
│   ├── ai-meme.ts        # AI meme generation service
│   └── utils.ts          # Utility functions
├── hooks/
│   └── use-auth.tsx      # Authentication hook
└── public/               # Static assets
```

## 🔑 Key Features Implementation

### AI Meme Generation

The app integrates with Supermeme.ai API for meme generation. If the API key is not provided, it falls back to template-based generation with smart caption processing.

### Multi-Language Support

Supports multiple languages with region-specific content:
- English (en)
- Urdu (ur)
- Hindi (hi)
- Roman Urdu (ur-roman)
- Arabic (ar)

### Content Moderation

Built-in content moderation checks for inappropriate keywords. All memes are marked as "pending" until approved by moderation.

### Social Sharing

Dynamic Open Graph tags for rich previews when sharing memes. Supports all major social platforms with optimized sharing buttons.

## 🚢 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Other Platforms

The app can be deployed to any platform that supports Next.js:
- Netlify
- AWS Amplify
- Cloudflare Pages
- Railway

Make sure to set all environment variables in your deployment platform.

## 📝 Database Schema

The app uses Supabase PostgreSQL with the following main tables:
- `user_profiles`: User profile information
- `memes`: Meme data with moderation status
- `meme_history`: User meme creation history
- `trending_memes`: Trending meme scores by region/language
- `meme_reports`: Content moderation reports

See `lib/supabase-migrations.sql` for the complete schema.

## 🔒 Security

- Row Level Security (RLS) enabled on all tables
- User authentication required for meme creation
- Content moderation before approval
- Secure file uploads to Supabase Storage
- Input validation and sanitization

## 🐛 Troubleshooting

### Images not uploading
- Check Supabase storage bucket permissions
- Verify bucket is public
- Check file size limits (max 10MB)

### Authentication not working
- Verify Supabase URL and keys in `.env.local`
- Check Supabase project settings
- Ensure redirect URLs are configured

### Meme generation failing
- Check API keys if using Supermeme.ai
- App will fallback to template-based generation
- Check browser console for errors

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues and questions, please open an issue on GitHub.

---

Built with ❤️ using Next.js, Supabase, and AI
