# VYBE

VYBE is an occasion-first fashion rental marketplace concept. It helps a customer choose a complete clothing and accessories kit for moments such as a dinner date, concert, party, long trip, wedding, or night out.

## Features

- Poster-inspired live HTML/CSS home experience
- Occasion kits and custom kit builder
- Persistent rental bag using browser storage
- Delivery or pickup preference
- Checkout-style rental request form
- Supplied UPI QR presented as an optional ₹1 payment screen
- Request confirmation with email delivery through FormSubmit and a visible mail-client fallback
- Responsive design, keyboard navigation, reduced-motion support, semantic structure, and no build step

## Technology

Plain HTML, CSS, and JavaScript. Built for GitHub Pages.

## Run locally

Open `index.html` in a browser.

## Deployment

Push this folder to a public GitHub repository, then enable **Settings → Pages → Deploy from a branch → main → /(root)**.

## One-time form activation

The first completed rental request sends a FormSubmit activation email to the VYBE inbox. Open that email and activate the form once; later requests will then be delivered automatically. The confirmation screen also provides a mail-client fallback.
