# AI Code Assistant Setup Guide

## 🚀 Complete AI-Powered Code Analysis System

Your Engineer AI project now includes a fully functional AI Code Assistant that can analyze, fix, and refactor code using OpenAI's GPT models.

## 📁 Project Structure

```
Engineer AI/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   └── aiController.js          # AI analysis controller
│   │   ├── services/
│   │   │   └── aiCodeService.js          # OpenAI integration service
│   │   ├── routes/
│   │   │   └── ai.js                     # AI API routes
│   │   ├── simple-ai-server.js           # Working AI server (mock mode)
│   │   └── ai-server.js                  # Full AI server (requires OpenAI key)
│   └── .env                              # Environment variables
├── src/
│   ├── components/
│   │   ├── AICodeAssistant.js            # AI Assistant UI component
│   │   └── AICodeAssistant.css           # Component styles
│   └── App.js                            # Updated with AI route
└── AI_SETUP_GUIDE.md                     # This guide
```

## 🔧 Setup Instructions

### 1. Backend Setup

#### Install Dependencies
```bash
cd backend
npm install openai multer
```

#### Configure Environment Variables
Update your `.env` file:
```env
# OpenAI Configuration
OPENAI_API_KEY=your-openai-api-key-here
OPENAI_MODEL=gpt-4
OPENAI_MAX_TOKENS=4000
OPENAI_TEMPERATURE=0.1
```

#### Start AI Server
```bash
# For testing (mock mode)
node src/simple-ai-server.js

# For production (requires OpenAI API key)
node src/ai-server.js
```

### 2. Frontend Setup

The AI Code Assistant is already integrated into your React app. Navigate to:
- `http://localhost:3000/ai-assistant`

## 🎯 Features Implemented

### ✅ **AI Code Analysis**
- **Bug Detection**: Syntax errors, runtime issues, security vulnerabilities
- **Code Quality**: Bad practices, duplicate code, maintainability issues
- **Performance**: Bottlenecks and optimization opportunities
- **Refactoring**: Clean, modular, production-ready code generation

### ✅ **Supported Languages**
- **JavaScript** (ES6+)
- **TypeScript** (with strict typing)
- **Python** (3.x)
- **Java** (8+)
- **C++** (C++11+)

### ✅ **Frontend Features**
- **Code Input**: Textarea with syntax highlighting
- **File Upload**: Support for .js, .ts, .py, .java, .cpp files
- **Language Selection**: Dropdown with language descriptions
- **Multiple Views**: Fixed code, refactored code, side-by-side comparison
- **Bug Reports**: Detailed bug analysis with severity levels
- **Improvements**: List of all improvements made
- **Loading States**: Visual feedback during analysis
- **Error Handling**: User-friendly error messages

### ✅ **Backend API Endpoints**

#### Main Analysis Endpoint
```
POST /api/v1/ai/fix-code
Input: { "code": "user code", "language": "javascript" }
Output: {
  "success": true,
  "data": {
    "bugs_found": [...],
    "fixed_code": "...",
    "refactored_code": "...",
    "improvements": [...],
    "performance_optimizations": [...],
    "security_fixes": [...],
    "summary": {...}
  }
}
```

#### File Upload Endpoint
```
POST /api/v1/ai/fix-code-file
Content-Type: multipart/form-data
Input: File upload
Output: Same as above + file info
```

#### Utility Endpoints
```
GET /api/v1/ai/supported-languages  # Get supported languages
GET /api/v1/ai/info                # AI service information
GET /api/v1/ai/health              # Health check
GET /health                         # Server health
```

## 🧪 Testing the System

### 1. Test with Mock Mode (No API Key Required)
```bash
cd backend
node src/simple-ai-server.js
```

### 2. Test with Real OpenAI (Requires API Key)
```bash
# Add your OpenAI API key to .env
OPENAI_API_KEY=sk-your-actual-key-here

# Start the server
node src/ai-server.js
```

### 3. Test API Endpoints
```bash
# Test health check
curl http://localhost:5000/health

# Test AI info
curl http://localhost:5000/api/v1/ai/info

# Test code analysis
curl -X POST http://localhost:5000/api/v1/ai/fix-code \
  -H "Content-Type: application/json" \
  -d '{"code":"var x = 5; if (x == 5) { console.log(x); }","language":"javascript"}'
```

