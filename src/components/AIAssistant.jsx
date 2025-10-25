import React, { useState, useEffect, useContext, useRef } from 'react';
import { AuthContext } from '../context/AuthenticationContext';
import menuItems from '../data/menuItems';

/**
 * AIAssistant - Smart chatbot for personalized recommendations and queries
 * 
 * PHASE 1: Client-side logic for recommendations and common queries
 * PHASE 2 (Backend AI Integration):
 * - Replace processQuery() with POST /api/ai/chat
 * - Use OpenAI, Anthropic, or custom LLM for natural language understanding
 * - Store chat history in database per user
 * - Add semantic search over menu items (vector embeddings)
 * - Implement recommendation engine based on collaborative filtering
 * 
 * @teammate: Main integration point is processQuery() and handleSend()
 * See src/services/ai.js for API stub functions to implement.
 * 
 * Features to enhance:
 * - Voice input/output
 * - Multi-language support
 * - Sentiment analysis for feedback
 * - Proactive suggestions based on time of day
 */
const AIAssistant = () => {
  const { user } = useContext(AuthContext);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, sender: 'ai', text: '👋 Hi! I\'m your Smart Restaurant assistant. Ask me about our menu, specials, or get personalized recommendations!' }
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Get user's order history
  const getUserOrders = () => {
    if (!user?.email) return [];
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    return orders.filter(o => o.userEmail === user.email || o.paymentInfo?.payerName === user.name);
  };

  // Get all menu items
  const getMenuItems = () => {
    const stored = JSON.parse(localStorage.getItem('menuItems') || 'null');
    return Array.isArray(stored) && stored.length > 0 ? stored : menuItems;
  };

  // Generate personalized recommendations
  const getRecommendations = () => {
    const orders = getUserOrders();
    const menu = getMenuItems().filter(item => item.available !== false);
    
    if (orders.length === 0) {
      // No order history - recommend popular items
      const popular = menu
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      return `Since you're new here, I recommend trying our popular items:\n\n${popular.map(item => `• ${item.name} - ${item.description || 'A customer favorite!'}`).join('\n')}`;
    }

    // Get previously ordered items
    const orderedItems = new Set();
    orders.forEach(order => {
      order.items?.forEach(item => orderedItems.add(item.name.toLowerCase()));
    });

    // Find similar items not yet ordered
    const recommendations = menu
      .filter(item => !orderedItems.has(item.name.toLowerCase()))
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    if (recommendations.length === 0) {
      return "You've tried most of our menu! 🎉 Keep an eye out for our seasonal specials.";
    }

    return `Based on your order history, you might enjoy:\n\n${recommendations.map(item => `• ${item.name} - ${item.description || 'Highly recommended!'}`).join('\n')}`;
  };

  // Get specials of the day
  const getSpecials = () => {
    const menu = getMenuItems().filter(item => item.available !== false);
    const specials = menu
      .filter(item => item.category === 'Mains')
      .sort(() => Math.random() - 0.5)
      .slice(0, 2);
    
    return `Today's Specials:\n\n${specials.map(item => `• ${item.name} - ${item.description || 'Chef\'s special!'}`).join('\n')}`;
  };

  // Get dietary information
  const getDietaryInfo = (query) => {
    const menu = getMenuItems().filter(item => item.available !== false);
    const lowerQuery = query.toLowerCase();
    
    let filter = '';
    if (lowerQuery.includes('vegetarian')) filter = 'vegetarian';
    else if (lowerQuery.includes('vegan')) filter = 'vegan';
    else if (lowerQuery.includes('gluten')) filter = 'gluten-free';
    else if (lowerQuery.includes('dairy')) filter = 'dairy-free';
    
    if (!filter) {
      return 'We offer vegetarian, vegan, gluten-free, and dairy-free options! Which dietary preference would you like to know about?';
    }

    const filtered = menu.filter(item => 
      item.dietary?.some(d => d.toLowerCase().includes(filter))
    );

    if (filtered.length === 0) {
      return `We don't currently have ${filter} items available, but please ask our staff about customizing any dish!`;
    }

    return `${filter.charAt(0).toUpperCase() + filter.slice(1)} options:\n\n${filtered.map(item => `• ${item.name}${item.dietary ? ` (${item.dietary.join(', ')})` : ''}`).join('\n')}`;
  };

  // Process user query
  const processQuery = (query) => {
    const lowerQuery = query.toLowerCase();
    
    // Recommendations
    if (lowerQuery.includes('recommend') || lowerQuery.includes('suggest') || lowerQuery.includes('what should i')) {
      return getRecommendations();
    }
    
    // Specials
    if (lowerQuery.includes('special') || lowerQuery.includes('today')) {
      return getSpecials();
    }
    
    // Dietary
    if (lowerQuery.includes('vegetarian') || lowerQuery.includes('vegan') || 
        lowerQuery.includes('gluten') || lowerQuery.includes('dairy') || 
        lowerQuery.includes('dietary') || lowerQuery.includes('allerg')) {
      return getDietaryInfo(query);
    }
    
    // Hours
    if (lowerQuery.includes('hour') || lowerQuery.includes('open') || lowerQuery.includes('close')) {
      return 'We\'re open:\n• Monday - Friday: 11:00 AM - 10:00 PM\n• Saturday - Sunday: 10:00 AM - 11:00 PM';
    }
    
    // Reservations
    if (lowerQuery.includes('reserv') || lowerQuery.includes('book')) {
      return 'You can make a reservation through our Reservations page! We accept bookings for parties of 1-50 guests.';
    }
    
    // Delivery
    if (lowerQuery.includes('deliver') || lowerQuery.includes('pickup')) {
      return 'We offer both delivery and pickup! You can choose your preferred option when checking out your order.';
    }
    
    // Menu
    if (lowerQuery.includes('menu')) {
      const menu = getMenuItems().filter(item => item.available !== false);
      const categories = [...new Set(menu.map(item => item.category))];
      return `Our menu features:\n${categories.map(cat => `• ${cat}`).join('\n')}\n\nCheck out the Menu page to browse all items!`;
    }

    // Default response
    return "I can help you with:\n• Personalized recommendations\n• Today's specials\n• Dietary information\n• Hours and reservations\n• Menu questions\n\nWhat would you like to know?";
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = { id: Date.now(), sender: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);

    // Simulate AI processing delay
    setTimeout(() => {
      const aiResponse = processQuery(input);
      const aiMessage = { id: Date.now() + 1, sender: 'ai', text: aiResponse };
      setMessages(prev => [...prev, aiMessage]);
    }, 500);

    setInput('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Chat bubble toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="btn btn-primary"
        style={{
          position: 'fixed',
          bottom: '1.5rem',
          right: '1.5rem',
          borderRadius: '50%',
          width: '60px',
          height: '60px',
          fontSize: '1.5rem',
          zIndex: 1000,
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
        }}
        aria-label="AI Assistant"
      >
        {isOpen ? '✕' : '🤖'}
      </button>

      {/* Chat window */}
      {isOpen && (
        <div
          className="card shadow"
          style={{
            position: 'fixed',
            bottom: '6rem',
            right: '1.5rem',
            width: '350px',
            maxHeight: '500px',
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <div className="card-body p-4" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <h3 className="card-title text-lg mb-3">AI Assistant</h3>
            
            {/* Messages */}
            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                marginBottom: '1rem',
                maxHeight: '350px'
              }}
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className="mb-3"
                  style={{
                    display: 'flex',
                    justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start'
                  }}
                >
                  <div
                    className={msg.sender === 'user' ? 'badge badge-primary' : 'badge'}
                    style={{
                      padding: '.75rem',
                      borderRadius: '.5rem',
                      maxWidth: '80%',
                      textAlign: 'left',
                      whiteSpace: 'pre-wrap',
                      fontSize: '.85rem',
                      lineHeight: '1.4'
                    }}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="flex gap-05">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything..."
                className="input flex-1"
                style={{ fontSize: '.9rem' }}
              />
              <button
                onClick={handleSend}
                className="btn btn-primary btn-sm"
                disabled={!input.trim()}
              >
                Send
              </button>
            </div>

            {/* Quick actions */}
            <div className="flex gap-05 mt-2 flex-wrap">
              <button
                onClick={() => {
                  setInput('What do you recommend?');
                  setTimeout(handleSend, 100);
                }}
                className="btn btn-ghost btn-sm text-xs"
              >
                Recommendations
              </button>
              <button
                onClick={() => {
                  setInput("What's special today?");
                  setTimeout(handleSend, 100);
                }}
                className="btn btn-ghost btn-sm text-xs"
              >
                Specials
              </button>
              <button
                onClick={() => {
                  setInput('Vegetarian options?');
                  setTimeout(handleSend, 100);
                }}
                className="btn btn-ghost btn-sm text-xs"
              >
                Dietary
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AIAssistant;
