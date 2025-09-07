const AWS = require("aws-sdk");
const { v4: uuidv4 } = require("uuid");

const dynamoDb = new AWS.DynamoDB.DocumentClient();
const TABLE_NAME = process.env.BIKE_TABLE || "BikesTable";

exports.handler = async (event) => {
  const body = JSON.parse(event.body);
  const item = {
    bikeId: uuidv4(),
    bikeName: body.bikeName,
    latitude: body.latitude,
    longitude: body.longitude,
    franchiseId: body.franchiseId,
    type: body.type,
    accessCode: body.accessCode,
    features: body.features || [],
    hourlyRate: body.hourlyRate,
    discountCode: body.discountCode || null,
    status: "available",
  };

  const params = {
    TableName: TABLE_NAME,
    Item: item,
  };

  try {
    await dynamoDb.put(params).promise();
    return {
      statusCode: 201,
      body: JSON.stringify({ message: "Bike added", bikeId: item.bikeId }),
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
