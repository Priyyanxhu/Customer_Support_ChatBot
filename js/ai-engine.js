/**
 * NexusAI Natural Language & Customer Support AI Engine
 * Provides intelligent intent recognition, sentiment scoring, entity extraction,
 * contextual dialogue state machine, and optional external LLM (Gemini/OpenAI) support.
 */

class AIEngine {
  constructor() {
    this.conversationState = {
      step: "IDLE", // IDLE | AWAITING_ORDER_ID_TRACK | RETURN_FLOW | ESCALATED_AGENT
      contextData: {},
      messageHistory: []
    };
  }

  // Sentiment Analysis with score (-1.0 to +1.0)
  analyzeSentiment(text) {
    const lower = text.toLowerCase();
    const negativeKeywords = [
      "angry", "furious", "terrible", "worst", "hate", "scam", "broken", 
      "defective", "horrible", "stolen", "lost", "ridiculous", "unacceptable", 
      "disappointed", "never buying", "useless", "sucks", "lawsuit", "refund now",
      "waste of money", "cheat", "cheat", "trash", "bad experience", "complaint"
    ];
    const positiveKeywords = [
      "love", "amazing", "great", "excellent", "wonderful", "perfect", 
      "awesome", "happy", "thank you", "thanks", "helpful", "good job", 
      "impressed", "fast", "fantastic", "pleased", "recommend"
    ];

    let negCount = 0;
    let posCount = 0;

    negativeKeywords.forEach(word => {
      if (lower.includes(word)) negCount++;
    });
    positiveKeywords.forEach(word => {
      if (lower.includes(word)) posCount++;
    });

    let score = 0;
    if (negCount > 0 || posCount > 0) {
      score = (posCount - negCount) / Math.max(posCount + negCount, 1);
    }

    let sentiment = "Neutral";
    if (score <= -0.25 || negCount >= 2) sentiment = "Frustrated";
    else if (score >= 0.25 || posCount >= 2) sentiment = "Delighted";

    return { sentiment, score, isFrustrated: sentiment === "Frustrated" };
  }

  // Extract Order ID like ORD-9824 or 9824
  extractOrderId(text) {
    const regex = /\b(?:ORD-)?(\d{4})\b/i;
    const match = text.match(regex);
    if (match) {
      const orderNum = match[1];
      const orders = StorageManager.getOrders();
      return orders.find(o => o.id.toUpperCase() === `ORD-${orderNum}` || o.id === match[0].toUpperCase()) || null;
    }
    return null;
  }

