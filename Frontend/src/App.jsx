import { ChakraProvider, Container } from '@chakra-ui/react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Home from './pages/Home';
import ConcernForm from './pages/ConcernForm';
import './App.css'
import MFA from './pages/MFA';
import ForceResetPassword from './pages/ForceResetPassword';
import { ToastContainer } from 'react-toastify';
import AdminDashboard from './pages/AdminDashBoard';
import Feedback from './pages/Feedback';
import AdminFeedback from './pages/AdminFeedback';
import AdminConcerns from './pages/AdminConcerns';
function App() {
  return (
    <ChakraProvider>
      <Container maxW="container.xl" py={8}>
        <BrowserRouter>
          <Routes>
            <Route path="/home" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path='/mfa' element={<MFA />} />
            <Route path='/concernform' element={<ConcernForm />} />
            <Route path='/forcereset' element={< ForceResetPassword/>} />
            <Route path='/admindashboard' element={<  AdminDashboard/>} />
            <Route path='/feedback' element={<Feedback />} />
            <Route path='/adminfeedback' element={<AdminFeedback />} />
            <Route path='/adminconcerns' element={<AdminConcerns />} />

            <Route path="/" element={<Navigate to="/login" />} />
          </Routes>
        </BrowserRouter>
        <ToastContainer />
      </Container>
    </ChakraProvider>
  );
}

export default App;