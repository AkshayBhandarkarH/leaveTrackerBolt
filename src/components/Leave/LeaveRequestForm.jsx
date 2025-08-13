import React, { useState } from 'react';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Calendar, FileText, Save } from 'lucide-react';

const LeaveRequestForm = () => {
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    leaveType: '',
    startDate: '',
    endDate: '',
    reason: '',
    emergencyContact: ''
  });

  const leaveTypes = [
    { value: 'annual', label: 'Annual Leave', balance: userProfile?.leaveBalance?.annual || 0 },
    { value: 'sick', label: 'Sick Leave', balance: userProfile?.leaveBalance?.sick || 0 },
    { value: 'personal', label: 'Personal Leave', balance: userProfile?.leaveBalance?.personal || 0 },
    { value: 'maternity', label: 'Maternity Leave', balance: 90 },
    { value: 'paternity', label: 'Paternity Leave', balance: 14 },
    { value: 'emergency', label: 'Emergency Leave', balance: 'Unlimited' }
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const calculateDuration = () => {
    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      const timeDiff = end.getTime() - start.getTime();
      const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1;
      return dayDiff > 0 ? dayDiff : 0;
    }
    return 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.leaveType || !formData.startDate || !formData.endDate || !formData.reason) {
      setError('Please fill in all required fields');
      return;
    }

    if (new Date(formData.startDate) > new Date(formData.endDate)) {
      setError('End date must be after start date');
      return;
    }

    const duration = calculateDuration();
    const selectedLeaveType = leaveTypes.find(type => type.value === formData.leaveType);
    
    if (selectedLeaveType && selectedLeaveType.balance !== 'Unlimited' && duration > selectedLeaveType.balance) {
      setError(`You don't have enough ${selectedLeaveType.label} balance. Available: ${selectedLeaveType.balance} days`);
      return;
    }

    try {
      setError('');
      setLoading(true);
      
      const leaveRequest = {
        ...formData,
        employeeId: user.uid,
        employeeName: userProfile.name,
        department: userProfile.department,
        position: userProfile.position,
        duration,
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await addDoc(collection(db, 'leaveRequests'), leaveRequest);
      navigate('/dashboard');
    } catch (error) {
      setError('Failed to submit leave request. Please try again.');
      console.error('Error submitting leave request:', error);
    }
    setLoading(false);
  };

  const duration = calculateDuration();
  const selectedLeaveType = leaveTypes.find(type => type.value === formData.leaveType);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-md">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <Calendar className="h-6 w-6 text-blue-600" />
              <h1 className="text-xl font-semibold text-gray-900">Request Leave</h1>
            </div>
          </div>

          <div className="p-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="leaveType" className="block text-sm font-medium text-gray-700 mb-2">
                  Leave Type <span className="text-red-500">*</span>
                </label>
                <select
                  id="leaveType"
                  name="leaveType"
                  required
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  value={formData.leaveType}
                  onChange={handleChange}
                >
                  <option value="">Select leave type</option>
                  {leaveTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label} ({type.balance === 'Unlimited' ? 'Unlimited' : `${type.balance} days available`})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    id="startDate"
                    name="startDate"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    value={formData.startDate}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-2">
                    End Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    id="endDate"
                    name="endDate"
                    required
                    min={formData.startDate || new Date().toISOString().split('T')[0]}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    value={formData.endDate}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {duration > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-blue-800">Duration:</span>
                    <span className="text-sm text-blue-600">{duration} {duration === 1 ? 'day' : 'days'}</span>
                  </div>
                  {selectedLeaveType && selectedLeaveType.balance !== 'Unlimited' && (
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm font-medium text-blue-800">Remaining balance:</span>
                      <span className="text-sm text-blue-600">
                        {selectedLeaveType.balance - duration} {selectedLeaveType.balance - duration === 1 ? 'day' : 'days'}
                      </span>
                    </div>
                  )}
                </div>
              )}

              <div>
                <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-2">
                  Reason <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="reason"
                  name="reason"
                  rows={4}
                  required
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Please provide a reason for your leave request..."
                  value={formData.reason}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label htmlFor="emergencyContact" className="block text-sm font-medium text-gray-700 mb-2">
                  Emergency Contact
                </label>
                <input
                  type="text"
                  id="emergencyContact"
                  name="emergencyContact"
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Phone number or email for emergency contact"
                  value={formData.emergencyContact}
                  onChange={handleChange}
                />
              </div>

              <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {loading ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeaveRequestForm;