import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FaTimes, FaExchangeAlt, FaUser, FaStar, FaClock } from 'react-icons/fa';

const ExchangeRequest = ({ skill, onClose }) => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [userSkills, setUserSkills] = useState([]);
  const [selectedSkill, setSelectedSkill] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingSkills, setFetchingSkills] = useState(true);

  useEffect(() => {
    if (isAuthenticated) {
      fetchUserSkills();
    }
  }, [isAuthenticated]);

  const fetchUserSkills = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/skills/user');
      // Filter out the skill that's being requested (can't exchange with yourself)
      const availableSkills = response.data.filter(s => 
        s.status === 'available' && s._id !== skill?._id
      );
      setUserSkills(availableSkills);
    } catch (error) {
      console.error('Error fetching user skills:', error);
      toast.error('Failed to load your skills');
    } finally {
      setFetchingSkills(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      toast.error('Please login to request an exchange');
      navigate('/login');
      return;
    }

    if (!selectedSkill) {
      toast.error('Please select a skill to offer');
      return;
    }

    if (selectedSkill === skill?._id) {
      toast.error('You cannot exchange the same skill with itself');
      return;
    }

    setLoading(true);
    
    try {
      const exchangeData = {
        skillOffered: selectedSkill,
        skillRequested: skill._id,
        message: message.trim() || undefined
      };
      
      await axios.post('http://localhost:5000/api/exchanges', exchangeData);
      toast.success('Exchange request sent successfully!');
      onClose(); // Close the modal
      navigate('/exchanges'); // Redirect to exchanges page
    } catch (error) {
      console.error('Error creating exchange:', error);
      toast.error(error.response?.data?.message || 'Failed to send exchange request');
    } finally {
      setLoading(false);
    }
  };

  // If user is not authenticated, show login prompt
  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Exchange Request</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <FaTimes />
            </button>
          </div>
          <div className="text-center py-8">
            <FaExchangeAlt className="text-4xl text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">Please login to request an exchange</p>
            <button
              onClick={() => {
                onClose();
                navigate('/login');
              }}
              className="btn-primary"
            >
              Login to Continue
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Check if user is trying to exchange with themselves
  if (skill && skill.user && user && skill.user._id === user._id) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Cannot Exchange</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <FaTimes />
            </button>
          </div>
          <div className="text-center py-8">
            <FaExchangeAlt className="text-4xl text-red-400 mx-auto mb-4" />
            <p className="text-gray-600">You cannot request an exchange for your own skill.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-800">Request Exchange</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <FaTimes size={24} />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6">
          {/* Skill Being Requested */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3 text-gray-700">You want to learn:</h3>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-semibold text-blue-900 text-lg">{skill?.title}</h4>
                  <p className="text-sm text-blue-700 mt-1">{skill?.category} • {skill?.experienceLevel}</p>
                  <p className="text-gray-600 text-sm mt-2 line-clamp-2">{skill?.description}</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1 text-sm text-gray-600">
                    <FaUser className="text-gray-400" />
                    <span>{skill?.user?.name}</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-gray-600 mt-1">
                    <FaStar className="text-yellow-400" />
                    <span>{skill?.user?.rating?.toFixed(1) || 'New'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Your Skill to Offer */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3 text-gray-700">You will offer:</h3>
            {fetchingSkills ? (
              <div className="text-center py-8 text-gray-500">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                Loading your skills...
              </div>
            ) : userSkills.length === 0 ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                <p className="text-yellow-800 mb-3">You don't have any skills to offer yet!</p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate('/skills/create');
                  }}
                  className="bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition"
                >
                  Add a Skill First
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {userSkills.map(userSkill => (
                  <label
                    key={userSkill._id}
                    className={`block border rounded-lg p-4 cursor-pointer transition-all ${
                      selectedSkill === userSkill._id
                        ? 'border-blue-500 bg-blue-50 shadow-md'
                        : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start">
                      <input
                        type="radio"
                        name="offeredSkill"
                        value={userSkill._id}
                        checked={selectedSkill === userSkill._id}
                        onChange={(e) => setSelectedSkill(e.target.value)}
                        className="mt-1 mr-3"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-gray-800">{userSkill.title}</h4>
                          <span className="text-xs px-2 py-1 bg-green-100 text-green-600 rounded-full">
                            {userSkill.status}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          {userSkill.category} • {userSkill.experienceLevel}
                        </p>
                        <p className="text-xs text-gray-500 mt-2 line-clamp-1">
                          {userSkill.description}
                        </p>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Message */}
          <div className="mb-6">
            <label className="block text-gray-700 mb-2 font-semibold">
              Message (Optional)
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows="4"
              className="input-field"
              placeholder="Write a personal message to the skill owner explaining why you want to exchange and what you can offer..."
            ></textarea>
            <p className="text-xs text-gray-500 mt-1">
              {message.length}/500 characters
            </p>
          </div>

          {/* Exchange Info */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2 text-gray-600 mb-2">
              <FaClock className="text-blue-500" />
              <span className="text-sm font-medium">What happens next?</span>
            </div>
            <ol className="text-sm text-gray-600 space-y-1 list-decimal list-inside">
              <li>The skill owner will receive your request</li>
              <li>They can accept or reject your proposal</li>
              <li>If accepted, you can schedule the exchange</li>
              <li>After completion, both parties can leave reviews</li>
            </ol>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading || userSkills.length === 0}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Sending...
                </>
              ) : (
                <>
                  <FaExchangeAlt />
                  Send Exchange Request
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
              disabled={loading}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ExchangeRequest;