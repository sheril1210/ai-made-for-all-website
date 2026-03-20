# Browser Support Matrix (AR39)

AI Made For All is committed to providing a consistent and accessible experience for all users. We target modern browsers that follow current web standards.

## Supported Browsers (NFR49)

We guarantee full support for the following browsers and versions:

| Browser | Minimum Version | Note |
| :--- | :--- | :--- |
| **Google Chrome** | ≥ 100 | Recommended for best performance |
| **Microsoft Edge** | ≥ 100 | Built on Chromium engine |
| **Mozilla Firefox** | ≥ 100 | Supports modern privacy features |
| **Apple Safari** | ≥ 14 | Desktop version |

### Mobile Support

| Platform | Recommended Browser | Minimum OS Version |
| :--- | :--- | :--- |
| **iOS / iPadOS** | Safari | iOS 14+ |
| **Android** | Chrome Android | Version 100+ (Android 10+) |

## Explicitly NOT Supported (NFR50)

- **Internet Explorer (any version):** IE is no longer supported by Microsoft and does not support the modern JavaScript features (ES6+) and CSS properties used by the platform.
- **Legacy Edge (non-Chromium):** Users are encouraged to update to the modern Edge browser.
- **Chrome < 100:** Older versions may exhibit layout issues or security vulnerabilities.

## Technical Implementation

- **Transpilation:** We use the Next.js SWC compiler to transpile code to target the browsers listed above.
- **Polyfills:** Modern JavaScript features are polyfilled automatically as needed by Next.js.
- **Minification:** We use SWC for fast minification and smaller bundle sizes, improving performance on all supported devices.

## Known Issues

- No major browser-specific issues are currently known. 
- If you encounter any display or functionality issues on a supported browser, please [report an issue](/contact?subject=accessibility).

## Testing Procedure

To ensure consistent quality, we perform the following tests regularly:

1. **Automated Cross-Browser Testing:** 
   - We use Playwright and Lighthouse CI for automated testing of key user flows.
   - Core functional tests are run daily across simulated Chrome, Firefox, and Safari environments.
2. **Manual Regression Testing:**
   - Manual verification on the latest stable versions of Chrome, Edge, Safari, and Firefox.
   - Testing on real iOS and Android devices for touch responsiveness and mobile layout.
3. **Accessibility Audits:**
   - Automated accessibility audits (pa11y-ci) are run on every Pull Request.
   - Screen reader compatibility is tested manually using NVDA (Windows) and VoiceOver (iOS/macOS).

---
*This document is part of our commitment to accessibility and transparency (NFR49, NFR50, AR39).*
