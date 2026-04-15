import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { FaComment, FaUser, FaExchangeAlt, FaClock } from 'react-icons/fa';
import ChatWindow from './ChatWindow';

const ConversationsList = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedExchange, setSelectedExchange] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchConversations();
    fetchUnreadCount();
    
    // Poll for new messages every 10 seconds
    const interval = setInterval(() => {
      fetchConversations(false);
      fetchUnreadCount();
    }, 10000);
    
    return () => clearInterval(interval);
  }, []);

  const fetchConversations = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const response = await axios.get('http://localhost:5000/api/messages/conversations');
      console.log('Conversations data:', response.data); // Debug log
      setConversations(response.data);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/messages/unread/count');
      setUnreadCount(response.data.count);
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  const getOtherParticipant = (conversation) => {
    if (!conversation.participants) return null;
    return conversation.participants.find(p => p._id !== user?._id);
  };

  const getUnreadCount = (conversation) => {
    // Handle both Map object and plain object formats
    if (!conversation.unreadCount) return 0;
    
    // If it's a Map (in memory) or has get method
    if (typeof conversation.unreadCount.get === 'function') {
      return conversation.unreadCount.get(user?._id) || 0;
    }
    
    // If it's a plain object (from JSON)
    if (typeof conversation.unreadCount === 'object') {
      return conversation.unreadCount[user?._id] || 0;
    }
    
    return 0;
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
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="text-gray-500 mt-2">Loading conversations...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Messages</h2>
        {unreadCount > 0 && (
          <span className="bg-red-500 text-white px-2 py-1 rounded-full text-sm">
            {unreadCount} unread
          </span>
        )}
      </div>
      
      {conversations.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <FaComment className="text-4xl text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No conversations yet.</p>
          <p className="text-sm text-gray-400 mt-2">
            Start an exchange to begin chatting!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {conversations.map(conversation => {
            const otherParticipant = getOtherParticipant(conversation);
            const unread = getUnreadCount(conversation);
            
            if (!otherParticipant) return null;
            
            return (
              <div
                key={conversation._id}
                className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setSelectedExchange(conversation.exchange)}
              >
                <div className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white">
                          <FaUser />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-800">
                            {otherParticipant?.name || 'Unknown User'}
                          </h3>
                          {conversation.exchange && (
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <FaExchangeAlt />
                              <span>
                                {conversation.exchange?.skillOffered?.title || 'Unknown'} ↔ {conversation.exchange?.skillRequested?.title || 'Unknown'}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="ml-13">
                        <p className={`text-sm ${unread > 0 ? 'font-semibold text-gray-900' : 'text-gray-600'}`}>
                          {conversation.lastMessage || 'No messages yet'}
                        </p>
                        <div className="flex items-center gap-3 mt-2">
                          <div className="flex items-center gap-1 text-xs text-gray-400">
                            <FaClock />
                            <span>
                              {conversation.lastMessageAt 
                                ? new Date(conversation.lastMessageAt).toLocaleString()
                                : 'Recently'}
                            </span>
                          </div>
                          {conversation.exchange && (
                            <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(conversation.exchange?.status)}`}>
                              {conversation.exchange?.status || 'pending'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    {unread > 0 && (
                      <div className="bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
                        {unread > 99 ? '99+' : unread}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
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

export default ConversationsList;