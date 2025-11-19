import json
import requests
import logging
import sys
from typing import Any, Dict, Optional
import google.generativeai as genai
from serpapi import GoogleSearch
import os

# NOTE: Screenshot for project structure (local file): /mnt/data/Screenshot (133).png

# ---------------------------------------------------------
# UNICODE FIX FOR WINDOWS
# ---------------------------------------------------------
sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")

# ---------------------------------------------------------
# CONFIG (loaded from .env)
# ---------------------------------------------------------
from dotenv import load_dotenv
load_dotenv()

API_KEY = os.getenv("API_KEY")
SERP_API_KEY = os.getenv("SERP_API_KEY")
BACKEND = os.getenv("BACKEND_URL")
MODEL_NAME = os.getenv("MODEL_NAME") or "gemini-2.0-flash"

logging.basicConfig(
    stream=sys.stderr,
    level=logging.INFO,
    format="%(asctime)s %(levelname)s: %(message)s",
)

# ---------------------------------------------------------
# LONG-TERM MEMORY SYSTEM
# ---------------------------------------------------------
MEMORY_FILE = "memory.json"

def load_memory():
    if not os.path.exists(MEMORY_FILE):
        return {}
    try:
        with open(MEMORY_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except:
        return {}

def save_memory(memory):
    with open(MEMORY_FILE, "w", encoding="utf-8") as f:
        json.dump(memory, f, indent=2, ensure_ascii=False)

# ---------------------------------------------------------
# EVALUATION SYSTEM (LONG-TERM)
# ---------------------------------------------------------
EVAL_FILE = "evaluation.json"

def load_evaluations():
    if not os.path.exists(EVAL_FILE):
        return []
    try:
        with open(EVAL_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except:
        return []

def save_evaluations(data):
    with open(EVAL_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

def add_evaluation(entry):
    evaluations = load_evaluations()
    evaluations.append(entry)
    save_evaluations(evaluations)

def evaluate_response(prompt, tool_used, result):
    """Auto score the agent response."""
    score = {
        "tool_correct": 1 if tool_used else 0,
        "no_errors": 1 if "error" not in str(result).lower() else 0,
        "data_quality": 1 if result else 0,
        "overall_score": 0,
    }
    score["overall_score"] = (
        score["tool_correct"] + score["no_errors"] + score["data_quality"]
    )
    return score

# ---------------------------------------------------------
# TOOL DEFINITIONS
# ---------------------------------------------------------
tools = [
    {
        "function_declarations": [
            {"name": "get_shops", "description": "Returns list of all shops.", "parameters": {"type": "object", "properties": {}}},
            {"name": "search_by_location", "description": "Returns shops filtered by location.", "parameters": {"type": "object", "properties": {"location": {"type": "string"}}, "required": ["location"]}},
            {"name": "search_item", "description": "Searches for an item across all shops.", "parameters": {"type": "object", "properties": {"item_name": {"type": "string"}}, "required": ["item_name"]}},
            {"name": "search_item_by_location", "description": "Search an item in specific location.", "parameters": {"type": "object", "properties": {"item_name": {"type": "string"}, "location": {"type": "string"}}, "required": ["item_name", "location"]}},
            {"name": "update_inventory", "description": "Update inventory. shopId MUST be numeric string.", "parameters": {"type": "object", "properties": {"shopId": {"type": "string"}, "item": {"type": "string"}, "price": {"type": "number"}, "qty": {"type": "number"}}, "required": ["shopId", "item"]}},
            {"name": "set_favorite_shop", "description": "Store user's favorite shop.", "parameters": {"type": "object", "properties": {"shopId": {"type": "string"}}, "required": ["shopId"]}},
        ]
    }
]

# configure model
if API_KEY:
    genai.configure(api_key=API_KEY)
    model = genai.GenerativeModel(model_name=MODEL_NAME, tools=tools)
else:
    model = None
    logging.warning("API_KEY not set. LLM calls will fail until environment is configured.")

# ---------------------------------------------------------
# BACKEND HELPERS
# ---------------------------------------------------------
def safe_get(url: str, params: Optional[Dict[str, Any]] = None) -> Any:
    try:
        r = requests.get(url, params=params, timeout=8)
        r.raise_for_status()
        return r.json()
    except Exception as e:
        logging.error("GET %s failed: %s", url, e)
        return {"error": str(e)}

def safe_post(url: str, json_payload: Dict[str, Any]) -> Any:
    try:
        r = requests.post(url, json=json_payload, timeout=8)
        r.raise_for_status()
        return r.json()
    except Exception as e:
        logging.error("POST %s failed: %s", url, e)
        return {"error": str(e)}

# ---------------------------------------------------------
# SESSION MEMORY
# ---------------------------------------------------------
SESSIONS: Dict[str, Dict[str, Any]] = load_memory()

def create_session(user_id: str):
    if user_id not in SESSIONS:
        SESSIONS[user_id] = {"last_searches": [], "favorite_shop": None}
        save_memory(SESSIONS)
    return SESSIONS[user_id]

def add_search(user_id: str, item: str):
    sess = create_session(user_id)
    item = item.strip()
    if item:
        sess["last_searches"].append(item)
        sess["last_searches"] = sess["last_searches"][-5:]
    save_memory(SESSIONS)
    return sess

# ---------------------------------------------------------
# PRICE COMPARISON
# ---------------------------------------------------------
from serpapi import GoogleSearch
import re

def price_compare_agent(item_name: str):
    if not SERP_API_KEY:
        return {"error": "SERP key missing"}

    try:
        search = GoogleSearch({"q": f"{item_name} price in India", "location": "India", "hl": "en", "gl": "in", "api_key": SERP_API_KEY})
        results = search.get_dict()
        shopping = results.get("shopping_results", [])
        organic = results.get("organic_results", [])
        prices = []
        sellers = []
        for s in shopping:
            if "price" in s:
                prices.append(s["price"])
            if s.get("source"):
                sellers.append(s["source"])
        for o in organic:
            snip = o.get("snippet", "")
            found = re.findall(r"(₹\s?\d+|Rs\.?\s?\d+|\d+)", snip)
            prices.extend(found)
            if o.get("displayed_link"):
                sellers.append(o["displayed_link"])
        cleaned = []
        for p in prices:
            p_clean = re.sub(r"[₹Rs\s\.]", "", p)
            if p_clean.isdigit():
                num = int(p_clean)
                if 1 <= num <= 10000:
                    cleaned.append(num)
        if not cleaned:
            return {"range": "No valid prices", "sellers": sellers[:5]}
        cleaned = sorted(list(set(cleaned)))
        low, high = cleaned[0], cleaned[-1]
        return {"range": f"₹{low} - ₹{high}", "sellers": list(dict.fromkeys(sellers))[:5]}
    except Exception as e:
        logging.error("Price API error: %s", e)
        return {"error": str(e)}

# ---------------------------------------------------------
# A2A PROTOCOL - SIMPLE (SearchAgent + AnalysisAgent + Coordinator)
# ---------------------------------------------------------

def create_message(sender: str, receiver: str, intent: str, content: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "sender": sender,
        "receiver": receiver,
        "intent": intent,
        "content": content,
    }


def SearchAgent(message: Dict[str, Any], backend_base: str) -> Dict[str, Any]:
    """Performs a backend search and returns a message for AnalysisAgent."""
    intent = message.get("intent")
    if intent == "search_item":
        item = message["content"].get("item")
        location = message["content"].get("location")
        try:
            results = safe_get(f"{backend_base}/searchByLocation", params={"item": item, "location": location})
        except Exception as e:
            results = {"error": str(e)}
        return create_message("SearchAgent", "AnalysisAgent", "search_results", {"results": results})
    return create_message("SearchAgent", "Coordinator", "error", {"error": "Unknown intent"})


def AnalysisAgent(message: Dict[str, Any]) -> Dict[str, Any]:
    """Analyzes search results and returns a compact summary."""
    intent = message.get("intent")
    if intent == "search_results":
        data = message["content"].get("results")
        summary = {
            "total_shops": len(data) if isinstance(data, list) else 0,
            "top_shop": data[0] if isinstance(data, list) and data else None,
        }
        return create_message("AnalysisAgent", "Coordinator", "analysis_complete", summary)
    return create_message("AnalysisAgent", "Coordinator", "error", {"error": "Unknown intent"})


def A2A_Coordinator(message: Dict[str, Any], backend_base: str) -> Dict[str, Any]:
    receiver = message.get("receiver")
    if receiver == "SearchAgent":
        return SearchAgent(message, backend_base)
    if receiver == "AnalysisAgent":
        return AnalysisAgent(message)
    return create_message("Coordinator", "User", "error", {"error": "Unknown receiver"})

# ---------------------------------------------------------
# TOOL EXECUTION
# ---------------------------------------------------------

def execute_tool(tool: str, args: Dict[str, Any], user_id: str):
    if "shopId" in args:
        try:
            args["shopId"] = int(str(args["shopId"]).strip())
        except:
            return {"error": f"Invalid shopId '{args['shopId']}'"}

    if tool == "get_shops":
        r = safe_get(f"{BACKEND}")
        save_memory(SESSIONS)
        return r

    if tool == "search_item":
        item = args.get("item_name", "")
        shops = safe_get(f"{BACKEND}/search", params={"q": item})
        fav = SESSIONS[user_id].get("favorite_shop")
        if fav and isinstance(shops, list):
            shops = sorted(shops, key=lambda x: x.get("shopId") != fav)
        save_memory(SESSIONS)
        return shops

    if tool == "search_by_location":
        r = safe_get(f"{BACKEND}/location", params={"location": args.get("location", "")})
        save_memory(SESSIONS)
        return r

    if tool == "search_item_by_location":
        item = args.get("item_name", "")
        location = args.get("location", "")
        shops = safe_get(f"{BACKEND}/searchByLocation", params={"item": item, "location": location})
        fav = SESSIONS[user_id].get("favorite_shop")
        if fav and isinstance(shops, list):
            shops = sorted(shops, key=lambda x: x.get("shopId") != fav)
        save_memory(SESSIONS)
        return shops

    if tool == "update_inventory":
        payload = dict(args)
        if payload.get("price") is None:
            payload.pop("price", None)
        if payload.get("qty") is None:
            payload.pop("qty", None)
        r = safe_post(f"{BACKEND}/update", json_payload=payload)
        save_memory(SESSIONS)
        return r

    if tool == "set_favorite_shop":
        shop_id = args.get("shopId")
        try:
            shop_id = int(str(shop_id).strip())
        except:
            return {"error": f"Invalid shopId '{shop_id}'"}
        SESSIONS[user_id]["favorite_shop"] = shop_id
        save_memory(SESSIONS)
        shops = safe_get(BACKEND)
        shop_info = next((s for s in shops if s.get("id") == shop_id), None)
        return {"message": "Favorite shop saved", "favorite_shop": shop_id, "shop_info": shop_info}

    return {"error": "Unknown tool"}

# ---------------------------------------------------------
# MAIN PIPELINE (with A2A integration)
# ---------------------------------------------------------

def agent_pipeline(query: str, user_id: str = "guest"):
    create_session(user_id)

    # Optional: detect explicit A2A trigger phrases like "analyze X in Y"
    if "analyze" in query.lower() and " in " in query.lower():
        parts = query.lower().split(" in ")
        item_q = parts[0].replace("analyze", "").strip()
        location_q = parts[1].strip()

        # build initial message to SearchAgent
        msg0 = create_message("User", "SearchAgent", "search_item", {"item": item_q, "location": location_q})
        msg1 = A2A_Coordinator(msg0, BACKEND)  # SearchAgent -> returns search_results
        msg2 = A2A_Coordinator(msg1, BACKEND)  # AnalysisAgent -> returns analysis_complete

        # save memory + evaluation on this flow
        evaluation_entry = {
            "user": user_id,
            "query": query,
            "item": item_q,
            "tool_used": "A2A_flow",
            "tool_result": msg2,
            "score": evaluate_response(query, "A2A_flow", msg2),
        }
        add_evaluation(evaluation_entry)
        save_memory(SESSIONS)

        return {"a2a_flow": {"step1": msg1, "step2": msg2}, "final_analysis": msg2["content"], "evaluation": evaluation_entry}

    # If not A2A, fallback to normal LLM tool-calling flow
    if not model:
        logging.error("LLM model not configured. Set API_KEY in environment.")
        return {"error": "LLM model not configured"}

    try:
        resp = model.generate_content(query, tools=tools)
        part = resp.candidates[0].content.parts[0]
    except Exception as e:
        logging.error("Model error: %s", e)
        return {"text": "Model failed"}

    # Not a tool call
    if not getattr(part, "function_call", None):
        return {"text": part.text}

    fn = part.function_call
    tool = fn.name
    args = dict(fn.args or {})

    # Track item searched
    item = args.get("item_name") or args.get("item") or query
    add_search(user_id, item)

    # Execute tool
    tool_result = execute_tool(tool, args, user_id)

    # Market price evaluation
    market_price = None
    if tool.startswith("search"):
        market_price = price_compare_agent(item)

    save_memory(SESSIONS)

    # ---- EVALUATION LOGGING ----
    evaluation_entry = {
        "user": user_id,
        "query": query,
        "item": item,
        "tool_used": tool,
        "tool_result": tool_result,
        "score": evaluate_response(query, tool, tool_result),
    }
    add_evaluation(evaluation_entry)

    return {
        "item": item,
        "tool_used": tool,
        "tool_result": tool_result,
        "market_price": market_price,
        "session": SESSIONS.get(user_id, {}),
        "evaluation": evaluation_entry,
    }

# ---------------------------------------------------------
# MAIN ENTRY
# ---------------------------------------------------------
if __name__ == "__main__":
    if len(sys.argv) < 3:
        print(json.dumps({"error": "Usage: agent.py <query> <user_id>"}))
        sys.exit(0)

    query = sys.argv[1]
    user_id = sys.argv[2]

    output = agent_pipeline(query, user_id)
    print(json.dumps(output, ensure_ascii=False))
