# 🎓 UoM Connect - University Social Platform

**Created by:** Khush RAMTOHUL, Cohort 2023  
**Motto:** *Created by students, For students, Powered by vibes*

A modern, full-stack university social platform built with **Angular**, **Express.js**, and **SQLite**.

---

## ✨ Features

### 📱 Core Features
- **🔐 Authentication**: User registration & login with @umail.uom.ac.mu email validation
- **📊 Dashboard**: Quick overview of events, clubs, and community activity
- **📅 Events**: Create, browse, and register for university events (Admin only)
- **🎯 Clubs**: Discover and join student clubs and societies
- **👥 Community**: Social feed to share posts and connect with peers
- **📆 Calendar**: Manage personal schedule and class timetables
- **👤 Profile**: Customize profile with faculty selection and visibility settings
- **⚙️ Settings**: Theme toggle (light/dark), notification preferences

### 🎨 Design
- **Modern UI**: Clean, responsive design with Navy (#0D3058) and Gold (#A38755) color scheme
- **Mobile-First**: Fully responsive across desktop, tablet, and mobile devices
- **Smooth Animations**: Elegant transitions and loading spinners
- **Toast Notifications**: Non-intrusive notifications for user feedback

---

## 🛠 Tech Stack

### Frontend
- **Angular 17** (Standalone components, Lazy loading)
- **Tailwind CSS** (Utility-first styling)
- **RxJS** (Reactive programming)

### Backend
- **Node.js** + **Express.js** (REST API)
- **SQLite** (In-memory database for demo)
- **bcryptjs** (Password hashing)

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- npm or yarn

### Installation

1. **Install Dependencies**
```bash
npm install
```

2. **Start Backend Server** (Terminal 1)
```bash
npm run dev
```
The backend will run on `http://localhost:3000`

3. **Start Angular Dev Server** (Terminal 2)
```bash
npm run serve
```
The frontend will run on `http://localhost:4200`

4. **Open in Browser**
Navigate to `http://localhost:4200`

---

## 👥 Demo Credentials

### Admin User
- **Email**: admin@umail.uom.ac.mu
- **Password**: admin123
- **Permissions**: Create events, manage clubs, moderate community

### Staff User
- **Email**: staff1@umail.uom.ac.mu
- **Password**: staff123
- **Permissions**: Create timetables, schedule classes

### Student User
- **Email**: khush@umail.uom.ac.mu
- **Password**: student123
- **Permissions**: View events, join clubs, post in community

---

## 📁 Project Structure

```
UoM Connect/
├── src/
│   ├── app/
│   │   ├── services/          # API services (auth, events, clubs, etc.)
│   │   ├── components/        # Reusable components (navbar, sidebar, toast)
│   │   ├── pages/            # Feature pages (dashboard, events, etc.)
│   │   ├── app.component.ts   # Root component
│   │   ├── app.routes.ts      # Routing configuration
│   │   └── app.config.ts      # App configuration
│   ├── styles.scss            # Global styles
│   ├── index.html             # HTML entry point
│   └── main.ts                # Angular bootstrap
├── server.js                  # Express backend
├── package.json               # Dependencies
├── angular.json               # Angular CLI config
├── tsconfig.json              # TypeScript config
├── tailwind.config.js         # Tailwind CSS config
└── proxy.conf.json            # API proxy configuration
```

---

## 🎯 User Roles

### Admin
- ✅ Create and manage events
- ✅ Create clubs and assign presidents
- ✅ Moderate community posts (delete if needed)
- ✅ View all registrations for events
- ✅ Verified badge on profile (🔵)

### Staff
- ✅ Create timetables for student cohorts
- ✅ Schedule classes with date/time/location
- ✅ Push schedules to students' calendars
- ✅ Manage course materials

### Student
- ✅ View events and register
- ✅ Browse and join clubs
- ✅ Post in community feed
- ✅ Manage personal calendar
- ✅ Customize profile and preferences

---

## 🌈 Color Scheme

- **Primary Navy**: `#0D3058` - Main brand color for headers and buttons
- **Primary Gold**: `#A38755` - Accent color for highlights and secondary buttons
- **Light Background**: `#f3f4f6` - Default page background
- **White**: For cards and containers

---

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update user profile

### Events
- `GET /api/events` - Get all events
- `POST /api/events` - Create event (Admin only)
- `POST /api/events/:eventId/register/:userId` - Register for event
- `GET /api/events/:eventId/registrations` - Get event registrations

### Clubs
- `GET /api/clubs` - Get all clubs
- `POST /api/clubs` - Create club

### Community
- `GET /api/posts` - Get all posts
- `POST /api/posts` - Create post

### Calendar
- `GET /api/calendar/:userId` - Get user's calendar events
- `POST /api/calendar` - Create calendar event

---

## 🔐 Security Features

- ✅ Email validation (@umail.uom.ac.mu)
- ✅ Password hashing with bcryptjs
- ✅ Profile visibility controls
- ✅ Student ID privacy settings
- ✅ Role-based access control

---

## 🎨 UI Components

### Reusable Components
- **Navbar**: Top navigation with user profile and logout
- **Sidebar**: Left navigation with emoji icons
- **Toast**: Notification system (success, error, warning, info)
- **Event Cards**: Reusable event display component
- **Club Cards**: Grid-based club display
- **Post Cards**: Community feed components

### Pages
- **Login**: University email validation
- **Register**: New user registration
- **Dashboard**: Home page with quick stats
- **Events**: Browse and manage events
- **Clubs**: Discover student organizations
- **Community**: Social feed
- **Calendar**: Schedule and event management
- **Profile**: User profile customization
- **Settings**: App preferences and theme

---

## 🚀 Build & Deployment

### Production Build
```bash
npm run build
```

This generates optimized build in `dist/uom-connect/browser/`

### Run Production Server
```bash
npm start
```

Serves both frontend and backend from the same port (3000)

---

## 🐛 Troubleshooting

### Backend not starting?
- Check if port 3000 is already in use
- Ensure Node.js is installed: `node --version`

### Frontend not loading?
- Clear browser cache and reload
- Check if Angular CLI is installed: `ng version`
- Verify proxy.conf.json points to correct backend URL

### Database issues?
- Database is in-memory, data resets on server restart
- To persist data, replace SQLite with MySQL (modify server.js)

---

## 📚 Additional Resources

- [Angular Documentation](https://angular.io/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Express.js Guide](https://expressjs.com/)
- [SQLite Documentation](https://www.sqlite.org/docs.html)

---

## 📄 License

Created as a university project. All rights reserved.

---

## 🎉 Enjoy!

This is a fully functional prototype ready for further development and customization. Feel free to extend features, add more components, or integrate with a real database!

**Made with ❤️ for the UOM community**
