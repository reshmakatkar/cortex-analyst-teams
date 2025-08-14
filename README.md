# Cortex Analyst Chatbot Demo

A full-stack web application demonstrating integration with Snowflake Cortex Analyst for natural language data analytics.

## Overview

This application provides a chat interface that simulates the Snowflake Cortex Analyst experience, allowing users to ask natural language questions about their data and receive AI-powered insights along with generated SQL queries.

## Features

- 🤖 **AI-Powered Chat Interface**: Natural language queries for data analysis
- 📊 **SQL Query Generation**: Shows the SQL queries generated from natural language
- 💡 **Smart Suggestions**: Provides follow-up question suggestions
- 🔄 **Multi-turn Conversations**: Maintains conversation context
- 📱 **Responsive Design**: Works on desktop and mobile devices
- 🎨 **Modern UI**: Built with React, TypeScript, and Tailwind CSS

## Architecture

### Backend (FastAPI)
- **Framework**: FastAPI with Python
- **Features**: 
  - RESTful API endpoints for chat functionality
  - Mock Cortex Analyst responses with realistic data insights
  - Conversation management and history
  - Multiple semantic model support
  - CORS enabled for frontend integration

### Frontend (React + TypeScript)
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS with shadcn/ui components
- **Features**:
  - Real-time chat interface
  - SQL query display
  - Suggestion chips for quick queries
  - Semantic model selection
  - Responsive design

## Quick Start

### Prerequisites
- Node.js 18+ and npm
- Python 3.12+
- Poetry (for Python dependency management)

### 1. Clone and Setup

```bash
# Navigate to the project directory
cd cortex-analyst-demo

# Setup Backend
cd cortex-backend
poetry install
poetry run fastapi dev app/main.py

# Setup Frontend (in a new terminal)
cd ../cortex-frontend
npm install
npm run dev
```

### 2. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs

## API Endpoints

### Core Endpoints

- `POST /chat` - Send a message to the analyst
- `GET /conversation/{id}` - Get conversation history
- `GET /semantic-models` - Get available data models
- `GET /health` - Health check

### Example API Usage

```bash
# Send a chat message
curl -X POST "http://localhost:8000/chat" \
  -H "Content-Type: application/json" \
  -d '{
    "message": "What were the total sales last quarter?",
    "semantic_model": "sales_data"
  }'
```

## Real Snowflake Cortex Analyst Integration

This demo uses mock responses. To integrate with real Snowflake Cortex Analyst:

### 1. Prerequisites
- Snowflake account with Cortex Analyst enabled
- Proper authentication (OAuth tokens)
- Semantic models or views configured in Snowflake
- Required Snowflake roles: `SNOWFLAKE.CORTEX_USER`

### 2. Authentication Setup
```python
# Add to backend dependencies
poetry add snowflake-connector-python

# Update main.py with real Snowflake connection
import snowflake.connector
from snowflake.connector import DictCursor

# Configure Snowflake connection
conn = snowflake.connector.connect(
    user='your_username',
    password='your_password',
    account='your_account',
    warehouse='your_warehouse',
    database='your_database',
    schema='your_schema'
)
```

### 3. Replace Mock Endpoints
Replace the mock `generate_mock_response()` function with real Cortex Analyst API calls:

```python
# Real Cortex Analyst integration
async def call_cortex_analyst(message: str, semantic_model: str):
    url = f"https://{account}.snowflakecomputing.com/api/v2/cortex/analyst/message"
    headers = {
        "Authorization": f"Bearer {oauth_token}",
        "Content-Type": "application/json"
    }
    payload = {
        "messages": [{"role": "user", "content": message}],
        "semantic_model": semantic_model
    }
    # Make actual API call to Snowflake
```

### 4. Environment Variables
Create `.env` files with your Snowflake credentials:

```bash
# Backend .env
SNOWFLAKE_ACCOUNT=your_account
SNOWFLAKE_USER=your_username
SNOWFLAKE_PASSWORD=your_password
SNOWFLAKE_WAREHOUSE=your_warehouse
SNOWFLAKE_DATABASE=your_database
SNOWFLAKE_SCHEMA=your_schema

# Frontend .env
VITE_API_URL=https://your-deployed-backend.com
```

## Deployment

### Backend Deployment
The backend is configured for deployment to Fly.io:

```bash
cd cortex-backend
# Deploy using the built-in deployment command
# (deployment command will be provided)
```

### Frontend Deployment
```bash
cd cortex-frontend
npm run build
# Deploy the dist/ folder using the deployment command
```

## Sample Queries

Try these example queries in the chat interface:

### Sales Analysis
- "What were the total sales last quarter?"
- "Which product had the highest revenue?"
- "Show me sales by region"
- "What's the trend in monthly sales?"

### Customer Analysis
- "How many active customers do we have?"
- "What's the customer retention rate?"
- "Show customer distribution by age group"
- "Which customers have the highest lifetime value?"

### Product Analysis
- "Which products are performing best?"
- "Show product performance trends"
- "Analyze product profitability"

## Development

### Adding New Features
1. **Backend**: Add new endpoints in `app/main.py`
2. **Frontend**: Add new components in `src/components/`
3. **Styling**: Use Tailwind CSS classes and shadcn/ui components

### Testing
```bash
# Backend tests
cd cortex-backend
poetry run pytest

# Frontend tests
cd cortex-frontend
npm run test
```

## Troubleshooting

### Common Issues

1. **CORS Errors**: Ensure the backend CORS configuration allows your frontend origin
2. **API Connection**: Check that the `VITE_API_URL` in frontend `.env` matches your backend URL
3. **Dependencies**: Run `poetry install` and `npm install` if you encounter import errors

### Logs
- **Backend**: Check FastAPI logs in the terminal
- **Frontend**: Check browser console for errors
- **Network**: Use browser dev tools to inspect API calls

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For questions about:
- **This Demo**: Create an issue in the repository
- **Snowflake Cortex Analyst**: Consult [Snowflake Documentation](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst)
- **Integration Help**: Check the Snowflake community forums

---

**Note**: This is a demonstration application. For production use, implement proper authentication, error handling, rate limiting, and security measures.
