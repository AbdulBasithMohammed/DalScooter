import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Heading,
  Input,
  Select,
  Button,
  Grid,
  VStack,
  HStack,
  Text,
  SimpleGrid,
  Card,
  CardBody,
  Stack,
  useToast,
  Container,
  Flex,
  Badge,
  Icon,
  InputGroup,
  InputLeftElement,
  Divider,
  useColorModeValue,
  Avatar,
  IconButton,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Progress,
  Tooltip,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  useDisclosure,
  AlertDialog,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogOverlay
} from "@chakra-ui/react";
import {
  FiPlus,
  FiEdit3,
  FiTrash2,
  FiTruck,
  FiMapPin,
  FiDollarSign,
  FiZap,
  FiSettings,
  FiSearch,
  FiFilter,
  FiDownload,
  FiActivity,
  FiUsers,
  FiTrendingUp,
  FiCheckCircle,
  FiClock,
  FiAlertTriangle,
  FiRefreshCw
} from "react-icons/fi";

const API_URL = "https://7aad81hdo6.execute-api.us-east-1.amazonaws.com/bikeManagement";

export default function AdminDashboard() {
      const navigate = useNavigate();

  const [bikes, setBikes] = useState([]);
  const [filteredBikes, setFilteredBikes] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [form, setForm] = useState({
    bikeName: "",
    type: "eBike",
    latitude: "",
    longitude: "",
    status: "available",
    features: "",
    hourlyRate: "",
    accessCode: ""
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editingBikeId, setEditingBikeId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [iframeKey, setIframeKey] = useState(0);
  const { isOpen: isFormOpen, onOpen: onFormOpen, onClose: onFormClose } = useDisclosure();
  const { isOpen: isDeleteOpen, onOpen: onDeleteOpen, onClose: onDeleteClose } = useDisclosure();
  const cancelRef = React.useRef();
  const toast = useToast();

  const bgGradient = useColorModeValue(
    "linear(to-br, purple.50, blue.50, cyan.50)",
    "linear(to-br, gray.900, purple.900, blue.900)"
  );
  const cardBg = useColorModeValue("white", "gray.800");
  const headerBg = useColorModeValue("rgba(255, 255, 255, 0.8)", "rgba(26, 32, 44, 0.8)");

  useEffect(() => {
    fetchBikes();
  }, []);

  useEffect(() => {
    filterBikes();
  }, [bikes, searchTerm, filterType, filterStatus]);

  const fetchBikes = async () => {
    try {
      const res = await fetch(API_URL + "/admin/bikes");
      const data = await res.json();
      setBikes(data);
    } catch (error) {
      toast({
        title: "Error fetching bikes",
        description: "Please try again later",
        status: "error",
        duration: 3000,
        isClosable: true
      });
    }
  };
  const handleLogout = () => {
    // Clear any stored authentication data
    localStorage.removeItem('isSignUp');
    localStorage.removeItem('isLogin');
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userEmail');
    // Redirect to login page
    navigate('/login');
  };
  
  const filterBikes = () => {
    let filtered = bikes.filter(bike => {
      const matchesSearch = bike?.bikeName?.toLowerCase()?.includes(searchTerm?.toLowerCase()) ||
                           bike?.type?.toLowerCase()?.includes(searchTerm?.toLowerCase());
      const matchesType = filterType === "all" || bike.type === filterType;
      const matchesStatus = filterStatus === "all" || bike.status === filterStatus;
      return matchesSearch && matchesType && matchesStatus;
    });
    setFilteredBikes(filtered);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setForm({
      bikeName: "",
      type: "eBike",
      latitude: "",
      longitude: "",
      status: "available",
      features: "",
      hourlyRate: "",
      accessCode: ""
    });
    setIsEditing(false);
    setEditingBikeId(null);
    onFormClose();
  };

  const handleAddBike = async () => {
    try {
      await fetch(API_URL + "/admin/bike", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      toast({
        title: "Success! 🎉",
        description: "Bike added successfully",
        status: "success",
        duration: 3000,
        isClosable: true
      });
      resetForm();
      fetchBikes();
    } catch (error) {
      toast({
        title: "Error adding bike",
        description: "Please check your input and try again",
        status: "error",
        duration: 3000,
        isClosable: true
      });
    }
  };

  const handleEditClick = (bike) => {
    setIsEditing(true);
    setEditingBikeId(bike.bikeId);
    setForm({
      bikeName: bike.bikeName || "",
      type: bike.type || "eBike",
      latitude: bike.latitude || "",
      longitude: bike.longitude || "",
      status: bike.status || "available",
      features: Array.isArray(bike.features) 
        ? bike.features.join(", ") 
        : typeof bike.features === 'object' 
        ? Object.keys(bike.features).join(", ") 
        : bike.features,
      hourlyRate: bike.hourlyRate || "",
      accessCode: bike.accessCode || ""
    });
    onFormOpen();
  };

  const handleUpdateBike = async () => {
    try {
      await fetch(`${API_URL + "/admin/bike"}/${editingBikeId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      toast({
        title: "Updated! ✨",
        description: "Bike updated successfully",
        status: "success",
        duration: 3000,
        isClosable: true
      });
      resetForm();
      fetchBikes();
    } catch (error) {
      toast({
        title: "Error updating bike",
        description: "Please try again",
        status: "error",
        duration: 3000,
        isClosable: true
      });
    }
  };

  const confirmDelete = (id) => {
    setDeleteId(id);
    onDeleteOpen();
  };

  const handleDelete = async () => {
  console.log("Deleting bike with ID:", deleteId);
  try {
    const response = await fetch(`${API_URL}/admin/bike/${deleteId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    toast({
      title: "Deleted",
      description: "Bike removed successfully",
      status: "info",
      duration: 3000,
      isClosable: true
    });
    fetchBikes();
    onDeleteClose();
  } catch (error) {
    console.error('Delete error:', error);
    toast({
      title: "Error deleting bike",
      description: "Please try again",
      status: "error",
      duration: 3000,
      isClosable: true
    });
  }
};

  const renderFeatures = (features) => {
    if (Array.isArray(features)) return features.join(", ");
    if (typeof features === "object" && features !== null) return Object.keys(features).join(", ");
    return features;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "available": return "green";
      case "booked": return "blue";
      case "maintenance": return "orange";
      default: return "gray";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "available": return FiCheckCircle;
      case "booked": return FiClock;
      case "maintenance": return FiAlertTriangle;
      default: return FiActivity;
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case "eBike": return FiZap;
      case "Gyro": return FiActivity;
      case "Segway": return FiTruck;
      default: return FiTruck;
    }
  };

  const stats = {
    total: bikes.length,
    available: bikes.filter(b => b.status === "available").length,
    booked: bikes.filter(b => b.status === "booked").length,
    maintenance: bikes.filter(b => b.status === "maintenance").length
  };

  return (
    <Box minH="100vh" bgGradient={bgGradient} position="relative">
      {/* Animated Background Elements */}
      <Box
        position="absolute"
        top="10%"
        right="5%"
        w="300px"
        h="300px"
        bgGradient="radial(circle, purple.200, transparent)"
        borderRadius="full"
        opacity={0.3}
        animation="float 6s ease-in-out infinite"
      />
      <Box
        position="absolute"
        bottom="10%"
        left="5%"
        w="200px"
        h="200px"
        bgGradient="radial(circle, blue.200, transparent)"
        borderRadius="full"
        opacity={0.4}
        animation="float 8s ease-in-out infinite reverse"
      />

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
              <Avatar bg="purple.500" icon={<FiTruck fontSize="1.5rem" />} />
              <VStack align="start" spacing={0}>
                <Heading size="lg" bgGradient="linear(to-r, purple.600, blue.600)" bgClip="text">
                   Admin DashBoard
                </Heading>
              </VStack>
            </HStack>
            <HStack spacing={3}>
              <Button 
                colorScheme="blue" 
                variant="outline" 
                onClick={() => navigate('/adminfeedback')}
                size="lg"
                leftIcon={<FiActivity />}
              >
                View Feedback
              </Button>
              <Button 
                colorScheme="orange" 
                variant="outline" 
                onClick={() => navigate('/adminconcerns')}
                size="lg"
                leftIcon={<FiAlertTriangle />}
              >
                View Concerns
              </Button>
              <Button 
                colorScheme="red" 
                variant="outline" 
                onClick={handleLogout}
                size="lg"
              >
                Logout
              </Button>
              <Button
                leftIcon={<FiPlus />}
                colorScheme="purple"
                bgGradient="linear(to-r, purple.500, blue.500)"
                _hover={{
                  bgGradient: "linear(to-r, purple.600, blue.600)",
                  transform: "translateY(-1px)",
                  boxShadow: "lg"
                }}
                transition="all 0.2s"
                onClick={onFormOpen}
              >
                Add New Bike
              </Button>
            </HStack>
          </Flex>
        </Container>
      </Box>

      <Container maxW="8xl" py={8}>
        {/* Stats Cards */}
        {/* Embedded Looker Studio Dashboard */}
        <Card bg={cardBg} boxShadow="xl" borderRadius="2xl" mb={8} p={4}>
          <HStack justify="space-between" align="center">
            <Heading size="md">Login Analytics</Heading>
            <IconButton
              icon={<FiRefreshCw />}
              aria-label="Refresh Looker Studio"
              variant="ghost"
              size="sm"
              onClick={() => setIframeKey(prev => prev + 1)}
              _hover={{ bg: "gray.100" }}
              _active={{ bg: "gray.200" }}
            />
          </HStack>
          <Box
            key={iframeKey}
            as="iframe"
            width="100%"
            height="450"
            src="https://lookerstudio.google.com/embed/reporting/77483646-ffe8-4213-b367-c63dcac9522a/page/RVtSF"
            frameBorder="0"
            style={{ border: 0 }}
            allowFullScreen
            sandbox="allow-storage-access-by-user-activation allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
          />
        </Card>
        <SimpleGrid columns={{ base: 2, md: 4 }} spacing={6} mb={8}>
          
          <Card bg={cardBg} boxShadow="xl" borderRadius="2xl" overflow="hidden">
            <CardBody>
              <Stat>
                <StatLabel color="gray.500">Total Bikes</StatLabel>
                <StatNumber fontSize="3xl" color="purple.600">{stats.total}</StatNumber>
                <StatHelpText>
                  <Icon as={FiTrendingUp} color="green.500" />
                  Bike Count
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={cardBg} boxShadow="xl" borderRadius="2xl" overflow="hidden">
            <CardBody>
              <Stat>
                <StatLabel color="gray.500">Available</StatLabel>
                <StatNumber fontSize="3xl" color="green.500">{stats.available}</StatNumber>
                <StatHelpText>
                  <Progress value={(stats.available / stats.total) * 100} colorScheme="green" size="sm" />
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={cardBg} boxShadow="xl" borderRadius="2xl" overflow="hidden">
            <CardBody>
              <Stat>
                <StatLabel color="gray.500">In Use</StatLabel>
                <StatNumber fontSize="3xl" color="blue.500">{stats.booked}</StatNumber>
                <StatHelpText>
                  <Progress value={(stats.booked / stats.total) * 100} colorScheme="blue" size="sm" />
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={cardBg} boxShadow="xl" borderRadius="2xl" overflow="hidden">
            <CardBody>
              <Stat>
                <StatLabel color="gray.500">Maintenance</StatLabel>
                <StatNumber fontSize="3xl" color="orange.500">{stats.maintenance}</StatNumber>
                <StatHelpText>
                  <Progress value={(stats.maintenance / stats.total) * 100} colorScheme="orange" size="sm" />
                </StatHelpText>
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
                  <Icon as={FiSearch} color="gray.400" />
                </InputLeftElement>
                <Input
                  placeholder="Search bikes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  borderRadius="xl"
                  border="2px"
                  borderColor="gray.100"
                  _focus={{ borderColor: "purple.400", boxShadow: "0 0 0 1px purple.400" }}
                />
              </InputGroup>
              <Select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                borderRadius="xl"
                border="2px"
                borderColor="gray.100"
                _focus={{ borderColor: "purple.400" }}
              >
                <option value="all">All Types</option>
                <option value="eBike">eBike</option>
                <option value="Gyro">Gyro</option>
                <option value="Segway">Segway</option>
              </Select>
              <Select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                borderRadius="xl"
                border="2px"
                borderColor="gray.100"
                _focus={{ borderColor: "purple.400" }}
              >
                <option value="all">All Status</option>
                <option value="available">Available</option>
                <option value="booked">Booked</option>
                <option value="maintenance">Maintenance</option>
              </Select>
            </Grid>
          </CardBody>
        </Card>

        {/* Bikes Grid */}
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3, xl: 4 }} spacing={6}>
          {filteredBikes.map((bike) => (
            <Card
              key={bike.bikeId}
              bg={cardBg}
              boxShadow="xl"
              borderRadius="2xl"
              overflow="hidden"
              transition="all 0.3s"
              _hover={{
                transform: "translateY(-8px)",
                boxShadow: "2xl",
                borderColor: "purple.200"
              }}
              border="1px"
              borderColor="gray.100"
            >
              {/* Card Header */}
              <Box bg={`${getStatusColor(bike.status)}.50`} p={4}>
                <Flex justify="space-between" align="center">
                  <HStack>
                    <Icon as={getTypeIcon(bike.type)} boxSize={5} color={`${getStatusColor(bike.status)}.600`} />
                    <Badge
                      colorScheme={getStatusColor(bike.status)}
                      borderRadius="full"
                      px={3}
                      py={1}
                      textTransform="capitalize"
                    >
                      <Icon as={getStatusIcon(bike.status)} mr={1} />
                      {bike.status}
                    </Badge>
                  </HStack>
                  <Text fontSize="lg" fontWeight="bold" color={`${getStatusColor(bike.status)}.600`}>
                    ${bike.hourlyRate}/hr
                  </Text>
                </Flex>
              </Box>

              <CardBody p={6}>
                <VStack align="start" spacing={4}>
                  <Heading size="md" color="gray.800" noOfLines={1}>
                    {bike.bikeName}
                  </Heading>
                  
                  <VStack align="start" spacing={2} w="full">
                    <HStack>
                      <Icon as={FiTruck} color="gray.500" />
                      <Text fontSize="sm" color="gray.600">Type: {bike.type}</Text>
                    </HStack>
                    <HStack>
                      <Icon as={FiMapPin} color="gray.500" />
                      <Text fontSize="sm" color="gray.600" noOfLines={1}>
                        {bike.latitude}, {bike.longitude}
                      </Text>
                    </HStack>
                    <HStack>
                      <Icon as={FiSettings} color="gray.500" />
                      <Text fontSize="sm" color="gray.600" noOfLines={1}>
                        {renderFeatures(bike.features) || "No features"}
                      </Text>
                    </HStack>
                    <HStack>
                      <Icon as={FiZap} color="gray.500" />
                      <Text fontSize="sm" color="gray.600">
                        Code: {bike.accessCode}
                      </Text>
                    </HStack>
                  </VStack>

                  <Divider />

                  <HStack justify="space-between" w="full">
                    <Tooltip label="Edit bike details">
                      <IconButton
                        icon={<FiEdit3 />}
                        size="sm"
                        colorScheme="blue"
                        variant="ghost"
                        onClick={() => handleEditClick(bike)}
                        _hover={{ bg: "blue.50", transform: "scale(1.1)" }}
                        transition="all 0.2s"
                      />
                    </Tooltip>
                    <Tooltip label="Delete bike">
                      <IconButton
                        icon={<FiTrash2 />}
                        size="sm"
                        colorScheme="red"
                        variant="ghost"
                        onClick={() => confirmDelete(bike.bikeId)}
                        _hover={{ bg: "red.50", transform: "scale(1.1)" }}
                        transition="all 0.2s"
                      />
                    </Tooltip>
                  </HStack>
                </VStack>
              </CardBody>
            </Card>
          ))}
        </SimpleGrid>

        {filteredBikes.length === 0 && (
          <Card bg={cardBg} boxShadow="xl" borderRadius="2xl" mt={8}>
            <CardBody py={16} textAlign="center">
              <Icon as={FiTruck} boxSize={12} color="gray.300" mb={4} />
              <Heading size="md" color="gray.500" mb={2}>No bikes found</Heading>
              <Text color="gray.400">Try adjusting your search or filters</Text>
            </CardBody>
          </Card>
        )}
      </Container>

      {/* Add/Edit Modal */}
      <Modal isOpen={isFormOpen} onClose={resetForm} size="2xl">
        <ModalOverlay backdropFilter="blur(10px)" />
        <ModalContent borderRadius="2xl" mx={4}>
          <ModalHeader bg="purple.50" borderTopRadius="2xl">
            <HStack>
              <Icon as={isEditing ? FiEdit3 : FiPlus} color="purple.600" />
              <Text>{isEditing ? "Update Bike" : "Add New Bike"}</Text>
            </HStack>
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody py={6}>
            <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={4}>
              <Input
                name="bikeName"
                placeholder="Bike Name"
                value={form.bikeName}
                onChange={handleChange}
                borderRadius="xl"
                border="2px"
                borderColor="gray.100"
                _focus={{ borderColor: "purple.400" }}
              />
              <Select
                name="type"
                value={form.type}
                onChange={handleChange}
                borderRadius="xl"
                border="2px"
                borderColor="gray.100"
                _focus={{ borderColor: "purple.400" }}
              >
                <option value="eBike">eBike</option>
                <option value="Gyro">Gyro</option>
                <option value="Segway">Segway</option>
              </Select>
              <Input
                name="latitude"
                placeholder="Latitude"
                value={form.latitude}
                onChange={handleChange}
                borderRadius="xl"
                border="2px"
                borderColor="gray.100"
                _focus={{ borderColor: "purple.400" }}
              />
              <Input
                name="longitude"
                placeholder="Longitude"
                value={form.longitude}
                onChange={handleChange}
                borderRadius="xl"
                border="2px"
                borderColor="gray.100"
                _focus={{ borderColor: "purple.400" }}
              />
              <Select
                name="status"
                value={form.status}
                onChange={handleChange}
                borderRadius="xl"
                border="2px"
                borderColor="gray.100"
                _focus={{ borderColor: "purple.400" }}
              >
                <option value="available">Available</option>
                <option value="booked">Booked</option>
                <option value="maintenance">Maintenance</option>
              </Select>
              <Input
                name="hourlyRate"
                placeholder="Price (per hour)"
                type="number"
                value={form.hourlyRate}
                onChange={handleChange}
                borderRadius="xl"
                border="2px"
                borderColor="gray.100"
                _focus={{ borderColor: "purple.400" }}
              />
              <Input
                name="features"
                placeholder="Features (comma separated)"
                value={form.features}
                onChange={handleChange}
                borderRadius="xl"
                border="2px"
                borderColor="gray.100"
                _focus={{ borderColor: "purple.400" }}
                gridColumn={{ base: "1", md: "1 / -1" }}
              />
              <Input
                name="accessCode"
                placeholder="Access Code"
                value={form.accessCode}
                onChange={handleChange}
                borderRadius="xl"
                border="2px"
                borderColor="gray.100"
                _focus={{ borderColor: "purple.400" }}
              />
            </Grid>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={resetForm}>
              Cancel
            </Button>
            <Button
              colorScheme="purple"
              bgGradient="linear(to-r, purple.500, blue.500)"
              _hover={{ bgGradient: "linear(to-r, purple.600, blue.600)" }}
              onClick={isEditing ? handleUpdateBike : handleAddBike}
            >
              {isEditing ? "Update Bike" : "Add Bike"}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Delete Confirmation */}
      <AlertDialog
        isOpen={isDeleteOpen}
        leastDestructiveRef={cancelRef}
        onClose={onDeleteClose}
      >
        <AlertDialogOverlay backdropFilter="blur(10px)">
          <AlertDialogContent borderRadius="2xl" mx={4}>
            <AlertDialogHeader>Delete Bike</AlertDialogHeader>
            <AlertDialogBody>
              Are you sure you want to delete this bike? This action cannot be undone.
            </AlertDialogBody>
            <AlertDialogFooter>
              <Button ref={cancelRef} onClick={onDeleteClose}>
                Cancel
              </Button>
              <Button colorScheme="red" onClick={handleDelete} ml={3}>
                Delete
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>

      <style>
  {`
    @keyframes float {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-20px); }
    }
  `}
</style>
    </Box>
  );
}