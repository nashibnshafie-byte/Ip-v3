# YES Queensbay Mall iPhone 18 Pro Series Booking (PWA)

A Progressive Web App (PWA) tailored for **YES Queensbay Mall** retail bookings of the **iPhone 18 Pro Series**, designed for **Android tablets in landscape mode** with offline local storage (`localStorage` + Service Worker).

## Included Features & Columns
1. **Date** (`<input type="date">`)
2. **Name** (`<input type="text">`)
3. **Phone Model**: `iPhone 18 Pro` or `iPhone 18 ProMax`
4. **Color**: `Burgundy`, `Silver`, `Glacier Blue`, `Black`
5. **Storage**: `256GB`, `512GB`, `1TB`, `2TB`
6. **Phone Number** (`<input type="tel">`)
7. **Status**:
   - `pending pickup` (Yellow)
   - `cancelled` (Red)
   - `no answer` (Dark Grey)
   - `waiting stock` (No Color)
8. **WhatsApp Hyperlink**: Automatically generated from the customer's phone number (`https://wa.me/...`, normalizing leading `01...` to `601...`) with a pre-filled booking message.
9. **Row Actions**: **Edit** and **Delete** buttons on every row, plus CSV export and search/status/model filtering.

## How to Host & Launch via GitHub Pages
1. Create a new repository on **GitHub** (e.g., `yes-queensbay-iphone18-booking`).
2. Extract all files from the zip archive and upload them to the root of your repository (`index.html`, `styles.css`, `app.js`, `manifest.json`, `sw.js`, `logo.png`, `icon-192x192.png`, `icon-512x512.png`, and `icons/`).
3. Go to your repository **Settings -> Pages**.
4. Under **Build and deployment -> Source**, select **Deploy from a branch**, pick `main` and `/ (root)`, and click **Save**.
5. After GitHub finishes deploying, open your live HTTPS URL (e.g., `https://<your-username>.github.io/yes-queensbay-iphone18-booking/`).

## How to Install & Run Locally on Android Tablet
1. Rotate your Android tablet to **landscape (horizontal) mode** and open the GitHub Pages URL in **Google Chrome**.
2. Tap Chrome's **three-dot menu (`⋮`)** -> **Install app** (or **Add to Home screen**).
3. Once installed, launch **iPhone 18 Booking** from the home screen or app drawer—it uses the YES logo shortcut icon, runs in standalone mode, caches assets for offline use, and saves all booking entries locally on the device.
