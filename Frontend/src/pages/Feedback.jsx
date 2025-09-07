import { 
  Box, 
  Heading, 
  Text, 
  Button, 
  VStack, 
  HStack, 
  useToast, 
  Modal, 
  ModalOverlay, 
  ModalContent, 
  ModalHeader, 
  ModalFooter, 
  ModalBody, 
  ModalCloseButton, 
  useDisclosure, 
  FormControl, 
  FormLabel, 
  Input, 
  Textarea, 
  Select, 
  Badge, 
  Card, 
  CardBody, 
  CardHeader, 
  Flex, 
  Spinner,
  Divider,
  IconButton,
  Tooltip
} from '@chakra-ui/react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaPlus, FaStar, FaArrowLeft } from 'react-icons/fa';

function Feedback() {
  const navigate = useNavigate();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [userRoles, setUserRoles] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    rating: 5,
    feedback: ''
  });

  useEffect(() => {
    checkUserAuthentication();
    fetchFeedbacks();
  }, []);

  const checkUserAuthentication = () => {
    const email = localStorage.getItem('userEmail');
    const roles = JSON.parse(localStorage.getItem('userRoles') || '[]');
    const isGuest = roles.includes('guest');
    
    setUserEmail(email);
    setUserRoles(roles);
    setIsAuthenticated(email && !isGuest);
  };

  const fetchFeedbacks = async () => {
    try {
      setLoading(true);
      // Use the actual API Gateway endpoint for fetching feedback
      const response = await fetch('https://whwww7d8rb.execute-api.us-east-1.amazonaws.com/feedbackTableReturn');
      
      if (response.ok) {
        const data = await response.json();
        
        // Parse the body if it's a string (API Gateway response format)
        let feedbacksData;
        if (typeof data.body === 'string') {
          feedbacksData = JSON.parse(data.body);
        } else {
          feedbacksData = data;
        }
        
        // Transform the API response to match our frontend format
        const transformedFeedbacks = feedbacksData.map((feedback, index) => ({
          id: feedback.feedback_id || `feedback_${index}`,
          title: feedback.feedback_title || 'Feedback',
          rating: feedback.rating || 3,
          feedback: feedback.feedback_text || '',
          userEmail: feedback.user_id || 'Anonymous',
          createdAt: new Date(feedback.timestamp * 1000).toISOString(),
          sentiment: feedback.sentiment || 'NEUTRAL'
        }));
        
        // Sort by most recent first
        const sortedFeedbacks = transformedFeedbacks.sort((a, b) => 
          new Date(b.createdAt) - new Date(a.createdAt)
        );
        
        setFeedbacks(sortedFeedbacks);
      } else {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error('Error fetching feedbacks:', error);
      toast({
        title: 'Error',
        description: 'Failed to load feedback. Please try again later.',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      // Fallback to empty array instead of mock data
      setFeedbacks([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitFeedback = async () => {
    if (!formData.title.trim() || !formData.feedback.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setSubmitting(true);
    try {
      const feedbackData = {
        user_id: userEmail,
        rating: formData.rating,
        feedback_title: formData.title,
        feedback_text: formData.feedback
      };

      // Use the actual API Gateway endpoint for submitting feedback
      const response = await fetch('https://h300958yqe.execute-api.us-east-1.amazonaws.com/feedbackUpload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(feedbackData)
      });

      if (response.ok) {
        const result = await response.json();
        toast({
          title: 'Success',
          description: 'Feedback submitted successfully!',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
        
        // Refresh the feedback list to show the new feedback
        fetchFeedbacks();
        
        // Reset form and close modal
        setFormData({ title: '', rating: 5, feedback: '' });
        onClose();
      } else {
        throw new Error('Failed to submit feedback');
      }
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast({
        title: 'Error',
        description: 'Failed to submit feedback. Please try again.',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = (rating) => {
    return Array(5).fill('').map((_, index) => (
      <FaStar
        key={index}
        color={index < rating ? '#ECC94B' : '#E2E8F0'}
        size={16}
      />
    ));
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getRatingColor = (rating) => {
    if (rating >= 4) return 'green';
    if (rating >= 3) return 'yellow';
    return 'red';
  };

  return (
    <Box maxW="1200px" mx="auto" p={6}>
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

      <Flex justify="space-between" align="center" mb={8}>
        <Heading size="xl" color="blue.600">
          Feedback & Reviews
        </Heading>
        {isAuthenticated && (
          <Tooltip label="Add new feedback">
            <IconButton
              colorScheme="blue"
              aria-label="Add feedback"
              icon={<FaPlus />}
              onClick={onOpen}
              size="lg"
            />
          </Tooltip>
        )}
      </Flex>

      {!isAuthenticated && (
        <Box bg="blue.50" p={4} borderRadius="md" mb={6}>
          <Text color="blue.700" fontWeight="medium">
            💡 Sign in to share your feedback and help us improve our service!
          </Text>
        </Box>
      )}

      {loading ? (
        <Flex justify="center" align="center" minH="200px">
          <Spinner size="xl" color="blue.500" />
        </Flex>
      ) : (
        <VStack spacing={6} align="stretch">
          {feedbacks.length === 0 ? (
            <Box textAlign="center" py={12}>
              <Text fontSize="lg" color="gray.500">
                No feedback available yet. Be the first to share your experience!
              </Text>
            </Box>
          ) : (
            feedbacks.map((feedback) => (
              <Card key={feedback.id} shadow="md" border="1px" borderColor="gray.200">
                <CardHeader pb={2}>
                  <Flex justify="space-between" align="start">
                    <Box flex="1">
                      <Heading size="md" mb={2}>
                        {feedback.title}
                      </Heading>
                      <HStack spacing={2} mb={2}>
                        {renderStars(feedback.rating)}
                        <Badge colorScheme={getRatingColor(feedback.rating)}>
                          {feedback.rating}/5
                        </Badge>
                        {feedback.sentiment && (
                          <Badge 
                            colorScheme={
                              feedback.sentiment === 'POSITIVE' ? 'green' : 
                              feedback.sentiment === 'NEGATIVE' ? 'red' : 'yellow'
                            }
                          >
                            {feedback.sentiment}
                          </Badge>
                        )}
                      </HStack>
                    </Box>
                    <Text fontSize="sm" color="gray.500">
                      {formatDate(feedback.createdAt)}
                    </Text>
                  </Flex>
                </CardHeader>
                <CardBody pt={0}>
                  <Text color="gray.700" lineHeight="tall">
                    {feedback.feedback}
                  </Text>
                  <Divider my={3} />
                  <Text fontSize="sm" color="gray.500">
                    By: {feedback.userEmail}
                  </Text>
                </CardBody>
              </Card>
            ))
          )}
        </VStack>
      )}

      {/* Add Feedback Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Share Your Feedback</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4}>
              <FormControl isRequired>
                <FormLabel>Title</FormLabel>
                <Input
                  placeholder="Brief title for your feedback"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Rating</FormLabel>
                <Select
                  value={formData.rating}
                  onChange={(e) => setFormData({ ...formData, rating: parseInt(e.target.value) })}
                >
                  <option value={5}>5 - Excellent</option>
                  <option value={4}>4 - Very Good</option>
                  <option value={3}>3 - Good</option>
                  <option value={2}>2 - Fair</option>
                  <option value={1}>1 - Poor</option>
                </Select>
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Your Feedback</FormLabel>
                <Textarea
                  placeholder="Share your experience with our bike sharing service..."
                  value={formData.feedback}
                  onChange={(e) => setFormData({ ...formData, feedback: e.target.value })}
                  rows={4}
                />
              </FormControl>

              <Box w="full" p={3} bg="gray.50" borderRadius="md">
                <Text fontSize="sm" fontWeight="medium" mb={2}>
                  Preview:
                </Text>
                <HStack mb={2}>
                  {renderStars(formData.rating)}
                  <Badge colorScheme={getRatingColor(formData.rating)}>
                    {formData.rating}/5
                  </Badge>
                </HStack>
                <Text fontSize="sm" color="gray.600">
                  {formData.title && <strong>{formData.title}</strong>}
                  {formData.feedback && (
                    <>
                      <br />
                      {formData.feedback}
                    </>
                  )}
                </Text>
              </Box>
            </VStack>
          </ModalBody>

          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose}>
              Cancel
            </Button>
            <Button
              colorScheme="blue"
              onClick={handleSubmitFeedback}
              isLoading={submitting}
              loadingText="Submitting"
            >
              Submit Feedback
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
}

export default Feedback; 