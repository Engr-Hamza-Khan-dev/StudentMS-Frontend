import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Button from '../components/Button';
import Input, { Select } from '../components/Input';
import Card, { CardBody, CardHeader } from '../components/Card';
import axios from 'axios';

const EditStudentPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [formData, setFormData] = useState({
    fullName: '',
    rollno: '',
    degree: '',
    section: '',
    email: '',
    phone: '',
    address: ''
  });
  
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const degreeOptions = [
    { value: 'BS Software Engineering', label: 'BS Software Engineering' },
    { value: 'BS Computer Science', label: 'BS Computer Science' },
    { value: 'BS Information Technology', label: 'BS Information Technology' },
    { value: 'BS Data Science', label: 'BS Data Science' },
    { value: 'BS Artificial Intelligence', label: 'BS Artificial Intelligence' },
    { value: 'BS Cyber Security', label: 'BS Cyber Security' },
    { value: 'DVM', label: 'DVM' },
    { value: 'BS Agriculture', label: 'BS Agriculture' },
    { value: 'BS Business Administration', label: 'BS Business Administration' },
    { value: 'BS Economics', label: 'BS Economics' },
    { value: 'BS Psychology', label: 'BS Psychology' }
  ];

  const sectionOptions = [
    { value: 'A', label: 'Section A' },
    { value: 'B', label: 'Section B' },
    { value: 'C', label: 'Section C' },
    { value: 'D', label: 'Section D' }
  ];

  useEffect(() => {
    const loadStudent = async () => {
      console.log('Student ID from params:', id);
      
      if (!id) {
        console.error('No student ID provided');
        setNotFound(true);
        setIsLoading(false);
        return;
      }
      
      try {
        const serverUrl = import.meta.env.VITE_SERVER || 'http://localhost:8000';
        console.log('Using server URL:', serverUrl);
        const fullUrl = `${serverUrl}/api/v1/user/getstudent/${id}`;
        console.log('Full request URL:', fullUrl);
        
        const response = await axios.get(fullUrl);
        const student = response.data.data?.data || response.data.data;
        console.log('Student data received:', student);
        
        if (student) {
          setFormData({
            fullName: student.fullName || '',
            rollno: student.rollno || '',
            degree: student.degree || '',
            section: student.section || '',
            email: student.email || '',
            phone: student.phone || '',
            address: student.address || ''
          });
        } else {
          setNotFound(true);
        }
      } catch (error) {
        console.error('Error loading student:', error);
        console.error('Error details:', error.response?.data);
        setNotFound(true);
      } finally {
        setIsLoading(false);
      }
    };

    loadStudent();
  }, [id]);

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }
    
    if (!formData.rollno.trim()) {
      newErrors.rollno = 'Roll number is required';
    }
    
    if (!formData.degree) {
      newErrors.degree = 'Degree is required';
    }
    
    if (!formData.section) {
      newErrors.section = 'Section is required';
    }
    
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (formData.phone && !/^\d{10}$/.test(formData.phone)) {
      newErrors.phone = 'Phone number must be 10 digits';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const serverUrl = import.meta.env.VITE_SERVER || 'http://localhost:8000';
      await axios.put(`${serverUrl}/api/v1/user/updatestudent/${id}`, formData);
      setTimeout(() => {
        navigate(`/student/${id}`);
      }, 1000);
    } catch (error) {
      console.error('Error updating student:', error);
    } finally {
      setTimeout(() => {
        setIsSubmitting(false);
      }, 1000);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading student data...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Card>
            <CardBody className="text-center py-12">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Student Not Found</h3>
              <p className="text-gray-600 mb-6">The student you're trying to edit doesn't exist.</p>
              <Button onClick={() => navigate('/students')}>
                Back to Students
              </Button>
            </CardBody>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Navbar />
      
      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Edit Student</h1>
          <p className="text-gray-600">Update the student's information</p>
        </div>
        
        <Card className="hover:shadow-2xl">
          <CardHeader className="bg-gradient-to-r from-green-50 to-green-100">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center mr-3">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Edit Student Information</h2>
                <p className="text-sm text-gray-600">Modify the fields below</p>
              </div>
            </div>
          </CardHeader>
          
          <CardBody>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Full Name"
                  name="fullName"
                  placeholder="Enter student's full name"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  error={errors.fullName}
                  required
                />
                
                <Input
                  label="Roll Number"
                  name="rollno"
                  placeholder="Enter roll number"
                  value={formData.rollno}
                  onChange={handleInputChange}
                  error={errors.rollno}
                  required
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Select
                  label="Degree"
                  name="degree"
                  options={degreeOptions}
                  value={formData.degree}
                  onChange={handleInputChange}
                  error={errors.degree}
                  required
                />
                
                <Select
                  label="Section"
                  name="section"
                  options={sectionOptions}
                  value={formData.section}
                  onChange={handleInputChange}
                  error={errors.section}
                  required
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Email Address"
                  type="email"
                  name="email"
                  placeholder="student@example.com"
                  value={formData.email}
                  onChange={handleInputChange}
                  error={errors.email}
                />
                
                <Input
                  label="Phone Number"
                  type="tel"
                  name="phone"
                  placeholder="1234567890"
                  value={formData.phone}
                  onChange={handleInputChange}
                  error={errors.phone}
                />
              </div>
              
              <Input
                label="Address"
                name="address"
                placeholder="Enter student's address"
                value={formData.address}
                onChange={handleInputChange}
              />
              
              <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(`/student/${id}`)}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="min-w-[120px]"
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Updating...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Update Student
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      </main>
      
      <Footer />
    </div>
  );
};

export default EditStudentPage;
