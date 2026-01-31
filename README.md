# OpenSource Compass 🧭

A full-stack MERN application that helps developers discover beginner-friendly open-source GitHub issues, track their contributions, and receive personalized issue recommendations based on their skills and interests.

## 🚀 Features

- **🔍 Issue Discovery**: Search and filter 1000s of beginner-friendly GitHub issues
- **📚 Smart Bookmarking**: Save and organize issues with status tracking (Saved → Working → PR Submitted → Completed)
- **✨ Personalized Recommendations**: AI-powered scoring algorithm suggests issues based on your preferred languages
- **📊 Progress Dashboard**: Visualize your contribution stats with interactive charts
- **🔐 Secure Authentication**: JWT-based auth with password hashing
- **🎨 Modern UI**: Built with Tailwind CSS and shadcn/ui (Zinc theme)

## 🛠️ Tech Stack

### Frontend
- React 18 + Vite
- Tailwind CSS with shadcn/ui components
- React Router v6
- Axios for API calls
- Recharts for data visualization
- Lucide React for icons

### Backend
- Node.js + Express.js
- MongoDB with Mongoose ODM
- JWT authentication
- GitHub REST API integration
- Node-cache for API response caching
- Security: helmet, cors, rate limiting

## 📋 Prerequisites

Before you begin, ensure you have:

- **Node.js** 18+ installed
- **MongoDB** (local installation or MongoDB Atlas account)
- **GitHub Personal Access Token** ([Create one here](https://github.com/settings/tokens))
  - Required scopes: `public_repo`, `read:user`

## ⚙️ Installation & Setup

### 1. Clone or Navigate to the Project

```bash
cd C:\Users\kvsva\.gemini\antigravity\scratch\opensource-compass
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies (already done)
npm install

# Create .env file
copy .env.example .env

# Edit .env and add your credentials:
# - MONGO_URI: Your MongoDB connection string
# - JWT_SECRET: A random secure string (min 32 characters)
# - GITHUB_TOKEN: Your GitHub Personal Access Token
```

**Example `.env` file:**
```env
MONGO_URI=mongodb://localhost:27017/opensource-compass
JWT_SECRET=your_super_secret_jwt_key_minimum_32_characters_long
GITHUB_TOKEN=ghp_your_github_token_here
PORT=5000
NODE_ENV=development
```

### 3. Frontend Setup

```bash
cd ../frontend

# Install dependencies (already done)
npm install

# Create .env file (optional - defaults to http://localhost:5000/api)
copy .env.example .env
```

## 🎯 Running the Application

### Start Backend Server

```bash
cd backend
npm run dev
```

Backend will run on `http://localhost:5000`

### Start Frontend Development Server

```bash
cd frontend
npm run dev
```

Frontend will run on `http://localhost:5173`

## 📱 Usage Guide

### 1. **Register an Account**
- Navigate to http://localhost:5173
- Create an account with username, email, password
- Select your preferred programming languages
- Choose your experience level

### 2. **Discover Issues**
- Browse beginner-friendly issues on the Discover page
- Use filters: search term, language, label
- Click the bookmark icon to save interesting issues

### 3. **Manage Bookmarks**
- View all saved issues on the Bookmarks page
- Update status as you progress: Saved → Working → PR Submitted → Completed
- Remove bookmarks you're no longer interested in

### 4. **Get Recommendations**
- Visit the Recommendations page for personalized suggestions
- Issues are scored based on:
  - Repository popularity (stars)
  - Issue freshness (created in last 30 days)
  - Comment count (fewer = easier)
  - "Help wanted" label presence

### 5. **Track Progress**
- View your Dashboard for:
  - Total bookmarks and completion stats
  - Language distribution charts
  - Contribution streak tracking
  - Recent activity timeline

### 6. **Update Profile**
- Add your GitHub username
- Update preferred languages
- Change experience level
- Add a bio

## 🏗️ Project Structure

```
opensource-compass/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── models/
│   │   ├── User.js               # User schema
│   │   └── BookmarkedIssue.js    # Bookmark schema
│   ├── routes/
│   │   ├── auth.js               # Authentication endpoints
│   │   ├── issues.js             # GitHub search API
│   │   ├── bookmarks.js          # Bookmark CRUD
│   │   ├── recommendations.js    # Personalized suggestions
│   │   └── dashboard.js          # Statistics
│   ├── middleware/
│   │   └── auth.js               # JWT verification
│   ├── utils/
│   │   └── cache.js              # Caching utility
│   ├── server.js                 # Express app
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── ui/                # shadcn/ui components
    │   │   ├── Navbar.jsx         # Navigation bar
    │   │   └── IssueCard.jsx      # Reusable issue card
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Discover.jsx
    │   │   ├── Bookmarks.jsx
    │   │   ├── Recommendations.jsx
    │   │   ├── Dashboard.jsx
    │   │   └── Profile.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx    # Global auth state
    │   ├── lib/
    │   │   ├── api.js             # Axios instance
    │   │   └── utils.js           # Helper functions
    │   ├── App.jsx                # Route definitions
    │   ├── main.jsx               # App entry point
    │   └── index.css              # Global styles
    ├── package.json
    └── vite.config.js

```

## 🔒 Security Features

- Passwords hashed with bcryptjs (salt rounds: 10)
- JWT tokens with 7-day expiration
- Protected API routes with authentication middleware
- CORS configured for frontend origin
- Helmet.js for security headers
- Rate limiting: 100 requests per 15 minutes per IP

## 🎨 UI/UX Highlights

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Dark Mode Ready**: Zinc theme with dark mode support
- **Loading States**: Skeleton screens and spinners
- **Error Handling**: User-friendly error messages
- **Form Validation**: Client and server-side validation
- **Smooth Animations**: Hover effects and transitions

## 🐛 Troubleshooting

### Backend won't start
- Ensure MongoDB is running (if using local)
- Check `.env` file has correct values
- Verify GitHub token is valid

### Frontend can't connect to backend
- Ensure backend is running on port 5000
- Check CORS settings in `backend/server.js`
- Verify `VITE_API_URL` in frontend `.env`

### GitHub API rate limit
- Add valid `GITHUB_TOKEN` to backend `.env`
- Authenticated requests get 5000 req/hour vs 60 req/hour

### No recommendations showing
- Set preferred languages in your profile
- Ensure languages match available GitHub issues
- Try refreshing recommendations

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)
- `PATCH /api/auth/profile` - Update profile (protected)

### Issues
- `GET /api/issues/search` - Search GitHub issues

### Bookmarks (all protected)
- `POST /api/bookmarks` - Create bookmark
- `GET /api/bookmarks` - Get user bookmarks
- `PATCH /api/bookmarks/:id` - Update bookmark status
- `DELETE /api/bookmarks/:id` - Delete bookmark

### Recommendations (protected)
- `GET /api/recommendations` - Get personalized issues

### Dashboard (protected)
- `GET /api/dashboard/stats` - Get user statistics

## 🚀 Production Deployment Tips

1. Set `NODE_ENV=production` in backend `.env`
2. Use MongoDB Atlas for production database
3. Generate strong JWT secret (32+ characters)
4. Configure proper CORS origins
5. Enable HTTPS
6. Set up environment variables on hosting platform
7. Build frontend: `npm run build`
8. Serve frontend static files from backend or CDN

## 📄 License

This project is open source and available for educational purposes.

## 🙏 Acknowledgments

- GitHub API for issue data
- shadcn/ui for beautiful components
- Recharts for data visualization
- MongoDB for database
- All open source contributors!

---

**Built for hackathon to showcase full-stack MERN development skills** 🎯
