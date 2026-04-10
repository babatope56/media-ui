# Quick Start Guide

Get the Media Manager application running in 5 minutes!

## 🚀 Quick Start (Two Commands)

### Terminal 1 - Start Backend
```bash
cd media
mvn spring-boot:run
```

### Terminal 2 - Start Frontend
```bash
cd media-ui
npm install  # First time only
npm start
```

That's it! 🎉

The app will open automatically at **http://localhost:3000**

## 🔄 Default Test Flow

1. **Sign Up**
   - Username: `testuser`
   - Email: `test@example.com`
   - Password: `password123`

2. **Create Media**
   - Title: `My First Video`
   - Type: `Video`
   - URL: `https://example.com/video.mp4`

3. **View Media**
   - Your media appears in the grid below

4. **Edit/Delete**
   - Click Edit or Delete buttons on media cards

## 📱 Access Points

| Service | URL | Port |
|---------|-----|------|
| Frontend | http://localhost:3000 | 3000 |
| Backend | http://localhost:8080 | 8080 |
| H2 Console | http://localhost:8080/h2-console | 8080 |
| API | http://localhost:8080/api | 8080 |

## ✅ Verification Checklist

- [ ] Backend started successfully (check for "Started MediaApplication")
- [ ] Frontend started successfully (check for "Compiled successfully!")
- [ ] Browser opened to http://localhost:3000
- [ ] Can see login/signup form
- [ ] Can create account
- [ ] Can add media
- [ ] Can view media in grid

## 🎓 Next Steps

1. Read `SETUP_GUIDE.md` for detailed configuration
2. Read `README.md` in media-ui for full feature list
3. Check `AUTHENTICATION.md` in media folder for API details
4. Import Postman collection to test API directly

## ⚡ Common Commands

### Stop Services
- Backend: `Ctrl+C` in terminal
- Frontend: `Ctrl+C` in terminal

### Restart Services
```bash
# Terminal 1
mvn spring-boot:run

# Terminal 2
npm start
```

### Clear Data
- Delete users/media: Restart backend (H2 is in-memory)
- Clear frontend cache: `Ctrl+Shift+Delete` in browser

### Update Dependencies
```bash
cd media-ui
npm update
```

## 🆘 Troubleshooting

**Port 3000 already in use?**
```bash
PORT=3001 npm start
```

**Port 8080 already in use?**
```bash
mvn spring-boot:run -Dspring-boot.run.arguments="--server.port=8081"
```

**npm not found?**
- Install Node.js from https://nodejs.org/

**Backend connection error?**
- Make sure backend is running
- Check http://localhost:8080 in browser

## 📞 Support

If you need help:
1. Check browser console (F12) for errors
2. Check backend terminal for error messages
3. Refer to `SETUP_GUIDE.md` for detailed troubleshooting
4. Restart both services

## 🎯 Project Overview

- **Backend:** Java Spring Boot + H2 Database
- **Frontend:** React.js + Axios
- **Authentication:** JWT Tokens
- **Features:** User registration, media CRUD operations
- **Database:** H2 in-memory (development)

---

**Happy coding!** 🚀

For more details, see:
- Backend: `../media/README.md`
- Frontend: `README.md`
- Full Setup: `SETUP_GUIDE.md`
