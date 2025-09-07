import boto3
import json
from datetime import datetime, timedelta, timezone
from collections import Counter

def lambda_handler(event, context):
    dynamodb = boto3.resource("dynamodb")
    mfa_logs_table = dynamodb.Table("dalscooter-mfa-logs")
    users_table = dynamodb.Table("dalscooter-users-security")

    # Get total users
    users = users_table.scan()
    total_users = len(users.get("Items", []))

    # Get all logs
    logs = mfa_logs_table.scan()
    log_items = logs.get("Items", [])

    # Get timestamp 30 days ago
    cutoff_ts = int((datetime.now(timezone.utc) - timedelta(days=30)).timestamp())
    recent_logs = [log for log in log_items if int(log.get("timestamp", 0)) >= cutoff_ts]

    total_logins = len(recent_logs)
    success_logs = [log for log in recent_logs if log.get("result", "").lower() == "success"]
    success_count = len(success_logs)

    success_rate = round((success_count / total_logins * 100), 2) if total_logins > 0 else 0
    avg_daily_logins = round(success_count / 30, 2) if total_logins > 0 else 0

    # Daily Successful Logins (date as numeric YYYYMMDD)
    daily_success_logins = {}
    for log in success_logs:
        ts = int(log["timestamp"])
        date_numeric = int(datetime.fromtimestamp(ts, tz=timezone.utc).strftime("%Y%m%d"))
        daily_success_logins[date_numeric] = daily_success_logins.get(date_numeric, 0) + 1

    # Peak login day
    peak_day = None
    peak_count = 0
    if daily_success_logins:
        peak_day, peak_count = max(daily_success_logins.items(), key=lambda x: x[1])

    # Find the top user by successful logins
    user_success_counter = Counter(log.get("user_id") for log in success_logs)
    top_user_id, top_user_count = ("", 0)
    if user_success_counter:
        top_user_id, top_user_count = user_success_counter.most_common(1)[0]

    # Prepare response
    response_data = [
        {"metric": "total_users", "value": total_users, "date": None, "logins": None, "user_id": ""},
        {"metric": "total_logins_30d", "value": total_logins, "date": None, "logins": None, "user_id": ""},
        {"metric": "success_logins_30d", "value": success_count, "date": None, "logins": None, "user_id": ""},
        {"metric": "success_rate_30d", "value": success_rate, "date": None, "logins": None, "user_id": ""},
        {"metric": "avg_daily_success_logins", "value": avg_daily_logins, "date": None, "logins": None, "user_id": ""},
    ]

    if peak_day:
        response_data.append({
            "metric": "peak_login_day",
            "value": peak_count,
            "date": peak_day,
            "logins": None,
            "user_id": ""
        })

    # Add the top user (always include user_id as a string)
    response_data.append({
        "metric": "top_user",
        "value": top_user_count,
        "date": None,
        "logins": None,
        "user_id": str(top_user_id) if top_user_id else ""
    })

    # Add daily success logins
    for date_numeric, count in sorted(daily_success_logins.items()):
        response_data.append({
            "metric": "daily_success_logins",
            "value": None,
            "date": date_numeric,
            "logins": count,
            "user_id": ""
        })

    return response_data
