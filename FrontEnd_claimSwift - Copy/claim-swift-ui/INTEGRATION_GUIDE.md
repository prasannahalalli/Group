# ClaimSwift Frontend & Backend Integration Guide

## Quick Start

### Prerequisites
- Node.js v18 or higher
- Java 11+ (for backend)
- MySQL/PostgreSQL database
- Angular CLI 17

---

## Backend Setup (Spring Boot)

### 1. Database Configuration

Update `application.properties` or `application.yml`:

```properties
# Database Configuration
spring.datasource.url=jdbc:mysql://localhost:3306/claimswift
spring.datasource.username=root
spring.datasource.password=your_password
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# JPA/Hibernate Configuration
spring.jpa.hibernate.ddl-auto=create-drop
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQL8Dialect
spring.jpa.properties.hibernate.format_sql=true

# File Upload Configuration
file.upload-dir=uploads/

# Server Port
server.port=8080
```

### 2. Create Test Users

Create test data in your database:

**User Account**
```sql
INSERT INTO users (username, email, password, contact_number, insurance_number, vehicle_number, role)
VALUES ('John Doe', 'user@example.com', 'password123', '9876543210', 'INS123456', 'KA-01-AB-1234', 'USER');
```

**Agent Account**
```sql
INSERT INTO users (username, email, password, contact_number, insurance_number, vehicle_number, role)
VALUES ('Jane Smith', 'agent@example.com', 'agent123', '9876543211', NULL, NULL, 'AGENT');
```

### 3. Create Upload Directory

Create the uploads folder in your project root:
```bash
mkdir uploads
```

### 4. Run Backend

```bash
mvn spring-boot:run
```

Backend will be available at: `http://localhost:8080`

---

## Frontend Setup (Angular)

### 1. Install Dependencies

```bash
cd claim-swift-ui
npm install
```

### 2. Verify Backend URL

Check that the API base URL in services matches your backend:

**In `src/app/services/auth.service.ts`:**
```typescript
private apiUrl = 'http://localhost:8080/api/auth';
```

**In `src/app/services/claim.service.ts`:**
```typescript
private apiUrl = 'http://localhost:8080/api/claims';
```

**In `src/app/services/user.service.ts`:**
```typescript
private apiUrl = 'http://localhost:8080/api/user';
```

### 3. Run Frontend Development Server

```bash
ng serve
```

or

```bash
npm start
```

Frontend will be available at: `http://localhost:4200`

---

## Testing the Integration

### Step 1: Start Backend
```bash
# In backend project directory
mvn spring-boot:run
```

### Step 2: Start Frontend
```bash
# In claim-swift-ui directory
ng serve
```

### Step 3: Access Application
1. Open browser: `http://localhost:4200`
2. You should be redirected to login page

### Step 4: Login and Test

**Login as User:**
1. Select "User" role
2. Email: `user@example.com`
3. Password: `password123`
4. Should redirect to user dashboard

**Login as Agent:**
1. Select "Insurance Agent" role
2. Email: `agent@example.com`
3. Password: `agent123`
4. Should redirect to agent dashboard

### Step 5: Test Features

**User Features:**
- View profile information
- Submit a claim with image and PDF
- View submitted claims
- Check claim status and details

**Agent Features:**
- View all claims
- Filter claims by status
- Approve claims with claim parts
- Disapprove claims

---

## API Endpoints Reference

### Authentication
```
POST /api/auth/login
Request:
{
  "email": "user@example.com",
  "password": "password123",
  "role": "USER"
}

Response:
{
  "message": "Login Successful",
  "user": {
    "id": 1,
    "username": "John Doe",
    "email": "user@example.com",
    "contactNumber": "9876543210",
    "insuranceNumber": "INS123456",
    "vehicleNumber": "KA-01-AB-1234",
    "role": "USER"
  }
}
```

### Claims
```
POST /api/claims/create
FormData:
- userId: 1
- image: [File]
- pdf: [File] (optional)

GET /api/claims/all
Returns all claims

GET /api/claims/user/{userId}
Returns claims for specific user

GET /api/claims/{id}
Returns specific claim

POST /api/claims/{id}/approve
Request:
[
  {
    "partName": "Engine",
    "amount": 50000
  }
]

POST /api/claims/{id}/disapprove
No body required
```

