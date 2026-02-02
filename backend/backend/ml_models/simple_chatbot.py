"""
Lightweight fallback chatbot for immediate use
Uses rule-based responses for common Ayurvedic queries
"""

from typing import List, Dict, AsyncIterator
import asyncio
import re
import random

class SimpleFallbackChatbot:
    """
    Simple rule-based chatbot for immediate responses
    No model download required - works instantly!
    """
    
    def __init__(self):
        # Initialize Ayurvedic Remedy Service
        try:
            from services.ayurvedic_remedies import AyurvedicRemedyService
            self.remedy_service = AyurvedicRemedyService()
        except ImportError:
            print("⚠️ Warning: AyurvedicRemedyService not found for Simple Chatbot")
            self.remedy_service = None

        self.knowledge_base = {
            # Common symptoms and remedies
            "headache": {
                "remedies": [
                    "🌿 Apply sandalwood paste on forehead",
                    "🍵 Drink ginger tea with honey",
                    "💆 Massage temples with peppermint oil",
                    "🧘 Practice deep breathing exercises",
                    "💧 Stay hydrated - drink warm water"
                ],
                "herbs": ["Brahmi", "Shankhpushpi", "Jatamansi"]
            },
            "cold": {
                "remedies": [
                    "🍵 Tulsi (Holy Basil) tea with honey",
                    "🌶️ Ginger and turmeric milk (Haldi doodh)",
                    "💨 Steam inhalation with eucalyptus",
                    "🍯 Honey with black pepper powder",
                    "🌿 Chew raw garlic cloves"
                ],
                "herbs": ["Tulsi", "Ginger", "Turmeric", "Black Pepper"]
            },
            "cough": {
                "remedies": [
                    "🍯 Honey with warm water",
                    "🌿 Tulsi leaves with ginger tea",
                    "🥛 Turmeric milk before bed",
                    "🍋 Lemon juice with honey",
                    "🌶️ Black pepper and honey mixture"
                ],
                "herbs": ["Tulsi", "Mulethi (Licorice)", "Vasaka"]
            },
            "sleep|insomnia": {
                "remedies": [
                    "🥛 Warm milk with nutmeg before bed",
                    "🧘 Meditation and deep breathing",
                    "💆 Oil massage on feet and scalp",
                    "🌿 Ashwagandha tea in evening",
                    "📵 Avoid screens 1 hour before sleep"
                ],
                "herbs": ["Ashwagandha", "Brahmi", "Jatamansi", "Shankhpushpi"]
            },
            "digestion|acidity|stomach": {
                "remedies": [
                    "🌿 Drink cumin water (jeera water)",
                    "🍋 Lemon water in morning",
                    "🥥 Coconut water for cooling",
                    "🌱 Fennel seeds after meals",
                    "🍃 Mint and coriander chutney"
                ],
                "herbs": ["Triphala", "Ajwain", "Jeera", "Fennel"]
            },
            "immunity|weak": {
                "remedies": [
                    "🍯 Chyawanprash daily",
                    "🥛 Turmeric milk (Haldi doodh)",
                    "🌿 Tulsi leaves daily",
                    "🍋 Amla juice in morning",
                    "🧘 Regular yoga and pranayama"
                ],
                "herbs": ["Ashwagandha", "Tulsi", "Amla", "Giloy"]
            },
            "stress|anxiety": {
                "remedies": [
                    "🧘 Practice meditation daily",
                    "🌿 Ashwagandha tea",
                    "🍵 Brahmi tea for calmness",
                    "💆 Head massage with coconut oil",
                    "🌅 Morning sun exposure"
                ],
                "herbs": ["Ashwagandha", "Brahmi", "Jatamansi", "Shankhpushpi"]
            },
            "joint|pain|arthritis": {
                "remedies": [
                    "🌿 Turmeric with warm milk",
                    "💆 Massage with sesame oil",
                    "🧘 Gentle yoga and stretching",
                    "🌶️ Ginger tea regularly",
                    "♨️ Warm compress on joints"
                ],
                "herbs": ["Shallaki", "Guggulu", "Ashwagandha", "Turmeric"]
            },
            "itching|rash|skin": {
                "remedies": [
                    "🌿 Apply Neem paste on affected area",
                    "🥥 Coconut oil massage for dryness",
                    "🛁 Bath with oatmeal or baking soda",
                    "🌿 Aloe Vera gel for cooling relief",
                    "🧴 Sandalwood paste application"
                ],
                "herbs": ["Neem", "Manjistha", "Turmeric", "Aloe Vera"]
            },
            "snoring|sleep_apnea": {
                "remedies": [
                    "👃 Nasya (2 drops of ghee in nostrils at night)",
                    "🌬️ Steam inhalation with eucalyptus",
                    "🛌 Sleep on your side, not back",
                    "📉 Weight management (Kapha reduction)",
                    "🥛 Warm turmeric milk before bed"
                ],
                "herbs": ["Pippali", "Ginger", "Tulsi", "Ashwagandha"]
            },
            "infection|fever|flu": {
                "remedies": [
                    "🌿 Giloy juice or decoction",
                    "🍯 Honey and ginger mixture",
                    "🍵 Tulsi and black pepper tea",
                    "🥘 Light diet (Khichdi)",
                    "🛌 Adequate rest and hydration"
                ],
                "herbs": ["Giloy", "Tulsi", "Neem", "Kalmegh"]
            }
        }
        
        self.severity_keywords = [
            "chest pain", "breathing difficulty", "unconscious", "bleeding", "severe", 
            "heart attack", "stroke", "emergency", "suicide", "broken", "fracture",
            "vomiting blood", "fainted", "poison"
        ]
        
        self.general_tips = [
            "🌅 Wake up early (Brahma Muhurta)",
            "🧘 Practice yoga and pranayama daily",
            "🥗 Eat fresh, seasonal, sattvic foods",
            "💧 Drink warm water throughout day",
            "😴 Sleep by 10 PM for best health",
            "🚫 Avoid processed and stale foods",
            "🌿 Use herbs like Turmeric and Jeera daily"
        ]
    
    def is_ready(self):
        return True
    
    async def generate_response_stream(self, messages: List[Dict[str, str]]) -> AsyncIterator[str]:
        """Generate compassionate, doctor-style Ayurvedic responses"""
        
        # Get the last user message
        user_message = ""
        for msg in reversed(messages):
            if msg.get('role') == 'user':
                user_message = msg.get('content', '').lower()
                break
        
        if not user_message:
            yield "🙏 **Namaste! I am Vaidya Dhanvantari.**\n\nI am here to understand your body's constitution and guide you back to health using nature's wisdom.\n\nHow may I serve your health today?"
            return

        # 1. EMERGENCY CHECK
        if any(keyword in user_message for keyword in self.severity_keywords):
            yield "🚨 **URGENT MEDICAL NOTICE** 🚨\n\n"
            yield "My dear friend, the symptoms you are describing ('" + user_message[:50] + "...') indicate a critical condition.\n\n"
            yield "**As an AI Vaidya, I cannot treat emergencies.**\n"
            yield "Please visit the nearest hospital **immediately**.\n"
            return
        
        # 2. ALLOPATHY CHECK
        if any(word in user_message for word in ['tablet', 'capsule', 'antibiotic', 'english', 'allopathy']):
             yield "🙏 **A Note on Medicines**\n\n"
             yield "In Ayurveda, we treat the *root cause*, not just the symptoms. I do not prescribe chemical or allopathic medicines.\n\n"
             yield "However, I can suggest potent **Herbal Alternatives** that work with your body's natural healing intelligence.\n\n"

        # 3. DIRECT HERB/MEDICINE LOOKUP (Exact Match)
        user_message_clean = user_message.lower().strip()
        
        # Check if user is asking about a specific medicine in our database
        if self.remedy_service:
            found_medicine_remedies = self.remedy_service.get_medicine_remedies(user_message_clean)
            if found_medicine_remedies and found_medicine_remedies[0].get('name') != 'Guduchi (Giloy)': # Check if it's not the default fallback
                 yield f"🙏 **Ayurvedic Perspective on {user_message_clean.title()}**\n\n"
                 yield "While this is a modern medicine, Ayurveda offers natural alternatives that support the same function:\n\n"
                 for remedy in found_medicine_remedies:
                     yield f"🌿 **{remedy['name']}**\n"
                     yield f"• **Usage**: {remedy['usage']}\n"
                     yield f"• **Benefits**: {remedy['benefits']}\n\n"
                 return

        # 4. DOSHA ANALYSIS (Simple inference)
        dosha_imbalance = self._analyze_dosha(user_message)
        
        # Search knowledge base (Improved)
        found_data = None
        condition_name = ""
        
        # Try to find specific condition match first
        for condition, data in self.knowledge_base.items():
            # Check if any keyword in the condition key (separated by |) exists in user message
            keywords = condition.split('|')
            if any(k in user_message for k in keywords):
                found_data = data
                condition_name = keywords[0].title()
                break
        
        # GENERATE DOCTOR RESPONSE
        response = ""
        
        if found_data:
            # Intro - be specific to the condition found
            response += f"🙏 **Ayurvedic Diagnosis: {condition_name}**\n\n"
            if dosha_imbalance:
                response += f"It appears there is an aggravation of **{dosha_imbalance} Dosha** related to your {condition_name.lower()}.\n\n"
            else:
                response += f"I understand you are experiencing **{condition_name}**. Let us restore balance naturally.\n\n"
            
            # 1. Aushadhi (Herbs)
            response += "🌿 **Aushadhi (Healing Herbs):**\n"
            for herb in found_data['herbs']:
                response += f"• **{herb}**: Specific action for {condition_name}.\n"
            response += "\n"
            
            # 2. Upashaya (Home Remedies)
            response += "🍵 **Upashaya (Home Remedies):**\n"
            for remedy in found_data['remedies'][:3]:
                response += f"• {remedy}\n"
            response += "\n"
            
            # 3. Pathya (Diet/Lifestyle)
            response += "🥗 **Pathya (Recommended Lifestyle):**\n"
            response += "• Eat warm, fresh, easy-to-digest meals.\n"
            response += "• " + self.general_tips[random.randint(0, len(self.general_tips)-1)] + "\n"
            
            # Outro
            response += "\n💡 *Vaidya's Note: Consistency is key in Ayurveda. Follow these for 3-5 days.*"
            
        else:
            # General Doctor Response - Try to be less generic by echoing the user
            response += "🙏 **I hear your concern.**\n\n"
            response += f"You mentioned: *\"{user_message}\"*\n\n"
            response += "While my immediate knowledge base doesn't have a specific protocol for this exact phrase, holistic healing starts with balancing the three pillars of life (Ahara, Nidra, Brahmacharya).\n\n"
            
            if dosha_imbalance:
                 response += f"Based on your words, I sense a **{dosha_imbalance}** imbalance.\n\n"

            response += "**Universal Ayurvedic Recommendations:**\n"
            response += "1. **Digestive Fire (Agni)**: Sip warm water with cumin to clear toxins (Ama).\n"
            response += "2. **Routine (Dinacharya)**: Wake up before sunrise and sleep by 10 PM.\n"
            response += "3. **Mind**: Practice 5 minutes of Anulom Vilom pranayama.\n\n"
            response += "Could you describe your symptoms using keywords like *headache*, *cold*, *digestion*, *joint pain*, or *stress*?"

        # Stream the structured response
        for char in response:
            yield char
            await asyncio.sleep(0.005)

    def _analyze_dosha(self, text: str) -> str:
        """Infer potential Dosha imbalance from keywords"""
        pitta_keywords = ['burning', 'heat', 'redness', 'acidity', 'anger', 'inflammation', 'fever', 'rash']
        vata_keywords = ['pain', 'dry', 'gas', 'anxiety', 'insomnia', 'rough', 'cold', 'joint', 'worry']
        kapha_keywords = ['heavy', 'mucus', 'weight', 'sleepy', 'cold', 'cough', 'congestion', 'lazy']
        
        scores = {'Pitta (Fire)': 0, 'Vata (Air)': 0, 'Kapha (Earth)': 0}
        
        for word in text.split():
            if word in pitta_keywords: scores['Pitta (Fire)'] += 1
            if word in vata_keywords: scores['Vata (Air)'] += 1
            if word in kapha_keywords: scores['Kapha (Earth)'] += 1
            
        # Return the dominant dosha if score > 0
        best_dosha = max(scores, key=scores.get)
        if scores[best_dosha] > 0:
            return best_dosha
        return None
