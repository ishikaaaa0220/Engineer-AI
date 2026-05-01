# MongoDB Setup Guide for Engineer AI

## 🚀 Quick Setup Options

### Option 1: MongoDB Atlas (Recommended - Free Cloud Database)
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for free account
3. Create a free cluster
4. Get your connection string
5. Update `.env` file:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/engineer_ai
   ```

### Option 2: Local MongoDB Installation
1. Download and install [MongoDB Community Server](https://www.mongodb.com/try/download/community)
2. Start MongoDB service
3. Update `.env` file (already configured):
   ```
   MONGODB_URI=mongodb://localhost:27017/engineer_ai
   ```

### Option 3: Docker MongoDB (Easiest)
```bash
# Pull and run MongoDB container
docker run --name mongodb -p 27017:27017 -d mongo:latest

# Or with persistent data
docker run --name mongodb -p 27017:27017 -v mongodb_data:/data/db -d mongo:latest
```

## 📁 Project Structure

```
Engineer AI/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js          # MongoDB connection
│   │   ├── models/
│   │   │   ├── User.js              # User schema
│   │   │   └── CodeRefactor.js       # Code refactor schema
│   │   ├── routes/
│   │   │   ├── users.js             # User CRUD APIs
│   │   │   ├── refactorDB.js        # Refactor CRUD APIs
│   │   │   └── refactor.js          # Original refactor API
│   │   ├── simple-db-server.js      # Working server with MongoDB
│   │   └── test-db.js               # Database test script
│   ├── .env                         # Environment variables
│   └── package.json                 # Dependencies
└── frontend/                        # React app
```

## 🛠️ How to Run

### 1. Setup MongoDB (choose one option above)

### 2. Start Backend Server
```bash
cd backend
node src/simple-db-server.js
```

### 3. Test Database Connection
```bash
# In another terminal
cd backend
node test-db.js
```

### 4. Test APIs
```bash
# Test database connection
curl http://localhost:5000/test-db

# Create a user
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","role":"developer"}'

# Get all users
curl http://localhost:5000/api/users

# Create a refactor
curl -X POST http://localhost:5000/api/refactors \
  -H "Content-Type: application/json" \
  -d '{"originalCode":"var x = 5;","refactoredCode":"let x = 5;","language":"javascript","explanation":"Converted var to let"}'

# Get all refactors
curl http://localhost:5000/api/refactors
```

## 🔧 Environment Variables

Update your `.env` file:
```env
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/engineer_ai
MONGODB_TEST_URI=mongodb://localhost:27017/engineer_ai_test

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# Security
BCRYPT_ROUNDS=12
```

## 📊 Database Schema

### Users Collection
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (user/admin),
  isActive: Boolean,
  lastLogin: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### CodeRefactors Collection
```javascript
{
  userId: ObjectId (ref: User),
  originalCode: String,
  refactoredCode: String,
  language: String,
  improvements: [String],
  explanation: String,
  metrics: {
    complexity: Number,
    linesOfCode: Number,
    improvementsCount: Number
  },
  status: String,
  processingTime: Number,
  createdAt: Date,
  updatedAt: Date
}
```

## 🔐 Security Features Implemented

1. **Password Hashing**: bcryptjs with salt rounds
2. **JWT Authentication**: Secure token generation
3. **Input Validation**: MongoDB schema validation
4. **CORS Configuration**: Proper cross-origin setup
5. **Helmet**: Security headers
6. **Rate Limiting**: Ready to implement
7. **Environment Variables**: Secure credential storage

## 📈 CRUD APIs Available

### Users
- `POST /api/users` - Create user
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get single user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Code Refactors
- `POST /api/refactors` - Create refactor
- `GET /api/refactors` - Get all refactors
- `GET /api/refactors/:id` - Get single refactor
- `PUT /api/refactors/:id` - Update refactor
- `DELETE /api/refactors/:id` - Delete refactor

### Advanced Features
- `GET /api/v1/refactor/history` - Get refactor history with pagination
- `GET /api/v1/refactor/stats` - Get refactor statistics
- `POST /api/v1/refactor/save` - Save refactor session
- `GET /api/v1/db-test` - Test database connection

## 🚨 Troubleshooting

### MongoDB Connection Failed
1. Make sure MongoDB is running
2. Check connection string in `.env`
3. Verify firewall isn't blocking port 27017
4. Try MongoDB Atlas for cloud solution

### Server Won't Start
1. Check if port 5000 is available
2. Verify all dependencies are installed
3. Check for syntax errors in code

### API Errors
1. Check request body format
2. Verify content-type is application/json
3. Check CORS configuration
4. Review server logs for errors

## 🎯 Next Steps

1. **Set up MongoDB** using one of the options above
2. **Test the connection** with the test script
3. **Integrate with frontend** by updating API calls
4. **Add authentication middleware** for protected routes
5. **Implement rate limiting** for production
6. **Add logging and monitoring**
7. **Set up production database** (MongoDB Atlas)

## 📞 Support

If you encounter issues:
1. Check MongoDB service status
2. Verify environment variables
3. Review server console logs
4. Test with simple curl commands
5. Check network connectivity
