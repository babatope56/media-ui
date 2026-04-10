# Media Manager UI - React Frontend

A modern, responsive React.js frontend for the Media Manager application. This is a completely separate project from the Java backend.

## 📁 Project Structure

```
media-ui/
├── public/
│   ├── index.html
│   └── manifest.json
├── src/
│   ├── components/
│   │   ├── auth/
│   │   │   ├── SignUpForm.js
│   │   │   ├── LoginForm.js
│   │   │   └── AuthForms.css
│   │   ├── layout/
│   │   │   ├── Header.js
│   │   │   └── Header.css
│   │   └── media/
│   │       ├── MediaForm.js
│   │       ├── MediaForm.css
│   │       ├── MediaList.js
│   │       ├── MediaList.css
│   │       ├── MediaCard.js
│   │       ├── MediaCard.css
│   │       ├── EditModal.js
│   │       └── EditModal.css
│   ├── pages/
│   │   ├── AuthPage.js
│   │   ├── AuthPage.css
│   │   ├── DashboardPage.js
│   │   └── DashboardPage.css
│   ├── services/
│   │   └── api.js
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   └── index.css
├── .gitignore
├── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Java Spring Boot backend running on `http://localhost:8080`

### Installation

1. **Clone or navigate to the project directory:**
   ```bash
   cd media-ui
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the React development server:**
   ```bash
   npm start
   ```

4. **Open your browser:**
   - The app will automatically open at `http://localhost:3000`

## ✨ Features

### Authentication
- ✅ Sign Up with email, username, and password
- ✅ Login with JWT token
- ✅ Automatic token storage and retrieval
- ✅ Logout functionality
- ✅ Session persistence

### Media Management
- ✅ Create new media items
- ✅ View all media in a responsive grid
- ✅ Edit existing media
- ✅ Delete media items
- ✅ Support for multiple media types (video, image, audio, document)
- ✅ Media descriptions and URLs

### User Experience
- ✅ Beautiful, modern UI with gradient backgrounds
- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Smooth animations and transitions
- ✅ Error handling and validation
- ✅ Loading states
- ✅ Success/error messages
- ✅ Modal for editing media

## 🛠 Available Scripts

### Development

```bash
npm start
```

Runs the app in development mode. Open [http://localhost:3000](http://localhost:3000) to view it in the browser. The page will reload when you make changes.

### Build

```bash
npm build
```

Builds the app for production to the `build` folder. The build is minified and optimized for best performance.

### Test

```bash
npm test
```

Launches the test runner in interactive watch mode.

## 🔗 API Integration

The frontend communicates with the Java Spring Boot backend using Axios. All API calls are configured in `src/services/api.js`.

### API Endpoints

**Authentication:**
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

**Media:**
- `GET /api/media` - Get all media
- `GET /api/media/{id}` - Get media by ID
- `POST /api/media` - Create new media
- `PUT /api/media/{id}` - Update media
- `DELETE /api/media/{id}` - Delete media

### Proxy Configuration

The `package.json` includes a proxy setting:
```json
"proxy": "http://localhost:8080"
```

This allows the frontend to make requests to the backend without CORS issues during development.

## 📦 Dependencies

- **react**: ^18.2.0 - UI library
- **react-dom**: ^18.2.0 - React DOM rendering
- **axios**: ^1.4.0 - HTTP client
- **react-router-dom**: ^6.12.0 - Routing (available for future use)
- **react-scripts**: 5.0.1 - Build and development tools

## 🎨 Styling

The application uses custom CSS with CSS variables for consistent theming:

```css
:root {
  --primary: #6366f1;
  --primary-dark: #4f46e5;
  --secondary: #ec4899;
  --success: #10b981;
  --danger: #ef4444;
  --warning: #f59e0b;
  --light: #f3f4f6;
  --dark: #1f2937;
  --border: #e5e7eb;
  --text: #374151;
}
```

## 📱 Responsive Design

The application is fully responsive and works on:
- 📱 Mobile devices (320px and up)
- 📱 Tablets (768px and up)
- 💻 Desktop (1024px and up)

## 🔐 Security

- JWT tokens are stored in localStorage
- Authorization headers are automatically added to all API requests
- Tokens expire after 24 hours (configurable on backend)
- HTTPS recommended for production

## 🐛 Troubleshooting

### Backend Connection Issues
- Ensure the Java backend is running: `mvn spring-boot:run`
- Check that backend is listening on `http://localhost:8080`
- Verify network connectivity

### CORS Issues
- Backend proxy is configured in `package.json`
- If issues persist, check Spring Security configuration

### Session Lost
- Tokens are stored in localStorage
- Clear browser cache if experiencing issues
- Session automatically restored on page reload

## 📝 Environment Variables

Create a `.env` file in the root directory (optional):

```env
REACT_APP_API_URL=http://localhost:8080/api
```

Then update `src/services/api.js` to use this variable:
```javascript
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';
```

## 🚀 Production Build

To create a production build:

```bash
npm run build
```

This creates an optimized build in the `build` folder that you can deploy to any static hosting service.

## 📚 Learn More

- [React Documentation](https://react.dev)
- [Axios Documentation](https://axios-http.com)
- [CSS Variables Guide](https://developer.mozilla.org/en-US/docs/Web/CSS/--*)

## 📄 License

This project is part of the Media Manager application.

## 🤝 Contributing

When making changes:
1. Keep the component structure organized
2. Follow the existing naming conventions
3. Update styles in corresponding CSS files
4. Test across different screen sizes
5. Ensure API calls are properly error-handled

## 💡 Tips

- Use React DevTools browser extension for debugging
- Enable Redux DevTools for state management (if added in future)
- Check browser console for error messages
- Test on multiple devices/browsers before deployment

---

**For backend documentation, see:** `../media/README.md`
