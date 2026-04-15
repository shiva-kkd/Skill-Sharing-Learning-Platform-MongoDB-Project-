import React, { useState, useEffect } from 'react';
import axios from 'axios';
import SkillCard from '../components/SkillCard';

const Skills = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchSkills();
  }, [category, search]);

  const fetchSkills = async () => {
    try {
      setLoading(true);
      const params = {};
      if (category) params.category = category;
      if (search) params.search = search;
      
      const response = await axios.get('http://localhost:5000/api/skills', { params });
      setSkills(response.data);
    } catch (error) {
      console.error('Error fetching skills:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['Programming', 'Design', 'Marketing', 'Business', 'Language', 'Music', 'Arts', 'Sports', 'Other'];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">Browse Skills</h1>
        
        <div className="flex flex-col md:flex-row gap-4">
          <input
            type="text"
            placeholder="Search skills..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field md:flex-1"
          />
          
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input-field md:w-48"
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>
      
      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : skills.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No skills found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {skills.map(skill => (
            <SkillCard key={skill._id} skill={skill} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Skills;