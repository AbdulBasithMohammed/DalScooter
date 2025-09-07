// src/utils/cognitoUserHolder.js
let cognitoUserInstance = null;

export const setCognitoUser = (user) => {
  cognitoUserInstance = user;
};

export const getCognitoUser = () => {
  return cognitoUserInstance;
};
