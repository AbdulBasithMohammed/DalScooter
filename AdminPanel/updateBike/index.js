const AWS = require("aws-sdk");
const dynamoDb = new AWS.DynamoDB.DocumentClient();
const TABLE_NAME = process.env.BIKE_TABLE || "BikesTable";

exports.handler = async (event) => {
  const bikeId = event.pathParameters?.id;
  const body = JSON.parse(event.body || "{}");

  if (!bikeId || !body.type || !body.accessCode || !body.hourlyRate) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: "Missing required fields" }),
    };
  }

  const params = {
    TableName: TABLE_NAME,
    Key: { bikeId },
    UpdateExpression: `
      set #type = :type,
          bikeName = :bikeName,
          latitude = :latitude,
          longitude = :longitude,
          accessCode = :accessCode,
          features = :features,
          hourlyRate = :rate,
          discountCode = :discount,
          #status = :status
    `,
    ExpressionAttributeNames: {
      "#type": "type",
      "#status": "status",
    },
    ExpressionAttributeValues: {
      ":type": body.type,
      ":bikeName": body.bikeName,
      ":latitude": body.latitude,
      ":longitude": body.longitude,
      ":accessCode": body.accessCode,
      ":features": body.features || [],
      ":rate": body.hourlyRate,
      ":discount": body.discountCode || null,
      ":status": body.status || "available",
    },
    ReturnValues: "UPDATED_NEW",
  };

  try {
    const result = await dynamoDb.update(params).promise();
    return {
      statusCode: 200,
      body: JSON.stringify({
        message: "Bike updated",
        updatedAttributes: result.Attributes,
      }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
};
