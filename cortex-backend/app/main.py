from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import json
import time
import uuid

app = FastAPI(title="Cortex Analyst Chatbot API", version="1.0.0")

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

class ChatMessage(BaseModel):
    role: str  # "user" or "assistant"
    content: str
    timestamp: Optional[str] = None

class ChatRequest(BaseModel):
    message: str
    conversation_id: Optional[str] = None
    semantic_model: Optional[str] = "sales_data"

class ChatResponse(BaseModel):
    response: str
    conversation_id: str
    sql_query: Optional[str] = None
    suggestions: Optional[List[str]] = None

conversations = {}

SAMPLE_DATA = {
    "sales_data": {
        "description": "Sales performance data with revenue, products, and regions",
        "sample_queries": [
            "What were the total sales last quarter?",
            "Which product had the highest revenue?",
            "Show me sales by region",
            "What's the trend in monthly sales?"
        ]
    },
    "customer_data": {
        "description": "Customer demographics and behavior data",
        "sample_queries": [
            "How many active customers do we have?",
            "What's the customer retention rate?",
            "Show customer distribution by age group",
            "Which customers have the highest lifetime value?"
        ]
    }
}

def generate_mock_response(message: str, semantic_model: str) -> dict:
    """Generate a mock response simulating Cortex Analyst behavior"""
    message_lower = message.lower()
    
    sql_query = None
    response = ""
    suggestions = []
    
    if "sales" in message_lower or "revenue" in message_lower:
        sql_query = "SELECT SUM(revenue) as total_sales FROM sales_data WHERE date >= '2024-01-01'"
        response = "Based on your sales data, I found that total revenue for 2024 is $2.4M, representing a 15% increase from last year. The highest performing region is North America with $1.2M in sales."
        suggestions = [
            "Show me sales breakdown by product category",
            "What's the monthly sales trend?",
            "Compare this year's performance to last year"
        ]
    elif "customer" in message_lower:
        sql_query = "SELECT COUNT(DISTINCT customer_id) as active_customers FROM customer_data WHERE last_activity >= CURRENT_DATE - 30"
        response = "Your customer analysis shows 15,847 active customers in the last 30 days. Customer retention rate is 87%, and the average customer lifetime value is $1,250."
        suggestions = [
            "Show customer segmentation analysis",
            "What's the churn rate by customer segment?",
            "Identify high-value customers"
        ]
    elif "product" in message_lower:
        sql_query = "SELECT product_name, SUM(revenue) as total_revenue FROM sales_data GROUP BY product_name ORDER BY total_revenue DESC"
        response = "Product performance analysis reveals that 'Premium Widget' is your top performer with $850K in revenue, followed by 'Standard Widget' at $620K. The tech accessories category shows the highest growth rate at 23%."
        suggestions = [
            "Show product performance trends",
            "Which products have declining sales?",
            "Analyze product profitability"
        ]
    else:
        response = f"I understand you're asking about: '{message}'. I can help you analyze your {semantic_model} using natural language queries. Here are some insights I can provide based on your data."
        suggestions = SAMPLE_DATA.get(semantic_model, {}).get("sample_queries", [])
    
    return {
        "response": response,
        "sql_query": sql_query,
        "suggestions": suggestions
    }

@app.get("/")
def read_root():
    return {
        "message": "Cortex Analyst Chatbot API",
        "version": "1.0.0",
        "description": "Mock implementation of Snowflake Cortex Analyst integration"
    }

@app.get("/semantic-models")
def get_semantic_models():
    """Get available semantic models"""
    return {
        "models": list(SAMPLE_DATA.keys()),
        "details": SAMPLE_DATA
    }

@app.post("/chat", response_model=ChatResponse)
def chat_with_analyst(request: ChatRequest):
    """Send a message to Cortex Analyst and get a response"""
    try:
        conversation_id = request.conversation_id or str(uuid.uuid4())
        
        if conversation_id not in conversations:
            conversations[conversation_id] = []
        
        user_message = ChatMessage(
            role="user",
            content=request.message,
            timestamp=str(int(time.time()))
        )
        conversations[conversation_id].append(user_message)
        
        mock_result = generate_mock_response(request.message, request.semantic_model)
        
        assistant_message = ChatMessage(
            role="assistant",
            content=mock_result["response"],
            timestamp=str(int(time.time()))
        )
        conversations[conversation_id].append(assistant_message)
        
        return ChatResponse(
            response=mock_result["response"],
            conversation_id=conversation_id,
            sql_query=mock_result["sql_query"],
            suggestions=mock_result["suggestions"]
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing chat request: {str(e)}")

@app.get("/conversation/{conversation_id}")
def get_conversation(conversation_id: str):
    """Get conversation history"""
    if conversation_id not in conversations:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    return {
        "conversation_id": conversation_id,
        "messages": conversations[conversation_id]
    }

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}

@app.get("/health")
def health_check():
    return {"status": "healthy", "timestamp": int(time.time())}
