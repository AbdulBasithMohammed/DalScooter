import json
import boto3
import uuid
from datetime import datetime
from boto3.dynamodb.conditions import Key

dynamodb = boto3.resource('dynamodb')
bookings_table = dynamodb.Table('BookingsTable')
bikes_table = dynamodb.Table('BikesTable')

def lambda_handler(event, context):
    try:
        # Parse request body
        body = json.loads(event['body'])
        
        # Extract data from request
        bike_id = body.get('bikeId')
        user_email = body.get('userEmail')
        
        if not bike_id or not user_email:
            return {
                'statusCode': 400,
                'body': json.dumps({
                    'error': 'Missing required fields: bikeId and userEmail'
                })
            }
        
        # Get bike details from bikes table
        bike_response = bikes_table.get_item(Key={'bikeId': bike_id})
        
        if 'Item' not in bike_response:
            return {
                'statusCode': 404,
                'body': json.dumps({
                    'error': 'Bike not found'
                })
            }
        
        bike = bike_response['Item']
        
        # Check if bike is available
        if bike['status'] != 'available':
            return {
                'statusCode': 400,
                'body': json.dumps({
                    'error': 'Bike is not available for booking'
                })
            }
        
        # Generate booking ID and access token
        booking_id = str(uuid.uuid4())
        access_token = str(uuid.uuid4())[:8].upper()  # 8-character access token
        
        # Current timestamp
        start_time = datetime.utcnow().isoformat() + 'Z'
        
        # Create booking item
        booking_item = {
            'bookingId': booking_id,
            'bikeId': bike_id,
            'userEmail': user_email,
            'bikeName': bike['bikeName'],
            'accessCode': bike['accessCode'],
            'accessToken': access_token,
            'startTime': start_time,
            'endTime': '',  # Will be filled when booking ends
            'status': 'active',
            'hourlyRate': bike['hourlyRate'],
            'type': bike['type'],
            'createdAt': start_time
        }
        
        # Save booking to DynamoDB
        bookings_table.put_item(Item=booking_item)
        
        # Update bike status to booked
        bikes_table.update_item(
            Key={'bikeId': bike_id},
            UpdateExpression='SET #status = :status, currentBookingId = :bookingId',
            ExpressionAttributeNames={
                '#status': 'status'
            },
            ExpressionAttributeValues={
                ':status': 'booked',
                ':bookingId': booking_id
            }
        )
        
        # Return booking details
        return {
            'statusCode': 201,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type',
                'Access-Control-Allow-Methods': 'POST, OPTIONS'
            },
            'body': json.dumps({
                'message': 'Booking created successfully',
                'bookingId': booking_id,
                'accessToken': access_token,
                'accessCode': bike['accessCode'],
                'startTime': start_time,
                'bikeName': bike['bikeName'],
                'hourlyRate': bike['hourlyRate']
            })
        }
        
    except Exception as e:
        print(f"Error: {str(e)}")
        return {
            'statusCode': 500,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type',
                'Access-Control-Allow-Methods': 'POST, OPTIONS'
            },
            'body': json.dumps({
                'error': 'Internal server error'
            })
        }