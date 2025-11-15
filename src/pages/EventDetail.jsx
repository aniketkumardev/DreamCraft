import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Calendar, Clock, MapPin, Users, Ticket, ShoppingCart, Star, ArrowLeft } from 'lucide-react';
import { useCartStore } from '../stores/cartStore.js';

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const { addToCart } = useCartStore();

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  const fetchEventDetails = async () => {
    try {
      // Fetch event details
      const eventResponse = await fetch(`/api/events/${id}`);
      if (eventResponse.ok) {
        const eventData = await eventResponse.json();
        setEvent(eventData);
      } else {
        console.error('Failed to fetch event details');
      }

      // Fetch available tickets
      const ticketsResponse = await fetch(`/api/events/${id}/tickets`);
      if (ticketsResponse.ok) {
        const ticketsData = await ticketsResponse.json();
        setTickets(ticketsData);
        if (ticketsData.length > 0) {
          setSelectedTicket(ticketsData[0].ticket_id);
        }
      } else {
        console.error('Failed to fetch tickets');
      }
    } catch (error) {
      console.error('Error fetching event details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!selectedTicket || !event) return;

    const selectedTicketData = tickets.find(t => t.ticket_id === selectedTicket);
    if (!selectedTicketData) return;

    setAddingToCart(true);

    // Add to cart
    addToCart({
      eventId: event.event_id,
      eventTitle: event.title,
      ticketId: selectedTicketData.ticket_id,
      ticketType: selectedTicketData.ticket_type,
      price: selectedTicketData.price,
      quantity: quantity,
      imageUrl: event.image_url,
      eventDate: event.event_date,
      eventTime: event.event_time,
      venue: event.venue
    });

    setTimeout(() => {
      setAddingToCart(false);
      navigate('/cart');
    }, 1000);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading event details...</p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Event not found</h2>
          <Link to="/events" className="text-purple-600 hover:text-purple-800">
            Back to Events
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <div className="mb-6">
          <Link
            to="/events"
            className="inline-flex items-center text-purple-600 hover:text-purple-800 font-medium"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Events
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Event Details */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <img
                src={event.image_url || 'https://via.placeholder.com/800x400?text=Event'}
                alt={event.title}
                className="w-full h-64 object-cover"
                onError={(e) => { e.target.src = 'https://via.placeholder.com/800x400?text=Event'; }}
              />
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium">
                    {event.category}
                  </span>
                  <div className="flex items-center">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="ml-1 text-sm text-gray-600">4.8</span>
                  </div>
                </div>

                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                  {event.title}
                </h1>

                <p className="text-gray-600 mb-6 leading-relaxed">
                  {event.description}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="flex items-center">
                    <Calendar className="w-5 h-5 text-purple-600 mr-3" />
                    <div>
                      <p className="text-sm text-gray-500">Date</p>
                      <p className="font-medium">{formatDate(event.event_date)}</p>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <Clock className="w-5 h-5 text-purple-600 mr-3" />
                    <div>
                      <p className="text-sm text-gray-500">Time</p>
                      <p className="font-medium">{event.event_time}</p>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <MapPin className="w-5 h-5 text-purple-600 mr-3" />
                    <div>
                      <p className="text-sm text-gray-500">Location</p>
                      <p className="font-medium">{event.venue}</p>
                      <p className="text-sm text-gray-500">{event.location}</p>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <Users className="w-5 h-5 text-purple-600 mr-3" />
                    <div>
                      <p className="text-sm text-gray-500">Available Tickets</p>
                      <p className="font-medium">{event.available_tickets} / {event.total_tickets}</p>
                    </div>
                  </div>
                </div>

                {/* Ticket Selection */}
                {tickets.length > 0 && (
                  <div className="border-t border-gray-200 pt-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Available Tickets</h3>
                    <div className="space-y-3">
                      {tickets.map((ticket) => (
                        <div
                          key={ticket.ticket_id}
                          className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                            selectedTicket === ticket.ticket_id
                              ? 'border-purple-500 bg-purple-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => setSelectedTicket(ticket.ticket_id)}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="font-medium text-gray-900">{ticket.ticket_type}</h4>
                              <p className="text-sm text-gray-600">{ticket.description}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-lg font-bold text-purple-600">₹{ticket.price}</p>
                              <p className="text-sm text-gray-500">
                                {ticket.quantity_available} available
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Booking Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-4">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                Book Your Tickets
              </h3>

              {selectedTicket && (
                <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Selected Ticket</p>
                  <p className="font-medium text-gray-900">
                    {tickets.find(t => t.ticket_id === selectedTicket)?.ticket_type}
                  </p>
                  <p className="text-lg font-bold text-purple-600">
                    ₹{tickets.find(t => t.ticket_id === selectedTicket)?.price}
                  </p>
                </div>
              )}

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quantity
                </label>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                  >
                    -
                  </button>
                  <span className="text-lg font-medium w-8 text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={!selectedTicket || addingToCart}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-lg font-semibold hover:from-purple-600 hover:to-pink-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {addingToCart ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Adding...
                  </div>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    Add to Cart
                  </>
                )}
              </button>

              <p className="text-xs text-gray-500 mt-4 text-center">
                Secure checkout • Instant confirmation • Easy cancellation
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
