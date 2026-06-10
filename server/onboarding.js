const { dbQuery } = require('./db');

// State machine database configuration mapping for rule-based fallback
const INDUSTRY_PRESETS = {
  logistica: {
    primary: '#ff6b2b',
    secondary: '#0f0f18',
    bg: 'logistica-dark',
    msg: 'Tu envío logístico está siendo gestionado con precisión inteligente.'
  },
  'e-commerce': {
    primary: '#10b981',
    secondary: '#064e3b',
    bg: 'glassmorphism-emerald',
    msg: '¡Tu pedido está en camino! Gracias por comprar con nosotros.'
  },
  moda: {
    primary: '#ec4899',
    secondary: '#500724',
    bg: 'aurora-pink',
    msg: 'Tu entrega exclusiva de alta costura está en preparación premium.'
  },
  alimentos: {
    primary: '#f59e0b',
    secondary: '#451a03',
    bg: 'warm-amber',
    msg: 'Tus productos frescos se dirigen a tu dirección con máxima prioridad.'
  },
  tecnologia: {
    primary: '#3b82f6',
    secondary: '#172554',
    bg: 'cyberpunk-neon',
    msg: 'Tus dispositivos tecnológicos se encuentran en tránsito de alta velocidad.'
  },
  general: {
    primary: '#ff6b2b',
    secondary: '#0f0f18',
    bg: 'default',
    msg: 'Seguimiento de envío en tiempo real y asistencia inteligente.'
  }
};

