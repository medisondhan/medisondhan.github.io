# MediSondhan Android App

This Android application is a minimal native WebView shell around the official live MediSondhan website:

- Website: https://medisondhan.github.io/
- Android application ID: `com.sjptechnologies.medisondhan`
- Display name: মেডিসন্ধান

## Visual and feature parity

The app loads the same live website rather than rebuilding or restyling its pages. The existing website remains the single source of truth for the logo, home page, category cards, buttons, search behavior, result details, and future site updates. No website HTML/CSS or feature is changed by this Android wrapper.

## Build

Run `gradle assembleDebug` from this directory with JDK 17 and Android SDK 35 installed.

GitHub Actions builds a test APK when Android project files change or when the workflow is manually dispatched. The debug APK is intended for testing only. A separately managed release-signing key is required before producing an installable public release APK.
