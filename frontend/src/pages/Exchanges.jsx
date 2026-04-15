import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FaComment, FaCheck, FaTimes, FaExchangeAlt } from 'react-icons/fa';
import ChatWindow from '../components/ChatWindow';

const Exchanges = () => {
  const { user } = useAuth();
  const [exchanges, setExchanges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedExchange, setSelectedExchange] = useState(null);

  useEffect(() => {
    fetchExchanges();
  }, []);

  const fetchExchanges = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/exchanges');
      setExchanges(response.data);
    } catch (error) {
      console.error('Error fetching exchanges:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (exchangeId, status) => {
    try {
      await axios.put(`http://localhost:5000/api/exchanges/${exchangeId}/status`, { status });
      toast.success(`Exchange ${status} successfully!`);
      fetchExchanges();
    } catch (error) {
      toast.error('Failed to update exchange status');
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'pending': return 'bg-yellow-100 text-yellow-600';
      case 'accepted': return 'bg-green-100 text-green-600';
      case 'rejected': return 'bg-red-100 text-red-600';
      case 'completed': return 'bg-blue-100 text-blue-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">My Exchanges</h1>
      
      {exchanges.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-500">No exchange requests yet.</p>
          <a href="/skills" className="text-blue-600 hover:underline mt-2 inline-block">
            Browse skills to start exchanging →
          </a>
        </div>
      ) : (
        <div className="space-y-4">
          {exchanges.map(exchange => (
            <div key={exchange._id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-3">
                    <span className="font-semibold">Offering: {exchange.skillOffered?.title}</span>
                    <span className="text-gray-400">→</span>
                    <span className="font-semibold">Requesting: {exchange.skillRequested?.title}</span>
                  </div>
                  
                  <div className="text-sm text-gray-600 mb-2">
                    {exchange.requester?._id === user?._id ? (
                      <>You requested this from {exchange.owner?.name}</>
                    ) : (
                      <>{exchange.requester?.name} requested this from you</>
                    )}
                  </div>
                  
                  {exchange.message && (
                    <p className="text-gray-700 bg-gray-50 p-3 rounded mb-3">
                      "{exchange.message}"
                    </p>
                  )}
                  
                  <div className="flex items-center gap-3">
                    <span className={`inline-block px-3 py-1 rounded-full text-sm ${getStatusColor(exchange.status)}`}>
                      {exchange.status.toUpperCase()}
                    </span>
                    
                    {exchange.status === 'pending' && exchange.owner?._id === user?._id && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => updateStatus(exchange._id, 'accepted')}
                          className="flex items-center gap-1 text-green-600 hover:text-green-700 text-sm"
                        >
                          <FaCheck /> Accept
                        </button>
                        <button
                          onClick={() => updateStatus(exchange._id, 'rejected')}
                          className="flex items-center gap-1 text-red-600 hover:text-red-700 text-sm"
                        >
                          <FaTimes /> Reject
                        </button>
                      </div>
                    )}
                    
                    {exchange.status === 'accepted' && (
                      <button
                        onClick={() => updateStatus(exchange._id, 'completed')}
                        className="flex items-center gap-1 text-blue-600 hover:text-blue-700 text-sm"
                      >
                        <FaExchangeAlt /> Mark as Completed
                      </button>
                    )}
                    
                    <button
                      onClick={() => setSelectedExchange(exchange)}
                      className="flex items-center gap-1 text-purple-600 hover:text-purple-700 text-sm"
                    >
                      <FaComment /> Chat
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {selectedExchange && (
        <ChatWindow
          exchange={selectedExchange}
          onClose={() => setSelectedExchange(null)}
        />
      )}
    </div>
  );
};

export default Exchanges;