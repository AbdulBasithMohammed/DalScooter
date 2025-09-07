const AWS = require('aws-sdk');
const ddb = new AWS.DynamoDB.DocumentClient();

const TABLE_NAME = 'Concerns';

exports.handler = async (event) => {
  try {
    const concernId = event.pathParameters?.id;
    const body = JSON.parse(event.body || '{}');
    const { status, resolutionNotes } = body;

    if (!concernId || !status) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing concern ID or status' }),
      };
    }

    const params = {
      TableName: TABLE_NAME,
      Key: { id: concernId },
      UpdateExpression: 'set #status = :status, #notes = :notes',
      ExpressionAttributeNames: {
        '#status': 'status',
        '#notes': 'resolutionNotes',
      },
      ExpressionAttributeValues: {
        ':status': status,
        ':notes': resolutionNotes || 'N/A',
      },
      ReturnValues: 'ALL_NEW'
    };

    const result = await ddb.update(params).promise();

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        message: 'Concern updated successfully',
        updatedConcern: result.Attributes,
      }),
    };
  } catch (error) {
    console.error('❌ Error updating concern:', error);

    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to update concern' }),
    };
  }
};
