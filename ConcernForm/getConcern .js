const AWS = require('aws-sdk');
const ddb = new AWS.DynamoDB.DocumentClient();

const TABLE_NAME = 'Concerns';

exports.handler = async (event) => {
  try {
    const params = {
      TableName: TABLE_NAME,
    };

    const data = await ddb.scan(params).promise();

    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*', // For CORS
        'Access-Control-Allow-Credentials': true
      },
      body: JSON.stringify({
        success: true,
        concerns: data.Items || []
      }),
    };

  } catch (error) {
    console.error('❌ Error fetching concerns:', error);

    return {
      statusCode: 500,
      body: JSON.stringify({
        success: false,
        message: 'Failed to fetch concerns',
        error: error.message
      }),
    };
  }
};
