import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
  return (
    <Html>
      <Head>
        {/* TikTok Domain Verification */}
        <meta name="tiktok-developers-site-verification" content="O8wSvLUUHMj0lDZFlhhJQBEzs6dqBLO9" />
        
        {/* Other meta tags for SEO */}
        <meta name="description" content="Professional social media scheduling platform for businesses and content creators. Schedule posts across LinkedIn, Instagram, Facebook, TikTok, and YouTube." />
        <meta name="keywords" content="social media scheduler, content management, LinkedIn posting, Instagram scheduling, TikTok marketing" />
        <meta name="author" content="Social Media Scheduler" />
        
        {/* Favicon and icons */}
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
