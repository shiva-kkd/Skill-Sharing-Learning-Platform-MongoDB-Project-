import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { FaStar, FaUser, FaEnvelope, FaMapMarkerAlt } from 'react-icons/fa';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    location: ''
  });
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    fetchProfile();
    fetchReviews();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/users/${user?._id}`);
      setProfile(response.data);
      setFormData({
        name: response.data.name,
        bio: response.data.bio || '',
        location: response.data.location || ''
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/reviews/user/${user?._id}`);
      setReviews(response.data);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await axios.put('http://localhost:5000/api/users/profile', formData);
      toast.success('Profile updated successfully!');
      setEditing(false);
      fetchProfile();
    } catch (error) {
      toast.error('Failed to update profile');
    }
  };

  if (!profile) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-8 text-white">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center">
              <FaUser className="text-4xl text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">{profile.name}</h1>
              <div className="flex items-center gap-2 mt-2">
                <FaStar className="text-yellow-400" />
                <span>{profile.rating?.toFixed(1) || '0'} ({profile.totalReviews || 0} reviews)</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Content */}
        <div className="p-8">
          {editing ? (
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-gray-700 mb-2">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="input-field"
                  required
                />
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Bio</label>
                <textarea
                  value={formData.bio}
                  onChange={(e) => setFormData({...formData, bio: e.target.value})}
                  rows="4"
                  className="input-field"
                  placeholder="Tell us about yourself..."
                ></textarea>
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Location</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  className="input-field"
                  placeholder="City, Country"
                />
              </div>
              
              <div className="flex gap-4">
                <button type="submit" className="btn-primary">Save Changes</button>
                <button type="button" onClick={() => setEditing(false)} className="btn-secondary">Cancel</button>
              </div>
            </form>
          ) : (
            <>
              <div className="space-y-4 mb-8">
                <div className="flex items-center gap-2 text-gray-600">
                  <FaEnvelope />
                  <span>{profile.email}</span>
                </div>
                {profile.location && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <FaMapMarkerAlt />
                    <span>{profile.location}</span>
                  </div>
                )}
                {profile.bio && (
                  <div className="mt-4">
                    <h3 className="font-semibold mb-2">About</h3>
                    <p className="text-gray-700">{profile.bio}</p>
                  </div>
                )}
                <button onClick={() => setEditing(true)} className="btn-primary">
                  Edit Profile
                </button>
              </div>
              
              {/* Skills Section */}
              <div className="mb-8">
                <h2 className="text-xl font-semibold mb-4">Skills Offered</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {profile.skills?.length > 0 ? (
                    profile.skills.map(skill => (
                      <div key={skill._id} className="border rounded-lg p-3">
                        <h3 className="font-semibold">{skill.title}</h3>
                        <p className="text-sm text-gray-600">{skill.category} • {skill.experienceLevel}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500">No skills added yet.</p>
                  )}
                </div>
              </div>
              
              {/* Reviews Section */}
              <div>
                <h2 className="text-xl font-semibold mb-4">Reviews</h2>
                {reviews.length > 0 ? (
                  <div className="space-y-4">
                    {reviews.map(review => (
                      <div key={review._id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <FaUser className="text-gray-400" />
                            <span className="font-semibold">{review.reviewer?.name}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <FaStar className="text-yellow-400" />
                            <span>{review.rating}</span>
                          </div>
                        </div>
                        <p className="text-gray-700">{review.comment}</p>
                        <p className="text-xs text-gray-500 mt-2">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No reviews yet.</p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;