# ClaimSwift - Insurance Claim Management Frontend

A comprehensive Angular frontend application for managing insurance claims with role-based access for Users and Insurance Agents.

## Features

### User Features
- **Login/Authentication**: Secure login with email, password, and role selection
- **Dashboard**: View personal information and insurance details
- **Submit Claims**: Upload damage images and supporting PDF documents
- **Claim History**: View all submitted claims with their status and details
- **Claim Details**: See approved claim parts and total estimations

### Agent Features
- **Dashboard**: View all claims submitted by users
- **Filter Claims**: Filter claims by status (PENDING, APPROVED, DISAPPROVED)
- **Approve Claims**: Add claim parts with estimated amounts and approve claims
- **Disapprove Claims**: Reject claims with confirmation
- **Claim Management**: View user information and claim details in detail

## Technology Stack

- **Frontend Framework**: Angular 17 (Standalone Components)
- **Styling**: Bootstrap 5, CSS3
- **HTTP Client**: Angular HttpClient for API calls
- **Icons**: Font Awesome 6
- **Fonts**: Google Fonts (Poppins)

## Prerequisites

- Node.js v18 or higher
- npm (Node Package Manager)
- Angular CLI 17
- Backend API running on `http://localhost:8080`

## Installation & Setup

### 1. Install Dependencies

```bash
cd claim-swift-ui
npm install
```

### 2. Backend Configuration

Ensure your Spring Boot backend is running on `http://localhost:8080` with the following endpoints:

**Authentication**
- `POST /api/auth/login` - User login

**Claims**
- `GET /api/claims/all` - Get all claims
- `GET /api/claims/user/{userId}` - Get user claims
- `GET /api/claims/{id}` - Get claim by ID
- `POST /api/claims/create` - Create new claim
- `POST /api/claims/{id}/approve` - Approve claim
- `POST /api/claims/{id}/disapprove` - Disapprove claim

**User**
- `GET /api/user/{id}` - Get user details
- `PUT /api/user/{id}` - Update user details

### 3. CORS Configuration

The backend should have CORS enabled to accept requests from `http://localhost:4200`:

```java
@CrossOrigin(origins = "*")
```

This is already configured in your backend controllers.

## Running the Application

### Development Server

```bash
ng serve
```

or

```bash
npm start
```

Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

### Build for Production

```bash
ng build --configuration production
```

The build artifacts will be stored in the `dist/` directory.

## Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── login/
│   │   │   ├── login.component.ts
│   │   │   ├── login.component.html
│   │   │   └── login.component.css
│   │   ├── dashboard/
│   │   │   ├── dashboard.component.ts
│   │   │   ├── dashboard.component.html
│   │   │   └── dashboard.component.css
│   │   └── agent-dashboard/
│   │       ├── agent-dashboard.component.ts
│   │       ├── agent-dashboard.component.html
│   │       └── agent-dashboard.component.css
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── claim.service.ts
│   │   └── user.service.ts
│   ├── guards/
│   │   └── auth.guard.ts
│   ├── app.routes.ts
│   ├── app.config.ts
│   └── app.component.ts
├── index.html
├── styles.css
└── main.ts
```

## Usage

### For Users

1. **Login**
   - Visit `http://localhost:4200/login`
   - Select "User" as the role
   - Enter email and password
   - Click "Login"

2. **Submit a Claim**
   - Click "Create New Claim" button
   - Upload a damage image (required)
   - Optionally upload supporting PDF document
   - Click "Submit Claim"

3. **View Claims**
   - See all your submitted claims in the table
   - View claim status, estimation, and approved parts
   - Check claim details for breakdown of approved parts

### For Insurance Agents

1. **Login**
   - Visit `http://localhost:4200/login`
   - Select "Insurance Agent" as the role
   - Enter email and password
   - Click "Login"

2. **Review Claims**
   - See all claims in the list
   - Filter claims by status using the dropdown
   - Click on a claim to view details

3. **Approve/Disapprove Claims**
   - Select a pending claim
   - To Approve: Add claim parts (part name and amount) and click "Approve Claim"
   - To Disapprove: Click "Disapprove Claim" and confirm

## Demo Credentials

Use the following credentials for testing (ensure these users exist in your backend):

**User**
- Email: `user@example.com`
- Password: `password123`
- Role: `USER`

**Agent**
- Email: `agent@example.com`
- Password: `agent123`
- Role: `AGENT`

## API Integration

### Login Request
```javascript
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "password123",
  "role": "USER"
}
```

### Login Response
```javascript
{
  "message": "Login Successful",
  "user": {
    "id": 1,
    "username": "John Doe",
    "email": "user@example.com",
    "role": "USER",
    "contactNumber": "9876543210",
    "insuranceNumber": "INS123456",
    "vehicleNumber": "KA-01-AB-1234"
  }
}
```

### Create Claim
```javascript
POST /api/claims/create
FormData:
- userId: 1
- image: [File]
- pdf: [File] (optional)
```

### Approve Claim
```javascript
POST /api/claims/1/approve
[
  {
    "partName": "Engine",
    "amount": 50000
  },
  {
    "partName": "Bumper",
    "amount": 15000
  }
]
```

## Styling & Customization

### Global Styles
- Located in `src/styles.css`
- Uses Bootstrap 5 for responsive design
- Custom color scheme with gradients for buttons

### Component-Specific Styles
- Each component has its own CSS file
- Responsive design with mobile-first approach
- Smooth transitions and animations

### Bootstrap Classes Used
- Grid system (`row`, `col-*`)
- Components (`btn`, `card`, `alert`, `badge`, `table`)
- Utilities (`me-`, `ms-`, `mb-`, `mt-`, `d-`, etc.)

## Authentication & Security

- User credentials are sent to the backend for validation
- Upon successful login, user data is stored in `localStorage`
- Authentication token is stored for session management
- Auth Guard protects dashboard routes
- User is redirected to login if not authenticated

## Error Handling

- Network errors display user-friendly messages
- Invalid credentials show specific error messages
- Form validation prevents empty submissions
- Success/error notifications with auto-dismiss

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Troubleshooting

### CORS Errors
- Ensure backend has `@CrossOrigin(origins = "*")` configured
- Check backend is running on `http://localhost:8080`

### Login Fails
- Verify user exists in database with correct email/password
- Check role matches the selected role in login form
- Ensure user has insurance policy (for USER role)

### Claims Not Loading
- Verify backend API is running
- Check network tab in browser DevTools
- Ensure user is authenticated

### File Upload Issues
- Check file size limits on backend
- Verify file types are accepted
- Check upload directory permissions on backend

## Contributing

This is a development project. For contributions:
1. Create a new branch for your feature
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License

This project is part of ClaimSwift Insurance Management System.

## Support

For issues or questions, contact the development team.

---

**Note**: Ensure the backend server is running before starting the frontend application. The application communicates with the backend API at `http://localhost:8080`.
