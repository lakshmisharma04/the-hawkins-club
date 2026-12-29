# The Hawkins Club

**A campus community platform — currently in development.**

The Hawkins Club is an independent web application project focused on creating a shared digital space for a campus community.

The vision is to bring people together through campus activities, clubs, events, and community discussions.

> 🚧 **Project Status: Active Development**
>
> The application currently includes frontend experiences and mock data. Backend integration, real authentication, and complete registration workflows are still under development.

## Current Features

- Custom landing page and visual branding.
- Member dashboard preview.
- Community post cards.
- Campus event cards.
- Sidebar navigation.
- Search interface.
- Theme support.
- Multi-step Vibe Check onboarding preview.
- Mock member and application experiences.

## Technology Stack

- **Frontend:** React, TypeScript
- **Build Tool:** Vite
- **Styling:** CSS
- **Backend Development:** Supabase
- **Code Quality:** ESLint
- **Testing:** Vitest

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/lakshmisharma04/the-hawkins-club.git
cd the-hawkins-club
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the local development server |
| `npm run build` | Builds the application |
| `npm run lint` | Runs ESLint |
| `npm run preview` | Previews the production build |

## Project Structure

```text
the-hawkins-club/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── data/
│   ├── pages/
│   ├── App.tsx
│   └── main.tsx
├── supabase/
│   ├── migrations/
│   └── tests/
├── docs/
├── package.json
└── README.md
```

## Development Roadmap

- [x] Initial frontend structure.
- [x] Landing page and visual identity.
- [x] Dashboard preview.
- [x] Initial onboarding interface.
- [ ] Complete frontend navigation and interactions.
- [ ] Authentication integration.
- [ ] Registration and membership workflows.
- [ ] Backend integration.
- [ ] Further testing and security validation.

## Important Notes

Some screens currently use mock data and temporary React state. The onboarding preview does not create accounts or submit real applications. The approved welcome is a development-demo experience, not a real membership approval.

This project is actively being developed. Features, architecture, and implementation details may evolve as work progresses.

---

**Built as an ongoing project by Lakshmi Sharma.**