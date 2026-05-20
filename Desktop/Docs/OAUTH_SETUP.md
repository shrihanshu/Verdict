# OAuth Setup Guide for Google and Apple Authentication

## 🚀 Google OAuth Setup

### 1. Create Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the Google+ API

### 2. Configure OAuth Consent Screen
1. Go to "APIs & Services" > "OAuth consent screen"
2. Choose "External" user type
3. Fill in required information:
   - App name: "DocCollab"
   - User support email: your email
   - Developer contact information: your email
4. Add scopes: `email`, `profile`
5. Add test users (your email)

### 3. Create OAuth Credentials
1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth 2.0 Client IDs"
3. Choose "Web application"
4. Add authorized redirect URIs:
   - `http://localhost:5001/api/oauth/google/callback`
   - `http://localhost:3001/oauth-callback`
5. Copy the Client ID and Client Secret

### 4. Update Environment Variables
Add to your `.env` file:
```env
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

## 🍎 Apple OAuth Setup

### 1. Apple Developer Account
1. Go to [Apple Developer Console](https://developer.apple.com/)
2. Sign in with your Apple Developer account
3. Go to "Certificates, Identifiers & Profiles"

### 2. Create App ID
1. Go to "Identifiers" > "App IDs"
2. Click "+" to create new App ID
3. Choose "App" type
4. Fill in details:
   - Description: "DocCollab"
   - Bundle ID: `com.yourcompany.doccollab`
5. Enable "Sign In with Apple" capability
6. Save the App ID

### 3. Create Service ID
1. Go to "Identifiers" > "Services IDs"
2. Click "+" to create new Service ID
3. Fill in details:
   - Description: "DocCollab Web"
   - Identifier: `com.yourcompany.doccollab.web`
4. Enable "Sign In with Apple"
5. Configure domains:
   - Primary App ID: select your App ID
   - Domains and Subdomains: `localhost`
   - Return URLs: `http://localhost:5001/api/oauth/apple/callback`
6. Save the Service ID

### 4. Create Private Key
1. Go to "Keys" > "All"
2. Click "+" to create new key
3. Enable "Sign In with Apple"
4. Download the `.p8` file
5. Note the Key ID

### 5. Update Environment Variables
Add to your `.env` file:
```env
APPLE_CLIENT_ID=com.yourcompany.doccollab.web
APPLE_TEAM_ID=your-team-id
APPLE_KEY_ID=your-key-id
APPLE_PRIVATE_KEY_PATH=path/to/AuthKey_XXXXXXXXXX.p8
```

## 🔧 Testing OAuth

### 1. Start the Application
```bash
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
cd client && npm start
```

### 2. Test Google OAuth
1. Go to `http://localhost:3001`
2. Click "Sign in with Google"
3. Complete Google authentication
4. You should be redirected to dashboard

### 3. Test Apple OAuth
1. Go to `http://localhost:3001`
2. Click "Sign in with Apple"
3. Complete Apple authentication
4. You should be redirected to dashboard

## 🛠️ Troubleshooting

### Common Issues:

1. **"Invalid redirect URI"**
   - Check that redirect URIs match exactly in Google/Apple console
   - Ensure no trailing slashes

2. **"Client ID not found"**
   - Verify environment variables are set correctly
   - Restart the server after updating .env

3. **"Invalid client"**
   - Check that OAuth consent screen is configured
   - Ensure APIs are enabled

4. **Apple Sign-In not working**
   - Verify Service ID configuration
   - Check private key path and permissions
   - Ensure domains are configured correctly

### Debug Steps:
1. Check server logs for OAuth errors
2. Verify environment variables are loaded
3. Test OAuth endpoints directly
4. Check browser console for errors

## 🔒 Security Notes

1. **Never commit OAuth secrets to version control**
2. **Use environment variables for all secrets**
3. **Rotate keys regularly**
4. **Use HTTPS in production**
5. **Validate OAuth tokens on server side**

## 📱 Production Deployment

For production, update the following:
1. Change `FRONTEND_URL` to your production domain
2. Update redirect URIs in Google/Apple consoles
3. Use HTTPS URLs
4. Set up proper domain verification
5. Configure production environment variables

## 🎯 Next Steps

After OAuth is working:
1. Add user profile management
2. Implement account linking
3. Add OAuth logout functionality
4. Set up email verification
5. Add two-factor authentication 