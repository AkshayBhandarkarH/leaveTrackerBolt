# Leave Management System

A comprehensive leave management application built with React.js and Firebase for HR departments to efficiently manage employee leave requests.

## Features

### For Employees
- **User Registration & Authentication**: Secure sign-up and login system
- **Leave Request Submission**: Easy-to-use form for requesting different types of leaves
- **Leave Balance Tracking**: Real-time view of available leave balances
- **Request History**: View status and history of all leave requests
- **Dashboard**: Personal dashboard with key statistics and recent requests

### For HR Managers
- **HR Dashboard**: Comprehensive overview of all leave requests and statistics
- **Request Management**: Approve or reject leave requests with comments
- **Employee Directory**: View all employees with their details and leave balances
- **Analytics**: Track leave trends and statistics
- **Real-time Updates**: Instant notifications of new requests and status changes

### Leave Types Supported
- Annual Leave
- Sick Leave
- Personal Leave
- Maternity Leave
- Paternity Leave
- Emergency Leave

## Technology Stack

- **Frontend**: React.js with JavaScript
- **UI Framework**: Tailwind CSS
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **Routing**: React Router DOM
- **Forms**: React Hook Form

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- Firebase account

### Firebase Setup
1. Create a new Firebase project at [Firebase Console](https://console.firebase.google.com)
2. Enable Firestore Database
3. Enable Authentication with Email/Password
4. Get your Firebase configuration from Project Settings
5. Update `src/config/firebase.js` with your Firebase config

### Installation
1. Clone the repository
2. Install dependencies: `npm install`
3. Update Firebase configuration in `src/config/firebase.js`
4. Start the development server: `npm run dev`

### Firebase Security Rules

For Firestore, use these security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read and write their own user document
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      // HR can read all user documents
      allow read: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'hr';
    }
    
    // Leave requests
    match /leaveRequests/{requestId} {
      // Employees can create and read their own requests
      allow create: if request.auth != null && 
        request.auth.uid == request.resource.data.employeeId;
      allow read: if request.auth != null && 
        (request.auth.uid == resource.data.employeeId ||
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'hr');
      
      // HR can read and update all requests
      allow read, update: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'hr';
    }
  }
}
```

## Project Structure

```
src/
├── components/
│   ├── Auth/           # Login and registration components
│   ├── Dashboard/      # Employee dashboard
│   ├── HR/            # HR-specific components
│   ├── Layout/        # Navigation and layout components
│   ├── Leave/         # Leave request components
│   └── ProtectedRoute.jsx
├── contexts/
│   └── AuthContext.jsx
├── config/
│   └── firebase.js
└── App.jsx
```

## Usage

### Employee Workflow
1. Register/Login to the system
2. View dashboard with leave balance and statistics
3. Submit leave requests with required details
4. Track request status and history
5. Receive notifications on status updates

### HR Workflow
1. Login with HR credentials
2. Access HR dashboard for overview
3. Review pending leave requests
4. Approve/reject requests with comments
5. View employee directory and leave balances
6. Monitor leave statistics and trends

## Key Features

### Real-time Updates
- Instant notifications when requests are submitted
- Live status updates for employees
- Real-time dashboard statistics

### Role-based Access Control
- Different interfaces for employees and HR
- Protected routes based on user roles
- Secure data access permissions

### Responsive Design
- Mobile-friendly interface
- Optimized for all screen sizes
- Accessible design patterns

### Data Security
- Firebase security rules
- Protected API endpoints
- Encrypted user authentication

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Support

For technical support or questions:
- Check Firebase console for database issues
- Review browser console for client-side errors
- Ensure Firebase security rules are properly configured
- Verify all environment variables are set correctly

## License

This project is licensed under the MIT License.