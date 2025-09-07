const AWS = require('aws-sdk');

const cognito = new AWS.CognitoIdentityServiceProvider();
const ddb = new AWS.DynamoDB.DocumentClient();

const USER_POOL_ID = 'us-east-1_tBbDIfO11'; 
const GROUP_NAME = 'franchise-operators';
const TABLE_NAME = 'Concerns';

exports.handler = async (event) => {
  for (const record of event.Records) {
    try {
      const { bookingRef, message } = JSON.parse(record.body);

      // 1. Get random user from Cognito group
      const franchiseUsers = await cognito.listUsersInGroup({
        UserPoolId: USER_POOL_ID,
        GroupName: GROUP_NAME
      }).promise();

      if (!franchiseUsers.Users || franchiseUsers.Users.length === 0) {
        console.error(' No users found in group:', GROUP_NAME);
        continue;
      }

      const randomUser = franchiseUsers.Users[Math.floor(Math.random() * franchiseUsers.Users.length)];
      const assignedUser = randomUser.Username;

      // 2. Save to DynamoDB
      const timestamp = new Date().toISOString();
      const id = `${bookingRef}-${Date.now()}`;

      await ddb.put({
        TableName: TABLE_NAME,
        Item: {
          id,
          bookingRef,
          message,
          assignedUser,
          status: 'Pending',
          timestamp
        }
      }).promise();

      console.log(` Concern stored for ${bookingRef} assigned to ${assignedUser}`);

    } catch (error) {
      console.error(' Error processing record:', error);
    }
  }
};
