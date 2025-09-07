import json
import boto3
from datetime import datetime, timezone
from decimal import Decimal

dynamodb = boto3.resource('dynamodb')
bookings_table = dynamodb.Table('BookingsTable')
bikes_table = dynamodb.Table('BikesTable')

def lambda_handler(event, context):
    try:
        print(f"Event: {event}")
        
        # Parse request body
        body = json.loads(event['body'])
        booking_id = body.get('bookingId')
        user_email = body.get('userEmail')
        
        print(f"Booking ID: {booking_id}, User Email: {user_email}")
        
        if not booking_id or not user_email:
            return {
                'statusCode': 400,
                'body': json.dumps({
                    'error': 'Missing bookingId or userEmail'
                })
            }
        
        # Get booking details
        booking_response = bookings_table.get_item(Key={'bookingId': booking_id})
        print(f"Booking response: {booking_response}")
        
        if 'Item' not in booking_response:
            return {
                'statusCode': 404,
                'body': json.dumps({
                    'error': 'Booking not found'
                })
            }
        
        booking = booking_response['Item']
        print(f"Booking found: {booking}")
        
        # Validate that the user owns this booking
        if booking['userEmail'] != user_email:
            return {
                'statusCode': 403,
                'body': json.dumps({
                    'error': 'You can only end your own bookings'
                })
            }
        

        start_time_str = booking['startTime']
        if start_time_str.endswith('Z'):
            start_time_str = start_time_str[:-1] + '+00:00'
        
        start_time = datetime.fromisoformat(start_time_str)
        end_time = datetime.now(timezone.utc)
        
        duration_minutes = int((end_time - start_time).total_seconds() / 60)
        actual_duration = max(1, duration_minutes)
        
        hourly_rate = float(booking['hourlyRate'])
        total_cost = (actual_duration / 60) * hourly_rate
        
        print(f"Duration: {actual_duration} minutes, Cost: ${total_cost}")
        
        # Formating for JavaScript
        end_time_formatted = end_time.strftime('%Y-%m-%dT%H:%M:%S.%f')[:-3] + 'Z'
        
        bookings_table.update_item(
            Key={'bookingId': booking_id},
            UpdateExpression='SET endTime = :endTime, #bookingStatus = :status, durationMinutes = :duration, totalCost = :cost',
            ExpressionAttributeNames={
                '#bookingStatus': 'status'
            },
            ExpressionAttributeValues={
                ':endTime': end_time_formatted,
                ':status': 'completed',
                ':duration': Decimal(str(actual_duration)),
                ':cost': Decimal(str(round(total_cost, 2)))
            }
        )
        
        # Update bike status back to available
        bikes_table.update_item(
            Key={'bikeId': booking['bikeId']},
            UpdateExpression='SET #bikeStatus = :status',
            ExpressionAttributeNames={
                '#bikeStatus': 'status'
            },
            ExpressionAttributeValues={
                ':status': 'available'
            }
        )
        
        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type',
                'Access-Control-Allow-Methods': 'POST, OPTIONS'
            },
            'body': json.dumps({
                'message': 'Booking ended successfully',
                'bookingId': booking_id,
                'durationMinutes': actual_duration,
                'totalCost': round(total_cost, 2),
                'endTime': end_time_formatted
            })
        }
        
    except Exception as e:
        print(f"Error: {str(e)}")
        import traceback
        print(f"Traceback: {traceback.format_exc()}")
        
        return {
            'statusCode': 500,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type',
                'Access-Control-Allow-Methods': 'POST, OPTIONS'
            },
            'body': json.dumps({
                'error': f'Internal server error: {str(e)}'
            })
        }