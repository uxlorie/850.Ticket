# FastTicket Mobile Scanner

React Native (Expo) mobile app for staff to scan and verify tickets at events.

## Features

- 🔐 Staff authentication
- 📷 QR code scanning with camera
- ✅ Real-time ticket verification
- 📊 Event statistics dashboard
- 💡 Flashlight support for low-light environments
- 🔄 Camera flip support

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure API URL in `.env`:
```
EXPO_PUBLIC_API_URL=http://your-api-url.com
```

3. Start the app:
```bash
npx expo start
```

## Usage

1. Sign in with staff credentials (email must match STAFF_EMAIL_DOMAIN)
2. Point camera at ticket QR code
3. App will verify ticket and show result
4. View event statistics from the stats screen

## Requirements

- Expo SDK 51+
- Camera permissions
- Network access to API
