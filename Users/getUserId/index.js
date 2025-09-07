const AWS = require("aws-sdk");
const dynamoDb = new AWS.DynamoDB.DocumentClient();
const TABLE_NAME = process.env.BOOKING_TABLE || "BookingsTable";

exports.handler = async (event) => {
  const bookingId = event.pathParameters?.bookingId;
  if (!bookingId) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: "Missing bookingId in path parameters" }),
    };
  }

  const params = {
    TableName: TABLE_NAME,
    Key: { bookingId },
  };

  try {
    const result = await dynamoDb.get(params).promise();
    if (!result.Item) {
      return {
        statusCode: 404,
        body: JSON.stringify({ message: "Booking not found" }),
      };
    }

    const userId = result.Item.userEmail;
    if (!userId) {
      return {
        statusCode: 404,
        body: JSON.stringify({ message: "User ID not found in booking record" }),
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ userId }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
};
