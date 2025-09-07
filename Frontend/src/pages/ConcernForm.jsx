import { useState } from 'react';
import {
  Box,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  Button,
  VStack,
  useToast,
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import axios from 'axios';

const ConcernForm = () => {
  const navigate = useNavigate();
  const [bookingRef, setBookingRef] = useState('');
  const [message, setMessage] = useState('');
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('https://ea6xhvbzw2.execute-api.us-east-1.amazonaws.com/publish', {
        bookingRef,
        message,
      });
      toast({
        title: 'Concern submitted.',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
      setBookingRef('');
      setMessage('');
    } catch (err) {
      toast({
        title: 'Submission failed.',
        description: 'Please try again later.',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  return (
    <Box maxW="md" mx="auto" mt={12} p={6} borderWidth={1} borderRadius="lg" boxShadow="md">
      {/* Back to Home Button */}
      <Button
        leftIcon={<FaArrowLeft />}
        variant="ghost"
        colorScheme="blue"
        onClick={() => navigate('/home')}
        mb={4}
        size="sm"
      >
        Back to Home
      </Button>

      <form onSubmit={handleSubmit}>
        <VStack spacing={4}>
          <FormControl isRequired>
            <FormLabel>Booking Reference</FormLabel>
            <Input
              placeholder="Enter booking reference"
              value={bookingRef}
              onChange={(e) => setBookingRef(e.target.value)}
            />
          </FormControl>

          <FormControl isRequired>
            <FormLabel>Your Concern</FormLabel>
            <Textarea
              placeholder="Describe your concern"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </FormControl>

          <Button type="submit" colorScheme="blue" width="full">
            Submit
          </Button>
        </VStack>
      </form>
    </Box>
  );
};

export default ConcernForm;
