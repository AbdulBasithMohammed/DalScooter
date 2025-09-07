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
  Tooltip,
  InputGroup,
  InputLeftElement,
  Grid,
  SimpleGrid,
  Container,
  useColorModeValue,
  Avatar,
  Icon,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText
} from '@chakra-ui/react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FaArrowLeft, 
  FaCheck, 
  FaUser, 
  FaEnvelope, 
  FaClock, 
  FaSearch,
  FaFilter,
  FaExclamationTriangle,
  FaCheckCircle,
  FaHourglassHalf
} from 'react-icons/fa';

function AdminConcerns() {
  const navigate = useNavigate();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();
  const [concerns, setConcerns] = useState([]);
  const [filteredConcerns, setFilteredConcerns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [selectedConcern, setSelectedConcern] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterOperator, setFilterOperator] = useState('all');

  // Form state for resolving concern
  const [resolutionData, setResolutionData] = useState({
    resolutionNotes: '',
    newStatus: 'Resolved'
  });

  const bgGradient = useColorModeValue(
    "linear(to-br, purple.50, blue.50, cyan.50)",
    "linear(to-br, gray.900, purple.900, blue.900)"
  );
  const cardBg = useColorModeValue("white", "gray.800");
  const headerBg = useColorModeValue("rgba(255, 255, 255, 0.8)", "rgba(26, 32, 44, 0.8)");

  useEffect(() => {
    fetchConcerns();
  }, []);

  useEffect(() => {
    filterConcerns();
  }, [concerns, searchTerm, filterStatus, filterOperator]);

  const fetchConcerns = async () => {
    try {
      setLoading(true);
      const response = await fetch('https://8fixzws33k.execute-api.us-east-1.amazonaws.com/concerns');
      
      if (response.ok) {
        const data = await response.json();
        
        // Handle the API response structure
        if (data.success && data.concerns) {
          // Transform the data to handle timestamp properly
          const transformedConcerns = data.concerns.map(concern => ({
            ...concern,
            timestamp: new Date(concern.timestamp).getTime() // Convert to timestamp for formatting
          }));
          setConcerns(transformedConcerns);
        } else {
          throw new Error('Invalid API response format');
        }
      } else {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error('Error fetching concerns:', error);
      toast({
        title: 'Error',
        description: 'Failed to load concerns. Please try again later.',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      // Set empty array on error
      setConcerns([]);
    } finally {
      setLoading(false);
    }
  };

  const filterConcerns = () => {
    let filtered = concerns.filter(concern => {
      const matchesSearch = 
        concern.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        concern.bookingRef?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        concern.userId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        concern.assignedOperatorName?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = filterStatus === 'all' || concern.status === filterStatus;
      const matchesOperator = filterOperator === 'all' || concern.assignedUser === filterOperator;
      
      return matchesSearch && matchesStatus && matchesOperator;
    });
    
    // Sort concerns by timestamp in descending order (most recent first)
    filtered.sort((a, b) => b.timestamp - a.timestamp);
    
    setFilteredConcerns(filtered);
  };

  const handleResolveConcern = async () => {
    if (!selectedConcern) return;

    setUpdating(true);
    try {
      const updateData = {
        id: selectedConcern.id,
        status: resolutionData.newStatus,
        resolutionNotes: resolutionData.resolutionNotes,
        resolvedAt: new Date().toISOString()
      };

      // Use your actual update API endpoint
      const response = await fetch(`https://8fixzws33k.execute-api.us-east-1.amazonaws.com/update/${selectedConcern.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData)
      });

      if (response.ok) {
        toast({
          title: 'Success',
          description: 'Concern updated successfully!',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
        
        // Update local state
        setConcerns(prev => prev.map(concern => 
          concern.id === selectedConcern.id 
            ? { ...concern, status: resolutionData.newStatus, resolutionNotes: resolutionData.resolutionNotes }
            : concern
        ));
        
        // Reset form and close modal
        setResolutionData({ resolutionNotes: '', newStatus: 'Resolved' });
        setSelectedConcern(null);
        onClose();
      } else {
        throw new Error('Failed to update concern');
      }
    } catch (error) {
      console.error('Error updating concern:', error);
      toast({
        title: 'Error',
        description: 'Failed to update concern. Please try again.',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setUpdating(false);
    }
  };

  const openResolutionModal = (concern) => {
    setSelectedConcern(concern);
    setResolutionData({
      resolutionNotes: concern.resolutionNotes || '',
      newStatus: concern.status === 'Resolved' ? 'Resolved' : 'Resolved'
    });
    onOpen();
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'red';
      case 'In Progress': return 'yellow';
      case 'Resolved': return 'green';
      default: return 'gray';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Pending': return FaExclamationTriangle;
      case 'In Progress': return FaHourglassHalf;
      case 'Resolved': return FaCheckCircle;
      default: return FaClock;
    }
  };

  const stats = {
    total: concerns.length,
    pending: concerns.filter(c => c.status === 'Pending').length,
    inProgress: concerns.filter(c => c.status === 'In Progress').length,
    resolved: concerns.filter(c => c.status === 'Resolved').length
  };

  const uniqueOperators = [...new Set(concerns.map(c => c.assignedUser))];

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
                colorScheme="blue"
                onClick={() => navigate('/admindashboard')}
                size="md"
              >
                Back to Dashboard
              </Button>
              <Divider orientation="vertical" h="6" />
              <VStack align="start" spacing={0}>
                <Heading size="lg" bgGradient="linear(to-r, purple.600, blue.600)" bgClip="text">
                  Concerns Management
                </Heading>
                <Text fontSize="sm" color="gray.600">
                  Manage and resolve customer concerns
                </Text>
              </VStack>
            </HStack>
          </Flex>
        </Container>
      </Box>

      <Container maxW="8xl" py={8}>
        {/* Stats Cards */}
        <SimpleGrid columns={{ base: 2, md: 4 }} spacing={6} mb={8}>
          <Card bg={cardBg} boxShadow="xl" borderRadius="2xl">
            <CardBody>
              <Stat>
                <StatLabel color="gray.500">Total Concerns</StatLabel>
                <StatNumber fontSize="3xl" color="purple.600">{stats.total}</StatNumber>
                <StatHelpText>All time</StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={cardBg} boxShadow="xl" borderRadius="2xl">
            <CardBody>
              <Stat>
                <StatLabel color="gray.500">Pending</StatLabel>
                <StatNumber fontSize="3xl" color="red.500">{stats.pending}</StatNumber>
                <StatHelpText>Needs attention</StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={cardBg} boxShadow="xl" borderRadius="2xl">
            <CardBody>
              <Stat>
                <StatLabel color="gray.500">In Progress</StatLabel>
                <StatNumber fontSize="3xl" color="yellow.500">{stats.inProgress}</StatNumber>
                <StatHelpText>Being handled</StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={cardBg} boxShadow="xl" borderRadius="2xl">
            <CardBody>
              <Stat>
                <StatLabel color="gray.500">Resolved</StatLabel>
                <StatNumber fontSize="3xl" color="green.500">{stats.resolved}</StatNumber>
                <StatHelpText>Completed</StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </SimpleGrid>

        {/* Filters */}
        <Card bg={cardBg} boxShadow="xl" borderRadius="2xl" mb={8}>
          <CardBody>
            <Grid templateColumns={{ base: "1fr", md: "2fr 1fr 1fr" }} gap={4}>
              <InputGroup>
                <InputLeftElement pointerEvents="none">
                  <Icon as={FaSearch} color="gray.400" />
                </InputLeftElement>
                <Input
                  placeholder="Search concerns..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  borderRadius="xl"
                  border="2px"
                  borderColor="gray.100"
                  _focus={{ borderColor: "purple.400", boxShadow: "0 0 0 1px purple.400" }}
                />
              </InputGroup>
              
              <Select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                borderRadius="xl"
                border="2px"
                borderColor="gray.100"
                _focus={{ borderColor: "purple.400" }}
              >
                <option value="all">All Status</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </Select>

              <Select
                value={filterOperator}
                onChange={(e) => setFilterOperator(e.target.value)}
                borderRadius="xl"
                border="2px"
                borderColor="gray.100"
                _focus={{ borderColor: "purple.400" }}
              >
                <option value="all">All Operators</option>
                {uniqueOperators.map(operatorId => {
                  const operator = concerns.find(c => c.assignedUser === operatorId);
                  return (
                    <option key={operatorId} value={operatorId}>
                      {operator?.assignedOperatorName || operatorId}
                    </option>
                  );
                })}
              </Select>
            </Grid>
          </CardBody>
        </Card>

        {loading ? (
          <Flex justify="center" align="center" minH="200px">
            <Spinner size="xl" color="purple.500" />
          </Flex>
        ) : (
          <VStack spacing={6} align="stretch">
            {filteredConcerns.length === 0 ? (
              <Card bg={cardBg} boxShadow="xl" borderRadius="2xl">
                <CardBody py={16} textAlign="center">
                  <Icon as={FaCheckCircle} boxSize={12} color="gray.300" mb={4} />
                  <Heading size="md" color="gray.500" mb={2}>No concerns found</Heading>
                  <Text color="gray.400">
                    {searchTerm || filterStatus !== 'all' || filterOperator !== 'all' 
                      ? 'Try adjusting your search or filters' 
                      : 'No concerns have been reported yet'}
                  </Text>
                </CardBody>
              </Card>
            ) : (
              filteredConcerns.map((concern) => (
                <Card 
                  key={concern.id} 
                  bg={cardBg} 
                  boxShadow="xl" 
                  borderRadius="2xl" 
                  border="1px" 
                  borderColor="gray.100"
                  transition="all 0.3s"
                  _hover={{
                    transform: "translateY(-2px)",
                    boxShadow: "2xl"
                  }}
                >
                  <CardHeader pb={2}>
                    <Flex justify="space-between" align="start" wrap="wrap" gap={4}>
                      <Box flex="1" minW="300px">
                        <HStack spacing={3} mb={3}>
                          <Badge 
                            colorScheme={getStatusColor(concern.status)} 
                            fontSize="sm" 
                            px={3} 
                            py={1}
                            borderRadius="full"
                          >
                            <Icon as={getStatusIcon(concern.status)} mr={1} />
                            {concern.status}
                          </Badge>
                          <Badge variant="outline" colorScheme="blue">
                            {concern.bookingRef}
                          </Badge>
                        </HStack>
                        
                        <Text fontSize="lg" fontWeight="semibold" color="gray.800" mb={2}>
                          Concern from {concern.userId}
                        </Text>
                        
                        <HStack spacing={4} fontSize="sm" color="gray.600">
                          <HStack>
                            <Icon as={FaUser} />
                            <Text>{concern.assignedOperatorName}</Text>
                          </HStack>
                          <HStack>
                            <Icon as={FaEnvelope} />
                            <Text>{concern.assignedOperatorEmail}</Text>
                          </HStack>
                          <HStack>
                            <Icon as={FaClock} />
                            <Text>{formatDate(concern.timestamp)}</Text>
                          </HStack>
                        </HStack>
                      </Box>
                      
                      <Button
                        colorScheme="purple"
                        variant={concern.status === 'Resolved' ? 'outline' : 'solid'}
                        leftIcon={<FaCheck />}
                        onClick={() => openResolutionModal(concern)}
                        size="md"
                        borderRadius="xl"
                        _hover={{
                          transform: "translateY(-1px)",
                          boxShadow: "md"
                        }}
                        transition="all 0.2s"
                      >
                        {concern.status === 'Resolved' ? 'View Resolution' : 'Resolve'}
                      </Button>
                    </Flex>
                  </CardHeader>
                  
                  <CardBody pt={0}>
                    <Box bg="gray.50" p={4} borderRadius="xl" mb={4}>
                      <Text fontWeight="medium" color="gray.700" mb={2}>
                        Customer Message:
                      </Text>
                      <Text color="gray.600" lineHeight="tall">
                        {concern.message}
                      </Text>
                    </Box>
                    
                    {concern.resolutionNotes && (
                      <Box bg="green.50" p={4} borderRadius="xl">
                        <Text fontWeight="medium" color="green.700" mb={2}>
                          Resolution Notes:
                        </Text>
                        <Text color="green.600" lineHeight="tall">
                          {concern.resolutionNotes}
                        </Text>
                      </Box>
                    )}
                  </CardBody>
                </Card>
              ))
            )}
          </VStack>
        )}
      </Container>

      {/* Resolution Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="lg">
        <ModalOverlay backdropFilter="blur(10px)" />
        <ModalContent borderRadius="2xl">
          <ModalHeader bg="purple.50" borderTopRadius="2xl">
            <HStack>
              <Icon as={FaCheck} color="purple.600" />
              <Text>
                {selectedConcern?.status === 'Resolved' ? 'View Resolution' : 'Resolve Concern'}
              </Text>
            </HStack>
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody py={6}>
            {selectedConcern && (
              <VStack spacing={4} align="stretch">
                <Box bg="gray.50" p={4} borderRadius="xl">
                  <Text fontWeight="semibold" mb={2}>Concern Details:</Text>
                  <VStack align="start" spacing={2} fontSize="sm">
                    <Text><strong>Booking:</strong> {selectedConcern.bookingRef}</Text>
                    <Text><strong>Customer:</strong> {selectedConcern.userId}</Text>
                    <Text><strong>Assigned to:</strong> {selectedConcern.assignedOperatorName}</Text>
                    <Text><strong>Current Status:</strong> 
                      <Badge ml={2} colorScheme={getStatusColor(selectedConcern.status)}>
                        {selectedConcern.status}
                      </Badge>
                    </Text>
                  </VStack>
                  <Divider my={3} />
                  <Text fontWeight="medium" mb={2}>Message:</Text>
                  <Text fontSize="sm" color="gray.600">{selectedConcern.message}</Text>
                </Box>

                <FormControl>
                  <FormLabel>Update Status</FormLabel>
                  <Select
                    value={resolutionData.newStatus}
                    onChange={(e) => setResolutionData({ ...resolutionData, newStatus: e.target.value })}
                    borderRadius="xl"
                    disabled={selectedConcern.status === 'Resolved'}
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </Select>
                </FormControl>

                <FormControl>
                  <FormLabel>Resolution Notes</FormLabel>
                  <Textarea
                    placeholder="Add notes about how this concern was resolved..."
                    value={resolutionData.resolutionNotes}
                    onChange={(e) => setResolutionData({ ...resolutionData, resolutionNotes: e.target.value })}
                    rows={4}
                    borderRadius="xl"
                    readOnly={selectedConcern.status === 'Resolved'}
                  />
                </FormControl>
              </VStack>
            )}
          </ModalBody>

          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose}>
              {selectedConcern?.status === 'Resolved' ? 'Close' : 'Cancel'}
            </Button>
            {selectedConcern?.status !== 'Resolved' && (
              <Button
                colorScheme="purple"
                onClick={handleResolveConcern}
                isLoading={updating}
                loadingText="Updating"
                leftIcon={<FaCheck />}
              >
                Update Concern
              </Button>
            )}
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
}

export default AdminConcerns;