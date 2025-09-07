import boto3
import json
from botocore.exceptions import ClientError

def lambda_handler(event, context):
    dynamodb = boto3.resource('dynamodb')
    client = boto3.client('dynamodb')
    
    user_table = "dalscooter-users-security"

    # Extract parameters safely
    try:
        body = event.get("body")
        if body:
            # If body is a JSON string, parse it
            body = json.loads(body)
        else:
            # If event is already a dict (e.g., direct Lambda invoke)
            body = event

        user_id = body['userid']
        sq1 = body['sq1']
        sa1 = body['sa1']

    except KeyError as e:
        return {
            'statusCode': 400,
            'body': json.dumps({'error': f"Missing parameter: {str(e)}"})
        }

    # Check if table exists
    try:
        client.describe_table(TableName=user_table)
    except client.exceptions.ResourceNotFoundException:
        try:
            client.create_table(
                TableName=user_table,
                KeySchema=[
                    {
                        'AttributeName': 'user_id',
                        'KeyType': 'HASH'
                    }
                ],
                AttributeDefinitions=[
                    {
                        'AttributeName': 'user_id',
                        'AttributeType': 'S'
                    }
                ],
                ProvisionedThroughput={
                    'ReadCapacityUnits': 5,
                    'WriteCapacityUnits': 5
                }
            )
            # Wait until the table exists before writing
            waiter = client.get_waiter('table_exists')
            waiter.wait(TableName=user_table)
        except Exception as e:
            return {
                'statusCode': 500,
                'body': json.dumps({'error': f"Error creating table: {str(e)}"})
            }

    # Put item in DynamoDB
    table = dynamodb.Table(user_table)
    try:
        table.put_item(
            Item={
                'user_id': user_id,
                'sq1': sq1,
                'sa1': sa1
            }
        )
        return {
            'statusCode': 200,
            'body': json.dumps({'message': 'User registered successfully'})
        }
    except Exception as e:
        return {
            'statusCode': 500,
            'body': json.dumps({'error': str(e)})
        }
