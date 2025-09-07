import { Box, Heading, Text, Button, VStack, Image, Grid, GridItem, Badge, useToast, HStack, Divider } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

function Home() {
  const navigate = useNavigate();
  const toast = useToast();
  const [bikes, setBikes] = useState([]);
  const [userBookings, setUserBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingsLoading, setBookingsLoading] = useState(false);

  useEffect(() => {
    fetchBikes();
    fetchUserBookings();
  }, [navigate]);

  const fetchBikes = async () => {
    try {
      const response = await fetch('https://7aad81hdo6.execute-api.us-east-1.amazonaws.com/bikeManagement/admin/bikes');
      const data = await response.json();
      setBikes(data);
    } catch (error) {
      console.error('Error fetching bikes:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch bikes data',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchUserBookings = async () => {
    const userEmail = localStorage.getItem('userEmail');
    const userRoles = JSON.parse(localStorage.getItem('userRoles') || '[]');
    const isGuest = userRoles.includes('guest');
    
    if (isGuest || !userEmail) {
      return;
    }

    setBookingsLoading(true);
    try {
      const response = await fetch(`https://megxvwo9xl.execute-api.us-east-1.amazonaws.com/getBooking?userEmail=${encodeURIComponent(userEmail)}`);
      const data = await response.json();
      console.log('User bookings response:', data); // Debug log
      setUserBookings(data.bookings || []);
    } catch (error) {
      console.error('Error fetching user bookings:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch your bookings',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setBookingsLoading(false);
    }
  };

  const handleEndBooking = async (bookingId) => {
    try {
      const userEmail = localStorage.getItem('userEmail');
      
             const response = await fetch('https://megxvwo9xl.execute-api.us-east-1.amazonaws.com/endBooking', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bookingId: bookingId,
          userEmail: userEmail 
        })
      });
      
      const result = await response.json();
      
      if (response.ok) {
        toast({
          title: 'Ended Successfully!',
          description: `Duration: ${result.durationMinutes} minutes, Cost: $${result.totalCost}`,
          status: 'success',
          duration: 5000,
          isClosable: true,
        });
        
        // Show detailed completion message
        const endTime = result.endTime ? new Date(result.endTime).toLocaleString() : 'Just completed';
        alert(`Booking Completed!

Booking ID: ${result.bookingId}
Duration: ${result.durationMinutes} minutes
Total Cost: $${result.totalCost}
End Time: ${endTime}

Your booking has been completed and the bike is now available again.`);
        
        // delay to make sure updates are registered 
        setTimeout(() => {
          fetchUserBookings();
          fetchBikes(); 
        }, 1000);
      } else {
        toast({
          title: 'Error',
          description: result.error || 'Failed to end booking',
          status: 'error',
          duration: 3000,
          isClosable: true,
        });
      }
    } catch (error) {
      console.error('Error ending booking:', error);
      toast({
        title: 'Error',
        description: 'Failed to end booking',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const handleBookBike = async (bike) => {
    const userRoles = JSON.parse(localStorage.getItem('userRoles') || '[]');
    const isGuest = userRoles.includes('guest');
    
    if (isGuest) {
      toast({
        title: 'Login Required',
        description: 'Please login to book bikes',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      navigate('/login');
      return;
    }
    
    if (bike.status === 'available') {
      try {
        const userEmail = localStorage.getItem('userEmail');
        
                 const response = await fetch('https://megxvwo9xl.execute-api.us-east-1.amazonaws.com/createBooking', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            bikeId: bike.bikeId,
            userEmail: userEmail
          })
        });
        
        const bookingData = await response.json();
        
        if (response.ok) {
          toast({
            title: 'Booking Successful!',
            description: `Your booking reference: ${bookingData.bookingId}`,
            status: 'success',
            duration: 5000,
            isClosable: true,
          });
          
          alert(`Booking Confirmed!
          
Bike: ${bookingData.bikeName}
Booking ID: ${bookingData.bookingId}
Access Code: ${bookingData.accessCode}
Access Token: ${bookingData.accessToken}
Start Time: ${new Date(bookingData.startTime).toLocaleString()}
Hourly Rate: $${bookingData.hourlyRate}

Your booking has started!`);
          
          fetchBikes();
          fetchUserBookings(); 
        } else {
          toast({
            title: 'Booking Failed',
            description: bookingData.error || 'Failed to create booking',
            status: 'error',
            duration: 3000,
            isClosable: true,
          });
        }
      } catch (error) {
        console.error('Booking error:', error);
        toast({
          title: 'Booking Error',
          description: 'Failed to create booking. Please try again.',
          status: 'error',
          duration: 3000,
          isClosable: true,
        });
      }
    } else {
      toast({
        title: 'Not Available',
        description: `${bike.bikeName} is currently not available`,
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('isSignUp');
    localStorage.removeItem('isLogin');
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userEmail');
    localStorage.clear();
    navigate('/login');
  };

  const handleLogin = () => {
    navigate('/login');
  };

  const handleSignup = () => {
    navigate('/signup');
  };

  // Check if user is guest or authenticated
  const userRoles = JSON.parse(localStorage.getItem('userRoles') || '[]');
  const isGuest = userRoles.includes('guest');
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true' && !isGuest;

  return (
    <Box textAlign="center" py={10}>
<df-messenger
  intent="WELCOME"
  chat-title="Dal_Scoot"
  agent-id="bf927ea9-f5ec-4ae7-8e56-74a02273d5fd"
  language-code="en"
></df-messenger>

      {/* Header with Logout Button */}
      {isAuthenticated && (
        <Box position="absolute" top={4} right={4} zIndex={10}>
          <Button 
            colorScheme="red" 
            variant="outline" 
            onClick={handleLogout}
            size="sm"
          >
            Logout
          </Button>
        </Box>
      )}

        <VStack spacing={8}>
          <Image 
            src="/dal.png" 
            alt="Dal Scooter Logo" 
            boxSize="100px" 
            mx="auto"
          />
          
          <Heading size="xl" color="blue.600">
            Welcome to Dal Scooter!
          </Heading>
          
          <Text fontSize="lg" color="gray.600" maxW="600px">
            Your trusted scooter rental service at Dalhousie University. 
            Get around campus quickly and sustainably with our electric scooters.
          </Text>

          {/* Feedback and Concerns Buttons */}
          <HStack spacing={4} justify="center">
            <Button 
              variant="outline"
              size="md"
              onClick={() => navigate('/feedback')}
            >
              View Feedback
            </Button>
            <Button 
              variant="outline"
              size="md"
              onClick={() => navigate('/concernform')}
            >
              Report Concerns
            </Button>
          </HStack>

          {/* My Bookings Section - Only show for authenticated users */}
          {isAuthenticated && (
            <Box w="full" maxW="1200px">
              <Heading size="lg" mb={6}>My Active Bookings</Heading>
              
              {bookingsLoading ? (
                <Text>Loading your bookings...</Text>
              ) : userBookings.length > 0 ? (
                <Grid templateColumns="repeat(auto-fit, minmax(350px, 1fr))" gap={6} mb={8}>
                  {userBookings.map((booking) => (
                    <GridItem key={booking.bookingId}>
                      <Box 
                        p={6} 
                        bg="blue.50" 
                        borderRadius="lg" 
                        border="1px" 
                        borderColor="blue.200"
                        shadow="md"
                      >
                        <VStack spacing={4} align="start">
                          <Box w="full">
                            <Heading size="md" color="blue.600">{booking.bikeName}</Heading>
                            <Badge colorScheme="blue" mt={2}>
                              Active Booking
                            </Badge>
                          </Box>
                          
                          <Box w="full">
                            <Text><strong>Booking ID:</strong> {booking.bookingId}</Text>
                            <Text><strong>Access Code:</strong> {booking.accessCode}</Text>
                            <Text><strong>Access Token:</strong> {booking.accessToken}</Text>
                            <Text><strong>Start Time:</strong> {new Date(booking.startTime).toLocaleString()}</Text>
                            <Text><strong>Hourly Rate:</strong> ${booking.hourlyRate}</Text>
                            <Text><strong>Type:</strong> {booking.type}</Text>
                          </Box>
                          
                          <Button 
                            colorScheme="red" 
                            w="full"
                            onClick={() => handleEndBooking(booking.bookingId)}
                          >
                            End Booking
                          </Button>
                        </VStack>
                      </Box>
                    </GridItem>
                  ))}
                </Grid>
              ) : (
                <Box p={6} bg="gray.50" borderRadius="lg" mb={8}>
                  <Text color="gray.600">You don't have any active bookings.</Text>
                </Box>
              )}
            </Box>
          )}

          {/* Available Bikes Section */}
          <Box w="full" maxW="1200px">
            <Heading size="lg" mb={6}>Available Bikes & Scooters</Heading>
            
            {loading ? (
              <Text>Loading bikes...</Text>
            ) : (
              <Grid templateColumns="repeat(auto-fit, minmax(300px, 1fr))" gap={6}>
                {bikes.map((bike) => (
                  <GridItem key={bike.bikeId}>
                    <Box 
                      p={6} 
                      bg="white" 
                      borderRadius="lg" 
                      border="1px" 
                      borderColor="gray.200"
                      shadow="md"
                    >
                      <VStack spacing={4} align="start">
                        <Box w="full">
                          <Heading size="md" color="blue.600">{bike.bikeName}</Heading>
                          <Badge 
                            colorScheme={bike.status === 'available' ? 'green' : 'red'}
                            mt={2}
                          >
                            {bike.status}
                          </Badge>
                        </Box>
                        
                        <Box w="full">
                          <Text><strong>Type:</strong> {bike.type}</Text>
                          <Text><strong>Hourly Rate:</strong> ${bike.hourlyRate}</Text>
                          <Text><strong>Features:</strong> {bike.features}</Text>
                          <Text><strong>Location:</strong> {bike.latitude}, {bike.longitude}</Text>
                          {bike.discountCode && (
                            <Text><strong>Discount Code:</strong> {bike.discountCode}</Text>
                          )}
                        </Box>
                        
                        <Button 
                          colorScheme={bike.status === 'available' ? 'blue' : 'gray'}
                          w="full"
                          onClick={() => handleBookBike(bike)}
                          isDisabled={bike.status !== 'available'}
                        >
                          {bike.status === 'available' ? 'Book Now' : 'Not Available'}
                        </Button>
                      </VStack>
                    </Box>
                  </GridItem>
                ))}
              </Grid>
            )}
          </Box>
          
          {isAuthenticated ? (
            <Box>
              {/* Logout button moved to top right */}
            </Box>
          ) : (
            <VStack spacing={3}>
              <Text fontSize="sm" color="gray.600">
                {isGuest ? "Want to book a bike?" : "Join us to get started!"}
              </Text>
              <Button 
                colorScheme="blue" 
                onClick={handleLogin}
                size="lg"
              >
                Login
              </Button>
              <Button 
                variant="outline" 
                onClick={handleSignup}
                size="lg"
              >
                Sign Up
              </Button>
            </VStack>
          )}
        </VStack>
      </Box>
    );
}

export default Home; 
