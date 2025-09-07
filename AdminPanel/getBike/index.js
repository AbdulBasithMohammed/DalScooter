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
    const result = await dynamoDb.get(params).promise();
    if (!result.Item) {
      return {
        statusCode: 404,
        body: JSON.stringify({ message: "Bike not found" }),
      };
    }
    return {
      statusCode: 200,
      body: JSON.stringify(result.Item),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
};
