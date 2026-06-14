# Dacoid Chatbot Integration API Documentation

This documentation provides details on how to integrate with Dacoid's Chatbot API. The API allows you to create and manage AI assistants, handle conversations, and process messages using various AI providers.

## Authentication

All API requests require authentication using a Supabase JWT token. Include the token in the Authorization header:

```http
Authorization: Bearer <your-supabase-token>
```

## Domain Whitelisting
Before you can make API requests from your domain, you need to request domain whitelisting:

1. **Request Domain Whitelist**
   ```http
   POST /domain-whitelist/request
   Content-Type: application/json
   Authorization: Bearer <your-supabase-token>

   {
     "domain": "your-domain.com"
   }
   ```

2. **Check Request Status**
   ```http
   GET /domain-whitelist/status?userId=<your-user-id>
   Authorization: Bearer <your-supabase-token>
   ```

3. **After Approval**
   Once your domain is approved, you can make API requests from your domain. The approval process is manual and may take some time.

## Base URL

```
https://api.dacoidchat.com
```

## AI Providers

The API supports multiple AI providers:
- `openai` - OpenAI's models
- `gemini` - Google's Gemini models
- `DacoidChat` - Dacoid's custom models

## Endpoints

### Assistants

#### Create Assistant
```http
POST /{provider}/assistants
Content-Type: application/json
Authorization: Bearer <your-supabase-token>

{
  "name": "My Assistant",
  "instructions": "You are a helpful assistant",
  "model": "gpt-4-turbo-preview",
  "tools": ["retrieval", "code_interpreter"]
}
```

Creates a new AI assistant.

**Response:**
```json
{
  "id": "asst_123",
  "name": "My Assistant",
  "instructions": "You are a helpful assistant",
  "model": "gpt-4-turbo-preview",
  "tools": ["retrieval", "code_interpreter"],
  "created_at": 1234567890
}
```

#### List Assistants
```http
GET /{provider}/assistants
Authorization: Bearer <your-supabase-token>
```

Retrieves all assistants for the specified account.

**Response:**
```json
{
  "data": [
    {
      "id": "asst_123",
      "name": "My Assistant",
      "instructions": "You are a helpful assistant",
      "model": "gpt-4-turbo-preview",
      "tools": ["retrieval", "code_interpreter"],
      "created_at": 1234567890
    }
  ]
}
```

#### Get Assistant
```http
GET /{provider}/assistants/{assistantId}
Authorization: Bearer <your-supabase-token>
```

Retrieves a specific assistant by ID.

**Response:**
```json
{
  "id": "asst_123",
  "name": "My Assistant",
  "instructions": "You are a helpful assistant",
  "model": "gpt-4-turbo-preview",
  "tools": ["retrieval", "code_interpreter"],
  "created_at": 1234567890
}
```

#### Update Assistant
```http
PATCH /{provider}/assistants/{assistantId}
Content-Type: application/json
Authorization: Bearer <your-supabase-token>

{
  "name": "Updated Assistant",
  "instructions": "Updated instructions"
}
```

#### Delete Assistant
```http
DELETE /{provider}/assistants/{assistantId}
Authorization: Bearer <your-supabase-token>
```

Deletes an assistant.

### Knowledge Base

#### Upload Files
```http
POST /{provider}/assistants/{assistantId}/upload/files
Content-Type: multipart/form-data
Authorization: Bearer <your-supabase-token>

file: <file>
```

Uploads files to create a knowledge base for the assistant.

**Response:**
```json
{
  "message": "5 chunks uploaded to vector store"
}
```

### Threads

#### Create Thread
```http
POST /{provider}/threads
Content-Type: application/json
Authorization: Bearer <your-supabase-token>

{
  "messages": [
    {
      "role": "user",
      "content": "Hello!"
    }
  ]
}
```

Creates a new conversation thread.

**Response:**
```json
{
  "id": "thread_123",
  "created_at": 1234567890
}
```

#### Delete Thread
```http
DELETE /{provider}/threads/{threadId}
Authorization: Bearer <your-supabase-token>
```

Deletes a conversation thread.

### Messages

#### Send Message
```http
POST /{provider}/threads/{threadId}/messages
Content-Type: application/json
Authorization: Bearer <your-supabase-token>

{
  "role": "user",
  "content": "Hello!"
}
```

Sends a message in a thread.

**Response:**
```json
{
  "id": "msg_123",
  "role": "user",
  "content": "Hello!",
  "created_at": 1234567890
}
```

### Runs

#### Create Run
```http
POST /{provider}/threads/{threadId}/runs
Content-Type: application/json
Authorization: Bearer <your-supabase-token>

{
  "assistant_id": "asst_123"
}
```

Creates a new run for processing messages.

**Response:**
```json
{
  "id": "run_123",
  "status": "queued",
  "created_at": 1234567890
}
```

#### Get Run Status
```http
GET /{provider}/threads/{threadId}/runs/{runId}
Authorization: Bearer <your-supabase-token>
```

Retrieves the status of a run.

**Response:**
```json
{
  "id": "run_123",
  "status": "completed",
  "created_at": 1234567890,
  "completed_at": 1234567891
}
```

### Direct Chat

#### Chat
```http
POST /{provider}/chat
Content-Type: application/json
Authorization: Bearer <your-supabase-token>

{
  "message": "Hello!",
  "model": "gpt-4-turbo-preview"
}
```

Sends a direct chat message without thread management.

**Response:**
```json
{
  "response": "Hi! How can I help you today?",
  "model": "gpt-4-turbo-preview"
}
```

## Error Handling

The API uses standard HTTP status codes and returns error messages in the following format:

```json
{
  "statusCode": 400,
  "message": "Error message"
}
```

Common status codes:
- 200: Success
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden (Domain not whitelisted)
- 404: Not Found
- 500: Internal Server Error

## Rate Limiting

The API implements rate limiting to ensure fair usage. Rate limits are applied per authenticated user.

## Best Practices

1. **Error Handling**: Always implement proper error handling for API responses.
2. **Token Management**: Securely store and manage your Supabase tokens.
3. **File Uploads**: For knowledge base files, ensure they are in supported formats (PDF or text).
4. **Thread Management**: Use threads to maintain conversation context.
5. **API Keys**: If using custom API keys, ensure they are securely transmitted.

## Example Usage

Here's a complete example of creating an assistant and having a conversation:

```javascript
// 1. Create an assistant
const assistant = await fetch('https://api.dacoidchat.com/openai/assistants', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${supabaseToken}`
  },
  body: JSON.stringify({
    name: 'Support Assistant',
    instructions: 'You are a helpful assistant',
    model: 'gpt-4-turbo-preview',
    tools: ['retrieval', 'code_interpreter']
  })
});

// 2. Create a thread
const thread = await fetch('https://api.dacoidchat.com/openai/threads', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${supabaseToken}`
  },
  body: JSON.stringify({
    messages: [{
      role: 'user',
      content: 'Hello!'
    }]
  })
});

// 3. Send a message
const message = await fetch(`https://api.dacoidchat.com/openai/threads/${thread.id}/messages`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${supabaseToken}`
  },
  body: JSON.stringify({
    role: 'user',
    content: 'How can I reset my password?'
  })
});
```

## Support

For additional support or questions, please contact our support team at support@dacoidchat.com. 
