import boto3

sns = boto3.client('sns')

def lambda_handler(event, context):
    print('Event:', event)  # Moved to the top
    
    # Now safely extract email
    user_email = event.get('request', {}).get('userAttributes', {}).get('email', 'unknown')
    
    message = f"Thank you for registering with DalScooter. We’re excited to have you on board! To make sure you receive important updates about your account, please confirm your email address. Simply click the button below to activate your email:"
    
    print("User email given is:", user_email)
    
    sns.publish(
        TopicArn="arn:aws:sns:us-east-1:509738039515:user-registered-topic",
        Message=message,
        Subject="User Registration"
    )

    return event
