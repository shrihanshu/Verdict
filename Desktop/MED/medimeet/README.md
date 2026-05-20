# MediMeet - Advanced Doctor Appointment Booking Platform

A comprehensive, full-stack doctor appointment booking application built with Next.js, Prisma, and ShadCN UI. Features a modern, responsive design with advanced functionality including real-time notifications, review system, admin dashboard, and more.

## 🚀 Features

### Core Features
- **User Authentication & Authorization** - Secure login/register with JWT tokens
- **Doctor Management** - Browse, search, and filter doctors by specialty
- **Appointment Booking** - Easy appointment scheduling with real-time availability
- **Appointment Management** - View, reschedule, and cancel appointments
- **Review System** - Rate and review doctors after appointments
- **Responsive Design** - Works seamlessly on desktop, tablet, and mobile

### Advanced Features
- **Real-time Notifications** - In-app notification system with unread counts
- **Calendar Integration** - Add appointments to Google Calendar or download ICS files
- **Admin Dashboard** - Comprehensive admin panel with analytics and management tools
- **System Health Monitoring** - Real-time system performance metrics
- **Bulk Notifications** - Send system-wide notifications to users/doctors
- **Advanced Search & Filtering** - Powerful search with multiple filter options
- **Toast Notifications** - User-friendly feedback system
- **Loading States** - Smooth loading experiences throughout the app

## 🛠 Tech Stack

- **Frontend**: Next.js 14, React, Tailwind CSS
- **UI Components**: ShadCN UI
- **Backend**: Next.js API Routes
- **Database**: SQLite with Prisma ORM
- **Authentication**: JWT tokens
- **Notifications**: Custom notification system
- **Styling**: Tailwind CSS with custom design system

## 📁 Project Structure

```
medimeet/
├── app/
│   ├── api/                    # API routes
│   │   ├── auth/              # Authentication endpoints
│   │   ├── doctors/           # Doctor management
│   │   ├── appointments/      # Appointment CRUD
│   │   ├── reviews/           # Review system
│   │   └── notifications/     # Notification system
│   ├── admin/                 # Admin dashboard
│   ├── appointments/          # Appointment pages
│   ├── doctors/              # Doctor listing and booking
│   └── login/                # Authentication pages
├── components/
│   ├── ui/                   # ShadCN UI components
│   └── NotificationBell.jsx  # Notification component
├── prisma/
│   └── schema.prisma         # Database schema
└── lib/
    └── utils.js              # Utility functions
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd medimeet
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Add your database URL and JWT secret:
   ```
   DATABASE_URL="file:./dev.db"
   JWT_SECRET="your-secret-key"
   ```

4. **Initialize the database**
   ```bash
   npx prisma db push
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📊 Database Schema

### Core Models
- **User** - Patient accounts with authentication
- **Doctor** - Healthcare provider profiles
- **Appointment** - Booking records with status tracking
- **Review** - Patient feedback and ratings
- **Schedule** - Doctor availability management
- **Notification** - System notifications for users

### Key Relationships
- Users can book multiple appointments
- Doctors have schedules and receive reviews
- Appointments link users and doctors
- Notifications are user-specific

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Doctors
- `GET /api/doctors` - List all doctors with filters
- `GET /api/doctors/[id]` - Get doctor details with reviews
- `POST /api/doctors` - Create new doctor (admin only)

### Appointments
- `GET /api/appointments` - Get user appointments
- `POST /api/appointments` - Create new appointment
- `PUT /api/appointments/[id]` - Update appointment
- `DELETE /api/appointments/[id]` - Cancel appointment

### Reviews
- `GET /api/reviews` - Get reviews for a doctor
- `POST /api/reviews` - Submit new review

### Notifications
- `GET /api/notifications` - Get user notifications
- `POST /api/notifications` - Create notification
- `PUT /api/notifications` - Mark as read
- `DELETE /api/notifications` - Delete notification

## 🎨 UI Components

Built with ShadCN UI for consistency and accessibility:

- **Cards** - Information display containers
- **Buttons** - Interactive elements with variants
- **Forms** - Input fields with validation
- **Dialogs** - Modal overlays for actions
- **Badges** - Status indicators
- **Select** - Dropdown menus
- **Textarea** - Multi-line text input
- **Separator** - Visual dividers

## 🔔 Notification System

### Features
- Real-time unread count badges
- Multiple notification types (info, warning, success, error)
- Mark individual or all notifications as read
- Time-based display (just now, 5m ago, etc.)
- Admin bulk notification sending

### Usage
```jsx
import NotificationBell from '@/components/NotificationBell';

<NotificationBell userId="user_id" />
```

## 👨‍💼 Admin Dashboard

### Features
- **Overview Analytics** - User, doctor, appointment, and revenue stats
- **Quick Actions** - Send notifications, view analytics, manage settings
- **Recent Activity** - Latest appointments and system events
- **System Health** - Uptime, response time, active sessions
- **Tabbed Interface** - Organized management sections

### Access
Navigate to `/admin` to access the admin dashboard.

## 📱 Responsive Design

The application is fully responsive with:
- Mobile-first design approach
- Adaptive layouts for different screen sizes
- Touch-friendly interactions
- Optimized navigation for mobile devices

## 🔒 Security Features

- JWT-based authentication
- Password hashing
- Input validation and sanitization
- Role-based access control
- Secure API endpoints

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Other Platforms
- **Netlify** - Static site hosting
- **Railway** - Full-stack deployment
- **Heroku** - Traditional hosting

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Email: support@medimeet.com
- Phone: (555) 123-4567
- Documentation: [docs.medimeet.com](https://docs.medimeet.com)

## 🔮 Future Enhancements

- **Video Consultations** - Real-time video calling
- **Payment Integration** - Stripe/PayPal integration
- **Prescription Management** - Digital prescriptions
- **Health Records** - Patient health history
- **Mobile App** - React Native mobile application
- **AI Chatbot** - Automated patient support
- **Analytics Dashboard** - Advanced reporting and insights

---

Built with ❤️ by the MediMeet Team
