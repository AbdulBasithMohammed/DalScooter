import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  VStack,
  Heading,
  Text,
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import {
  CognitoUserPool,
  CognitoUser,
} from 'amazon-cognito-identity-js';
import { poolData } from '../aws-cognito-config';
import { jwtDecode } from 'jwt-decode';
import { getCognitoUser } from '../utils/cognitoUserHolder';

const userPool = new CognitoUserPool(poolData);

function ForceResetPassword() {
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');

  const email = localStorage.getItem('challengeUserEmail');
  const userAttributes = JSON.parse(localStorage.getItem('challengeAttributes'));

  useEffect(() => {
    if (!email || !userAttributes) {
      navigate('/login');
    }
  }, [email, userAttributes, navigate]);

  const handleSubmit = () => {
    // const cognitoUser = new CognitoUser({
    //   Username: email,
    //   Pool: userPool,
    // });
const cognitoUser = getCognitoUser();
 navigate('/mfa?email=' + email);
    cognitoUser.completeNewPasswordChallenge(newPassword, {
  address: 'N/A',
  birthdate: '2000-01-01',
  name: 'Franchise User'
}, {
      onSuccess: (result) => {
        const idToken = result.getIdToken().getJwtToken();
        localStorage.setItem('idToken', idToken);
        localStorage.removeItem('challengeUserEmail');
        localStorage.removeItem('challengeAttributes');

        const decoded = jwtDecode(idToken);
        console.log('User groups:', decoded['cognito:groups']);
        localStorage.setItem("isSignUp", '1');
        navigate('/mfa?email=' + email);
      },
      onFailure: (err) => {
        console.error('Password reset failed:', err);
        setMessage(err.message || 'Failed to reset password');
      },
    });
  };

  return (
    <Box p={8} maxW="400px" mx="auto" borderWidth={1} borderRadius={8} boxShadow="lg">
      <VStack spacing={4} align="flex-start" w="full">
        <Heading size="lg">Set New Password</Heading>
        <FormControl isRequired>
          <FormLabel>New Password</FormLabel>
          <Input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </FormControl>
        <Button onClick={handleSubmit} w="100%" colorScheme="teal">
          Submit
        </Button>
        {message && <Text color="red.500">{message}</Text>}
      </VStack>
    </Box>
  );
}

export default ForceResetPassword;