  // Process incoming user message and return response payload
  async processMessage(userText, options = {}) {
    const text = userText.trim();
    const lower = text.toLowerCase();
    const sentimentResult = this.analyzeSentiment(text);

    // Update history
    this.conversationState.messageHistory.push({
      sender: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sentiment: sentimentResult.sentiment
    });

    const settings = StorageManager.getSettings();

    // Check if an external LLM key is configured and selected
    if (settings.apiProvider === 'gemini' && settings.apiKey) {
      try {
        const geminiReply = await this.callGeminiAPI(text, settings.apiKey);
        if (geminiReply) {
          return this.formatBotResponse(geminiReply, { sentimentResult });
        }
      } catch (err) {
        console.warn("Gemini API call failed, falling back to local engine:", err);
      }
    }

    // Handled by state machine if already in a multi-step flow
    if (this.conversationState.step === "AWAITING_ORDER_ID_TRACK") {
      const order = this.extractOrderId(text);
      if (order) {
        this.conversationState.step = "IDLE";
        return {
          text: `Found your order **#${order.id}**! Here is the live status and route timeline:`,
          type: "order_timeline",
          order,
          sentimentResult
        };
      } else {
        return {
          text: `I couldn't find an order with that number. Please check the ID (e.g. **#ORD-9824**, **#ORD-7319**, or **#ORD-6120**), or ask me to list your recent orders.`,
          type: "text",
          quickReplies: ["View Recent Orders", "Talk to Human Agent", "Back to Main Menu"],
          sentimentResult
        };
      }
    }

    // Step: Return Flow
    if (this.conversationState.step === "RETURN_FLOW") {
      const order = this.extractOrderId(text);
      if (order) {
        this.conversationState.step = "IDLE";
        return {
          text: `I've opened the automated return wizard for **#${order.id}**. Select the return reason below to generate your free prepaid shipping label:`,
          type: "return_wizard",
          order,
          sentimentResult
        };
      }
    }

    // 1. Check for live human agent handoff request or extreme frustration
    if (
      lower.includes("human") || 
      lower.includes("agent") || 
      lower.includes("representative") || 
      lower.includes("real person") || 
      lower.includes("speak to someone") || 
      lower.includes("escalate") ||
      (sentimentResult.isFrustrated && settings.autoEscalateFrustration && lower.length > 20)
    ) {
      return {
        text: sentimentResult.isFrustrated
          ? `I can hear your frustration, and I sincerely apologize for the trouble! I am immediately escalating your request to our Senior Customer Success Specialist.`
          : `Connecting you with a live specialist right away. Please hold on while I transfer our chat history...`,
        type: "agent_handoff",
        sentimentResult,
        quickReplies: ["Cancel Escalation", "Continue with AI"]
      };
    }

    // 2. Order Tracking & Status
    if (
      lower.includes("track") || 
      lower.includes("where is my order") || 
      lower.includes("order status") || 
      lower.includes("delivery status") || 
      lower.includes("package") ||
      lower.includes("when will it arrive") ||
      lower.includes("has it shipped")
    ) {
      const order = this.extractOrderId(text);
      if (order) {
        return {
          text: `Here is the real-time tracking breakdown for **#${order.id}**:`,
          type: "order_timeline",
          order,
          sentimentResult,
          quickReplies: ["Track another order", "Start a return", "Return to Store"]
        };
      } else {
        const orders = StorageManager.getOrders();
        this.conversationState.step = "AWAITING_ORDER_ID_TRACK";
        return {
          text: `I can look up your shipment right away! Do you have your order number handy? Here are your recent orders:`,
          type: "order_selector",
          orders: orders.slice(0, 3),
          sentimentResult,
          quickReplies: orders.map(o => `Track #${o.id}`)
        };
      }
    }

    // Direct Order ID mention (e.g. "ORD-9824")
    const directOrder = this.extractOrderId(text);
    if (directOrder && !lower.includes("return")) {
      return {
        text: `Found order **#${directOrder.id}** (${directOrder.status}):`,
        type: "order_timeline",
        order: directOrder,
        sentimentResult
      };
    }

    // 3. Return & Refund Request
    if (
      lower.includes("return") || 
      lower.includes("refund") || 
      lower.includes("exchange") || 
      lower.includes("send back") ||
      lower.includes("money back")
    ) {
      const order = this.extractOrderId(text);
      if (order) {
        return {
          text: `Certainly! I've loaded order **#${order.id}** for return processing. Our return window is 30 days with 100% free return postage. Please select an item to return:`,
          type: "return_wizard",
          order,
          sentimentResult
        };
      } else {
        const orders = StorageManager.getOrders();
        this.conversationState.step = "RETURN_FLOW";
        return {
          text: `We offer a **30-day hassle-free money-back guarantee** with instant free return labels. Which order would you like to return or exchange?`,
          type: "order_selector",
          orders: orders.slice(0, 3),
          sentimentResult,
          quickReplies: orders.map(o => `Return #${o.id}`)
        };
      }
    }

    // 4. Coupons, Discounts & Promo Codes
    if (
      lower.includes("discount") || 
      lower.includes("coupon") || 
      lower.includes("promo") || 
      lower.includes("voucher") || 
      lower.includes("deal") || 
      lower.includes("sale") || 
      lower.includes("cheaper") ||
      lower.includes("save")
    ) {
      return {
        text: `Here is our best active promotion today! You can apply it directly to your shopping bag with one click:`,
        type: "coupon_card",
        coupon: {
          code: "AURA20",
          discount: "20% OFF",
          desc: "Valid storewide on flagship audio, smart wearables, and workspace gear.",
          minSpend: "No minimum spend"
        },
        sentimentResult,
        quickReplies: ["Apply code to Cart", "Show Earbuds", "Show Headphones"]
      };
    }

    // 5. Product Recommendations & Exploration
    const products = StorageManager.getProducts();

    // Headphones query
    if (lower.includes("headphone") || lower.includes("aether") || lower.includes("anc") || lower.includes("noise cancel") || lower.includes("over-ear")) {
      const match = products.find(p => p.id === "prod-1");
      return {
        text: `I highly recommend our flagship **${match.name}** ($${match.price})! It features world-class 42dB hybrid active noise cancellation and 45-hour battery life.`,
        type: "product_cards",
        products: [match],
        sentimentResult,
        quickReplies: ["Add to Cart", "Compare with Earbuds", "View Specs"]
      };
    }

    // Earbuds query
    if (lower.includes("earbud") || lower.includes("pods") || lower.includes("in-ear") || lower.includes("running") || lower.includes("workout")) {
      const match = products.find(p => p.id === "prod-4");
      return {
        text: `For compact portability and workouts, the **${match.name}** ($${match.price}) are outstanding. They are IPX5 sweat-resistant, featherlight (4.2g), and feature wireless charging.`,
        type: "product_cards",
        products: [match],
        sentimentResult,
        quickReplies: ["Add to Cart", "Battery Life", "Show Headphones"]
      };
    }

    // Smartwatch query
    if (lower.includes("watch") || lower.includes("chronos") || lower.includes("smartwatch") || lower.includes("fitness") || lower.includes("swimming") || lower.includes("ecg")) {
      const match = products.find(p => p.id === "prod-2");
      return {
        text: `Take a look at the **${match.name}** ($${match.price}). Built with aerospace-grade Grade-5 Titanium, sapphire AMOLED display, and 5 ATM water resistance (safe for ocean swimming).`,
        type: "product_cards",
        products: [match],
        sentimentResult,
        quickReplies: ["Add to Cart", "Is it waterproof?", "Check Battery"]
      };
    }

    // Keyboard query
    if (lower.includes("keyboard") || lower.includes("lumina") || lower.includes("mechanical") || lower.includes("typing") || lower.includes("desk setup")) {
      const match = products.find(p => p.id === "prod-3");
      return {
        text: `The **${match.name}** ($${match.price}) is crafted from solid CNC aluminum with pre-lubed low-profile switches and warm amber backlighting. Connects to 3 devices simultaneously.`,
        type: "product_cards",
        products: [match],
        sentimentResult,
        quickReplies: ["Add to Cart", "Switch options", "Show Desk Lamp"]
      };
    }

    // Lamp query
    if (lower.includes("lamp") || lower.includes("light") || lower.includes("eclipse") || lower.includes("glare") || lower.includes("desk light")) {
      const match = products.find(p => p.id === "prod-5");
      return {
        text: `The **${match.name}** ($${match.price}) features museum-grade 98+ CRI LED illumination, touch-slider color temperature control, and zero screen reflection.`,
        type: "product_cards",
        products: [match],
        sentimentResult,
        quickReplies: ["Add to Cart", "Color Temps", "Show Keyboard"]
      };
    }

    // General product recommendation / "show products" / "best sellers"
    if (lower.includes("recommend") || lower.includes("show me") || lower.includes("catalog") || lower.includes("products") || lower.includes("gift")) {
      return {
        text: `Here are our top-rated trending picks from the Aura collection:`,
        type: "product_cards",
        products: products.slice(0, 3),
        sentimentResult,
        quickReplies: ["Audio Products", "Workspace Gear", "Any Discount?"]
      };
    }

    // 6. Knowledge Base search (Shipping, Warranty, International, Payment)
    const kb = StorageManager.getKnowledgeBase();
    for (const article of kb) {
      const match = article.keywords.some(kw => lower.includes(kw));
      if (match) {
        return {
          text: `### ${article.title}\n\n${article.content}`,
          type: "kb_article",
          article,
          sentimentResult,
          quickReplies: ["Where is my order?", "Active discount code", "Talk to human agent"]
        };
      }
    }

    // 7. Greetings & Smalltalk
    if (lower.match(/^(hi|hello|hey|greetings|howdy|good morning|good evening|good afternoon)/)) {
      return {
        text: `Hello! 👋 I'm **Aura**, your intelligent e-commerce shopping concierge and support assistant. How can I assist you today?`,
        type: "text",
        quickReplies: [
          "📦 Track Order #ORD-9824",
          "🎧 Best Noise-Cancelling Audio",
          "🔄 Return an Item",
          "🏷️ Active Discounts",
          "👤 Speak to Live Agent"
        ],
        sentimentResult
      };
    }

    // Fallback response with helpful guided paths
    return {
      text: `I'd love to help you with that! As your e-commerce concierge, I can:\n\n• **Track your packages** with live route updates\n• **Recommend products** tailored to your needs\n• **Process instant returns** and generate prepaid labels\n• **Provide promo codes** & warranty details\n• **Connect you to a live support specialist**`,
      type: "text",
      quickReplies: [
        "📦 Track My Order",
        "🎧 Explore Audio Gear",
        "🔄 Return Policy",
        "🏷️ Current Discounts",
        "👤 Talk to Live Agent"
      ],
      sentimentResult
    };
  }

