# 🛒 Local Shop Multi-Agent System

## 📌 Project Overview

This capstone project implements an **LLM-powered multi-agent system** that helps users search products, analyze shop data, compare online prices, update store inventory, and maintain personalized session memory.

The system integrates:

* **LLM Agent** (Gemini 2.0) with tool/function calling
* **A2A (Agent-to-Agent) Protocol**
* **Search Agent + Analysis Agent + Coordinator**
* **Backend REST API for shop database**
* **Long-term memory (memory.json + evaluation.json)**
* **Market price comparison via SERPAPI**
* **Frontend UI similar to ChatGPT**

---

## 🚀 Features

### 🔹 1. **LLM-Powered Tool Calling Agent**

The agent uses Gemini 2.0 Flash and performs:

* Search items
* Search shops by location
* Update inventory
* Set favorite shop
* Fetch all shops

### 🔹 2. **A2A Protocol (Agent-to-Agent Communication)**

Implemented simple 2-agent architecture:

* **SearchAgent** → fetches item/location data from backend
* **AnalysisAgent** → summarizes and analyses search results
* **Coordinator** → routes messages between agents

Triggered when user writes:

```
analyze <item> in <location>
```

### 🔹 3. **Long-Term Memory (Memory Bank)**

Stored in `memory.json`:

* Past 5 searches
* Favorite shop
* Session persistence even after server restart

### 🔹 4. **Evaluation Engine**

Stored in `evaluation.json`.
Each query is auto-graded on:

* Tool correctness
* Error-free execution
* Data quality

### 🔹 5. **Market Price Comparison (Parallel Agent)**

Uses SERPAPI to get:

* Lowest → Highest online price range
* Top 5 sellers

### 🔹 6. **Observability**

Logging enabled:

* Errors
* Tool execution
* Model generation failures

### 🔹 7. **Frontend UI**

Includes:

* Auto-scroll chat window
* Session side panel
* Reversed chat list (latest message on top)
* Smooth UI similar to ChatGPT

---

## 🧠 Multi-Agent Architecture

```
User Query
   │
   ▼
Coordinator
   │  ┌───────────── A2A Mode ──────────────┐
   ├─► SearchAgent ─► AnalysisAgent ─► Output
   │
   └─► LLM Tool Calling Mode (backend tools)
```

The pipeline decides automatically:

* Use A2A (if query contains "analyze X in Y")
* Else use LLM + tools

---

## 🗂 Project Structure

```
shop-ai-project/
│
├── backend/
│     ├── agent.py (A2A + LLM agent)
│     ├── controllers/
│     ├── routes/
│     ├── utils/
│     ├── data/
│     ├── .env
│     ├── memory.json
      ├── index.js
|     ├── evaluation.json
|     ├── package.json
├── frontend/
│     ├── src/
│     ├── public/
│
├── README.md

```

---

## 🔧 Technologies Used

### ✔ Backend

* Python
* Node.js (Express backend for shop DB)
* Google Gemini 2.0 Flash
* SERPAPI (price comparison)
* Requests
* dotenv

### ✔ Frontend

* React.js
* Bootstrap / Custom CSS

### ✔ Data Storage

* Long-term memory via JSON files

---

## ⚙️ Setup Instructions

### 1️⃣ Install Backend Dependencies

```
cd backend
npm install
```

### 2️⃣ Create `.env` inside backend

```
API_KEY=your_gemini_key
SERP_API_KEY=your_serpapi_key
BACKEND_URL=http://localhost:5000/api/shops
MODEL_NAME=gemini-2.0-flash
```

### 3️⃣ Start Backend API

```
node index.js
```

### 4️⃣ Run Python Agent

```
python agent.py "search colgate" shubham12
```

### 5️⃣ Start Frontend

```
cd frontend
npm run dev
```

---

## 📝 Example A2A Flow

User input:

```
analyze colgate in kanpur
```

A2A Pipeline:

```
User → SearchAgent → AnalysisAgent → Output
```

System returns:

* Total shops
* Top shop info
* Summary
* Evaluation score

---

## 📊 Evaluation JSON Example

```json
{
  "user": "shubham12",
  "query": "need colgate in kakadeo",
  "tool_used": "search_item",
  "score": {
    "tool_correct": 1,
    "no_errors": 1,
    "data_quality": 1,
    "overall_score": 3
  }
}
```

---

## 🛠 Future Improvements

* Add more agents (PriceAgent, RecommendationAgent)
* Use vector DB for memory
* Add tracing dashboard
* Deploy on cloud
* Add voice input
* Maps + best-route navigation
---

## ✔ Submission Ready

This README is fully formatted for **capstone submission**, explaining:

* Problem
* Architecture
* Multi-agent design
* Tools
* Evaluation
* Memory
* Setup

If you want, I can also create:
📌 **PPT for viva**
📌 **System diagrams (architecture + sequence)**
📌 **Abstract PDF**
📌 **Report (10–20 pages)**

Just ask!
