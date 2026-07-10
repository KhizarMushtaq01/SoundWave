import { useState } from 'react';
import { FaCalendarAlt, FaMapMarkerAlt, FaClock, FaTicketAlt, FaHeart, FaRegHeart, FaCreditCard, FaPaypal, FaGooglePay, FaApplePay, FaTimes, FaCheckCircle } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';

const EVENTS = [
  { 
    id: 1, 
    title: 'SoundWave Music Festival 2025', 
    artist: 'Various Artists', 
    date: '2025-07-15', 
    time: '6:00 PM', 
    venue: 'Madison Square Garden', 
    city: 'New York, NY', 
    type: 'Festival', 
    price: 89, 
    image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800&h=400&fit=crop',
    genre: 'Pop, Rock, Electronic', 
    attendees: 12400,
    description: 'The biggest music festival of the year featuring top artists from around the world.'
  },
  { 
    id: 2, 
    title: 'Jazz Under The Stars', 
    artist: 'Miles Davis Tribute', 
    date: '2025-06-20', 
    time: '8:00 PM', 
    venue: 'Hollywood Bowl', 
    city: 'Los Angeles, CA', 
    type: 'Concert', 
    price: 55, 
    image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&h=400&fit=crop', 
    genre: 'Jazz', 
    attendees: 3200,
    description: 'An enchanting evening of smooth jazz under the stars.'
  },
  { 
    id: 3, 
    title: 'Electronic Pulse Live', 
    artist: 'DJ Nova & Friends', 
    date: '2025-08-02', 
    time: '10:00 PM', 
    venue: 'Brooklyn Mirage', 
    city: 'Brooklyn, NY', 
    type: 'Club Night', 
    price: 35, 
    image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&h=400&fit=crop', 
    genre: 'Electronic, Dance', 
    attendees: 5800,
    description: 'Experience the best electronic music with stunning visuals.'
  },
  { 
    id: 4, 
    title: 'Indie Showcase 2025', 
    artist: 'Various Indie Artists', 
    date: '2025-06-28', 
    time: '7:00 PM', 
    venue: 'The Fillmore', 
    city: 'San Francisco, CA', 
    type: 'Showcase', 
    price: 30, 
    image: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=800&h=400&fit=crop', 
    genre: 'Indie, Alternative', 
    attendees: 1500,
    description: 'Discover the best up-and-coming indie artists.'
  },
  { 
    id: 5, 
    title: 'Hip-Hop Summer Tour', 
    artist: 'Top Hip-Hop Artists', 
    date: '2025-07-22', 
    time: '7:30 PM', 
    venue: 'Barclays Center', 
    city: 'Brooklyn, NY', 
    type: 'Tour', 
    price: 75, 
    image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&h=400&fit=crop', 
    genre: 'Hip-Hop, R&B', 
    attendees: 19000,
    description: 'The hottest hip-hop artists live on stage.'
  },
  { 
    id: 6, 
    title: 'Classical Nights', 
    artist: 'New York Philharmonic', 
    date: '2025-07-05', 
    time: '7:00 PM', 
    venue: 'Carnegie Hall', 
    city: 'New York, NY', 
    type: 'Orchestra', 
    price: 120, 
    image: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=800&h=400&fit=crop', 
    genre: 'Classical', 
    attendees: 2800,
    description: 'Experience the beauty of classical music performed live.'
  },
];

const TYPE_COLORS = { 
  Festival: '#FF6B9D', 
  Concert: '#74b9ff', 
  'Club Night': '#a29bfe', 
  Showcase: '#55efc4', 
  Tour: '#fdcb6e', 
  Orchestra: '#e17055' 
};

// Ticket quantity options
const TICKET_TYPES = [
  { id: 'general', name: 'General Admission', price: 0 },
  { id: 'vip', name: 'VIP Experience', price: 100 },
  { id: 'early', name: 'Early Bird', price: -20 },
];