### User
```
GET /api/user/{id}
Returns user details

PUT /api/user/{id}
Request:
{
  "username": "John Doe",
  "email": "user@example.com",
  "contactNumber": "9876543210",
  ...
}
```

---

## Troubleshooting

### CORS Error: "Access to XMLHttpRequest blocked"
**Solution:**
- Ensure backend has `@CrossOrigin(origins = "*")` on controllers
- Check backend is running on correct port

### "Failed to fetch" Error
**Solution:**
- Verify backend is running: `http://localhost:8080`
- Check backend port in service files
- Ensure firewall allows port 8080

### Login fails with "Invalid Email or Password"
**Solution:**
- Verify test users exist in database
- Check credentials match database records
- Ensure password is hashed correctly if applicable

### File upload fails
**Solution:**
- Create `uploads/` directory in backend project
- Check `file.upload-dir` configuration
- Verify directory has write permissions

### Page blank after login
**Solution:**
- Check browser console for errors
- Verify routes are configured correctly in `app.routes.ts`
- Ensure components are imported in routes

---

## Build for Production

### Frontend Build
```bash
ng build --configuration production
```

Output in: `claim-swift-ui/dist/claim-swift-ui/`

### Backend Build
```bash
mvn clean package
```

Output in: `target/claimswift-0.0.1-SNAPSHOT.jar`

### Deploy Frontend
```bash
# Copy dist contents to web server (nginx/apache)
cp -r dist/claim-swift-ui/* /var/www/html/
```

### Deploy Backend
```bash
java -jar target/claimswift-0.0.1-SNAPSHOT.jar
```

---

## Environment Configuration for Production

### Frontend (Angular)
Create `src/environments/environment.prod.ts`:
```typescript
export const environment = {
  production: true,
  apiUrl: 'https://api.yourdomain.com'
};
```

Update services to use environment:
```typescript
import { environment } from '../../../environments/environment';
private apiUrl = environment.apiUrl + '/api/auth';
```

### Backend (Spring Boot)
Update `application-prod.properties`:
```properties
spring.datasource.url=jdbc:mysql://prod-db:3306/claimswift
spring.datasource.username=prod_user
spring.datasource.password=prod_password

server.port=8080
server.servlet.context-path=/api
```

---

## Architecture Overview

```
┌─────────────────┐
│   Browser       │
│  (Port 4200)    │
└────────┬────────┘
         │ HTTP/HTTPS
         ├─ Login
         ├─ Dashboard
         └─ Claims
         
         ▼
         
┌──────────────────────────┐
│   Angular Frontend       │
│   ├─ Components          │
│   ├─ Services            │
│   ├─ Guards              │
│   └─ Routes              │
└────────┬─────────────────┘
         │ REST API
         │ (Port 8080)
         
         ▼
         
┌──────────────────────────┐
│  Spring Boot Backend     │
│  ├─ Controllers          │
│  ├─ Services             │
│  ├─ Repositories         │
│  └─ Models               │
└────────┬─────────────────┘
         │
         ▼
         
┌──────────────────────────┐
│  MySQL Database          │
│  ├─ users                │
│  ├─ claims               │
│  └─ claim_parts          │
└──────────────────────────┘
```

---

## Performance Tips

1. **Frontend**
   - Use lazy loading for routes
   - Implement OnPush change detection
   - Minimize bundle size with tree-shaking

2. **Backend**
   - Add pagination to claim listings
   - Implement caching for frequently accessed data
   - Use indexes on database columns

3. **Database**
   - Index foreign keys
   - Archive old claims periodically
   - Optimize table structure

---

## Security Considerations

1. **Frontend**
   - Store tokens securely
   - Validate input before sending
   - Use HTTPS in production

2. **Backend**
   - Hash passwords with bcrypt
   - Implement JWT authentication
   - Add rate limiting
   - Validate all inputs server-side
   - Use HTTPS for production

3. **Database**
   - Use strong passwords
   - Restrict database access
   - Regular backups
   - Encrypt sensitive data

---

## Next Steps

1. Customize branding (colors, logo, text)
2. Add email notifications
3. Implement payment processing
4. Add SMS notifications
5. Create admin dashboard
6. Implement report generation
7. Add analytics tracking

For more information, refer to:
- Frontend README: `FRONTEND_README.md`
- Angular Documentation: https://angular.io
- Spring Boot Documentation: https://spring.io/projects/spring-boot
