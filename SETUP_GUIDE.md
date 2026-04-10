# Complete Setup Guide - Media Manager Application

This guide will help you set up and run both the Java backend and React frontend.

## 📂 Project Structure

```
your-projects/
├── media/              # Java Spring Boot Backend
│   ├── pom.xml
│   ├── src/
│   └── target/
│
└── media-ui/          # React Frontend
    ├── public/
    ├── src/
    └── package.json
```

## 🔧 Prerequisites

### For Backend (Java)
- Java 17 or higher
- Maven 3.6+
- H2 Database (in-memory, no setup required)

### For Frontend (React)
- Node.js v14 or higher
- npm v6 or higher (comes with Node.js)

## 📦 Installation & Setup

### Step 1: Backend Setup

1. **Navigate to the backend project:**
   ```bash
   cd media
   ```

2. **Build the project:**
   ```bash
   mvn clean compile
   ```

3. **Verify build succeeds:**
   ```bash
   mvn clean package -DskipTests
   ```

### Step 2: Frontend Setup

1. **Navigate to the frontend project:**
   ```bash
   cd media-ui
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

   This will install all required packages:
   - react
   - react-dom
   - axios
   - react-router-dom
   - react-scripts

## 🚀 Running the Application

### Start Backend (Terminal 1)

```bash
cd media
mvn spring-boot:run
```

Expected output:
```
...
2026-03-14 21:50:00.000  INFO 1234 --- [main] c.m.m.MediaApplication : Started MediaApplication
```

Backend will be available at: **http://localhost:8080**

### Start Frontend (Terminal 2)

```bash
cd media-ui
npm start
```

Expected output:
```
Compiled successfully!

You can now view media-ui in the browser.

  Local:            http://localhost:3000
```

Frontend will automatically open at: **http://localhost:3000**

## ✅ Testing the Application

### 1. Sign Up
- Enter username, email, and password
- Click "Sign Up"
- You should be logged in automatically

### 2. Create Media
- Enter media title, description, type, and URL
- Click "Add Media"
- Media should appear in the grid below

### 3. Edit Media
- Click "Edit" on any media card
- Update the information
- Click "Save Changes"

### 4. Delete Media
- Click "Delete" on any media card
- Confirm deletion

### 5. Logout
- Click "Logout" button in top right
- You should be taken back to login page

## 🗄️ Database

The application uses **H2 Database** (in-memory):

### Access H2 Console
While backend is running, visit: **http://localhost:8080/h2-console**

- **JDBC URL:** `jdbc:h2:mem:testdb`
- **User Name:** `sa`
- **Password:** (leave empty)

### Useful Queries
```sql
-- View all users
SELECT * FROM USERS;

-- View all media
SELECT * FROM MEDIA;

-- Check user details
SELECT USERNAME, EMAIL, CREATED_AT FROM USERS;
```

## 📱 API Testing with Postman

A Postman collection is available at:
```
../media/Media_API_Collection.postman_collection.json
```

Import it to test API endpoints directly.

## 🔐 Authentication

The application uses **JWT (JSON Web Tokens)** for authentication:

1. User signs up or logs in
2. Backend generates a JWT token
3. Token is stored in browser's localStorage
4. Token is sent with every API request in Authorization header
5. Token expires after 24 hours (86400000 ms)

## 🎨 Customization

### Change API URL (Frontend)

Edit `src/services/api.js`:
```javascript
const API_BASE_URL = 'http://localhost:8080/api'; // Change this
```

### Change Port (React)

Set environment variable before starting:
```bash
PORT=3001 npm start
```

### Change JWT Secret (Backend)

Edit `src/main/resources/application.yaml`:
```yaml
jwt:
  secret: your-secret-key-here
  expiration: 86400000
```

## 🐛 Troubleshooting

### Backend won't start
- Check Java version: `java -version`
- Check port 8080 is not in use: `lsof -i :8080`
- Clear Maven cache: `mvn clean install`

### Frontend won't start
- Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Clear npm cache: `npm cache clean --force`
- Check Node version: `node -v` (should be v14+)

### Can't connect backend from frontend
- Ensure backend is running on `http://localhost:8080`
- Check browser console for errors
- Verify proxy setting in `package.json`

### CORS Issues
- Backend is configured to allow frontend requests
- If issues persist, check Spring Security configuration

### Database not persisting data
- H2 is in-memory, data is lost when backend restarts
- For persistent storage, configure H2 file-based or switch to PostgreSQL

## 📚 Documentation Files

- **Backend Setup:** `../media/H2_DATABASE_SETUP.md`
- **API Documentation:** `../media/AUTHENTICATION.md`
- **Postman Guide:** `../media/POSTMAN_COLLECTION_README.md`
- **Frontend Guide:** `README.md`

## 🔗 Useful Commands

### Backend
```bash
# Clean and build
mvn clean build

# Run tests
mvn test

# Run with specific profile
mvn spring-boot:run -Dspring-boot.run.arguments="--server.port=8081"

# Generate JAR
mvn clean package
```

### Frontend
```bash
# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm run build

# Run tests
npm test

# Eject configuration (one-way, use carefully)
npm eject
```

## 📊 Performance Tips

1. **Frontend:**
   - Use React DevTools to check for unnecessary re-renders
   - Implement lazy loading for media items
   - Use production build for deployment

2. **Backend:**
   - Enable H2 persistence for production
   - Add database indexing
   - Implement pagination for media list

## 🔒 Security Checklist

- ✅ JWT tokens for authentication
- ✅ Password encryption with BCrypt
- ✅ CORS protection
- ✅ Input validation
- ✅ SQL injection prevention (JPA)

For production:
- [ ] Use HTTPS
- [ ] Store secrets in environment variables
- [ ] Enable CORS restrictions
- [ ] Add rate limiting
- [ ] Implement refresh tokens
- [ ] Use persistent database (PostgreSQL/MySQL)

## 📞 Support

If you encounter issues:
1. Check the troubleshooting section above
2. Review browser console (F12) for frontend errors
3. Check backend logs for API errors
4. Verify both services are running
5. Try clearing cache and reinstalling dependencies

## 🎉 Next Steps

After successful setup:
1. Create some test media items
2. Explore the UI
3. Test all CRUD operations
4. Try the Postman collection
5. Access the H2 console to view database

Happy coding! 🚀
