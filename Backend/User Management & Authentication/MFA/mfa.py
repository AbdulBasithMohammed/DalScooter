import json
import boto3
import time

"""
Expected Event:
{
    "cipher_text": "xyzabc",
    "shift": 3,
    "user_cipher_text": "abcdef",
    "user_table": "my-table",
    "log_table": "my-log-table",
    "user_id": "123abc",
    "security_question": "What is your favorite color?",
    "user_answer": "blue"
}

Expected Output:
{
    "statusCode": 200,
    "body": {
        "message": "Authentication successful or failed",
        "security_question_valid": True or False,
        "caeser_cipher_valid": True or False
    }
}
"""
def lambda_handler(event, context):
    try:
        # Extract parameters safely
        body = event.get("body")
        if body:
            # If body is a JSON string, parse it
            body = json.loads(body)
        else:
            body = event

        cipher_text = body['cipher_text']
        shift = body['shift']
        user_cipher_text = body['user_cipher_text']
        user_table = body['user_table']
        log_table = body['log_table']
        user_id = body['user_id']
        user_answer = body['user_answer']
        security_question = body['security_question']
    except Exception as e:
        print(f"Error: {e}")
        return {
            'statusCode': 500,
            'body': json.dumps({'error': str(e)})
        }
    
    # Verify security question
    security_question_valid = verify_security_question(user_table, user_id, security_question, user_answer)
    print("Security Question is :", security_question_valid)
    print("User Answer is :", user_answer)
    
    # Decrypt the cipher text
    decrypted_text = decrypt_caeser(cipher_text, shift)
    print("Decrypted Cipher is :", decrypted_text)
    caeser_cipher_valid = (decrypted_text == user_cipher_text)
    
    # Log the attempt
    timestamp = int(time.time())
    result = "Success" if (security_question_valid and caeser_cipher_valid) else "Fail"
    log_to_dynamodb(log_table, user_id, timestamp, cipher_text, user_cipher_text, security_question_valid, caeser_cipher_valid, result)
    
    # Return detailed response
    if security_question_valid and caeser_cipher_valid:
        return {
            'statusCode': 200,
            'body': json.dumps({
                'message': 'Authentication successful',
                'security_question_valid': security_question_valid,
                'caeser_cipher_valid': caeser_cipher_valid,
                'overall_result': True
            })
        }
    else:
        return {
            'statusCode': 400,
            'body': json.dumps({
                'message': 'Authentication failed',
                'security_question_valid': security_question_valid,
                'caeser_cipher_valid': caeser_cipher_valid,
                'overall_result': False
            })
        }
    
# Verify security question
def verify_security_question(user_table, user_id, security_question, user_answer):
    dynamodb = boto3.resource('dynamodb')
    table = dynamodb.Table(user_table)
    try:
        response = table.get_item(Key={'user_id': user_id})
        if 'Item' not in response:
            print(f"No user found with user_id: {user_id}")
            return False
        item = response['Item']

        stored_question = item.get('sq1')
        stored_answer = item.get('sa1')
        print(f"Stored question: {stored_question}, Stored answer: {stored_answer}")

        # Check if question matches
        if stored_question != security_question:
            print(f"Security question does not match stored question.")
            return False

        # Compare answers (case-insensitive)
        if stored_answer.lower() == user_answer.lower():
            return True
        else:
            print(f"Security answer does not match.")
            return False

    except Exception as e:
        print(f"Error accessing DynamoDB: {e}")
        return False
    
# Decrypt the cipher text
def decrypt_caeser(cipher_text, shift):
    decrypted_text = ""
    for char in cipher_text: # Loop through each character in the cipher text
        if char.isalpha(): 
            shift_amount = shift % 26 
            if char.islower():
                decrypted_text += chr((ord(char) - ord('a') + shift_amount) % 26 + ord('a')) # Convert character to 0–25 range, apply shift
            else:
                decrypted_text += chr((ord(char) - ord('A') + shift_amount) % 26 + ord('A'))
        else:
            decrypted_text += char
    return decrypted_text

def log_to_dynamodb(log_table, user_id, timestamp, cipher_text, user_cipher_text, security_question_valid, caeser_cipher_valid, result):
    dynamodb = boto3.resource('dynamodb')
    try:
        table = dynamodb.Table(log_table)
        table.put_item(
            Item=
        {'user_id': user_id, 
         'timestamp': timestamp, 
         'cipher_text': cipher_text, 
         'user_cipher_text': user_cipher_text, 
         'security_question_valid': security_question_valid,
         'caeser_cipher_valid': caeser_cipher_valid,
         'result': result
            }
        )
    except Exception as e:
        print(f"Error logging to DynamoDB: {e}")
        return False
