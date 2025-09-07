import React, { useEffect, useState } from 'react';
import {
  Box,
  Heading,
  Text,
  Input,
  Stack,
  FormControl,
  FormLabel,
  Button
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';

const MFA = () => {
  const navigate = useNavigate();
  let isLogin;
  const [isVisible, setIsVisible] = useState(false);
  const [color, setColor] = useState('');
  const [data, setData] = useState(null);
  const [text, setText] = useState('');
  const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);


  useEffect(() => {
    const confirmed = localStorage.getItem('isSignUp');
    isLogin = localStorage.getItem('isLogin');
    console.log('isLogin:', isLogin);
    if (!confirmed && !isLogin) {
      // Not confirmed, redirect to signup
      navigate('/login');
    }
    setIsVisible(!!isLogin)

    const fetchCaesarData = async () => {
      try {
        const response = await axios.get(
          "https://v8odh1h8h7.execute-api.us-east-1.amazonaws.com/dev//generate-caeser",
          {
            headers: {
              "Content-Type": "application/json"
            }
          }
        );
        setData(response.data);
        console.log("Caesar data fetched:", response.data);
      } catch (err) {
        console.error("Error fetching data:", err);
        setError(err);
      }
    };
    if (!!isLogin)
      fetchCaesarData();
  }, [navigate]);


  const getUserRolesFromToken = () => {
    const token = localStorage.getItem('idToken');

    if (token) {
      try {
        const decodedToken = jwtDecode(token);
        const roles = decodedToken['cognito:groups'] || [];
        localStorage.setItem('userRoles', JSON.stringify(roles));
        console.log('Decoded Token:', decodedToken);
        return roles;
      } catch (error) {
        console.error('Error decoding token:', error);
        return [];
      }
    } else {
      console.warn('No token found in localStorage');
      return [];
    }
  };

  const onSubmit = async () => {
    setIsLoading(true);
    try {
      const result = await sendColorAnswer();
      console.log('User registration successful:', result);
      // Clear authentication flags
      localStorage.removeItem('isSignUp');
      localStorage.removeItem('isLogin');
      // Store user authentication status
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('userEmail', email);
      // Redirect to home page
      console.log('Redirecting to login page...',result);
      navigate('/login');
    } catch (error) {
      console.error('Registration error:', error);
      alert('Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
    sendColorAnswer()
  }

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const email = queryParams.get('email');


  const sendMFA = async () => {
        setIsLoading(true);

    try {
      const response = await axios.post('https://s2gojxr8a8.execute-api.us-east-1.amazonaws.com/dev/mfa',
        {
          "cipher_text": data?.caeser,
          "shift": data?.shift,
          "user_cipher_text": text,
          "user_table": "dalscooter-users-security",
          "log_table": "dalscooter-mfa-logs",
          "user_id": email,
          "security_question": "What is your favorite color?",
          "user_answer": color
        }
      );

      // Check if authentication was successful
      if (response.data.overall_result === true) {
        console.log('MFA authentication successful!');
        // Clear authentication flags
        localStorage.removeItem('isSignUp');
        localStorage.removeItem('isLogin');
        // Store user authentication status
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('userEmail', email);
        // Redirect to home page ans store the role in localstorage
        const decoded = jwtDecode(localStorage.getItem('idToken'));       
        localStorage.setItem('userRoles', JSON.stringify(decoded['cognito:groups']));
        const userRoles = getUserRolesFromToken();
         console.log('User roles:in method ', userRoles);
        if( userRoles.includes('franchise-operators')) 
        {
          navigate('/admindashboard');
        }
        else{
          navigate('/home');
        }
        
      } else {
        console.log('MFA authentication failed:', response.data);
        alert('Authentication failed. Please try again.');
      }

      return response.data;
    } catch (error) {
      console.error('Error sending color answer:', error);
      setMessage("Answers incorrect or in wrong format");
      throw error;
    }finally {
      setIsLoading(false);
    }
  };

  const sendColorAnswer = async () => {
    try {
      const response = await axios.post('https://rflhrxbs20.execute-api.us-east-1.amazonaws.com/dev/register-user', {
        "userid": email,
        "sq1": "What is your favorite color?",
        "sa1": color
      });
      return response.data;
    } catch (error) {
      console.error('Error sending color answer:', error);
      throw error;
    }
  };


  return (
    <Box maxW="md" mx="auto" p={6} borderWidth={1} borderRadius="xl" shadow="md">
      <Stack spacing={6}>
        <Heading size="md">Multi-Factor Authentication</Heading>

        {/* Security Question */}
        <FormControl isRequired>
          <FormLabel>What is your favorite color?</FormLabel>
          <Input placeholder="Enter your answer" onChange={(e) => setColor(e.target.value)} />
        </FormControl>

        {/* Message and number */}
        {isVisible && <Box>
          <FormControl isRequired>
          <FormLabel>
            Decode the Caesar cipher
          </FormLabel>
          <Text fontSize="md" mt={2}>
            {data ? data?.caeser : 'Loading...'}
          </Text>
          <Text fontSize="md" mb={2}>Key: {data?.shift}</Text>
            <Input placeholder="Decoded text" onChange={(e) => setText(e.target.value)} />
          </FormControl>
        </Box>}
        <Button 
          colorScheme="blue" 
          width="full" 
          onClick={isVisible ? sendMFA : onSubmit}
          isLoading={isLoading}
          loadingText="Verifying..."
        >
          Verify
        </Button>

        {message && <Text color="red.500">{message}</Text>}
      </Stack>
    </Box>
  );
};

export default MFA;
