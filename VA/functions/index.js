const { Firestore } = require('@google-cloud/firestore');
const firestore = new Firestore({ projectId: "dal-scooter-chatbot" });
const axios = require('axios');


exports.dialogflowWebhook = async (req, res) => {
  const intent = req.body.queryResult.intent.displayName;
  const params = req.body.queryResult.parameters;

  if (intent === 'report_issue') {
    const issue = params['issue_description'];
    const bookingCode = params['booking_id'];

    if (!issue) {
      return res.json({ fulfillmentText: 'Please describe the issue you are facing.' });
    }
    if (!bookingCode) {
      return res.json({ fulfillmentText: 'Please provide your booking code.' });
    }

    // Check if booking exists
    const bookingDoc = await firestore.collection('bookings').doc(bookingCode).get();

    if (!bookingDoc.exists) {
      return res.json({
        fulfillmentMessages: [
          {
            text: {
              text: [`No booking found for code ${bookingCode}.`],
            },
          },
          {
            payload: {
              richContent: [
                [
                  {
                    type: 'chips',
                    options: [
                      { text: 'Report an Issue' },
                      { text: 'Get Bike Access Code' },
                      { text: 'How to register?' },
                    ],
                  },
                ],
              ],
            },
          },
        ],
      });
    }
    const response = await axios.post('https://3k5txs3mri.execute-api.us-east-1.amazonaws.com/prod/getUserId', {
      "bookingId": bookingCode
    });
    const userId = response.data.userId;
    
    await firestore.collection('issues').add({
      issue,
      bookingCode,
      timestamp: Date.now(),
    });

    await axios.post('https://ea6xhvbzw2.execute-api.us-east-1.amazonaws.com/publish', {
      bookingRef: bookingCode,
      message: issue,
      userId: userId
    });

    return res.json({
      fulfillmentMessages: [
        {
          text: {
            text: [`Thank you! Your issue and booking code have been recorded.`],
          },
        },
        {
          payload: {
            richContent: [
              [
                {
                  type: 'chips',
                  options: [
                    { text: 'Report an Issue' },
                    { text: 'Get Bike Access Code' },
                    { text: 'How to register?' },
                  ],
                },
              ],
            ],
          },
        },
      ],
    });
  }



  if (intent === 'bike_code_lookup') {
    const bookingCode = params['booking_code'];
    if (!bookingCode) {
      return res.json({
        fulfillmentText: 'Please provide a valid booking ID.',
      });
    }

    const doc = await firestore.collection('bookings').doc(bookingCode).get();

    if (!doc.exists) {
      return res.json({ fulfillmentText: `No booking found for code ${bookingCode}.` });
    }

    const data = doc.data();
    return res.json({
      fulfillmentMessages: [
        {
          text: {
            text: [
              `Your access code is ${data.accessCode} and duration is ${data.duration} minutes.`,
            ],
          },
        },
        {
          payload: {
            richContent: [
              [
                {
                  type: 'chips',
                  options: [
                    { text: 'Report an Issue' },
                    { text: 'Get Bike Access Code' },
                    { text: 'How to register?' },
                  ],
                },
              ],
            ],
          },
        },
      ],
    });
  }

  return res.json({ fulfillmentText: 'Sorry, I couldn’t understand your request.' });
};
