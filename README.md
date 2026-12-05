# RAZO DIAMONDS — Luxury Haute Joaillerie Web Experience

> *"More Than a Jewel, A Story"*  
> **Philosophy:** *Minimal Weight, Maximum Brilliance*

Welcome to the official web application for **RAZO DIAMONDS**, an ultra-luxury bespoke haute joaillerie atelier founded by Ajsal Azeez in Kozhikode (Calicut), Kerala. Engineered for connoisseurs of natural, ethically sourced diamonds and fine hallmarked precious metals.

Your site is live at https://anfas-kk.github.io/Razo_webpage/

---

## 💎 Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Design Palette & Aesthetic](#design-palette--aesthetic)
- [Tech Stack](#tech-stack)
- [Project Architecture](#project-architecture)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Development Server](#development-server)
  - [Production Build](#production-build)
- [Core Components](#core-components)
- [Atelier Information](#atelier-information)
- [License](#license)

---

## ✨ Overview

RAZO DIAMONDS merges time-honored artisanal goldsmithing with contemporary digital craftsmanship. The web platform delivers an immersive, cinematic brand journey that showcases bespoke solitaires, uncut Zambian emeralds, Kerala Mookuthi (traditional nose pins), diamond choker suites, and bridal tiaras.

---

## 🌟 Key Features

1. **Cinematic Hero Experience (`CinematicMasterExperience.jsx`)**:
   - Interactive GSAP canvas sequencing simulating light refraction through a master-cut diamond.
   - Smooth, gentle auto-scrolling on click (`hero-scroll-icon`) guiding users directly to the Signature Collections section.

2. **Dedicated Product Detail Page (`ProductDetailPage.jsx`)**:
   - High-definition 5-angle vertical thumbnail strip with real-time active view switching.
   - Stage-lit presentation on royal purple velvet with delicate optical glints.
   - Detailed Atelier Specifications table (*Metal, Diamond Cut, Clarity, Weight, Size Selection*).
   - Trust and certification badges (*Free Insured Shipping*, *Elegant Packaging*, *Lifetime Atelier Care*).
   - Collapsible accordions for *Description* and *Details & Specifications*.

3. **Intelligent Navigation & History (`Header.jsx` & `App.jsx`)**:
   - Sticky frosted-glass header with bespoke RAZO gold logo.
   - Context-aware **Top-Left Back Button** in both the header and product pages that intelligently remembers whether the user arrived from the Home page or the Category filter view.

4. **Curated Category Experience (`CategoryPage.jsx` & `CategoryGrid.jsx`)**:
   - Categorized collections across Rings, Earrings, Necklaces, Bracelets, and Bridal creations.
   - Dynamic sorting (*Featured, Price Low to High, Price High to Low*).

5. **Concierge & Bespoke Consultation (`BespokeSection.jsx` & `BespokeModal.jsx`)**:
   - Direct appointment booking for private viewing suites at the Mananchira flagship salon.
   - Instant WhatsApp concierge inquiry pre-filled with creation references and SKUs.

6. **Instant Global Search (`SearchModal.jsx`)**:
   - Real-time instant search filtering across product names, categories, metals, and SKUs.

---

## 🎨 Design Palette & Aesthetic

| Element | Color Hex | Description |
| :--- | :--- | :--- |
| **Royal Velvet Background** | `#120719` / `#0A020F` | Deep plum velvet simulating luxury jewellery box lining |
| **Champagne Atelier Gold** | `#E5C99B` / `#D4AF37` | Warm, subtle metallic gold accents and typography |
| **Warm Ivory** | `#F6F1E8` | High-contrast editorial text for optimal readability |
| **Emerald Accent** | `#10B981` | Bespoke WhatsApp and natural emerald highlights |

---

## 🛠 Tech Stack

- **Framework**: [React 18](https://react.dev/) + [Vite 6](https://vitejs.dev/)
- **Styling**: [Tailwind CSS 3](https://tailwindcss.com/)
- **Animation & Transitions**: [GSAP 3](https://greensock.com/gsap/) with [ScrollTrigger](https://greensock.com/scrolltrigger/)
- **Visuals & 3D**: [Three.js](https://threejs.org/) + [Canvas Confetti](https://www.npmjs.com/package/canvas-confetti)
- **Icons**: [Lucide React](https://lucide.dev/)

---

## 📁 Project Architecture

```plaintext
razo-web/
├── public/
│   ├── assets/
│   │   ├── categories/       # HD category photography (rings, earrings, necklaces, etc.)
│   │   ├── products/         # Multi-angle product imagery (solitaires, chokers, tiaras)
│   │   ├── hero/             # High-res cinematic canvas frames
│   │   └── razo_logo_transparent.png
├── src/
│   ├── components/
│   │   ├── AboutSection.jsx                 # Founder legacy and brand heritage
│   │   ├── BespokeModal.jsx                 # Private consultation appointment modal
│   │   ├── BespokeSection.jsx               # Custom gemstone & raw stone commission story
│   │   ├── CategoryGrid.jsx                 # Visual 5-category home grid
│   │   ├── CategoryPage.jsx                 # Full category browser with sorting
│   │   ├── CinematicFrameHero.jsx           # Canvas-based frame animator
│   │   ├── CinematicMasterExperience.jsx    # Hero canvas experience wrapper
│   │   ├── ContactSection.jsx               # Flagship atelier address & contact
│   │   ├── CraftsmanshipJourneyBanner.jsx   # Artisanal legacy highlight banner
│   │   ├── Footer.jsx                       # Atelier footer and certifications
│   │   ├── Header.jsx                       # Sticky navigation with top-left back button
│   │   ├── OurPromiseSection.jsx            # 100% natural, ethical & hallmarked promises
│   │   ├── ProductDetailPage.jsx            # Reference-grade luxury PDP
│   │   ├── ProductGrid.jsx                  # Top-selling collections carousel
│   │   └── SearchModal.jsx                  # Real-time search overlay
│   ├── data/
│   │   └── products.js                      # Central catalogue, specs, pricing & brand info
│   ├── App.jsx                              # State router and master layout
│   ├── index.css                            # Custom Tailwind rules and luxury typography
│   └── main.jsx                             # React DOM entry point
├── package.json                             # Dependencies and build scripts
├── tailwind.config.js                       # Theme palette and font extensions
├── vite.config.js                           # Vite configuration
└── README.md                                # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (version 18.0 or newer recommended)
- `npm` or `pnpm`

### Installation

Clone the repository and install dependencies:

```bash
cd "razo web"
npm install
```

### Development Server

Start the local Vite development server:

```bash
npm run dev
```

The application will be live at:
`http://localhost:3000/` (or the port indicated in your terminal).

### Production Build

Create an optimized, minified production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

---

## 🏛 Atelier Information

- **Atelier Name**: RAZO DIAMONDS LLP
- **Founder & Director**: Ajsal Azeez
- **Flagship Location**: 2nd Floor, PK Commercial Complex, 61/855, Cherooty Rd, Mananchira, Kozhikode, Kerala 673032, India
- **Email**: razodiamondsllp@gmail.com
- **Website**: [RAZODIAMONDS.IN](https://razodiamonds.in)
- **Certifications**: GIA Certified Diamonds, IGI Certified, BIS Hallmarked Gold, 100% Conflict-Free Natural Diamonds

---

## Admin at

http://localhost:3000/Razo_webpage/#/admin

## 📄 License

Private and proprietary. All rights reserved by **RAZO DIAMONDS LLP**.
