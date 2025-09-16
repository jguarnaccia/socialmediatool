# Instagram Business Setup Guide - v1.8.0
# Complete this setup to enable Instagram posting through our Facebook app

## 🎯 OBJECTIVE
Connect Instagram Business account to Facebook page "Empire Results Test" to enable posting

## 📋 STEP-BY-STEP SETUP

### Step 1: Add Instagram Products to Facebook App
1. Go to https://developers.facebook.com/apps/752447947638322/
2. Login with your Facebook account
3. In left sidebar, click "Add Product"
4. Find "Instagram Basic Display" → Click "Set Up"
5. Find "Instagram Graph API" → Click "Set Up"

### Step 2: Configure Instagram Basic Display
1. In Instagram Basic Display settings:
   - Valid OAuth Redirect URIs: `http://localhost:3000/api/oauth/instagram/callback`
   - Deauthorize Callback URL: `http://localhost:3000/api/oauth/instagram/deauth`
   - Data Deletion Request Callback URL: `http://localhost:3000/api/oauth/instagram/delete`

### Step 3: Connect Instagram Business Account
1. You need an Instagram Business account (not personal)
2. If you don't have one:
   - Open Instagram mobile app
   - Go to Settings → Account → Switch to Professional Account
   - Choose "Business" 
   - Complete setup process
3. Connect this Business account to your "Empire Results Test" Facebook page:
   - Go to Facebook page "Empire Results Test"
   - Settings → Instagram → Connect Account
   - Login with Instagram Business account

### Step 4: Test Instagram Connection
1. Run our OAuth test: `npm run dev` then visit `http://localhost:3000/api/debug/facebook-oauth-test`
2. After Facebook OAuth, the system should now discover:
   - Facebook Page: "Empire Results Test"
   - Instagram Business Account: (connected to the page)

### Step 5: Verify API Access
Facebook Graph API calls should return:
- Page data: "Empire Results Test" (ID: 744826885385765)
- Instagram Business Account ID
- Posting permissions

## 🔧 TECHNICAL DETAILS

### Required Permissions (Already Working)
- `pages_show_list` ✅ (already granted)
- Need to add: `instagram_basic` (for Instagram access)
- Need to add: `pages_manage_posts` (for posting)

### Instagram Graph API Endpoints We'll Use
- Get Instagram Business Account: `GET /{page-id}?fields=instagram_business_account`
- Post to Instagram: `POST /{instagram-business-account-id}/media`
- Publish Instagram Post: `POST /{instagram-business-account-id}/media_publish`

## 🎯 SUCCESS CRITERIA
✅ Instagram Business account connected to Facebook page
✅ Facebook Graph API returns Instagram Business Account ID  
✅ OAuth flow saves Instagram account data to database
✅ Ready for post creation and publishing

## 🚀 AFTER SETUP
Once Instagram Business is connected, our existing OAuth flow will:
1. Authenticate with Facebook
2. Find "Empire Results Test" page
3. Discover connected Instagram Business account
4. Save both accounts to database
5. Enable Instagram posting functionality

## 🆘 TROUBLESHOOTING
- **"No Instagram account found"**: Instagram account must be Business type, not Personal
- **"Instagram not connected to page"**: Use Facebook page settings to link Instagram Business
- **"Permission denied"**: May need to add `instagram_basic` scope to OAuth request
