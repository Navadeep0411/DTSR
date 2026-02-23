# Civic Connect — Things To Do

## Required (App will not work without these)

- [ ] **Enable Firebase Authentication**
  - Go to Firebase Console → Authentication → Sign-in method
  - Enable **Email/Password**

- [ ] **Create Firestore Database**
  - Go to Firebase Console → Firestore Database → Create database
  - Choose a region (e.g., `asia-south1` for India)
  - Start in **Test mode** or **Production mode**

- [ ] **Set Firestore Security Rules**
  - Go to Firestore → Rules tab
  - Paste and publish the following:
  ```
  rules_version = '2';
  service cloud.firestore {
    match /databases/{database}/documents {
      match /{document=**} {
        allow read, write: if request.auth != null;
      }
    }
  }
  ```

## Optional (Nice to have)

- [ ] **Enable Firebase Storage** (for photo uploads in issue reports)
  - Go to Firebase Console → Storage → Get started

- [ ] **Add Google Maps API Key** (for location features in Report page)
  - Add `VITE_GOOGLE_MAPS_API_KEY=your_key_here` to your `.env` file

## Testing Checklist

- [ ] Register a new account at `/register`
- [ ] Report an issue at `/report`
- [ ] Go to `/admin-setup` → click "Become Area Admin"
- [ ] Check the public dashboard at `/public-dashboard`
- [ ] Verify admin can see and resolve complaints on the dashboard
