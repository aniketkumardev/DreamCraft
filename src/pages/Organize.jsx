import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Users, DollarSign, Clock, Upload, Plus, Edit, Trash2, Eye, Save, X, User } from 'lucide-react';

const Organize = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('create');
  const [userRoles, setUserRoles] = useState([]);
  const [organizerProfile, setOrganizerProfile] = useState(null);
  const [organizerEvents, setOrganizerEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Form states
  const [eventForm, setEventForm] = useState({
    title: '',
    description: '',
    event_date: '',
    event_time: '',
    location: '',
    price: '',
    total_seats: '',
    category: '',
    image_url: ''
  });
  
  const [profileForm, setProfileForm] = useState({
    company_name: '',
    description: '',
    phone: '',
    website: '',
    address: ''
  });
  
  const [editingEvent, setEditingEvent] = useState(null);
  const [formErrors, setFormErrors] = useState({});

  const categories = [
    'Wedding', 'Corporate', 'Birthday', 'Concert', 'Conference', 
    'Exhibition', 'Festival', 'Sports', 'Workshop', 'Seminar', 'Other'
  ];

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Please login to access organizer features');
      navigate('/login');
      return;
    }
    fetchUserRoles();
    checkOrganizerStatus();
  }, []);

  const fetchUserRoles = async () => {
    try {
      const token = localStorage.getItem('token');
      const resp = await fetch('http://localhost:3001/api/auth/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (resp.ok) {
        const data = await resp.json();
        setUserRoles(data.user?.roles || []);
        if (!(data.user?.roles || []).includes('Organizer')) {
          setActiveTab('profile');
        }
      }
    } catch {}
  };

  const checkOrganizerStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      const profileResponse = await fetch('http://localhost:3001/api/organizer/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!profileResponse.ok) {
        const errorData = await profileResponse.json();
        if (profileResponse.status === 404) {
          setOrganizerProfile(null);
          return;
        }
        throw new Error(errorData.error || 'Failed to fetch organizer profile');
      }

      const profileData = await profileResponse.json();
      setOrganizerProfile(profileData);
      setProfileForm({
        company_name: profileData.company_name || '',
        description: profileData.company_description || '',
        website: profileData.website || '',
        contact_email: profileData.contact_email || '',
        contact_phone: profileData.contact_phone || '',
        business_license: profileData.business_license || ''
      });

      await fetchOrganizerEvents();
      
    } catch (error) {
      setError(error.message || 'Failed to load organizer data');
      console.error('Error checking organizer status:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrganizerEvents = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3001/api/organizer/events', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch organizer events');
      }

      const data = await response.json();
      setOrganizerEvents(data);
    } catch (error) {
      console.error('Error fetching organizer events:', error);
    }
  };

  const validateEventForm = () => {
    const errors = {};
    
    if (!eventForm.title.trim()) {
      errors.title = 'Event title is required';
    }
    
    if (!eventForm.description.trim()) {
      errors.description = 'Event description is required';
    }
    
    if (!eventForm.event_date) {
      errors.event_date = 'Event date is required';
    } else if (new Date(eventForm.event_date) <= new Date()) {
      errors.event_date = 'Event date must be in the future';
    }
    
    if (!eventForm.event_time) {
      errors.event_time = 'Event time is required';
    }
    
    if (!eventForm.location.trim()) {
      errors.location = 'Event location is required';
    }
    
    if (!eventForm.price || parseFloat(eventForm.price) < 0) {
      errors.price = 'Valid price is required';
    }
    
    if (!eventForm.total_seats || parseInt(eventForm.total_seats) < 1) {
      errors.total_seats = 'At least 1 seat is required';
    }
    
    if (!eventForm.category) {
      errors.category = 'Event category is required';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateProfileForm = () => {
    const errors = {};
    
    if (!profileForm.company_name.trim()) {
      errors.company_name = 'Company name is required';
    }
    
    if (!profileForm.description.trim()) {
      errors.description = 'Description is required';
    }
    
    if (!profileForm.contact_email.trim()) {
      errors.contact_email = 'Contact email is required';
    }
    if (!profileForm.contact_phone.trim()) {
      errors.contact_phone = 'Contact phone is required';
    }
    if (!profileForm.business_license.trim()) {
      errors.business_license = 'Business license is required';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleEventInputChange = (e) => {
    const { name, value } = e.target;
    setEventForm(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleProfileInputChange = (e) => {
    const { name, value } = e.target;
    setProfileForm(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    
    if (!validateEventForm()) {
      return;
    }
    
    try {
      setLoading(true);
      
      const eventData = {
        ...eventForm,
        price: parseFloat(eventForm.price),
        total_seats: parseInt(eventForm.total_seats)
      };
      
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3001/api/organizer/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(eventData)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create event');
      }
      
      const result = await response.json();
      alert('Event created successfully!');
      
      // Reset form
      setEventForm({
        title: '',
        description: '',
        event_date: '',
        event_time: '',
        location: '',
        price: '',
        total_seats: '',
        category: '',
        image_url: ''
      });
      
      // Refresh events list
      await fetchOrganizerEvents();
      setActiveTab('manage');
      
    } catch (error) {
      alert('Error creating event: ' + error.message);
      console.error('Error creating event:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    
    if (!validateProfileForm()) {
      return;
    }
    
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const payload = {
        companyName: profileForm.company_name,
        companyDescription: profileForm.description,
        website: profileForm.website,
        contactEmail: profileForm.contact_email,
        contactPhone: profileForm.contact_phone,
        businessLicense: profileForm.business_license
      };

      const response = await fetch('http://localhost:3001/api/organizer/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update profile');
      }
      
      const result = await response.json();
      setOrganizerProfile(result);
      alert('Profile updated successfully!');
      
    } catch (error) {
      alert('Error updating profile: ' + error.message);
      console.error('Error updating profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditEvent = (event) => {
    setEditingEvent(event);
    setEventForm({
      title: event.title,
      description: event.description,
      event_date: event.event_date.split('T')[0],
      event_time: event.event_time,
      location: event.location,
      price: event.price.toString(),
      total_seats: event.total_seats.toString(),
      category: event.category,
      image_url: event.image_url || ''
    });
  };

  const handleUpdateEvent = async (e) => {
    e.preventDefault();
    
    if (!validateEventForm()) {
      return;
    }
    
    const token = localStorage.getItem('token');
    
    try {
      setLoading(true);
      
      const eventData = {
        ...eventForm,
        price: parseFloat(eventForm.price),
        total_seats: parseInt(eventForm.total_seats)
      };
      
      const response = await fetch(`http://localhost:3001/api/organizer/events/${editingEvent.event_id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(eventData)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update event');
      }
      
      alert('Event updated successfully!');
      setEditingEvent(null);
      
      // Reset form
      setEventForm({
        title: '',
        description: '',
        event_date: '',
        event_time: '',
        location: '',
        price: '',
        total_seats: '',
        category: '',
        image_url: ''
      });
      
      // Refresh events list
      await fetchOrganizerEvents();
      
    } catch (error) {
      alert('Error updating event: ' + error.message);
      console.error('Error updating event:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (!confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
      return;
    }
    
    const token = localStorage.getItem('token');
    
    try {
      setLoading(true);
      
      const response = await fetch(`http://localhost:3001/api/organizer/events/${eventId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete event');
      }
      
      alert('Event deleted successfully!');
      await fetchOrganizerEvents();
      
    } catch (error) {
      alert('Error deleting event: ' + error.message);
      console.error('Error deleting event:', error);
    } finally {
      setLoading(false);
    }
  };

  const cancelEdit = () => {
    setEditingEvent(null);
    setEventForm({
      title: '',
      description: '',
      event_date: '',
      event_time: '',
      location: '',
      price: '',
      total_seats: '',
      category: '',
      image_url: ''
    });
    setFormErrors({});
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading organizer dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 mb-4 text-6xl">⚠️</div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => navigate('/events')}
            className="bg-orange-600 text-white px-6 py-2 rounded-lg hover:bg-orange-700 transition-colors"
          >
            Back to Events
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-600 to-red-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-4">Organizer Dashboard</h1>
          <p className="text-xl opacity-90">Manage your events and organizer profile</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs */}
        <div className="mb-8">
          <nav className="flex space-x-8">
            {userRoles.includes('Organizer') && (
              <>
                <button
                  onClick={() => setActiveTab('create')}
                  className={`py-2 px-4 border-b-2 font-medium text-sm ${
                    activeTab === 'create'
                      ? 'border-orange-500 text-orange-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Plus className="inline h-4 w-4 mr-2" />
                  Create Event
                </button>
                <button
                  onClick={() => setActiveTab('manage')}
                  className={`py-2 px-4 border-b-2 font-medium text-sm ${
                    activeTab === 'manage'
                      ? 'border-orange-500 text-orange-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Edit className="inline h-4 w-4 mr-2" />
                  Manage Events
                </button>
              </>
            )}
            <button
              onClick={() => setActiveTab('profile')}
              className={`py-2 px-4 border-b-2 font-medium text-sm ${
                activeTab === 'profile'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <User className="inline h-4 w-4 mr-2" />
              {userRoles.includes('Organizer') ? 'Organizer Profile' : 'Organizer Application'}
            </button>
          </nav>
        </div>

        {/* Create Event Tab */}
        {activeTab === 'create' && userRoles.includes('Organizer') && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Create New Event</h2>
            
            <form onSubmit={handleCreateEvent} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Event Title *
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={eventForm.title}
                    onChange={handleEventInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                      formErrors.title ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Enter event title"
                  />
                  {formErrors.title && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.title}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category *
                  </label>
                  <select
                    name="category"
                    value={eventForm.category}
                    onChange={handleEventInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                      formErrors.category ? 'border-red-500' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                  {formErrors.category && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.category}</p>
                  )}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Event Description *
                </label>
                <textarea
                  name="description"
                  value={eventForm.description}
                  onChange={handleEventInputChange}
                  rows="4"
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                    formErrors.description ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Describe your event in detail"
                />
                {formErrors.description && (
                  <p className="mt-1 text-sm text-red-600">{formErrors.description}</p>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar className="inline h-4 w-4 mr-1" />
                    Event Date *
                  </label>
                  <input
                    type="date"
                    name="event_date"
                    value={eventForm.event_date}
                    onChange={handleEventInputChange}
                    min={new Date().toISOString().split('T')[0]}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                      formErrors.event_date ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {formErrors.event_date && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.event_date}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Clock className="inline h-4 w-4 mr-1" />
                    Event Time *
                  </label>
                  <input
                    type="time"
                    name="event_time"
                    value={eventForm.event_time}
                    onChange={handleEventInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                      formErrors.event_time ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {formErrors.event_time && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.event_time}</p>
                  )}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPin className="inline h-4 w-4 mr-1" />
                  Event Location *
                </label>
                <input
                  type="text"
                  name="location"
                  value={eventForm.location}
                  onChange={handleEventInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                    formErrors.location ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter event location"
                />
                {formErrors.location && (
                  <p className="mt-1 text-sm text-red-600">{formErrors.location}</p>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <DollarSign className="inline h-4 w-4 mr-1" />
                    Ticket Price (₹) *
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={eventForm.price}
                    onChange={handleEventInputChange}
                    min="0"
                    step="0.01"
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                      formErrors.price ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="0.00"
                  />
                  {formErrors.price && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.price}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Users className="inline h-4 w-4 mr-1" />
                    Total Seats *
                  </label>
                  <input
                    type="number"
                    name="total_seats"
                    value={eventForm.total_seats}
                    onChange={handleEventInputChange}
                    min="1"
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                      formErrors.total_seats ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Enter number of seats"
                  />
                  {formErrors.total_seats && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.total_seats}</p>
                  )}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Upload className="inline h-4 w-4 mr-1" />
                  Event Image URL (Optional)
                </label>
                <input
                  type="url"
                  name="image_url"
                  value={eventForm.image_url}
                  onChange={handleEventInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="https://example.com/image.jpg"
                />
              </div>
              
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => {
                    setEventForm({
                      title: '',
                      description: '',
                      event_date: '',
                      event_time: '',
                      location: '',
                      price: '',
                      total_seats: '',
                      category: '',
                      image_url: ''
                    });
                    setFormErrors({});
                  }}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <X className="inline h-4 w-4 mr-2" />
                  Clear Form
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Save className="inline h-4 w-4 mr-2" />
                  {loading ? 'Creating...' : 'Create Event'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Manage Events Tab */}
        {activeTab === 'manage' && userRoles.includes('Organizer') && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Manage Your Events</h2>
            
            {editingEvent ? (
              <div className="mb-8 p-6 bg-gray-50 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Edit Event</h3>
                <form onSubmit={handleUpdateEvent} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      name="title"
                      value={eventForm.title}
                      onChange={handleEventInputChange}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="Event title"
                    />
                    <select
                      name="category"
                      value={eventForm.category}
                      onChange={handleEventInputChange}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    >
                      {categories.map((category) => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    name="description"
                    value={eventForm.description}
                    onChange={handleEventInputChange}
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="Event description"
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="date"
                      name="event_date"
                      value={eventForm.event_date}
                      onChange={handleEventInputChange}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                    <input
                      type="time"
                      name="event_time"
                      value={eventForm.event_time}
                      onChange={handleEventInputChange}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>
                  <input
                    type="text"
                    name="location"
                    value={eventForm.location}
                    onChange={handleEventInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="Event location"
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="number"
                      name="price"
                      value={eventForm.price}
                      onChange={handleEventInputChange}
                      min="0"
                      step="0.01"
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="Price"
                    />
                    <input
                      type="number"
                      name="total_seats"
                      value={eventForm.total_seats}
                      onChange={handleEventInputChange}
                      min="1"
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="Total seats"
                    />
                  </div>
                  <div className="flex space-x-4">
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <X className="inline h-4 w-4 mr-2" />
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <Save className="inline h-4 w-4 mr-2" />
                      {loading ? 'Updating...' : 'Update Event'}
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {organizerEvents.map((event) => (
                  <div key={event.event_id} className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-semibold text-gray-800 mb-2">{event.title}</h3>
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">{event.description}</p>
                    <div className="space-y-1 text-sm text-gray-600 mb-4">
                      <p><Calendar className="inline h-3 w-3 mr-1" />
                        {new Date(event.event_date).toLocaleDateString()}</p>
                      <p><MapPin className="inline h-3 w-3 mr-1" />{event.location}</p>
                      <p><Users className="inline h-3 w-3 mr-1" />
                        {event.total_seats - event.available_seats}/{event.total_seats} booked</p>
                      <p><DollarSign className="inline h-3 w-3 mr-1" />₹{event.price}</p>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEditEvent(event)}
                        className="flex-1 px-3 py-2 bg-orange-600 text-white rounded hover:bg-orange-700 transition-colors text-sm"
                      >
                        <Edit className="inline h-3 w-3 mr-1" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteEvent(event.event_id)}
                        className="px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors text-sm"
                      >
                        <Trash2 className="inline h-3 w-3 mr-1" />
                        Delete
                      </button>
                      <button
                        onClick={() => navigate(`/events/${event.event_id}`)}
                        className="px-3 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors text-sm"
                      >
                        <Eye className="inline h-3 w-3 mr-1" />
                        View
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {organizerEvents.length === 0 && !editingEvent && (
              <div className="text-center py-12">
                <div className="text-gray-400 text-6xl mb-4">📅</div>
                <h3 className="text-lg font-medium text-gray-800 mb-2">No Events Yet</h3>
                <p className="text-gray-600 mb-4">Create your first event to get started!</p>
                <button
                  onClick={() => setActiveTab('create')}
                  className="bg-orange-600 text-white px-6 py-2 rounded-lg hover:bg-orange-700 transition-colors"
                >
                  <Plus className="inline h-4 w-4 mr-2" />
                  Create Event
                </button>
              </div>
            )}
          </div>
        )}

        {/* Profile/Application Tab */}
        {activeTab === 'profile' && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">{userRoles.includes('Organizer') ? 'Organizer Profile' : 'Apply to Become an Organizer'}</h2>
              {organizerProfile && (
                <span className={`px-3 py-1 rounded-full text-sm ${organizerProfile.is_verified === 'Y' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                  {organizerProfile.is_verified === 'Y' ? 'Verified' : 'Pending Approval'}
                </span>
              )}
            </div>
            {organizerProfile && organizerProfile.is_verified !== 'Y' && (
              <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded">
                <p className="text-sm text-yellow-800">Your organizer profile is pending admin approval. You will be able to create events after verification.</p>
              </div>
            )}
            
            <form onSubmit={handleUpdateProfile} className="space-y-6 max-w-2xl">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Company/Organization Name *
                </label>
                <input
                  type="text"
                  name="company_name"
                  value={profileForm.company_name}
                  onChange={handleProfileInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                    formErrors.company_name ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter your company name"
                />
                {formErrors.company_name && (
                  <p className="mt-1 text-sm text-red-600">{formErrors.company_name}</p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={profileForm.description}
                  onChange={handleProfileInputChange}
                  rows="4"
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                    formErrors.description ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Describe your organization and services"
                />
                {formErrors.description && (
                  <p className="mt-1 text-sm text-red-600">{formErrors.description}</p>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Contact Email *</label>
                  <input
                    type="email"
                    name="contact_email"
                    value={profileForm.contact_email}
                    onChange={handleProfileInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${formErrors.contact_email ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="Enter contact email"
                  />
                  {formErrors.contact_email && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.contact_email}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Contact Phone *</label>
                  <input
                    type="tel"
                    name="contact_phone"
                    value={profileForm.contact_phone}
                    onChange={handleProfileInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${formErrors.contact_phone ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="Enter contact phone"
                  />
                  {formErrors.contact_phone && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.contact_phone}</p>
                  )}
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Website (Optional)</label>
                  <input
                    type="url"
                    name="website"
                    value={profileForm.website}
                    onChange={handleProfileInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="https://example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Business License *</label>
                  <input
                    type="text"
                    name="business_license"
                    value={profileForm.business_license}
                    onChange={handleProfileInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${formErrors.business_license ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="Enter license number"
                  />
                  {formErrors.business_license && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.business_license}</p>
                  )}
                </div>
              </div>
              
              <div className="flex space-x-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Save className="inline h-4 w-4 mr-2" />
                  {userRoles.includes('Organizer') ? (loading ? 'Updating...' : 'Update Profile') : (loading ? 'Submitting...' : 'Submit Application')}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default Organize;
