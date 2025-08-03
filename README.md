# assessment
# Event Management System

A full-stack event management platform built with Next.js frontend and NestJS backend, featuring role-based access control for Users, Vendors, and Admins.


## Credentials:-
email:-vendor@mi.com   pass:-123456  :- for vendor login
email:-admin@mi.com   pass:-123456  :- for admin login
email:-user@mi.com   pass:-123456  :- for user login


## 🚀 Features

### Frontend (Next.js)
1. **Landing Page**: 
   - Display featured events
   - Events preview with basic details
   
2. **Event Details Page**: 
   - Full event information
   
3. **Search & Filter Page**: 
   - Search by title, vendor, and date range
   - Filter by category or location
   
4. **User Authentication**: 
   - Sign up, Login, Logout
   - JWT-based authentication
   
5. **User Dashboard**: 
   - View and manage personal bookings
   
6. **Vendor Dashboard**: 
   - Create, edit, and delete their own events
   - View all bookings made on their events
   
7. **Admin Dashboard**: 
   - Manage users and vendors
   - Moderate events (approve/reject events before publishing)

### Backend API (NestJS)
1. **Authentication APIs**: 
   - Register, login, and JWT handling
   
2. **CRUD APIs**: 
   - Users
   - Vendors
   - Events
   - Bookings
   
3. **Role-based Access Control**: 
   - Middleware to protect routes based on roles (User, Vendor, Admin)
   
4. **Notifications**: 
   - Send email notifications when a user books an event (using Nodemailer or SendGrid)

## 🗄️ Database Design

- **Users**: id, name, email, password, role
- **Vendors**: id, userId, vendorName, description
- **Events**: id, vendorId, title, description, date, location, category, availableTickets
- **Bookings**: id, userId, eventId, bookingDate

## 📚 API Documentation

### Base URL
```
http://localhost:3000
```

### Authentication

#### Register
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "User Name",
  "role": "USER" // USER, VENDOR, or ADMIN
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

### Events

#### Get All Events (Public)
```http
GET /events
```

#### Get Event by ID
```http
GET /events/{eventId}
```

#### Create Event (Vendor/Admin only)
```http
POST /events
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "Event Title",
  "description": "Event description",
  "date": "2025-08-19T18:00:00Z",
  "location": "Event Location",
  "ticketPrice": 15.00,
  "availableTickets": 100,
  "category": "concert",
  "imageUrl": "https://example.com/image.jpg"
}
```

#### Update Event (Owner/Admin only)
```http
PATCH /events/{eventId}
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "Updated Event Title",
  "ticketPrice": 20.00
}
```

#### Delete Event (Owner/Admin only)
```http
DELETE /events/{eventId}
Authorization: Bearer {token}
```

#### Get My Events (Vendor/Admin only)
```http
GET /events/my-events
Authorization: Bearer {token}
```

#### Approve Event (Admin only)
```http
PATCH /events/{eventId}/approve
Authorization: Bearer {adminToken}
```

#### Reject Event (Admin only)
```http
PATCH /events/{eventId}/reject
Authorization: Bearer {adminToken}
```

#### Cancel Event (Owner/Admin only)
```http
PATCH /events/{eventId}/cancel
Authorization: Bearer {token}
```

### Vendors

#### Create Vendor Profile
```http
POST /vendors
Authorization: Bearer {token}
Content-Type: application/json

{
  "vendorName": "Company Name",
  "description": "Company description",
  "website": "https://company.com",
  "phone": "+1-555-0123"
}
```

#### Update Vendor Profile (Owner/Admin only)
```http
PATCH /vendors/{vendorId}
Authorization: Bearer {token}
Content-Type: application/json

{
  "vendorName": "Updated Company Name",
  "description": "Updated description"
}
```

#### Approve Vendor (Admin only)
```http
PATCH /vendors/{vendorId}/approve
Authorization: Bearer {adminToken}
```

#### Reject Vendor (Admin only)
```http
PATCH /vendors/{vendorId}/reject
Authorization: Bearer {adminToken}
```

#### Delete Vendor (Owner/Admin only)
```http
DELETE /vendors/{vendorId}
Authorization: Bearer {token}
```

### Bookings

#### Create Booking
```http
POST /bookings
Authorization: Bearer {token}
Content-Type: application/json

{
  "eventId": 1,
  "ticketQuantity": 2,
  "notes": "Special requirements"
}
```

#### Get My Bookings
```http
GET /bookings/my-bookings
Authorization: Bearer {token}
```

#### Get All Bookings (Admin only)
```http
GET /bookings
Authorization: Bearer {adminToken}
```

#### Get Bookings for Event
```http
GET /bookings/event/{eventId}
Authorization: Bearer {token}
```

#### Get Booking by ID
```http
GET /bookings/{bookingId}
Authorization: Bearer {token}
```

#### Update Booking
```http
PATCH /bookings/{bookingId}
Authorization: Bearer {token}
Content-Type: application/json

{
  "ticketQuantity": 3,
  "notes": "Updated requirements"
}
```

#### Cancel Booking
```http
PATCH /bookings/{bookingId}/cancel
Authorization: Bearer {token}
```

#### Confirm Booking (Admin only)
```http
PATCH /bookings/{bookingId}/confirm
Authorization: Bearer {adminToken}
```

#### Complete Booking (Admin only)
```http
PATCH /bookings/{bookingId}/complete
Authorization: Bearer {adminToken}
```

#### Delete Booking (Admin only)
```http
DELETE /bookings/{bookingId}
Authorization: Bearer {adminToken}
```

#### Get Booking Stats
```http
GET /bookings/stats
Authorization: Bearer {token}

# Admin can get stats for specific user
GET /bookings/stats?userId={userId}
Authorization: Bearer {adminToken}
```

## 🔐 Authentication & Authorization

The API uses JWT tokens for authentication. Include the token in the Authorization header:

```
Authorization: Bearer {your-jwt-token}
```

### User Roles
- **USER**: Can view events, create bookings, manage their own bookings
- **VENDOR**: Can create and manage events, view bookings for their events
- **ADMIN**: Full access to all resources, can approve/reject vendors and events

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Database (PostgreSQL/MySQL/MongoDB)

### Backend Setup
```bash
# Clone the repository
git clone https://github.com/your-username/event-management-system.git
cd event-management-system/backend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env

# Run database migrations
npm run migration:run

# Start the development server
npm run start:dev
```

### Frontend Setup
```bash
# Navigate to frontend directory
cd ../frontend

# Install dependencies
npm install

# Set up environment variables
cp .env.local.example .env.local

# Start the development server
npm run dev
```

## 🌐 Environment Variables

### Backend (.env)
```env
JWT_SECRET=your-jwt-secret
DATABASE_URL=your-database-url
EMAIL_HOST=your-smtp-host
EMAIL_PORT=587
EMAIL_USER=your-email
EMAIL_PASS=your-email-password
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret
NEXTAUTH_URL=http://localhost:3001
```




---

Made with ❤️ by ilyas dev.