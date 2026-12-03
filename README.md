<div align="center">
  <img src="./profile-avatar.jpg" width="150" alt="Mohammad Bassam Kashmar" />

  # Mohammad Bassam Kashmar — Portfolio

  **Full-Stack Web & Mobile Developer · Data Analyst · Researcher · University Instructor**

  [![Live Portfolio](https://img.shields.io/badge/Live_Portfolio-Open-28e6b7?style=for-the-badge)](https://mohammad-kashmar135.github.io/mohammad-kashmar-portfolio/)
  [![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/mohammad-kashmar-623baa220)
  [![GitHub](https://img.shields.io/badge/GitHub-Profile-181717?style=for-the-badge&logo=github)](https://github.com/Mohammad-Kashmar135)
</div>

## About

A bilingual, responsive portfolio presenting my work across full-stack web and mobile development, data analysis, academic research, conferences, and university teaching. The experience combines a glassmorphism interface with smooth motion, interactive project navigation, and an animated Three.js background.

## Highlights

- English and Arabic interfaces with full RTL support.
- Responsive glassmorphism design for desktop, tablet, and mobile.
- Light and dark themes.
- Three.js animated energy field and interactive electric navigation rail.
- Dedicated sections for software projects, data analytics, research, conferences, experience, and education.
- Project inquiry form with client-side validation and anti-spam safeguards.

## Featured Projects

- [Wathiq — Volunteering Platform](https://github.com/Mohammad-Kashmar135/Wathiq): Arabic RTL mobile experience built with React Native and Expo, including events, volunteering applications, and QR-verifiable profiles.
- [SmartShelf](https://github.com/Mohammad-Kashmar135/SmartShelf): Pharmacy inventory and medicine-search platform using NestJS, React, REST APIs, and Swagger.
- [Cinema Booking Platform](https://github.com/Mohammad-Kashmar135/cinema-booking-platform): End-to-end bilingual booking platform with React, NestJS, PostgreSQL, Prisma, seat reservations, and QR tickets.
- [Football Pitch Booking System](https://github.com/Mohammad-Kashmar135/Football-Pitch-Booking-System): Team-led booking application with a React frontend, live availability, and server-calculated pricing.
- [B4F Board](https://github.com/Mohammad-Kashmar135/b4f-board-final): Project-management application developed through assigned product tasks and feature work.

## Technology

The portfolio itself is intentionally lightweight and deploys as a static website:

- HTML5 and modern CSS
- Vanilla JavaScript and ES modules
- Three.js
- Responsive and accessible UI patterns
- GitHub Pages

The work showcased inside covers TypeScript, JavaScript, React, Next.js, React Native, Expo, Node.js, NestJS, Express, PostgreSQL, MongoDB, Prisma, Python, pandas, NumPy, scikit-learn, SPSS, and Excel.

## Run Locally

Clone the repository and serve it with any static web server:

```bash
git clone https://github.com/Mohammad-Kashmar135/mohammad-kashmar-portfolio.git
cd mohammad-kashmar-portfolio
python -m http.server 8080
```

Then open `http://localhost:8080`.

The committed CSS, fonts, Three.js bundle, and service worker are ready to serve. After changing any public page or asset, rebuild the assets and versioned cache:

```bash
npm ci
npm run build
```

The build also generates search metadata, an initial project view that works without JavaScript, and [the publications page](https://mohammad-kashmar135.github.io/mohammad-kashmar-portfolio/publications.html) from the content in `index.html`. Update the `ARTICLES` and `CONFERENCES` arrays there, then rebuild rather than editing the generated page. The canonical URLs and Person/ProfilePage structured data are maintained in `build-seo.mjs`.

The publications layout lives in `templates/publications.html`, with page-specific styles in `publications.css` and bilingual controls in `publications.js`. Its theme, navigation markup, fonts and deferred Three.js background are shared with the main portfolio. The research content remains available without JavaScript. Motion respects reduced-motion preferences and pauses while scrolling or when the tab is hidden.

The public [sitemap](https://mohammad-kashmar135.github.io/mohammad-kashmar-portfolio/sitemap.xml) can be submitted through Google Search Console after verifying ownership of the site. Publishing a sitemap or structured data does not guarantee indexing or search positions. GitHub Pages serves this project under a subpath; a `robots.txt` here would not control the domain's root crawler policy.

The owner's Google Search Console HTML verification tag is generated on both public pages by `build-seo.mjs`. Keep it in place after verification to retain the ownership check; publishing the tag alone does not complete verification or submit the sitemap.

After the first successful cache installation, public portfolio files are served from a versioned offline cache. New versions download in the background and show an Update button when ready. Each asset is checked against its build hash before a cache version activates. Admin pages, API traffic, project submissions, and external URLs are excluded. Submitting project requests still requires an internet connection.

The publications page automatically applies a ready cache update because it contains no request form. Other tabs keep their form values. `update.html` is an uncached recovery link for visitors stuck on an older cache client: it installs the verified current worker and opens the updated publications page. The main portfolio still asks before replacing an unsent request.

## Contact

- Email: [Mohammad.b.kashmar@gmail.com](mailto:Mohammad.b.kashmar@gmail.com)
- LinkedIn: [mohammad-kashmar-623baa220](https://www.linkedin.com/in/mohammad-kashmar-623baa220)
- GitHub: [@Mohammad-Kashmar135](https://github.com/Mohammad-Kashmar135)

---

<div align="center">
  Designed and developed by <strong>Mohammad Bassam Kashmar</strong>.
</div>
