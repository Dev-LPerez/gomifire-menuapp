---
name: frontend-design
description: Design system, UI/UX guidelines, micro-animations, typography, and component standards for modern frontend web app development.
---

# Frontend Design System & Guidelines

This skill provides comprehensive UI/UX standards to ensure all web components deliver a premium, modern, and engaging user experience.

## 🎨 1. Design Principles & Aesthetics

- **Rich Aesthetics:** Create a visually impressive interface with vibrant, harmonious color palettes, subtle depth shadows, and glassmorphism.
- **Typography:**
  - Headings: `Nunito`, sans-serif (Font Weight: 900 / ExtraBold).
  - Body: `Quicksand`, sans-serif (Font Weight: 500 - 800).
- **Color Palette (GomiFire Brand):**
  - **Primary Warm Accent:** Amber (`#f59e0b`, `#d97706`, `#b45309`).
  - **Secondary Brand:** Flame Orange (`#f97316`, `#ea580c`).
  - **Alerts / Low Stock:** Ruby Red (`#ef4444`, `#dc2626`).
  - **Success / Checkout:** Emerald Green (`#10b981`, `#059669`).
  - **Backgrounds:** Soft warm tint (`#fffdf5`, `bg-amber-50/50`).

## ⚡ 2. Micro-Animations & Interactivity

- **Hover States:** All interactive elements (buttons, product cards, links) must include smooth scale (`hover:scale-105`), background transition (`transition-all duration-300`), and shadow lift (`hover:shadow-lg`).
- **Feedback Animations:** Action buttons (e.g., adding to cart, confirming orders) must provide immediate visual feedback (e.g., green checkmark transitions, rotation effects, or pulse indicators).
- **Modals & Lightboxes:** Modals must feature backdrop blur (`backdrop-blur-sm`), scale-up animations (`animate-scaleUp`), and dark translucent overlays (`bg-black/50`).

## 📱 3. Responsive Component Standards

- **Mobile First:** Ensure layout components look flawless on small touch screens (`320px` - `640px`) as well as desktop displays (`1024px+`).
- **Cards & Containers:** Use generous padding (`p-4` to `p-6`), rounded corners (`rounded-2xl` or `rounded-3xl`), subtle borders (`border border-amber-100/60`), and soft drop shadows (`shadow-sm` / `shadow-md`).
- **Forms & Inputs:** Standardize text inputs with rounded borders (`rounded-xl`), soft background fills (`bg-gray-50/50`), clear focus rings (`focus:ring-amber-500`), and explicit label hierarchy.

## ♿ 4. Accessibility & Best Practices

- Always use semantic HTML5 elements (`<header>`, `<main>`, `<nav>`, `<section>`, `<footer>`).
- Provide alt text for images and descriptive aria/title attributes for icon-only buttons.
- Maintain high contrast ratios for legibility on colored backgrounds.
