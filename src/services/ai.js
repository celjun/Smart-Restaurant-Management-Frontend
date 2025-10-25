/**
 * AI Service
 * 
 * Stub for future backend AI integration.
 * Currently uses client-side logic; replace with API calls in Phase 2.
 */

const AI_API_BASE = import.meta.env.VITE_AI_API_URL || '';

/**
 * Get personalized recommendations from AI
 * @param {Object} params - { userId, orderHistory, preferences }
 * @returns {Promise<Array>} - Array of recommended menu items
 */
export const getRecommendations = async (params) => {
  // TODO: Replace with actual API call
  // return fetch(`${AI_API_BASE}/ai/recommendations`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(params)
  // }).then(res => res.json());
  
  // For now, return empty - logic is in AIAssistant component
  return Promise.resolve([]);
};

/**
 * Send a chat message to the AI assistant
 * @param {Object} params - { message, userId?, context? }
 * @returns {Promise<Object>} - { response: string }
 */
export const sendChatMessage = async (params) => {
  // TODO: Replace with actual API call
  // return fetch(`${AI_API_BASE}/ai/chat`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(params)
  // }).then(res => res.json());
  
  // For now, return empty - logic is in AIAssistant component
  return Promise.resolve({ response: '' });
};

/**
 * Get AI-generated specials or promotions
 * @returns {Promise<Array>} - Array of special items
 */
export const getAISpecials = async () => {
  // TODO: Replace with actual API call
  return Promise.resolve([]);
};

export default {
  getRecommendations,
  sendChatMessage,
  getAISpecials
};
