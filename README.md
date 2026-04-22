# Real Estate Portal

A comprehensive, production-ready real estate platform built with React, Node.js, Express, and MongoDB. Inspired by 99acres, this platform supports large-scale property discovery (buy/rent/sell), role-based access, and advanced features.

## Features

### Completed (Phase 1)
- ✅ Full-stack architecture with React + Vite frontend and Node.js/Express backend
- ✅ Authentication system with JWT
- ✅ Role-based access control (Buyer, Seller, Agent, Builder, Admin)
- ✅ Responsive UI with Tailwind CSS and shadcn/ui
- ✅ MongoDB database integration
- ✅ Protected routes and user profiles

### Upcoming Features
- Property listing and search
- Interactive map view
- Price trends and locality pages
- EMI and Budget calculators
- RERA-compliant project pages
- Lead management system
- Premium promotion plans
- Admin dashboard and moderation
- Real-time messaging/chat
- Email notifications

## Tech Stack

**Frontend:**
- React 19
- Vite
- React Router v7
- Tailwind CSS
- shadcn/ui components
- SweetAlert2
- Axios

**Backend:**
- Node.js
- Express.js 5
- MongoDB with Mongoose
- JWT authentication
- bcryptjs for password hashing
- Multer for file uploads
- Nodemailer for emails

## Prerequisites

Before running this project, make sure you have:

- Node.js (v18 or higher)
- MongoDB installed and running locally
- npm or yarn package manager

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd chatbot
   ```

2. **Install all dependencies**
   ```bash
   npm run install-all
   ```
   This will install dependencies for:
   - Root (concurrently, nodemon)
   - Client (React, Tailwind, etc.)
   - Server (Express, Mongoose, etc.)

3. **Set up environment variables**

   The `.env` file is already created in the root directory. Update these values:

   ```env
   # MongoDB Connection
   MONGO_URI=mongodb://localhost:27017/real-estate-portal

   # JWT Secret (CHANGE THIS!)
   JWT_SECRET=your_secure_secret_key_here

   # Server Configuration
   PORT=5000
   NODE_ENV=development

   # Email Configuration (optional for now)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_email_password

   # Client URL
   CLIENT_URL=http://localhost:5173
   ```

4. **Start MongoDB**

   Make sure MongoDB is running on your system:
   ```bash
   # On Windows (if MongoDB is installed as a service)
   net start MongoDB

   # On macOS/Linux
   sudo service mongod start
   # or
   mongod
   ```

## Running the Application

### Development Mode (Recommended)

Run both frontend and backend concurrently:

```bash
npm run dev
```

This starts:
- Frontend dev server on `http://localhost:5173`
- Backend API server on `http://localhost:5000`

### Run Separately

**Backend only:**
```bash
npm run server
```

**Frontend only:**
```bash
npm run client
```

## Project Structure

```
real-estate-portal/
├── client/                      # React frontend
│   ├── src/
│   │   ├── components/          # Reusable components
│   │   │   ├── ui/              # shadcn/ui components
│   │   │   └── common/          # Header, Footer, Loader
│   │   ├── context/             # React context (Auth)
│   │   ├── pages/               # Page components
│   │   ├── services/            # API service layer
│   │   └── lib/                 # Utility functions
│   ├── package.json
│   └── vite.config.js
│
├── server/                      # Node.js backend
│   ├── config/                  # Database configuration
│   ├── controllers/             # Route controllers
│   ├── middleware/              # Auth & role middleware
│   ├── models/                  # Mongoose models
│   ├── routes/                  # API routes
│   ├── utils/                   # Utility functions
│   ├── uploads/                 # File uploads directory
│   ├── package.json
│   └── index.js                 # Express app entry
│
├── .env                         # Environment variables
├── .env.example                 # Environment template
├── package.json                 # Root package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (protected)
- `PUT /api/auth/profile` - Update user profile (protected)

### Coming Soon
- Properties CRUD
- Search and filters
- Favorites
- Messages/Chat
- Admin routes

## User Roles

1. **Buyer** - Browse properties, save searches, contact sellers
2. **Seller/Owner** - Post properties, manage listings, track enquiries
3. **Agent** - Manage inventory, premium ads, lead routing
4. **Builder** - Post projects, RERA details, campaign analytics
5. **Admin** - Moderate listings, manage users, analytics

## Development Status

**Phase 1: Foundation ✅ COMPLETED**
- Authentication system
- Basic UI components
- React Router setup
- MongoDB connection

**Phase 2: Property Listing (In Progress)**
- Property model and CRUD
- Search and filtering
- Property cards and details pages

**Phase 3-7: Coming Next**
- Role-based dashboards
- Advanced features (maps, calculators)
- Lead management
- Admin panel
- SEO optimization

## Testing

Once MongoDB is running and the app is started:

1. Navigate to `http://localhost:5173`
2. Click "Register" to create a new account
3. Select your role (Buyer, Seller, Agent, or Builder)
4. After registration, you'll be automatically logged in
5. Explore the dashboard based on your role

## Common Issues

**MongoDB connection failed:**
- Ensure MongoDB is running: `mongod`
- Check the MONGO_URI in `.env`

**Port already in use:**
- Change PORT in `.env` to another port (e.g., 5001)
- Or kill the process using port 5000

**CORS errors:**
- Ensure CLIENT_URL in `.env` matches your frontend URL

## Contributing

This is a learning/portfolio project. Feel free to fork and customize!

## License

ISC

---

**Built with ❤️ using React, Node.js, Express, and MongoDB**
"# PropVerse" 
"# PropVerse" 
