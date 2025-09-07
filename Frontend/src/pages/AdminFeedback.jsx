import { 
  Box, 
  Heading, 
  Text, 
  Button, 
  VStack, 
  HStack, 
  useToast, 
  Badge, 
  Card, 
  CardBody, 
  CardHeader, 
  Flex, 
  Spinner,
  Divider,
  Container,
  useColorModeValue,
  SimpleGrid
} from '@chakra-ui/react';
import { useState, useEffect } from 'react';
import { FaStar, FaArrowLeft } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

function AdminFeedback() {
  const navigate = useNavigate();
  const toast = useToast();
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);

  const bgGradient = useColorModeValue(
    "linear(to-br, purple.50, blue.50, cyan.50)",
    "linear(to-br, gray.900, purple.900, blue.900)"
  );

  const headerBg = useColorModeValue("white", "gray.800");

  useEffect(() => {
    fetchFeedbacks();
  }, []);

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
        
        setFeedbacks(transformedFeedbacks);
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

  const getAverageRating = () => {
    if (feedbacks.length === 0) return 0;
    const total = feedbacks.reduce((sum, feedback) => sum + feedback.rating, 0);
    return (total / feedbacks.length).toFixed(1);
  };

  const getRatingDistribution = () => {
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    feedbacks.forEach(feedback => {
      distribution[feedback.rating]++;
    });
    return distribution;
  };

  const getSentimentDistribution = () => {
    const distribution = { POSITIVE: 0, NEGATIVE: 0, NEUTRAL: 0 };
    feedbacks.forEach(feedback => {
      if (feedback.sentiment) {
        distribution[feedback.sentiment]++;
      }
    });
    return distribution;
  };

  const ratingDistribution = getRatingDistribution();
  const sentimentDistribution = getSentimentDistribution();

  return (
    <Box minH="100vh" bgGradient={bgGradient}>
      {/* Header */}
      <Box
        position="sticky"
        top={0}
        zIndex={10}
        bg={headerBg}
        backdropFilter="blur(10px)"
        borderBottom="1px"
        borderColor="gray.200"
        py={4}
      >
        <Container maxW="8xl">
          <Flex justify="space-between" align="center">
            <HStack>
              <Button
                leftIcon={<FaArrowLeft />}
                variant="ghost"
                onClick={() => navigate('/admindashboard')}
                size="lg"
              >
                Back to Dashboard
              </Button>
            </HStack>
            <VStack align="center" spacing={0}>
              <Heading size="lg" bgGradient="linear(to-r, purple.600, blue.600)" bgClip="text">
                Customer Feedback & Reviews
              </Heading>
              
            </VStack>
            <Box w="100px" /> {/* Spacer for centering */}
          </Flex>
        </Container>
      </Box>

      <Container maxW="8xl" py={8}>
        {/* Statistics Section */}
        <Box mb={8}>
          <SimpleGrid columns={{ base: 1, md: 5 }} spacing={6}>
            <Card>
              <CardBody>
                <VStack>
                  <Text fontSize="2xl" fontWeight="bold" color="blue.600">
                    {feedbacks.length}
                  </Text>
                  <Text fontSize="sm" color="gray.600">Total Reviews</Text>
                </VStack>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <VStack>
                  <Text fontSize="2xl" fontWeight="bold" color="green.600">
                    {getAverageRating()}
                  </Text>
                  <Text fontSize="sm" color="gray.600">Average Rating</Text>
                </VStack>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <VStack>
                  <Text fontSize="2xl" fontWeight="bold" color="green.500">
                    {sentimentDistribution.POSITIVE}
                  </Text>
                  <Text fontSize="sm" color="gray.600">Positive Reviews</Text>
                </VStack>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <VStack>
                  <Text fontSize="2xl" fontWeight="bold" color="yellow.500">
                    {sentimentDistribution.NEUTRAL}
                  </Text>
                  <Text fontSize="sm" color="gray.600">Neutral Reviews</Text>
                </VStack>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <VStack>
                  <Text fontSize="2xl" fontWeight="bold" color="red.500">
                    {sentimentDistribution.NEGATIVE}
                  </Text>
                  <Text fontSize="sm" color="gray.600">Negative Reviews</Text>
                </VStack>
              </CardBody>
            </Card>
          </SimpleGrid>
        </Box>

        {/* Rating Distribution */}
        <Box mb={8}>
          <Card>
            <CardHeader>
              <Heading size="md">Rating Distribution</Heading>
            </CardHeader>
            <CardBody>
              <VStack spacing={3}>
                {[5, 4, 3, 2, 1].map(rating => (
                  <Flex key={rating} w="full" align="center" justify="space-between">
                    <HStack spacing={2}>
                      <Text fontWeight="medium">{rating}★</Text>
                      <HStack spacing={1}>
                        {renderStars(rating)}
                      </HStack>
                    </HStack>
                    <HStack spacing={4}>
                      <Text fontSize="sm" color="gray.600">
                        {ratingDistribution[rating]} reviews
                      </Text>
                      <Text fontSize="sm" color="gray.600">
                        ({((ratingDistribution[rating] / feedbacks.length) * 100).toFixed(1)}%)
                      </Text>
                    </HStack>
                  </Flex>
                ))}
              </VStack>
            </CardBody>
          </Card>
        </Box>



        {/* Feedback List */}
        {loading ? (
          <Flex justify="center" align="center" minH="200px">
            <Spinner size="xl" color="blue.500" />
          </Flex>
        ) : (
          <VStack spacing={6} align="stretch">
            {feedbacks.length === 0 ? (
              <Box textAlign="center" py={12}>
                <Text fontSize="lg" color="gray.500">
                  No feedback available yet.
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
      </Container>
    </Box>
  );
}

export default AdminFeedback; 