async function handleOnboardingMessage(companyId, messages) {
  // messages is an array: [{ role: 'user'|'assistant', content: '...' }]
  const lastUserMessage = messages[messages.length - 1].content.toLowerCase();
  
  // Basic heuristic state-machine based on message count/history to guide the business setup
  const assistantMessages = messages.filter(m => m.role === 'assistant');
  const step = assistantMessages.length;

  let reply = '';
  let complete = false;
  let updates = null;

  // Let's check if the user has an actual Gemini API Key configured in env
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    try {
      // If key is present, we could do a real call to Gemini. 
      // To ensure no external package bugs and instant execution, we'll implement a clean fetch call to the Gemini endpoint.
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: messages.map(m => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: m.content }]
          })),
          systemInstruction: {
            parts: [{
              text: `Eres una IA de Onboarding para Trackly, una plataforma de logística. 
              Tu objetivo es conversar amigablemente con el dueño de la empresa para definir su marca y configurar su página pública de seguimiento.
              Debes guiarlo en 3 o 4 turnos para preguntarle:
              1. A qué se dedica la empresa (industria: e-commerce, tecnología, ropa, comida, etc.).
              2. Cuáles son sus colores preferidos o el estilo visual que busca (colores corporativos).
              3. Qué mensaje de bienvenida personalizado quiere dar a sus clientes.
              
              Cuando consideres que tienes toda la información, debes despedirte de forma premium y finalizar tu respuesta con un bloque JSON exactamente con este formato para que el backend lo detecte:
              [CONFIG_BRAND:{"primary_color":"#HEX","secondary_color":"#HEX","welcome_msg":"Mensaje personalizado","tracking_bg":"preset-name"}]
              
              Presets disponibles de tracking_bg: 'default', 'cyberpunk-neon', 'warm-amber', 'glassmorphism-emerald', 'aurora-pink', 'logistica-dark'.`
            }]
          }
        })
      });
      const data = await response.json();
      if (data.candidates && data.candidates[0].content.parts[0].text) {
        let textResponse = data.candidates[0].content.parts[0].text;
        
        // Parse the JSON marker if present
        const jsonMatch = textResponse.match(/\[CONFIG_BRAND:(\{.*?\})\]/);
        if (jsonMatch) {
          try {
            updates = JSON.parse(jsonMatch[1]);
            textResponse = textResponse.replace(/\[CONFIG_BRAND:\{.*?\}\]/, '').trim();
            complete = true;
          } catch(e) {
            console.error("Failed to parse AI branding JSON", e);
          }
        }
        return { reply: textResponse, complete, updates };
      }
    } catch (err) {
      console.warn("Gemini API call failed, falling back to local rule-based assistant", err);
    }
  }

  // High-fidelity local onboarding simulation (runs out-of-the-box!)
  if (step === 0) {
    reply = "¡Hola! Bienvenido a Trackly. Soy tu asistente de configuración. Para crear una pantalla de rastreo única para tus clientes, primero dime: ¿A qué se dedica tu negocio principalmente? (Por ejemplo: E-commerce, Moda, Tecnología, Alimentos, Logística...)";
  } 
  else if (step === 1) {
    // Save industry preference
    let detectedIndustry = 'general';
    for (const key of Object.keys(INDUSTRY_PRESETS)) {
      if (lastUserMessage.includes(key)) {
        detectedIndustry = key;
        break;
      }
    }
    
    reply = `¡Excelente! Un negocio de tipo ${detectedIndustry.toUpperCase()} suena genial. Ahora hablemos de estilo. ¿Cuáles son tus colores de marca preferidos, o qué sensación quieres transmitir? (Ej: Naranja vibrante, Verde ecológico, Azul tecnológico, Rosa moderno, etc.)`;
    await dbQuery.run("UPDATE companies SET tracking_bg = ? WHERE id = ?", [detectedIndustry, companyId]);
  } 
  else if (step === 2) {
    // Analyze colors
    const company = await dbQuery.get("SELECT tracking_bg FROM companies WHERE id = ?", [companyId]);
    const industry = company.tracking_bg || 'general';
    const preset = INDUSTRY_PRESETS[industry] || INDUSTRY_PRESETS.general;
    
    let primary = preset.primary;
    let bg = preset.bg;
    
    if (lastUserMessage.includes('verde') || lastUserMessage.includes('ecolog') || lastUserMessage.includes('esmeral')) {
      primary = '#10b981';
      bg = 'glassmorphism-emerald';
    } else if (lastUserMessage.includes('azul') || lastUserMessage.includes('tec') || lastUserMessage.includes('cyber')) {
      primary = '#3b82f6';
      bg = 'cyberpunk-neon';
    } else if (lastUserMessage.includes('rosa') || lastUserMessage.includes('moda') || lastUserMessage.includes('fucsia')) {
      primary = '#ec4899';
      bg = 'aurora-pink';
    } else if (lastUserMessage.includes('amarillo') || lastUserMessage.includes('nara') || lastUserMessage.includes('calid')) {
      primary = '#f59e0b';
      bg = 'warm-amber';
    } else if (lastUserMessage.includes('oscuro') || lastUserMessage.includes('negro') || lastUserMessage.includes('logis')) {
      primary = '#ff6b2b';
      bg = 'logistica-dark';
    }

    reply = `¡Me encanta esa elección cromática! Transmite mucha personalidad. Por último, ¿qué frase de bienvenida corta te gustaría que vean tus clientes en la parte superior cuando busquen su envío? (Ej: "Tu pedido va volando", "¡Casi listo!", "Logística segura para ti")`;
    
    await dbQuery.run("UPDATE companies SET primary_color = ?, tracking_bg = ? WHERE id = ?", [primary, bg, companyId]);
  } 
  else {
    // Onboarding complete
    const company = await dbQuery.get("SELECT * FROM companies WHERE id = ?", [companyId]);
    const cleanWelcomeMsg = lastUserMessage.charAt(0).toUpperCase() + lastUserMessage.slice(1);
    
    reply = `¡Espectacular! He configurado toda tu marca. Hemos aplicado tu paleta de colores personalizada, activado tu fondo premium de logística y configurado el portal público de rastreo con tu mensaje de bienvenida: "${cleanWelcomeMsg}". ¡Tu cuenta ya está lista para usarse! Redirigiendo a tu Dashboard...`;
    
    complete = true;
    updates = {
      primary_color: company.primary_color || '#ff6b2b',
      secondary_color: '#0f0f18',
      welcome_msg: cleanWelcomeMsg,
      tracking_bg: company.tracking_bg || 'default'
    };

    await dbQuery.run(
      "UPDATE companies SET welcome_msg = ?, onboarding_completed = 1 WHERE id = ?",
      [cleanWelcomeMsg, companyId]
    );
  }

  return { reply, complete, updates };
}

module.exports = {
  handleOnboardingMessage
};
