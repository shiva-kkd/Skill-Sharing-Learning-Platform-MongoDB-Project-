import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { FaPlus, FaExchangeAlt, FaStar } from 'react-icons/fa';

const Dashboard = () => {
  const { user } = useAuth();
  const [mySkills, setMySkills] = useState([]);
  const [exchanges, setExchanges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [skillsRes, exchangesRes] = await Promise.all([
        axios.get('http://localhost:5000/api/skills/user'),
        axios.get('http://localhost:5000/api/exchanges')
      ]);
      setMySkills(skillsRes.data);
      setExchanges(exchangesRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Welcome back, {user?.name}!</h1>
        <p className="text-gray-600">Manage your skills and track exchange requests.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* My Skills Section */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">My Skills</h2>
            <Link to="/skills/create" className="btn-primary flex items-center gap-2">
              <FaPlus /> Add Skill
            </Link>
          </div>
          
          {mySkills.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              You haven't added any skills yet. Start by adding your first skill!
            </p>
          ) : (
            <div className="space-y-3">
              {mySkills.map(skill => (
                <div key={skill._id} className="border rounded-lg p-3">
                  <h3 className="font-semibold">{skill.title}</h3>
                  <p className="text-sm text-gray-600">{skill.category} • {skill.experienceLevel}</p>
                  <span className={`inline-block text-xs px-2 py-1 rounded mt-2 ${
                    skill.status === 'available' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {skill.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Recent Exchanges Section */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center gap-2 mb-4">
            <FaExchangeAlt className="text-blue-600" />
            <h2 className="text-xl font-semibold">Recent Exchanges</h2>
          </div>
          
          {exchanges.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No exchange requests yet. Browse skills to start exchanging!
            </p>
          ) : (
            <div className="space-y-3">
              {exchanges.slice(0, 5).map(exchange => (
                <div key={exchange._id} className="border rounded-lg p-3">
                  <p className="text-sm">
                    <span className="font-semibold">{exchange.skillOffered?.title}</span>
                    {' → '}
                    <span className="font-semibold">{exchange.skillRequested?.title}</span>
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Status: <span className="capitalize">{exchange.status}</span>
                  </p>
                </div>
              ))}
            </div>
          )}
          
          {exchanges.length > 0 && (
            <Link to="/exchanges" className="block text-center text-blue-600 hover:underline mt-4">
              View all exchanges →
            </Link>
          )}
        </div>
      </div>
      
      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg p-6">
          <div className="text-3xl font-bold">{mySkills.length}</div>
          <div>Skills Offered</div>
        </div>
        <div className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg p-6">
          <div className="text-3xl font-bold">{exchanges.length}</div>
          <div>Total Exchanges</div>
        </div>
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg p-6">
          <div className="text-3xl font-bold flex items-center gap-2">
            {user?.rating?.toFixed(1) || '0'} <FaStar />
          </div>
          <div>Rating</div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;