export default function Events() {
  const [liked, setLiked] = useState({});
  const [filter, setFilter] = useState('all');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [ticketType, setTicketType] = useState('general');
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [processing, setProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const types = ['all', ...new Set(EVENTS.map(e => e.type))];
  const filtered = filter === 'all' ? EVENTS : EVENTS.filter(e => e.type === filter);

  const toggleLike = (id, e) => { 
    e.stopPropagation(); 
    setLiked(l => ({...l, [id]: !l[id]}));
    toast.success(liked[id] ? 'Removed from favorites' : 'Added to favorites');
  };

  const handleGetTickets = (event, e) => {
    e.stopPropagation();
    if (!user) {
      toast.error('Please login to purchase tickets');
      navigate('/login');
      return;
    }
    setSelectedEvent(event);
    setShowCheckout(true);
    setTicketType('general');
    setQuantity(1);
  };

  const calculateTotal = () => {
    const basePrice = selectedEvent?.price || 0;
    const ticketAdjustment = TICKET_TYPES.find(t => t.id === ticketType)?.price || 0;
    const pricePerTicket = basePrice + ticketAdjustment;
    return pricePerTicket * quantity;
  };

  const handlePayment = async () => {
    setProcessing(true);
    
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Create order object
    const order = {
      id: Math.random().toString(36).substr(2, 9),
      event: selectedEvent,
      ticketType: TICKET_TYPES.find(t => t.id === ticketType),
      quantity: quantity,
      total: calculateTotal(),
      paymentMethod: paymentMethod,
      date: new Date().toISOString(),
      status: 'confirmed'
    };
    
    // Save to localStorage (in real app, send to backend)
    const existingOrders = JSON.parse(localStorage.getItem('ticketOrders') || '[]');
    existingOrders.push(order);
    localStorage.setItem('ticketOrders', JSON.stringify(existingOrders));
    
    setProcessing(false);
    setShowCheckout(false);
    setShowSuccess(true);
    
    setTimeout(() => {
      setShowSuccess(false);
      setSelectedEvent(null);
    }, 3000);
  };

  return (
    <div className="fade-in" style={{ padding: '0 0 32px' }}>
      {/* Hero Section */}
      <div style={{ background: 'linear-gradient(135deg, #1a0a2e 0%, #121212 100%)', padding: '48px 32px 36px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position:'absolute', top:0, left:0, right:0, bottom:0, backgroundImage:'radial-gradient(circle at 70% 30%, rgba(187,134,252,0.12) 0%, transparent 60%)' }}/>
        <div style={{ position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
            <div style={{ fontSize: '52px' }}>🎪</div>
            <div>
              <h1 style={{ fontSize: 'clamp(28px,5vw,52px)', fontWeight: 900, marginBottom: '6px' }}>Live Events</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '16px' }}>Concerts, festivals & live shows near you</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {types.map(t => (
              <button key={t} onClick={() => setFilter(t)} style={{ 
                padding: '8px 18px', 
                borderRadius: '100px', 
                border: 'none', 
                cursor: 'pointer', 
                fontWeight: 700, 
                fontSize: '13px', 
                textTransform: 'capitalize', 
                transition: 'all 0.2s', 
                background: filter === t ? '#fff' : 'rgba(255,255,255,0.1)', 
                color: filter === t ? '#000' : '#fff' 
              }}>
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Events Grid */}
      <div style={{ padding: '32px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '24px', maxWidth: '1400px' }}>
        {filtered.map(event => (
          <div key={event.id} className="music-card" style={{ 
            background: 'var(--bg-secondary)', 
            borderRadius: '16px', 
            overflow: 'hidden', 
            border: '1px solid var(--border)',
            transition: 'transform 0.3s, box-shadow 0.3s'
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.3)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}>
            <div style={{ position: 'relative' }}>
              <img src={event.image} alt={event.title} style={{ width: '100%', height: '200px', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', top: '12px', left: '12px', background: TYPE_COLORS[event.type] || '#666', color: '#000', padding: '4px 12px', borderRadius: '100px', fontSize: '11px', fontWeight: 800 }}>
                {event.type}
              </div>
              <button onClick={e => toggleLike(event.id, e)} style={{ 
                position: 'absolute', 
                top: '12px', 
                right: '12px', 
                background: 'rgba(0,0,0,0.5)', 
                border: 'none', 
                color: liked[event.id] ? '#ff4444' : '#fff', 
                width: '36px', 
                height: '36px', 
                borderRadius: '50%', 
                cursor: 'pointer', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                backdropFilter: 'blur(10px)',
                transition: 'transform 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
                {liked[event.id] ? <FaHeart size={14}/> : <FaRegHeart size={14}/>}
              </button>
            </div>
            <div style={{ padding: '20px' }}>
              <h3 style={{ fontSize: '17px', fontWeight: 800, marginBottom: '4px', lineHeight: 1.3 }}>{event.title}</h3>
              <p style={{ color: 'var(--accent)', fontSize: '13px', fontWeight: 600, marginBottom: '14px' }}>{event.artist}</p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '12px', marginBottom: '12px', lineHeight: 1.4 }}>{event.description}</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                {[
                  [<FaCalendarAlt/>, new Date(event.date).toLocaleDateString('en-US',{weekday:'short',month:'long',day:'numeric',year:'numeric'})],
                  [<FaClock/>, event.time],
                  [<FaMapMarkerAlt/>, `${event.venue} · ${event.city}`]
                ].map(([icon, text], i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ color: 'var(--text-muted)', fontSize: '12px', flexShrink: 0 }}>{icon}</span>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '13px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{text}</span>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '2px' }}>Starting from</p>
                  <p style={{ fontSize: '24px', fontWeight: 900, color: 'var(--accent)' }}>${event.price}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '2px' }}>{event.attendees.toLocaleString()} attending</p>
                  <button onClick={e => handleGetTickets(event, e)} style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '6px', 
                    background: 'var(--accent)', 
                    color: '#000', 
                    border: 'none', 
                    padding: '10px 20px', 
                    borderRadius: '100px', 
                    fontWeight: 700, 
                    fontSize: '13px', 
                    cursor: 'pointer', 
                    transition: 'transform 0.15s' 
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
                    <FaTicketAlt size={11}/> Get Tickets
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Checkout Modal */}
      {showCheckout && selectedEvent && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.8)',
          backdropFilter: 'blur(8px)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }} onClick={() => setShowCheckout(false)}>
          <div style={{
            background: 'var(--bg-primary)',
            borderRadius: '20px',
            maxWidth: '550px',
            width: '100%',
            maxHeight: '90vh',
            overflow: 'auto',
            position: 'relative'
          }} onClick={e => e.stopPropagation()}>
            {/* Modal Header */}
            <div style={{
              padding: '24px',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h2 style={{ fontSize: '24px', fontWeight: 900 }}>Checkout</h2>
              <button onClick={() => setShowCheckout(false)} style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                fontSize: '20px'
              }}>
                <FaTimes />
              </button>
            </div>

            {/* Event Summary */}
            <div style={{ padding: '24px', borderBottom: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', gap: '16px' }}>
                <img src={selectedEvent.image} alt={selectedEvent.title} style={{ width: '80px', height: '80px', borderRadius: '8px', objectFit: 'cover' }} />
                <div>
                  <h3 style={{ fontWeight: 800, marginBottom: '4px' }}>{selectedEvent.title}</h3>
                  <p style={{ color: 'var(--accent)', fontSize: '13px', marginBottom: '4px' }}>{selectedEvent.artist}</p>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                    {new Date(selectedEvent.date).toLocaleDateString()} · {selectedEvent.venue}
                  </p>
                </div>
              </div>
            </div>

            {/* Ticket Selection */}
            <div style={{ padding: '24px', borderBottom: '1px solid var(--border)' }}>
              <h3 style={{ fontWeight: 700, marginBottom: '16px' }}>Select Tickets</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
                {TICKET_TYPES.map(type => {
                  const price = selectedEvent.price + type.price;
                  const savings = type.price < 0 ? `Save $${Math.abs(type.price)}` : type.price > 0 ? `+$${type.price}` : null;
                  
                  return (
                    <label key={type.id} style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px',
                      background: ticketType === type.id ? 'rgba(29,185,84,0.1)' : 'var(--bg-secondary)',
                      border: ticketType === type.id ? '1px solid var(--accent)' : '1px solid var(--border)',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span style={{ fontWeight: 700 }}>{type.name}</span>
                        {savings && <span style={{ fontSize: '11px', color: type.price < 0 ? 'var(--accent)' : 'var(--text-muted)' }}>{savings}</span>}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontWeight: 700 }}>${price}</span>
                        <input
                          type="radio"
                          name="ticketType"
                          value={type.id}
                          checked={ticketType === type.id}
                          onChange={() => setTicketType(type.id)}
                          style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                        />
                      </div>
                    </label>
                  );
                })}
              </div>

              {/* Quantity */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', background: 'var(--bg-secondary)', borderRadius: '12px' }}>
                <span style={{ fontWeight: 700 }}>Quantity</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    border: '1px solid var(--border)',
                    background: 'none',
                    color: '#fff',
                    cursor: 'pointer',
                    fontSize: '18px'
                  }}>-</button>
                  <span style={{ fontWeight: 700, minWidth: '40px', textAlign: 'center' }}>{quantity}</span>
                  <button onClick={() => setQuantity(Math.min(10, quantity + 1))} style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    border: '1px solid var(--border)',
                    background: 'none',
                    color: '#fff',
                    cursor: 'pointer',
                    fontSize: '18px'
                  }}>+</button>
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div style={{ padding: '24px', borderBottom: '1px solid var(--border)' }}>
              <h3 style={{ fontWeight: 700, marginBottom: '16px' }}>Payment Method</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                {[
                  { id: 'card', name: 'Credit Card', icon: <FaCreditCard /> },
                  { id: 'paypal', name: 'PayPal', icon: <FaPaypal /> },
                  { id: 'google', name: 'Google Pay', icon: <FaGooglePay /> },
                  { id: 'apple', name: 'Apple Pay', icon: <FaApplePay /> }
                ].map(method => (
                  <button key={method.id} onClick={() => setPaymentMethod(method.id)} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '12px',
                    background: paymentMethod === method.id ? 'rgba(29,185,84,0.1)' : 'var(--bg-secondary)',
                    border: paymentMethod === method.id ? '1px solid var(--accent)' : '1px solid var(--border)',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    color: '#fff',
                    transition: 'all 0.2s'
                  }}>
                    {method.icon}
                    <span>{method.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Total and Checkout */}
            <div style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', fontSize: '18px' }}>
                <span>Total</span>
                <span style={{ fontWeight: 900, color: 'var(--accent)', fontSize: '24px' }}>${calculateTotal()}</span>
              </div>
              <button onClick={handlePayment} disabled={processing} style={{
                width: '100%',
                padding: '16px',
                background: 'var(--accent)',
                color: '#000',
                border: 'none',
                borderRadius: '100px',
                fontWeight: 800,
                fontSize: '16px',
                cursor: processing ? 'not-allowed' : 'pointer',
                opacity: processing ? 0.7 : 1,
                transition: 'transform 0.15s'
              }}
              onMouseEnter={e => !processing && (e.currentTarget.style.transform = 'scale(1.02)')}
              onMouseLeave={e => !processing && (e.currentTarget.style.transform = 'scale(1)')}>
                {processing ? 'Processing...' : `Pay $${calculateTotal()}`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccess && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.8)',
          backdropFilter: 'blur(8px)',
          zIndex: 1001,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{
            background: 'var(--bg-primary)',
            borderRadius: '20px',
            padding: '40px',
            textAlign: 'center',
            maxWidth: '400px',
            animation: 'fadeIn 0.3s ease'
          }}>
            <FaCheckCircle size={60} color="var(--accent)" style={{ marginBottom: '20px' }} />
            <h2 style={{ fontSize: '24px', fontWeight: 900, marginBottom: '12px' }}>Payment Successful!</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '8px' }}>
              Your tickets have been booked successfully.
            </p>
            <p style={{ color: 'var(--accent)', fontSize: '14px' }}>
              Check your email for the e-tickets.
            </p>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </div>
  );
}