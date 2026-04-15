import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { FaPaperPlane, FaUser, FaClock, FaCheckDouble, FaCheck } from 'react-icons/fa';
import toast from 'react-hot-toast';

const ChatWindow = ({ exchange, onClose }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  
  // Get other participant with null check
  const otherParticipant = exchange?.requester?._id === user?._id 
    ? exchange?.owner 
    : exchange?.requester;

  useEffect(() => {
    if (exchange?._id) {
      fetchMessages();
      
      // Setup polling for new messages
      const interval = setInterval(() => {
        if (exchange?._id) {
          fetchMessages(false);
        }
      }, 5000);
      
      return () => clearInterval(interval);
    }
  }, [exchange]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/messages/${exchange._id}`);
      setMessages(response.data);
    } catch (error) {
      console.error('Error fetching messages:', error);
      if (error.response?.status === 401) {
        toast.error('Not authorized to view these messages');
        onClose();
      }
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    
    setSending(true);
    try {
      const response = await axios.post('http://localhost:5000/api/messages', {
        exchangeId: exchange._id,
        content: newMessage.trim()
      });
      
      setMessages([...messages, response.data]);
      setNewMessage('');
      scrollToBottom();
    } catch (error) {
      toast.error('Failed to send message');
      console.error('Error sending message:', error);
    } finally {
      setSending(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatTime = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (date) => {
    if (!date) return '';
    const msgDate = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (msgDate.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (msgDate.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return msgDate.toLocaleDateString();
    }
  };

  if (!exchange) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl h-[600px] flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b">
          <div>
            <h3 className="text-lg font-semibold">
              Chat with {otherParticipant?.name || 'User'}
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              Exchange: {exchange?.skillOffered?.title || 'Unknown'} ↔ {exchange?.skillRequested?.title || 'Unknown'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>
        
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-500 mt-2">Loading messages...</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">No messages yet. Start the conversation!</p>
              <p className="text-sm text-gray-400 mt-2">
                Discuss the exchange details, schedule, and expectations.
              </p>
            </div>
          ) : (
            <>
              {messages.map((message, index) => {
                const isOwn = message.sender?._id === user?._id;
                const showDate = index === 0 || formatDate(message.createdAt) !== formatDate(messages[index - 1]?.createdAt);
                
                return (
                  <div key={message._id}>
                    {showDate && (
                      <div className="text-center my-4">
                        <span className="text-xs text-gray-400 bg-gray-200 px-2 py-1 rounded">
                          {formatDate(message.createdAt)}
                        </span>
                      </div>
                    )}
                    
                    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[70%] ${isOwn ? 'items-end' : 'items-start'}`}>
                        {!isOwn && (
                          <div className="flex items-center gap-2 mb-1">
                            <FaUser className="text-gray-400 text-xs" />
                            <span className="text-xs font-medium text-gray-600">
                              {message.sender?.name || 'User'}
                            </span>
                          </div>
                        )}
                        <div
                          className={`rounded-lg p-3 ${
                            isOwn
                              ? 'bg-blue-600 text-white'
                              : 'bg-white border border-gray-200 text-gray-800'
                          }`}
                        >
                          <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                          <div className={`flex items-center gap-1 text-xs mt-1 ${
                            isOwn ? 'text-blue-200' : 'text-gray-400'
                          }`}>
                            <FaClock />
                            <span>{formatTime(message.createdAt)}</span>
                            {isOwn && (
                              <span className="ml-1">
                                {message.read ? <FaCheckDouble /> : <FaCheck />}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>
        
        {/* Message Input */}
        <form onSubmit={sendMessage} className="p-4 border-t bg-white">
          <div className="flex gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 input-field"
              disabled={sending}
              maxLength="1000"
            />
            <button
              type="submit"
              disabled={sending || !newMessage.trim()}
              className="btn-primary px-6 flex items-center gap-2"
            >
              {sending ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <>
                  <FaPaperPlane />
                  Send
                </>
              )}
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            {newMessage.length}/1000 characters
          </p>
        </form>
      </div>
    </div>
  );
};

export default ChatWindow;