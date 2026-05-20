# Collaborative Document Editor

A real-time collaborative document editor built with the MERN stack (MongoDB, Express.js, React.js, Node.js) and Socket.IO for real-time collaboration. Features include user authentication, document sharing, version history, markdown support, and advanced conflict resolution using Operational Transform.

## Features

### 🔐 Authentication & User Management
- User registration and login with JWT tokens
- Password hashing with bcrypt
- User profile management
- Online/offline status tracking

### 📝 Real-Time Document Editing
- Live collaborative editing with multiple users
- Real-time cursor position sharing
- Typing indicators
- Auto-save functionality
- Markdown support with live preview

### 👥 Collaboration Features
- Document sharing with different permission levels (read, write, admin)
- Active user presence indicators
- Real-time user join/leave notifications
- Collaborative cursor tracking

### 🔄 Version Control
- Automatic version history
- Document rollback to previous versions
- Change tracking with user attribution
- Version comparison

### 🛡️ Advanced Conflict Resolution
- Operational Transform (OT) for conflict resolution
- Diff-match-patch algorithm for text synchronization
- Concurrent editing without conflicts
- Real-time synchronization across all connected clients

### 🎨 Modern UI/UX
- Responsive design with Tailwind CSS
- Dark/light mode support
- Intuitive navigation
- Real-time status indicators
- Beautiful animations and transitions

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **Socket.IO** - Real-time communication
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **diff-match-patch** - Text synchronization

### Frontend
- **React.js** - UI library
- **React Router** - Client-side routing
- **React Query** - Data fetching and caching
- **Socket.IO Client** - Real-time communication
- **Tailwind CSS** - Styling
- **Lucide React** - Icons
- **React Markdown** - Markdown rendering
- **React Hot Toast** - Notifications

## Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v14 or higher)
- **npm** or **yarn**
- **MongoDB** (local installation or MongoDB Atlas)
- **Redis** (optional, for Socket.IO scaling)

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd collaborative-document-editor
   ```

2. **Install server dependencies**
   ```bash
   npm install
   ```

3. **Install client dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

4. **Set up environment variables**
   ```bash
   cp env.example .env
   ```
   
   Edit the `.env` file with your configuration:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/collaborative-editor
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRES_IN=7d
   REDIS_URL=redis://localhost:6379
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=100
   ```

5. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod
   
   # Or use MongoDB Atlas (cloud)
   # Update MONGODB_URI in .env
   ```

6. **Start the development servers**
   ```bash
   # Start both server and client
   npm run dev
   
   # Or start them separately
   npm run server  # Backend on port 5000
   npm run client  # Frontend on port 3000
   ```

## Usage

1. **Register/Login**: Create an account or sign in with existing credentials
2. **Create Document**: Click "New Document" to create a collaborative document
3. **Share Document**: Invite collaborators with different permission levels
4. **Real-time Editing**: Start editing and see changes in real-time
5. **Version History**: View and restore previous versions
6. **Markdown Support**: Use markdown syntax for rich text formatting

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password

### Documents
- `GET /api/documents` - Get user's documents
- `POST /api/documents` - Create new document
- `GET /api/documents/:id` - Get specific document
- `PUT /api/documents/:id` - Update document
- `DELETE /api/documents/:id` - Delete document
- `POST /api/documents/:id/collaborators` - Add collaborator
- `DELETE /api/documents/:id/collaborators/:userId` - Remove collaborator
- `GET /api/documents/:id/versions` - Get version history
- `POST /api/documents/:id/rollback/:version` - Rollback to version

## Real-time Events

### Socket.IO Events
- `join-document` - Join document room
- `leave-document` - Leave document room
- `document-change` - Send document changes
- `cursor-update` - Update cursor position
- `typing-start/stop` - Typing indicators
- `user-joined/left` - User presence

## Operational Transform Implementation

The application uses Operational Transform (OT) for conflict resolution:

1. **Text Operations**: Insert, delete, and replace operations
2. **Transformation**: Operations are transformed based on concurrent changes
3. **Synchronization**: All clients maintain consistent document state
4. **Conflict Resolution**: Automatic resolution of concurrent edits

## Deployment

### Production Setup

1. **Build the client**
   ```bash
   cd client
   npm run build
   cd ..
   ```

2. **Set production environment variables**
   ```env
   NODE_ENV=production
   MONGODB_URI=your-production-mongodb-uri
   JWT_SECRET=your-production-jwt-secret
   ```

3. **Deploy to your preferred platform**
   - Heroku
   - Vercel
   - AWS
   - DigitalOcean

### Docker Deployment

```dockerfile
# Dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN cd client && npm install && npm run build
EXPOSE 5000
CMD ["npm", "start"]
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Socket.IO](https://socket.io/) for real-time communication
- [Operational Transform](https://en.wikipedia.org/wiki/Operational_transformation) for conflict resolution
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [React Query](https://react-query.tanstack.com/) for data management

## Support

For support, email support@example.com or create an issue in the repository. 