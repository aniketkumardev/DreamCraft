import { Calendar, Users, Star, MapPin, Clock, Ticket, Phone, Mail, MapPin as MapPinIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import aman from '../assets/aman.jpg';
import aniket from '../assets/aniket.jpg';

const teamMembers = [
  {
    name: "Aniket Kumar Shaw",
    role: "CEO & Founder",
    image: aniket
  },
  {
    name: "Aman Kumar",
    role: "Creative Director",
    image: aman
  },
  {
    name: "Shiv Kumar",
    role: "Manager",
    image: "https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Professional%20portrait%20of%20a%20Bangladeshi%20male%20manager%2C%20business%20formal%20attire%2C%20confident%20smile%2C%20professional%20corporate%20headshot&image_size=square"
  },
  {
    name: "Praveen Kumar",
    role: "Product Designer",
    image: "https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Professional%20portrait%20of%20a%20Bangladeshi%20female%20product%20designer%2C%20creative%20professional%20lighting%2C%20modern%20stylish%20appearance%2C%20confident%20pose&image_size=square"
  },
  {
    name: "Rajiv Kumar",
    role: "Web Developer",
    image: "https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Professional%20portrait%20of%20a%20Bangladeshi%20male%20web%20developer%2C%20tech%20professional%20lighting%2C%20modern%20casual%20business%20attire%2C%20confident%20smile&image_size=square"
  },
  {
    name: "Suman Kumar",
    role: "Graphic Designer",
    image: "https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Creative%20professional%20portrait%20of%20a%20Bangladeshi%20male%20graphic%20designer%2C%20artistic%20lighting%2C%20colorful%20creative%20background%2C%20stylish%20appearance&image_size=square"
  }
];

const upcomingEvents = [
  {
    id: 1,
    title: "InnovateSphere - Tech & Beyond Summit",
    date: "December 15, 2025",
    time: "10:00 AM",
    location: "Tech Convention Center, Dhaka",
    price: "৳1,500",
    image: "https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Modern%20tech%20conference%20event%20banner%2C%20futuristic%20technology%20theme%2C%20blue%20and%20silver%20color%20scheme%2C%20professional%20corporate%20design%2C%20innovation%20and%20digital%20transformation%20visuals&image_size=landscape_16_9",
    description: "Dive into the future of technology at InnovateSphere, the ultimate summit for tech enthusiasts, innovators, and industry leaders."
  },
  {
    id: 2,
    title: "Elegant Evening Gala",
    date: "December 20, 2025",
    time: "7:00 PM",
    location: "Grand Ballroom, Gulshan",
    price: "৳2,500",
    image: "https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Luxury%20evening%20gala%20event%20banner%2C%20elegant%20black%20tie%20affair%2C%20gold%20and%20black%20color%20scheme%2C%20sophisticated%20formal%20event%2C%20champagne%20and%20crystal%20decorations&image_size=landscape_16_9",
    description: "Experience sophistication at its finest with our Elegant Evening Gala. A night of fine dining, entertainment, and networking."
  },
  {
    id: 3,
    title: "Creative Workshop Series",
    date: "December 10, 2025",
    time: "2:00 PM",
    location: "Creative Studio, Banani",
    price: "৳800",
    image: "https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Creative%20workshop%20event%20banner%2C%20colorful%20artistic%20design%2C%20paint%20brushes%20and%20palettes%2C%20learning%20and%20creativity%20theme%2C%20bright%20vibrant%20colors%2C%20educational%20and%20fun&image_size=landscape_16_9",
    description: "Unleash your creativity in our hands-on workshop series. Learn from industry experts and develop new skills."
  }
];

const services = [
  {
    title: "Book Your Date",
    description: "In Your Location - Craft Your Desired Events",
    icon: Calendar,
    cta: "Book Now!",
    link: "/book"
  },
  {
    title: "Book Tickets",
    description: "Mark Your Calendar - In The Events Location",
    icon: Ticket,
    cta: "Book Tickets",
    link: "/events"
  },
  {
    title: "Organize Events",
    description: "At Your Desired Venue - Request for Professional Organizational Support",
    icon: Users,
    cta: "Become an Organizer",
    link: "/organize"
  },
  {
    title: "Event Accessories",
    description: "Explore our Shop - Purchase Event Accessories from a Trusted Shop",
    icon: Star,
    cta: "Shop Now",
    link: "/shop"
  }
];

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section - Matching original Dream Craft Events design */}
      <section className="relative bg-gradient-to-br from-amber-400 via-orange-500 to-red-500 text-white min-h-screen flex items-center">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
        
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-yellow-300/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-orange-300/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-red-300/10 rounded-full blur-3xl animate-pulse delay-500"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32 text-center">
          <div className="mb-8">
            <span className="inline-block bg-white/20 backdrop-blur-sm text-white px-6 py-2 rounded-full text-sm font-medium mb-6">
              ✨ Creating Magical Moments Since 2020
            </span>
          </div>
          
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold mb-6 leading-tight">
            <span className="block transform hover:scale-105 transition-transform duration-300">
              Dream Craft
            </span>
            <span className="block text-yellow-200 text-4xl md:text-6xl lg:text-7xl mt-2">
              Events
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl mb-8 max-w-4xl mx-auto leading-relaxed text-yellow-100">
            Where your vision meets perfection. From corporate conferences to intimate gatherings, 
            we specialize in flawless event management that creates unforgettable memories.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <Link 
              to="/events" 
              className="bg-gradient-to-r from-yellow-400 to-orange-500 text-black px-8 py-4 rounded-full font-bold text-lg hover:from-yellow-300 hover:to-orange-400 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
              style={{
                boxShadow: '0 10px 40px rgba(251, 191, 36, 0.3)'
              }}
            >
              🎫 Book Your Event
            </Link>
            <Link 
              to="/contact" 
              className="border-2 border-white/50 text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-white/10 backdrop-blur-sm transition-all duration-300"
            >
              📞 Contact Us
            </Link>
          </div>

          {/* Feature badges */}
          <div className="flex flex-wrap justify-center gap-4 text-sm">
            <div className="bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full flex items-center">
              <span className="w-2 h-2 bg-green-400 rounded-full mr-2"></span>
              500+ Successful Events
            </div>
            <div className="bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full flex items-center">
              <span className="w-2 h-2 bg-blue-400 rounded-full mr-2"></span>
              Award Winning Service
            </div>
            <div className="bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full flex items-center">
              <span className="w-2 h-2 bg-purple-400 rounded-full mr-2"></span>
              24/7 Support
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white/70 rounded-full mt-2"></div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Our Services
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We offer comprehensive event management solutions tailored to your needs
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {services.map((service, index) => {
              const Icon = service.icon;
              return (
                <div key={index} className="bg-white rounded-xl shadow-lg p-8 text-center hover:shadow-xl transition-shadow duration-300">
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">
                    {service.title}
                  </h3>
                  <p className="text-gray-600 mb-6">
                    {service.description}
                  </p>
                  <Link 
                    to={service.link}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2 rounded-lg font-semibold hover:from-purple-600 hover:to-pink-600 transition-all duration-300"
                  >
                    {service.cta}
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Upcoming Events Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Upcoming Events
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Mark your calendar for our exciting upcoming events
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {upcomingEvents.map((event) => (
              <div key={event.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
                <img 
                  src={event.image} 
                  alt={event.title}
                  className="w-full h-48 object-cover"
                />
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    {event.title}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {event.description}
                  </p>
                  <div className="space-y-2 mb-6">
                    <div className="flex items-center text-gray-600">
                      <Calendar className="w-4 h-4 mr-2" />
                      <span className="text-sm">{event.date}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Clock className="w-4 h-4 mr-2" />
                      <span className="text-sm">{event.time}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <MapPin className="w-4 h-4 mr-2" />
                      <span className="text-sm">{event.location}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-purple-600">
                      {event.price}
                    </span>
                    <Link 
                      to={`/events/${event.id}`}
                      className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2 rounded-lg font-semibold hover:from-purple-600 hover:to-pink-600 transition-all duration-300"
                    >
                      Book Now
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="text-center mt-12">
            <Link 
              to="/events"
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-3 rounded-lg font-semibold text-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-300"
            >
              View All Events
            </Link>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Meet The Team
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Our Creative Team - Proud to be part of such a talented group of individuals
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {teamMembers.map((member, index) => (
              <div key={index} className="bg-white rounded-xl shadow-lg p-6 text-center hover:shadow-xl transition-shadow duration-300">
                <img 
                  src={member.image} 
                  alt={member.name}
                  className="w-32 h-32 rounded-full mx-auto mb-6 object-cover"
                />
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {member.name}
                </h3>
                <p className="text-purple-600 font-semibold">
                  {member.role}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-20 bg-gradient-to-r from-purple-600 to-pink-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Subscribe to Our Newsletter
          </h2>
          <p className="text-xl mb-8">
            For exclusive benefits, insider news and our upcoming events
          </p>
          <form className="max-w-md mx-auto flex gap-4">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-white"
            />
            <button
              type="submit"
              className="bg-white text-purple-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors duration-300"
            >
              Subscribe
            </button>
          </form>
          <p className="text-sm mt-4 opacity-80">
            Your personal data is to be used by Dream Craft Events to provide you with the services you requested.
          </p>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Contact Us
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Ready to create magic together? Get in touch with us today!
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Phone className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Phone</h3>
              <p className="text-gray-600">+91 95264 567890</p>
            </div>
            <div className="text-center">
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Email</h3>
              <p className="text-gray-600">contact@dreamcraftevents.com</p>
            </div>
            <div className="text-center">
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPinIcon className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Address</h3>
              <p className="text-gray-600">Kolkata, West Bengal, India</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}