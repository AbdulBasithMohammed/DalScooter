const AWS = require('aws-sdk');
const sqs = new AWS.SQS({ region: 'us-east-1' }); 

const QUEUE_URL = 'https://sqs.us-east-1.amazonaws.com/123456789012/UserConcernsQueue'; 

exports.handler = async (event) => {
  try {
    const body = JSON.parse(event.body); // Lambda receives full event
    const { bookingRef, message } = body;

    const params = {
      MessageBody: JSON.stringify({ bookingRef, message }),
      QueueUrl: QUEUE_URL,
    };

    await sqs.sendMessage(params).promise();

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true, msg: 'Message sent to SQS' }),
    };
  } catch (error) {
    console.error('SQS send error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to publish message' }),
    };
  }
};
