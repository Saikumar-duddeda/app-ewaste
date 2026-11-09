# E-Cycle Portal - Quick Start Guide

## ✅ What Has Been Built

A complete E-Waste Collection & Reward Portal with:
- User registration, login, and dashboard
- E-waste submission with image upload
- Admin portal for request approval/rejection
- Automatic points allocation (10 points per approval)
- PDF certificate generation at 100 points
- Real-time analytics and user management

## 🚀 Running the Application

### The application is already running on:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:8001/api
- **Database**: MongoDB at localhost:27017

### To restart services if needed:
```bash
# Restart backend
sudo supervisorctl restart backend

# Restart frontend
sudo supervisorctl restart frontend

# Check status
sudo supervisorctl status
```

## 🔐 Login Credentials

### Admin Access
- Email: `admin@ecycle.com`
- Password: `admin123`
- URL: http://localhost:3000/admin/login

### Test User (Already Created)
- Email: `john@example.com`
- Password: `password123`
- Points: 100 (Certificate unlocked!)

## 📋 Testing the Application

### 1. Test User Flow
```
1. Visit http://localhost:3000
2. Click "Get Started" to register
3. Or login with john@example.com / password123
4. Submit e-waste items from the "Submit" tab
5. Check your profile to see submissions
```

### 2. Test Admin Flow
```
1. Visit http://localhost:3000/admin/login
2. Login with admin@ecycle.com / admin123
3. Review pending requests in "Pending" tab
4. Click on a request to approve/reject
5. Check "Analytics" for portal statistics
6. View all users in "Users" tab
```

### 3. Test Certificate Download
```
1. Login as john@example.com (already has 100 points)
2. Go to "Profile" tab
3. Click "Download" button in Certificate section
4. PDF will download automatically
```

## 🗂️ Project Structure

```
/app/
├── backend/
│   ├── server.py              # FastAPI backend with all routes
│   ├── requirements.txt       # Python dependencies
│   └── .env                   # Backend configuration
├── frontend/
│   ├── src/
│   │   ├── App.js            # Main React app
│   │   ├── App.css           # Global styles
│   │   └── pages/            # All page components (JS files)
│   │       ├── LandingPage.js
│   │       ├── UserRegister.js
│   │       ├── UserLogin.js
│   │       ├── UserDashboard.js
│   │       ├── AdminLogin.js
│   │       └── AdminDashboard.js
│   ├── package.json          # Node dependencies
│   └── .env                  # Frontend configuration (localhost:8001)
└── README.md                 # Full documentation

Database: ecycle_db (MongoDB)
Collections: users, ewaste_requests, admin
```

## 🔧 Configuration Files

### Backend .env
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=ecycle_db
CORS_ORIGINS=*
ADMIN_EMAIL=admin@ecycle.com
ADMIN_PASSWORD=admin123
```

### Frontend .env
```
REACT_APP_BACKEND_URL=http://localhost:8001
```

## 📊 Current Database State

- **Total Users**: 2 (Test + John Doe)
- **Total Requests**: 10
- **Approved Requests**: 10
- **Certificates Issued**: 1

## 🎨 Key Features Implemented

✅ User authentication with bcrypt encryption
✅ Image storage as base64 in MongoDB
✅ E-waste submission form with all fields
✅ Admin review and approval system
✅ Automatic points calculation
✅ Certificate generation using ReportLab
✅ Responsive design with Tailwind CSS
✅ Modern UI with Shadcn components
✅ Glass morphism effects
✅ Toast notifications
✅ Progress tracking
✅ Analytics dashboard
✅ User management panel

## 🌐 API Endpoints Available

### User Endpoints
- POST /api/user/register
- POST /api/user/login
- GET /api/user/{user_id}

### E-Waste Endpoints
- POST /api/ewaste/submit
- GET /api/ewaste/user/{user_id}
- GET /api/ewaste/pending
- GET /api/ewaste/approved

### Admin Endpoints
- POST /api/admin/login
- POST /api/admin/approve
- GET /api/admin/users
- GET /api/admin/analytics

### Certificate Endpoint
- GET /api/certificate/generate/{user_id}

## 🧪 Quick API Test

```bash
# Check backend health
curl http://localhost:8001/api/admin/analytics

# Test user registration
curl -X POST http://localhost:8001/api/user/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@test.com","password":"test123"}'

# Test user login
curl -X POST http://localhost:8001/api/user/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'
```

## 📝 Important Notes

1. **All code is in JavaScript (.js)**, not TypeScript
2. **Backend runs on port 8001** (localhost only)
3. **Frontend runs on port 3000** (localhost only)
4. **MongoDB runs on port 27017** (localhost only)
5. **No dependency on Emergent preview URLs**
6. **Images stored in MongoDB as base64**
7. **Admin credentials stored in backend .env**
8. **ReportLab used for PDF generation**
9. **All required libraries in requirements.txt and package.json**

## 🔍 Troubleshooting

### Backend not starting?
```bash
tail -f /var/log/supervisor/backend.err.log
sudo supervisorctl restart backend
```

### Frontend issues?
```bash
cd /app/frontend
yarn install
sudo supervisorctl restart frontend
```

### MongoDB not running?
```bash
sudo systemctl status mongodb
sudo systemctl start mongodb
```

## 🎯 Next Steps

1. Create new user accounts and test the flow
2. Submit multiple e-waste items
3. Approve requests as admin
4. Download certificates when reaching 100 points
5. Check analytics dashboard
6. View submission history

## 📞 Support

For any issues:
1. Check service logs
2. Verify MongoDB is running
3. Ensure all environment variables are set
4. Check that ports 3000, 8001, and 27017 are available

---

**Project Status**: ✅ Fully functional and ready to use!
**All features implemented as per requirements**
**Runs completely on localhost without external dependencies**