## 🎨 Using the AI Code Assistant

### 1. Navigate to AI Assistant
- Open your React app
- Go to `/ai-assistant` or click "AI Assistant" in the sidebar

### 2. Enter Your Code
- **Option 1**: Paste code directly in the textarea
- **Option 2**: Upload a code file (.js, .ts, .py, .java, .cpp)

### 3. Select Language
- Choose the programming language from the dropdown
- The system will auto-detect from file uploads

### 4. Analyze Code
- Click "Analyze Code" button
- Wait for AI analysis (shows loading state)
- Review results in multiple view modes

### 5. Review Results
- **Bugs Found**: List of detected issues with severity
- **Fixed Code**: Code with bugs fixed
- **Refactored Code**: Clean, optimized version
- **Comparison**: Side-by-side view
- **Improvements**: Detailed list of changes made

## 🔧 Configuration Options

### OpenAI Settings
```env
OPENAI_MODEL=gpt-4              # Model to use (gpt-3.5-turbo, gpt-4)
OPENAI_MAX_TOKENS=4000          # Maximum response tokens
OPENAI_TEMPERATURE=0.1          # Response randomness (0.0-1.0)
```

### Server Settings
```env
PORT=5000                       # Server port
NODE_ENV=development            # Environment mode
FRONTEND_URL=http://localhost:3000  # CORS origin
```

## 🚀 Production Deployment

### 1. Environment Variables
Set all required environment variables in production:
```env
OPENAI_API_KEY=your-production-key
NODE_ENV=production
FRONTEND_URL=https://your-domain.com
```

### 2. Security Considerations
- **API Key**: Never expose OpenAI API key in frontend
- **Rate Limiting**: Implement rate limiting for API endpoints
- **Input Validation**: Server validates all inputs
- **File Uploads**: File size and type restrictions

### 3. Scaling Options
- **Load Balancing**: Multiple server instances
- **Caching**: Cache common analysis results
- **Monitoring**: Log API usage and errors
- **Database**: Store analysis history (MongoDB integration ready)

## 🐛 Troubleshooting

### Common Issues

#### 1. "AI Service Not Configured"
**Solution**: Add OpenAI API key to `.env` file
```env
OPENAI_API_KEY=sk-your-key-here
```

#### 2. "Failed to Connect to AI Service"
**Solution**: Check if backend server is running on port 5000

#### 3. "File Upload Failed"
**Solution**: Ensure file type is supported (.js, .ts, .py, .java, .cpp)

#### 4. "Analysis Failed"
**Solution**: Check code size limit (10KB max) and language support

### Debug Mode
Enable debug logging:
```env
NODE_ENV=development
```

## 📊 Usage Examples

### JavaScript Example
```javascript
// Input Code
var x = 5;
if (x == 5) {
    console.log("Hello World");
}

// AI Output
- Fixed: let x = 5; if (x === 5) { console.log("Hello World"); }
- Refactored: const x = 5; if (x === 5) { console.log("Hello World"); }
- Bugs: 2 medium severity issues found
```

### Python Example
```python
# Input Code
def add(a,b):
    return a+b

print(add(1,2))

# AI Output
- Refactored: def add(a: int, b: int) -> int: return a + b
- Improvements: Added type hints, improved formatting
```

## 🎯 Next Steps

1. **Add Real OpenAI Key**: Replace mock mode with real AI analysis
2. **Implement Authentication**: Add user authentication for API
3. **Add Rate Limiting**: Prevent API abuse
4. **Store Analysis History**: Use MongoDB to save results
5. **Add More Languages**: Support for additional programming languages
6. **Advanced Features**: Code complexity analysis, security scanning
7. **Performance Optimization**: Caching and async processing

## 📞 Support

For issues:
1. Check server console logs
2. Verify environment variables
3. Test with simple code examples
4. Check OpenAI API quota and usage
5. Review this troubleshooting section

Your AI Code Assistant is now ready to use! 🎉
