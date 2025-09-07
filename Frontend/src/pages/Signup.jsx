import { useState } from 'react';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Text,
  VStack,
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import {
  CognitoUserPool,
  CognitoUserAttribute,
  CognitoUser,
} from 'amazon-cognito-identity-js';
import { poolData } from '../aws-cognito-config';

const userPool = new CognitoUserPool(poolData);

function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [birthdate, setBirthdate] = useState('');
  const [confirmationCode, setConfirmationCode] = useState('');
  const [step, setStep] = useState('signUp');
  const [message, setMessage] = useState('');
  

  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSignUp();
  };

  const handleSignUp = () => {
    const attributeList = [
      new CognitoUserAttribute({ Name: 'name', Value: name }),
      new CognitoUserAttribute({ Name: 'address', Value: address }),
      new CognitoUserAttribute({ Name: 'birthdate', Value: birthdate }),
      new CognitoUserAttribute({ Name: 'email', Value: email }),
    ];

    userPool.signUp(email, password, attributeList, null, (err, result) => {
      if (err) {
                setMessage(err.message || JSON.stringify(err));
        return;
      }
      alert('Sign-up successful! Check your email for the confirmation code.');
      setStep('confirm');
    });
  };

  const handleConfirm = () => {
    const userData = {
      Username: email,
      Pool: userPool,
    };
    const cognitoUser = new CognitoUser(userData);

    cognitoUser.confirmRegistration(confirmationCode, true, (err, result) => {
      if (err) {
        alert(err.message || JSON.stringify(err));
        return;
      }
      localStorage.setItem("isSignUp", '1');
      alert('Confirmation successful! You can now log in.');
      navigate('/mfa?email=' + email);
    });
  };

  return (
    <Box p={8} maxW="400px" mx="auto" borderWidth={1} borderRadius={8} boxShadow="lg">
      {step === 'signUp' ? (
        <form onSubmit={handleSubmit}>
          <VStack spacing={4}>
            <FormControl isRequired>
              <FormLabel>Name</FormLabel>
              <Input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </FormControl>
            <FormControl isRequired>
              <FormLabel>Address</FormLabel>
              <Input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </FormControl>
            <FormControl isRequired>
              <FormLabel>Birthdate</FormLabel>
              <Input
                type="date"
                value={birthdate}
                onChange={(e) => setBirthdate(e.target.value)}
              />
            </FormControl>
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
              Sign Up
            </Button>
            <Button variant="ghost" onClick={() => navigate('/login')}>
              Already have an account?
            </Button>
            {message && <Text color="red.500">{message}</Text>}
          </VStack>
        </form>
      ) : (
        <VStack spacing={4}>
          <FormControl>
            <FormLabel>Confirmation Code</FormLabel>
            <Input
              type="text"
              value={confirmationCode}
              onChange={(e) => setConfirmationCode(e.target.value)}
            />
          </FormControl>
          <Button colorScheme="green" onClick={handleConfirm} w="100%">
            Confirm Account
          </Button>
        </VStack>
      )}
    </Box>
  );
}

export default Signup;
