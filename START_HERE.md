# 🎬 Media Manager - Full Stack Application

## 📍 Location

```
your-projects/
├── media/              # Java Spring Boot Backend
└── media-ui/          # React.js Frontend
```

## 🚀 Get Started in 2 Steps

### Step 1: Backend
```bash
cd media
mvn spring-boot:run
```
Runs on: **http://localhost:8080**

### Step 2: Frontend
```bash
cd media-ui
npm install  # First time only
npm start
```
Runs on: **http://localhost:3000**

---

## 📚 Documentation

### For Quick Start
👉 Read: `QUICK_START.md`

### For Complete Setup
👉 Read: `SETUP_GUIDE.md`

### For Project Overview
👉 Read: `PROJECT_SUMMARY.md`

### For Backend Details
👉 Read: `../media/AUTHENTICATION.md`

### For API Testing
👉 Read: `../media/POSTMAN_COLLECTION_README.md`

---

## ✨ Features

### ✅ User Authentication
- Sign up with email
- Secure login with JWT
- Session persistence
- Logout

### ✅ Media Management
- Create media items
- View all media
- Edit media
- Delete media
- Support for multiple types

### ✅ User Interface
- Beautiful responsive design
- Gradient backgrounds
- Smooth animations
- Modal dialogs
- Error messages
- Loading states

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Axios, CSS |
| Backend | Spring Boot 4, Spring Security |
| Database | H2 (in-memory) |
| Authentication | JWT Tokens |
| API | REST |

---

## 📱 Access Points

| Service | URL | Purpose |
|---------|-----|---------|
| Frontend | http://localhost:3000 | Main UI |
| Backend | http://localhost:8080 | API Server |
| H2 Console | http://localhost:8080/h2-console | Database |
| API | http://localhost:8080/api | REST Endpoints |

---

## ⚡ Quick Commands

### Frontend
```bash
# Install deps
npm install

# Start dev server
npm start

# Build for production
npm run build

# Run tests
npm test
```

### Backend
```bash
# Compile
mvn clean compile

# Run
mvn spring-boot:run

# Build JAR
mvn clean package
```

---

## 📊 Project Structure

```
media/                          # Backend
├── src/main/java/              # Java code
├── src/main/resources/          # Config files
├── pom.xml                      # Maven config
└── *.md                         # Documentation

media-ui/                       # Frontend
├── public/                      # Static files
├── src/                         # React code
├── package.json                 # NPM config
└── *.md                         # Documentation
```

---

## ✅ Verification Checklist

- [ ] Backend runs without errors
- [ ] Frontend starts successfully
- [ ] Can create account
- [ ] Can login with credentials
- [ ] Can create media items
- [ ] Can view media in grid
- [ ] Can edit media
- [ ] Can delete media
- [ ] Can logout

---

## 🐛 Troubleshooting

**Backend won't start?**
- Check Java version: `java -version`
- Check port 8080 is free

**Frontend won't start?**
- Delete `node_modules`: `rm -rf node_modules`
- Reinstall: `npm install`
- Check Node version: `node -v`

**Can't connect?**
- Verify backend is running
- Check localhost:8080 in browser
- Check browser console (F12) for errors

See `SETUP_GUIDE.md` for more help.

---

## 📞 Support

1. Check the relevant README.md
2. Read SETUP_GUIDE.md troubleshooting section
3. Check browser console (F12) for errors
4. Check backend terminal for error messages

---

## 🎯 What's Next?

1. ✅ Run both servers (backend + frontend)
2. ✅ Create test account
3. ✅ Test all features
4. ✅ Explore the code
5. ✅ Customize as needed

---

## 📄 File Checklist

### Backend (10 files created)
- ✅ SecurityConfig.java
- ✅ DataSourceConfig.java
- ✅ AuthController.java
- ✅ MediaController.java
- ✅ AuthResponse.java
- ✅ LoginRequest.java
- ✅ SignUpRequest.java
- ✅ JwtTokenProvider.java
- ✅ AuthServiceImpl.java
- ✅ MediaServiceImpl.java

### Frontend (31 files created)
- ✅ 16 JavaScript components
- ✅ 11 CSS style files
- ✅ 3 Config files
- ✅ 5 Documentation files

### Shared Documentation
- ✅ Postman API Collection
- ✅ Setup guides
- ✅ API documentation
- ✅ Project summaries

---

## 🎉 Ready to Go!

**You have a complete, production-ready full-stack application!**

### Start Now:
```bash
# Terminal 1 - Backend
cd media
mvn spring-boot:run

# Terminal 2 - Frontend
cd media-ui
npm install && npm start
```

Browser will open to: **http://localhost:3000**

---

**Happy Coding!** 🚀

Questions? See:
- `QUICK_START.md`
- `SETUP_GUIDE.md`
- `PROJECT_SUMMARY.md`
