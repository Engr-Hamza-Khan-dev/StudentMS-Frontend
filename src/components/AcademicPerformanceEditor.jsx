import { useState, useEffect } from 'react';
import Button from './Button';
import Input from './Input';
import Card, { CardBody, CardHeader } from './Card';
import axios from 'axios';

const AcademicPerformanceEditor = ({ studentId, isEditable = false }) => {
  const [academicData, setAcademicData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [currentPerformance, setCurrentPerformance] = useState(null);
  const [formData, setFormData] = useState({
    semester: '',
    subjects: [
      { subject: '', marks: '', grade: '', status: '' }
    ]
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadAcademicPerformance();
  }, [studentId]);

  const loadAcademicPerformance = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_SERVER}/api/v1/user/academic/student/allrecords/${studentId}`);
      setAcademicData(response.data.data?.data || response.data.data || []);
    } catch (error) {
      console.error('Error loading academic performance:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddSubject = () => {
    setFormData(prev => ({
      ...prev,
      subjects: [...prev.subjects, { subject: '', marks: '', grade: '', status: '' }]
    }));
  };

  const handleRemoveSubject = (index) => {
    setFormData(prev => ({
      ...prev,
      subjects: prev.subjects.filter((_, i) => i !== index)
    }));
  };

  const handleSubjectChange = (index, field, value) => {
    const updatedSubjects = [...formData.subjects];
    updatedSubjects[index][field] = value;
    
    // Auto-calculate grade and status based on marks
    if (field === 'marks') {
      const marks = parseInt(value) || 0;
      if (marks >= 90) {
        updatedSubjects[index].grade = 'A+';
        updatedSubjects[index].status = 'Outstanding';
      } else if (marks >= 85) {
        updatedSubjects[index].grade = 'A';
        updatedSubjects[index].status = 'Excellent';
      } else if (marks >= 75) {
        updatedSubjects[index].grade = 'B+';
        updatedSubjects[index].status = 'Good';
      } else if (marks >= 65) {
        updatedSubjects[index].grade = 'B';
        updatedSubjects[index].status = 'Good';
      } else if (marks >= 55) {
        updatedSubjects[index].grade = 'C';
        updatedSubjects[index].status = 'Average';
      } else {
        updatedSubjects[index].grade = 'F';
        updatedSubjects[index].status = 'Needs Improvement';
      }
    }
    
    setFormData(prev => ({ ...prev, subjects: updatedSubjects }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.semester.trim()) {
      newErrors.semester = 'Semester is required';
    }
    
    formData.subjects.forEach((subject, index) => {
      if (!subject.subject.trim()) {
        newErrors[`subject_${index}`] = 'Subject name is required';
      }
      if (!subject.marks || subject.marks < 0 || subject.marks > 100) {
        newErrors[`marks_${index}`] = 'Marks must be between 0 and 100';
      }
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      const payload = {
        studentId,
        Semister: formData.semester,
        subjects: formData.subjects.map(s => ({
          subject: s.subject,
          marks: parseInt(s.marks),
          Grade: s.grade,
          subjectstatus: s.status
        }))
      };
      
      console.log('Sending payload:', payload);
      
      await axios.post(`${import.meta.env.VITE_SERVER}/api/v1/user/academic/add`, payload);
      
      await loadAcademicPerformance();
      setIsEditing(false);
      setCurrentPerformance(null);
      resetForm();
    } catch (error) {
      console.error('Error saving academic performance:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
    }
  };

  
  const resetForm = () => {
    setFormData({
      semester: '',
      subjects: [{ subject: '', marks: '', grade: '', status: '' }]
    });
    setErrors({});
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setCurrentPerformance(null);
    resetForm();
  };

  if (isLoading) {
    return (
      <Card>
        <CardBody className="p-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
          </div>
        </CardBody>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Add Performance Button */}
      {isEditable && !isEditing && (
        <div className="flex justify-end">
          <Button onClick={() => setIsEditing(true)}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add Performance
          </Button>
        </div>
      )}

      {/* Academic Performance List */}
      {academicData.length > 0 && !isEditing && (
        <div className="space-y-4">
          {academicData.map((performance) => (
            <Card key={performance._id}>
              <CardHeader className="bg-gradient-to-r from-green-50 to-green-100">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">
                     Semester {performance.Semister}
                    </h3>
                    <p className="text-sm text-gray-600">
                      Academic Performance Record
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardBody>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {performance.subjects.map((subject, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <h4 className="font-medium text-gray-900">{subject.subject}</h4>
                        <div className="flex items-center space-x-4 mt-1">
                          <span className="text-sm text-gray-600">Marks: {subject.marks}</span>
                          <span className={`text-sm font-medium ${
                            subject.Grade === 'A+' ? 'text-green-600' :
                            subject.Grade === 'A' ? 'text-green-600' :
                            subject.Grade === 'B+' ? 'text-blue-600' :
                            subject.Grade === 'B' ? 'text-blue-600' :
                            subject.Grade === 'C' ? 'text-yellow-600' :
                            'text-red-600'
                          }`}>
                            Grade: {subject.Grade}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          subject.subjectstatus === 'Outstanding' ? 'bg-green-100 text-green-800' :
                          subject.subjectstatus === 'Excellent' ? 'bg-green-100 text-green-800' :
                          subject.subjectstatus === 'Good' ? 'bg-blue-100 text-blue-800' :
                          subject.subjectstatus === 'Average' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {subject.subjectstatus}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      {/* Add/Edit Form */}
      {isEditable && isEditing && (
        <Card>
          <CardHeader className="bg-gradient-to-r from-green-50 to-green-100">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900">
                {currentPerformance ? 'Edit Academic Performance' : 'Add Academic Performance'}
              </h3>
              {isEditing && (
                <Button variant="outline" size="sm" onClick={cancelEdit}>
                  Cancel
                </Button>
              )}
            </div>
          </CardHeader>
          <CardBody>
            <form onSubmit={handleSubmit} className="space-y-6">
              <Input
                label="Semester"
                name="semester"
                placeholder="e.g., Fall 2024, Semester 1"
                value={formData.semester}
                onChange={(e) => setFormData(prev => ({ ...prev, semester: e.target.value }))}
                error={errors.semester}
                required
              />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-medium text-gray-700">Subjects</label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddSubject}
                  >
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Add Subject
                  </Button>
                </div>

                {formData.subjects.map((subject, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
                    <Input
                      label="Subject Name"
                      placeholder="e.g., Mathematics"
                      value={subject.subject}
                      onChange={(e) => handleSubjectChange(index, 'subject', e.target.value)}
                      error={errors[`subject_${index}`]}
                      required
                    />
                    
                    <Input
                      label="Marks"
                      type="number"
                      min="0"
                      max="100"
                      placeholder="0-100"
                      value={subject.marks}
                      onChange={(e) => handleSubjectChange(index, 'marks', e.target.value)}
                      error={errors[`marks_${index}`]}
                      required
                    />
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Grade</label>
                      <div className="px-3 py-2 bg-white border border-gray-300 rounded-lg">
                        <span className={`font-medium ${
                          subject.grade === 'A+' ? 'text-green-600' :
                          subject.grade === 'A' ? 'text-green-600' :
                          subject.grade === 'B+' ? 'text-blue-600' :
                          subject.grade === 'B' ? 'text-blue-600' :
                          subject.grade === 'C' ? 'text-yellow-600' :
                          'text-red-600'
                        }`}>
                          {subject.grade || '-'}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-end">
                      {formData.subjects.length > 1 && (
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          onClick={() => handleRemoveSubject(index)}
                          className="w-full"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex space-x-4">
                <Button type="submit" disabled={isLoading}>
                  {currentPerformance ? 'Update Performance' : 'Save Performance'}
                </Button>
                {isEditing && (
                  <Button type="button" variant="outline" onClick={cancelEdit}>
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          </CardBody>
        </Card>
      )}

      {/* Empty State */}
      {academicData.length === 0 && !isEditing && (
        <Card>
          <CardBody className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Academic Records</h3>
            <p className="text-gray-500 mb-4">No academic performance records found for this student.</p>
            {isEditable && (
              <Button onClick={() => setIsEditing(true)}>
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Add Academic Performance
              </Button>
            )}
          </CardBody>
        </Card>
      )}
    </div>
  );
};

export default AcademicPerformanceEditor;