  // Format helper
  formatBotResponse(text, { sentimentResult }) {
    return {
      text,
      type: "text",
      sentimentResult: sentimentResult || { sentiment: "Neutral", score: 0 }
    };
  }

  // Optional direct Google Gemini API integration
  async callGeminiAPI(userPrompt, apiKey) {
    const products = StorageManager.getProducts().map(p => `${p.name} ($${p.price}): ${p.shortDesc}`).join("\n");
    const kb = StorageManager.getKnowledgeBase().map(k => `${k.title}: ${k.content}`).join("\n\n");
    
    const systemPrompt = `You are Aura, an elite AI shopping assistant and customer support specialist for an e-commerce tech and lifestyle store called Nexus Luxe.
Store Catalog:
${products}

Store Policies & Knowledge Base:
${kb}

Instructions:
- Be polite, helpful, stylish, and concise.
- If asked about orders, remind them to provide an order number like #ORD-9824.
- Recommend store products when relevant.
- Offer discount code AURA20 for 20% off.
- If user wants a human agent, tell them you can transfer them immediately.`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    const payload = {
      contents: [
        { role: "user", parts: [{ text: `${systemPrompt}\n\nCustomer: ${userPrompt}` }] }
      ]
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) throw new Error(`Gemini API error: ${response.statusText}`);
    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text;
  }
}

window.aiEngine = new AIEngine();
