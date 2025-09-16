// TikTok Domain Verification Instructions
// =====================================

// 1. Get your verification file from TikTok Developer Portal
// 2. Choose one of these methods:

// METHOD 1: Static file in public folder
// ======================================
// - Download the file from TikTok (e.g., tiktok-developers-site-verification.txt)
// - Place it in: /public/tiktok-developers-site-verification.txt
// - Access via: http://localhost:3000/tiktok-developers-site-verification.txt

// METHOD 2: API route (for dynamic hosting)
// =========================================
// Use the /api/tiktok-verification.js file I created
// Replace 'YOUR_TIKTOK_VERIFICATION_CODE_HERE' with your actual code

// METHOD 3: Meta tag verification (if TikTok supports it)
// =======================================================
// Add to your _document.js or main layout:
// <meta name="tiktok-developers-site-verification" content="YOUR_CODE" />

// WHAT TIKTOK IS CHECKING:
// 1. You own the domain you're claiming
// 2. The verification file/code is accessible
// 3. The app is legitimate and not spam

// AFTER VERIFICATION:
// 1. TikTok will approve your domain
// 2. You can use your redirect URIs
// 3. OAuth will work properly

// EXAMPLE VERIFICATION PROCESS:
// 1. TikTok gives you: "abc123def456.txt" with content "verification_code_xyz"
// 2. You upload to: https://yourdomain.com/abc123def456.txt
// 3. TikTok checks the file and finds the correct code
// 4. Domain verified ✅

console.log('TikTok Domain Verification Setup Guide');
console.log('Follow the method that works best for your hosting setup');
