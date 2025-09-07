import json
import boto3
import urllib.request
import urllib.error
import time
import os

dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table("dalscooter-feedback")

HF_API_TOKEN = os.environ.get('HF_API_TOKEN', 'your_huggingface_token_here') # Use environment variable for security
HF_MODEL = "mrm8488/distilroberta-finetuned-financial-news-sentiment-analysis"

def get_sentiment(text):
    url = f"https://api-inference.huggingface.co/models/{HF_MODEL}"
    headers = {
        "Authorization": f"Bearer {HF_API_TOKEN}",
        "Content-Type": "application/json"
    }
    payload = json.dumps({"inputs": text}).encode("utf-8")
    
    print(f"Making request to: {url}")

    try:
        req = urllib.request.Request(url, data=payload, headers=headers, method="POST")
        with urllib.request.urlopen(req) as response:
            result = json.loads(response.read().decode("utf-8"))
            print(f"API Response: {result}")
            
            # Handle potential error responses from HF API
            if isinstance(result, dict) and "error" in result:
                print(f"HF API Error: {result['error']}")
                return "NEUTRAL"
                
            if isinstance(result, list) and len(result) > 0 and len(result[0]) > 0:
                sentiment = result[0][0]["label"]
                # This model typically returns "POSITIVE", "NEGATIVE", "NEUTRAL"
                # Normalize the output
                sentiment_upper = sentiment.upper()
                if sentiment_upper in ["POSITIVE", "POS"]:
                    return "POSITIVE"
                elif sentiment_upper in ["NEGATIVE", "NEG"]:
                    return "NEGATIVE"
                else:
                    return "NEUTRAL"
            else:
                return "NEUTRAL"
                
    except urllib.error.HTTPError as e:
        print(f"HTTP Error: {e.code} - {e.reason}")
        if e.code == 503:
            print("Model is loading, returning NEUTRAL sentiment")
        return "NEUTRAL"

    except Exception as e:
        print(f"General error: {str(e)}")
        raise

def lambda_handler(event, context):
    try:
        body = event.get("body") if isinstance(event, dict) else None
        if body:
            body = json.loads(body)
        else:
            body = event

        user_id = body["user_id"]
        rating = body["rating"]  # 1-5 rating
        feedback_title = body["feedback_title"]
        feedback_text = body["feedback_text"]

        # Get sentiment
        sentiment = get_sentiment(feedback_text)

        # Save to DynamoDB
        timestamp = int(time.time())
        feedback_id = f"{user_id}_{timestamp}"  # Generate unique feedback_id
        
        table.put_item(
            Item={
                "feedback_id": feedback_id,  # Primary key
                "user_id": user_id,
                "timestamp": timestamp,
                "rating": rating,
                "feedback_title": feedback_title,
                "feedback_text": feedback_text,
                "sentiment": sentiment
            }
        )

        return {
            "statusCode": 200,
            "headers": {"Content-Type": "application/json"},
            "body": json.dumps({
                "message": "Feedback stored successfully",
                "feedback_id": feedback_id,
                "user_id": user_id,
                "rating": rating,
                "feedback_title": feedback_title,
                "feedback_text": feedback_text,
                "sentiment": sentiment,
                "timestamp": timestamp
            })
        }

    except Exception as e:
        print(f"Lambda error: {str(e)}")
        return {
            "statusCode": 500,
            "headers": {"Content-Type": "application/json"},
            "body": json.dumps({"error": str(e)})
        }
