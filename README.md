# PCIR: Pakistan Civic Issue Reporter

An offline-first Android app for reporting civic problems such as potholes, garbage and flooding. Reports are saved on the phone and sync to the cloud when internet is available.

## Features

- Report an issue with a photo and GPS location
- Works offline and syncs automatically
- On-device AI suggests the category from the photo
- Citizens track their own reports
- Admins mark reports as Pending, In Progress or Resolved

## Built with

- React Native (Expo) and TypeScript
- SQLite for offline storage
- Firebase Authentication and Cloud Firestore
- ONNX Runtime for the AI model

## Setup

Requires Node.js 22 or newer and an Android phone.

```bash
npm install
npm run get-model
```

1. Create a Firebase project and turn on Email/Password sign-in.
2. Create a Firestore database and publish the rules from `firestore.rules`.
3. Copy `src/config/firebaseConfig.example.ts` to `src/config/firebaseConfig.ts` and add your Firebase values.
4. Build the APK:

```bash
npx eas-cli login
npx eas-cli build -p android --profile preview
```

The app does not run in Expo Go.

## Making an admin

Sign up in the app and copy the user UID from Firebase Authentication. In Firestore, add a document to the `admins` collection with that UID as its ID and a field `role` set to `admin`. Sign out and sign in again.

## Limitations

- The first sign-in needs internet.
- The AI can suggest a category for an unrelated photo, so always check its suggestion.

## Model credit

The photo classifier is the `civic` model from [ishruq/mohona-models](https://huggingface.co/ishruq/mohona-models), licensed Apache-2.0.
