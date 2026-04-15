import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaStar, FaUser, FaExchangeAlt } from 'react-icons/fa';
import ExchangeRequest from './ExchangeRequest';

const SkillCard = ({ skill }) => {
  const [showExchangeModal, setShowExchangeModal] = useState(false);

  return (
    <>
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <span className="px-2 py-1 bg-blue-100 text-blue-600 rounded-full text-sm">
            {skill.category}
          </span>
          <span className="text-sm text-gray-500">{skill.experienceLevel}</span>
        </div>
        
        <h3 className="text-xl font-semibold mb-2">{skill.title}</h3>
        <p className="text-gray-600 mb-4 line-clamp-2">{skill.description}</p>
        
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <FaUser className="text-gray-400" />
            <span className="text-sm text-gray-600">{skill.user?.name}</span>
          </div>
          <div className="flex items-center space-x-1">
            <FaStar className="text-yellow-400" />
            <span className="text-sm">{skill.user?.rating?.toFixed(1) || 'New'}</span>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Link
            to={`/skills/${skill._id}`}
            className="flex-1 text-center bg-gray-100 text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-200 transition"
          >
            View Details
          </Link>
          <button
            onClick={() => setShowExchangeModal(true)}
            className="flex items-center justify-center gap-2 flex-1 bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            <FaExchangeAlt />
            Exchange
          </button>
        </div>
      </div>
      
      {showExchangeModal && (
        <ExchangeRequest
          skill={skill}
          onClose={() => setShowExchangeModal(false)}
        />
      )}
    </>
  );
};

export default SkillCard;