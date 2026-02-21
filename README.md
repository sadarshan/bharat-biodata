# Marriage Biodata Maker

A simple, privacy-first marriage biodata creator inspired by [weddingbiodata.in](https://www.weddingbiodata.in/). Form on the left, **live PDF-style preview** on the right. No sign-up, no server — everything runs in your browser.

## Features

- **Form sections**: Personal info, Family details, Contact, Profile photo
- **Live preview**: Right panel updates as you type
- **Templates**: Classic, Minimal, Traditional (visual style only)
- **PDF**: Use “Download PDF” then **Print → Save as PDF** in your browser

## How to run

Open `index.html` in a browser (double-click or run a local server):

```bash
# Optional: serve with a simple HTTP server
npx serve .
# or
python3 -m http.server 8000
```

Then go to `http://localhost:8000` (or open `index.html` directly).

## Form fields (aligned with reference site)

- **Personal**: Name, gender, DOB, time/place of birth, religion, caste, height, complexion, blood group, marital status, education, occupation, income, hobbies, horoscope, manglik, partner preferences
- **Family**: Family type, father/mother names & occupations, brothers/sisters, family values
- **Contact**: Phone, email, address, guardian contact
- **Photo**: Single profile image upload

Data is not sent anywhere; it stays in your browser.
