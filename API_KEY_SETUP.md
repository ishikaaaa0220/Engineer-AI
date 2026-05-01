# API Key Configuration Guide

This guide will help you set up API keys for various AI service providers in your Engineer AI project.

## 🚀 Quick Setup

### 1. Environment Configuration

1. **Copy the example environment file:**
   ```bash
   cp .env.example .env
   ```

2. **Edit the `.env` file** and add your actual API keys:
   ```env
   # OpenAI API Key
   OPENAI_API_KEY=sk-your-openai-key-here

   # Google AI API Key (Gemini)
   GOOGLE_AI_API_KEY=your-google-ai-key-here

   # Anthropic API Key (Claude)
   ANTHROPIC_API_KEY=sk-ant-your-anthropic-key-here

   # Hugging Face API Key
   HUGGINGFACE_API_KEY=hf-your-huggingface-key-here
   ```

### 2. Supported Providers

| Provider | API Key Required | Usage | Cost |
|----------|----------------|-------|------|
| **OpenAI** | ✅ Required | GPT models | Paid |
| **Google AI** | ✅ Required | Gemini models | Free tier available |
| **Anthropic** | ✅ Required | Claude models | Paid |
| **Hugging Face** | ✅ Required | Open models | Free tier available |
| **Azure OpenAI** | ✅ Required | Azure-hosted GPT | Paid |
| **Custom API** | ✅ Optional | Your own API | Variable |

## 🔑 API Key Setup Instructions

### OpenAI API Key

1. **Visit**: [OpenAI Platform](https://platform.openai.com/api-keys)
2. **Create API Key**: Click "Create new secret key"
3. **Copy Key**: Copy the key (starts with `sk-`)
4. **Add to .env**:
   ```env
   OPENAI_API_KEY=sk-your-actual-key-here
   ```

### Google AI API Key

1. **Visit**: [Google AI Studio](https://makersuite.google.com/app/apikey)
2. **Create API Key**: Click "Create API Key"
3. **Copy Key**: Copy the generated key
4. **Add to .env**:
   ```env
   GOOGLE_AI_API_KEY=your-google-ai-key-here
   ```

### Anthropic API Key

1. **Visit**: [Anthropic Console](https://console.anthropic.com/)
2. **Create API Key**: Go to API Keys section
3. **Copy Key**: Copy the key (starts with `sk-ant-`)
4. **Add to .env**:
   ```env
   ANTHROPIC_API_KEY=sk-ant-your-actual-key-here
   ```

### Hugging Face API Key

1. **Visit**: [Hugging Face Settings](https://huggingface.co/settings/tokens)
2. **Create Token**: Click "New token"
3. **Copy Token**: Copy the generated token
4. **Add to .env**:
   ```env
   HUGGINGFACE_API_KEY=hf-your-actual-token-here
   ```

### Azure OpenAI API Key

1. **Visit**: [Azure Portal](https://portal.azure.com/)
2. **Create OpenAI Resource**: Set up Azure OpenAI service
3. **Get Keys**: Copy API key and endpoint
4. **Add to .env**:
   ```env
   AZURE_OPENAI_API_KEY=your-azure-key-here
   AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com/
   ```

## 🛠️ Usage Examples

### Using API Keys in Code

```javascript
const apiKeyManager = require('./backend/src/config/apiKeys');
const apiService = require('./backend/src/services/apiService');

// Check if API key is configured
if (apiKeyManager.isApiKeyConfigured('openai')) {
  // Make API call
  const result = await apiService.openaiChatCompletion([
    { role: 'user', content: 'Hello, world!' }
  ]);
}
```

### API Key Validation

```javascript
// Check API key status
const status = apiKeyManager.getProviderStatus();
console.log('API Key Status:', status);

// Get masked keys for display
const maskedKeys = apiKeyManager.getMaskedApiKeys();
console.log('Masked Keys:', maskedKeys);
```

## 🔍 Testing API Keys

### Test API Connection

```javascript
// Test connection to a specific provider
const result = await apiService.testApiConnection('openai');
console.log('Connection Test:', result);
```

### API Key Status Endpoint

```bash
# Check API key status
curl http://localhost:5000/api/keys/status
```

## 🔒 Security Best Practices

### 1. Never Commit API Keys
```bash
# Add .env to .gitignore
echo ".env" >> .gitignore
```

### 2. Use Environment Variables
```javascript
// ✅ Good - Use environment variables
const apiKey = process.env.OPENAI_API_KEY;

// ❌ Bad - Hardcode API keys
const apiKey = 'sk-hardcoded-key-here';
```

### 3. Rotate API Keys Regularly
```javascript
// Rotate API key programmatically
apiKeyManager.rotateApiKey('openai', 'new-api-key-here');
```

### 4. Use Masked Keys for Logging
```javascript
// Mask API keys in logs
const maskedKey = apiKeyManager.maskApiKey(apiKey);
console.log('Using API key:', maskedKey); // sk-***-here
```

## 🚨 Troubleshooting

### Common Issues

#### 1. "API key not configured"
**Solution**: Check your `.env` file and ensure the API key is set correctly.

#### 2. "Invalid API key"
**Solution**: Verify the API key is correct and hasn't expired.

#### 3. "Rate limit exceeded"
**Solution**: Wait for the rate limit to reset or upgrade your plan.

#### 4. "Provider not supported"
**Solution**: Check if the provider is configured in the API key manager.

### Debug Mode

Enable debug mode to see API key status:

```javascript
// Enable debug logging
process.env.NODE_ENV = 'development';
const status = apiKeyManager.getProviderStatus();
console.log('Debug Info:', status);
```

## 📊 API Key Management

### Available Providers

```javascript
// Get all configured providers
const providers = apiKeyManager.getAllConfiguredProviders();
console.log('Available providers:', providers);
```

### Provider Status

```javascript
// Check individual provider status
const isOpenAIConfigured = apiKeyManager.isApiKeyConfigured('openai');
const isGoogleConfigured = apiKeyManager.isApiKeyConfigured('google');

console.log('OpenAI configured:', isOpenAIConfigured);
console.log('Google configured:', isGoogleConfigured);
```

## 🔄 API Key Rotation

### Manual Rotation

1. **Generate new API key** from provider's console
2. **Update .env file** with new key
3. **Restart application** to load new key

### Programmatic Rotation

```javascript
// Rotate API key
apiKeyManager.rotateApiKey('openai', 'new-key-here');
```

## 🎯 Best Practices

### 1. Use Multiple Providers
- Configure multiple API providers for redundancy
- Implement fallback logic for high availability

### 2. Monitor Usage
- Track API usage and costs
- Set up alerts for unusual activity

### 3. Secure Storage
- Use secure storage for production environments
- Consider using secret management services

### 4. Environment-Specific Keys
- Use different keys for development and production
- Separate keys for different applications

## 📞 Support

If you encounter issues with API key setup:

1. **Check the logs** for detailed error messages
2. **Verify API key** is correct and active
3. **Check provider status** for service availability
4. **Review documentation** for specific provider requirements

## 🚀 Next Steps

1. **Set up your API keys** using the instructions above
2. **Test the configuration** by running the application
3. **Verify API calls** are working correctly
4. **Monitor usage** and costs
5. **Implement error handling** for API failures

Your Engineer AI project is now ready to use multiple AI service providers! 🎉
