# FightNet - Product Requirements Document

## Original Problem Statement
Build a full-stack social media application called "FightNet" tailored for MMA fighters and boxers. Stylistically similar to Facebook but with a dark, gritty, black-and-red theme.

## User Personas
- **Fighters**: MMA fighters, boxers, martial artists who want to share training videos, connect with other fighters
- **Fans**: People following combat sports
- **Gym Owners**: Want visibility for their gyms/dojos

## Core Requirements
- JWT-based authentication (register/login)
- Post training videos, comment on posts
- "Glove" (like) and "KO" (super like) interactions
- Direct messaging between users
- "Store" for MMA gear
- "Donate" section for gym donations
- "Gym Locator" with map
- "PRO" subscription section
- Fighters directory to browse/search fighters

## Tech Stack
- **Frontend**: React 19, Tailwind CSS, shadcn/ui, React Router v7
- **Backend**: FastAPI (Python), Motor (async MongoDB driver)
- **Database**: MongoDB
- **Auth**: JWT (bcrypt + PyJWT)

## What's Been Implemented

### Completed (March 2026)
- [x] JWT authentication (register/login)
- [x] User profiles with edit, photo upload, follow/unfollow
- [x] Post creation (text + media), feed, delete
- [x] Glove (like) and KO interactions
- [x] Comment system (create, delete)
- [x] Direct messaging (send, receive, conversations)
- [x] **Fighters page** - browse all fighters with search, filter by fighting style
- [x] **Redesigned layout** - two-column with right sidebar (Explore links + user card)
- [x] **Mobile responsive navigation** with hamburger menu
- [x] Store page (placeholder products)
- [x] Donate page (demo mode, no live payment keys)
- [x] Gym Locator page (needs Google Maps API key)
- [x] PRO page (UI only)
- [x] Profile viewing from fighters directory

### Architecture
```
/app
├── backend/
│   ├── server.py          # All API routes (monolithic)
│   ├── tests/             # Pytest test suite
│   └── uploads/           # User uploaded media
└── frontend/
    └── src/
        ├── App.js         # Routes + Auth context
        ├── components/
        │   ├── Layout.jsx # Two-column layout with sidebar
        │   ├── PostCard.jsx
        │   └── CreatePostModal.jsx
        └── pages/
            ├── AuthPage.jsx
            ├── FeedPage.jsx
            ├── FightersPage.jsx
            ├── ProfilePage.jsx
            ├── MessagesPage.jsx
            ├── StorePage.jsx
            ├── DonatePage.jsx
            ├── GymLocatorPage.jsx
            └── ProPage.jsx
```

## Key API Endpoints
- POST /api/auth/register, /api/auth/login, GET /api/auth/me
- GET /api/users (all fighters, with filter), GET /api/users/{id}
- GET/PUT /api/users/profile, POST /api/users/{id}/follow
- GET/POST /api/posts, DELETE /api/posts/{id}
- POST /api/posts/{id}/glove, /api/posts/{id}/ko
- GET/POST /api/posts/{id}/comments
- GET /api/messages/conversations, GET/POST /api/messages/{id}

## Prioritized Backlog

### P0 - High Priority
- [ ] Integrate Google Maps API for Gym Locator (needs user API key)
- [ ] Integrate PayPal/Square for Donate & PRO pages (needs user API keys)
- [ ] PRO subscription backend logic (update user status after payment)

### P1 - Medium Priority
- [ ] Secure PRO-exclusive content (protect PRO feed endpoint)
- [ ] Sponsorship document/video upload for PRO section
- [ ] Store payment integration

### P2 - Low Priority
- [ ] Backend refactoring (break server.py into routers)
- [ ] Global state management (Redux/Zustand)
- [ ] Custom domain deployment (fightnetsocial.live)

## Testing
- Backend: 21/21 pytest tests passing (auth, users, posts, comments, messaging)
- Frontend: All features verified working via Playwright automation
- Test credentials: test1@test.com / test123

## Mocked/Demo Features
- Payment processing (PayPal, Square) - demo mode
- Google Maps on Gym Locator - needs API key
- Store products - hardcoded placeholder data
