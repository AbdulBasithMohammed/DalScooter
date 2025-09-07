import React, { useState } from 'react';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  VStack,
  Heading,
  Text,
  Divider,
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import {
  CognitoUserPool,
  CognitoUser,
  AuthenticationDetails,
} from 'amazon-cognito-identity-js';
import { poolData } from '../aws-cognito-config';
import { toast } from 'react-toastify';
import { setCognitoUser } from '../utils/cognitoUserHolder';

const userPool = new CognitoUserPool(poolData);

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const handleGuestLogin = () => {
    localStorage.setItem('isAuthenticated', 'true');
    localStorage.setItem('userRoles', JSON.stringify(['guest']));
    localStorage.setItem('userEmail', 'guest@dalscooter.com');
    navigate('/home');
  };

  const signIn = (e) => {
    e.preventDefault();

    const authDetails = new AuthenticationDetails({
      Username: email,
      Password: password,
    });

    const userData = {
      Username: email,
      Pool: userPool,
    };

    const cognitoUser = new CognitoUser(userData);

    cognitoUser.authenticateUser(authDetails, {
      onSuccess: (result) => {
        localStorage.setItem('isLogin', '1');

        // const accessToken = result.getAccessToken().getJwtToken();
        const idToken = result.getIdToken().getJwtToken();

        localStorage.setItem('idToken', idToken);

  

        setMessage('Login successful!');
        navigate('/mfa?email=' + email);
      },

      onFailure: (err) => {
        console.error('Login error:', err);
        setMessage(err.message || 'Login failed');
      },

      newPasswordRequired: (userAttributes, requiredAttributes) => {
          delete userAttributes.email_verified;
          setCognitoUser(cognitoUser);
          localStorage.setItem('challengeUserEmail', email);
          localStorage.setItem('challengeAttributes', JSON.stringify(userAttributes));


          navigate('/forcereset');
        }
    });
  };

  return (
    <Box p={8} maxW="400px" mx="auto" borderWidth={1} borderRadius={8} boxShadow="lg">
      <VStack spacing={4} align="flex-start" w="full">
        <Heading size="lg">Login</Heading>
        <form onSubmit={signIn} style={{ width: '100%' }}>
          <VStack spacing={4}>
            <FormControl isRequired>
              <FormLabel>Email</FormLabel>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </FormControl>
            <FormControl isRequired>
              <FormLabel>Password</FormLabel>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </FormControl>
            <Button type="submit" w="100%" colorScheme="blue">
              Login
            </Button>
            <Button variant="ghost" onClick={() => navigate('/signup')} w="100%">
              Create Account
            </Button>
            {message && <Text color="red.500">{message}</Text>}
          </VStack>
        </form>
        
        <Divider />
        
        <VStack spacing={4} w="full">
          <Text fontSize="sm" color="gray.600">
            Or continue as guest to browse available bikes
          </Text>
          <Button 
            variant="outline" 
            colorScheme="green" 
            onClick={handleGuestLogin} 
            w="100%"
          >
            Continue as Guest
          </Button>
        </VStack>
      </VStack>
    </Box>
  );
}

export default Login;
