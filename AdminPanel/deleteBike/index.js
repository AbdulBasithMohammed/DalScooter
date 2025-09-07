const AWS = require("aws-sdk");
const dynamoDb = new AWS.DynamoDB.DocumentClient();
const TABLE_NAME = process.env.BIKE_TABLE || "BikesTable";

exports.handler = async (event) => {
  const bikeId = event.pathParameters?.id;

  if (!bikeId) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: "Missing bikeId in path parameters" }),
    };
  }

  const params = {
    TableName: TABLE_NAME,
    Key: { bikeId },
  };

  try {
    await dynamoDb.delete(params).promise();
    return {
      statusCode: 200,
      body: JSON.stringify({ message: `Bike with ID ${bikeId} deleted` }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
};
