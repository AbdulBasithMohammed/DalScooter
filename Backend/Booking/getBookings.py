import json
import boto3
from boto3.dynamodb.conditions import Key
from decimal import Decimal

dynamodb = boto3.resource('dynamodb')
bookings_table = dynamodb.Table('BookingsTable')

def lambda_handler(event, context):
    try:
        # Check if it's a request for all bookings or user-specific
        query_params = event.get('queryStringParameters', {}) or {}
        user_email = query_params.get('userEmail')
        get_all = query_params.get('getAll', 'false').lower() == 'true'
        
        print(f"User Email: {user_email}, Get All: {get_all}")
        
        if get_all:
            # Get all bookings (for admin/franchise)
            response = bookings_table.scan()
            bookings = response['Items']
        else:
            # Get user-specific bookings
            if not user_email:
                return {
                    'statusCode': 400,
                    'body': json.dumps({
                        'error': 'Missing userEmail parameter'
                    })
                }
            
            response = bookings_table.query(
                IndexName='UserEmailIndex',
                KeyConditionExpression=Key('userEmail').eq(user_email),
                FilterExpression='#status = :status',
                ExpressionAttributeNames={
                    '#status': 'status'
                },
                ExpressionAttributeValues={
                    ':status': 'active'
                }
            )
            bookings = response['Items']
        
        print(f"Found {len(bookings)} bookings")
        
        def convert_decimals(obj):
            if isinstance(obj, Decimal):
                return float(obj)
            elif isinstance(obj, dict):
                return {key: convert_decimals(value) for key, value in obj.items()}
            elif isinstance(obj, list):
                return [convert_decimals(item) for item in obj]
            else:
                return obj
        
        # Convert all Decimal values in bookings for json serializer
        converted_bookings = convert_decimals(bookings)
        
        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type',
                'Access-Control-Allow-Methods': 'GET, OPTIONS'
            },
            'body': json.dumps({
                'bookings': converted_bookings
            })
        }
        
    except Exception as e:
        print(f"Error in lambda_handler: {str(e)}")
        import traceback
        print(f"Traceback: {traceback.format_exc()}")
        
        return {
            'statusCode': 500,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type',
                'Access-Control-Allow-Methods': 'GET, OPTIONS'
            },
            'body': json.dumps({
                'error': f'Internal server error: {str(e)}'
            })
        }