/**
 * =========================================
 * TRACKLY PREMIUM INTERACTIVE ENGINE
 * Vanilla JS for Premium SaaS Landing Page
 * =========================================
 */

document.addEventListener('DOMContentLoaded', () => {
  
  // ================= 1. Sticky Navbar & Header Blur =================
  const header = document.getElementById('header');
  
  const handleScroll = () => {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  
  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Run once in case page loads scrolled


  // ================= 2. Responsive Mobile Menu =================
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');
  
  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      mobileToggle.classList.toggle('active');
      navMenu.classList.toggle('active');
    });
    
    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!navMenu.contains(e.target) && !mobileToggle.contains(e.target)) {
        mobileToggle.classList.remove('active');
        navMenu.classList.remove('active');
      }
    });
    
    // Close menu when clicking a nav link
    const navLinks = navMenu.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileToggle.classList.remove('active');
        navMenu.classList.remove('active');
      });
    });
  }


  // ================= 3. Infinite Marquee Duplicator =================
  const marqueeContent = document.getElementById('marqueeContent');
  if (marqueeContent) {
    // Duplicate content twice to guarantee a smooth gapless horizontal scrolling loop
    const clone = marqueeContent.innerHTML;
    marqueeContent.parentNode.innerHTML += `<div class="marquee-content">${clone}</div>`;
  }


  // ================= 4. Animated Billing Price Switcher =================
  const billingSwitch = document.getElementById('billingSwitch');
  const labelMonthly = document.getElementById('labelMonthly');
  const labelYearly = document.getElementById('labelYearly');
  
  // DOM Elements for Prices
  const priceGratis = document.getElementById('priceGratis');
  const priceBasico = document.getElementById('priceBasico');
  const priceProfesional = document.getElementById('priceProfesional');
  const priceEmpresarial = document.getElementById('priceEmpresarial');
  
  // Price Values
  const prices = {
    monthly: { gratis: 0, basico: 5, profesional: 15, empresarial: 30 },
    yearly: { gratis: 0, basico: 4, profesional: 12, empresarial: 24 } // 20% off monthly equivalent
  };

  /**
   * Smoothly animates number changing
   */
  const animatePriceChange = (element, start, end) => {
    if (start === end) return;
    const duration = 300; // ms
    const startTime = performance.now();
    
    const run = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out quad
      const ease = progress * (2 - progress);
      const current = Math.round(start + (end - start) * ease);
      element.textContent = current;
      
      if (progress < 1) {
        requestAnimationFrame(run);
      } else {
        element.textContent = end;
      }
    };
    
    requestAnimationFrame(run);
  };

  let isYearly = false;

  const toggleBilling = () => {
    isYearly = !isYearly;
    billingSwitch.classList.toggle('yearly', isYearly);
    billingSwitch.setAttribute('aria-checked', isYearly.toString());
    
    const planPeriods = document.querySelectorAll('.plan-period');
    
    if (isYearly) {
      labelMonthly.classList.remove('active');
      labelYearly.classList.add('active');
      
      // Update billing period text to /año
      planPeriods.forEach(el => {
        el.textContent = '/año';
      });
      
      // Animate from monthly to yearly values
      animatePriceChange(priceGratis, prices.monthly.gratis, prices.yearly.gratis);
      animatePriceChange(priceBasico, prices.monthly.basico, prices.yearly.basico);
      animatePriceChange(priceProfesional, prices.monthly.profesional, prices.yearly.profesional);
      animatePriceChange(priceEmpresarial, prices.monthly.empresarial, prices.yearly.empresarial);
    } else {
      labelMonthly.classList.add('active');
      labelYearly.classList.remove('active');
      
      // Update billing period text to /mes
      planPeriods.forEach(el => {
        el.textContent = '/mes';
      });
      
      // Animate from yearly to monthly values
      animatePriceChange(priceGratis, prices.yearly.gratis, prices.monthly.gratis);
      animatePriceChange(priceBasico, prices.yearly.basico, prices.monthly.basico);
      animatePriceChange(priceProfesional, prices.yearly.profesional, prices.monthly.profesional);
      animatePriceChange(priceEmpresarial, prices.yearly.empresarial, prices.monthly.empresarial);
    }
  };

  if (billingSwitch) {
    billingSwitch.addEventListener('click', toggleBilling);
    billingSwitch.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        toggleBilling();
      }
    });
  }


  // ================= 5. AI Customizer Wizard & Reactive Preview =================
  const demoCompanyName = document.getElementById('demoCompanyName');
  const demoServicesInput = document.getElementById('demoServicesInput');
  const logoUploader = document.getElementById('logoUploader');
  const btnDemoNext = document.getElementById('btnDemoNext');
  
  // Preview Elements
  const previewBrandName = document.getElementById('previewBrandName');
  const brandIcon = document.getElementById('brandIcon');
  const brandNameText = document.getElementById('brandNameText');
  const previewSubtitleText = document.getElementById('previewSubtitleText');
  const previewPortal = document.querySelector('.preview-portal');
  
  // Reactive updates on typing (Company Name)
  if (demoCompanyName && brandNameText) {
    demoCompanyName.addEventListener('input', (e) => {
      const name = e.target.value.trim();
      brandNameText.textContent = name ? name.toUpperCase() : "MARCA";
    });
  }
  
  // Reactive updates on typing (Services / Slogan)
  if (demoServicesInput && previewSubtitleText) {
    demoServicesInput.addEventListener('input', (e) => {
      const text = e.target.value.trim();
      previewSubtitleText.textContent = text ? text : "Hacemos envíos nacionales e internacionales de paquetería.";
    });
  }

  // Interactive step controller
  let currentStep = 2; // Starts at Step 2 (per mockup)
  const totalSteps = 4;
  
  // Keep original form content to restore
  const originalControlsHTML = `
    <span class="demo-title">Personaliza tu portal con IA</span>
    
    <div class="demo-progress">
      <div class="progress-labels">
        <span>Configuración de Portal</span>
        <span id="stepLabel">Paso 2 de 4</span>
      </div>
      <div class="progress-bar-bg">
        <div class="progress-bar-fill" id="progressBar" style="width: 50%;"></div>
      </div>
    </div>

    <div class="form-group">
      <label class="form-label" for="demoCompanyName">Nombre de la Empresa</label>
      <input type="text" id="demoCompanyName" class="form-input" value="Trackly" placeholder="Escribe el nombre de tu marca">
    </div>

    <div class="form-group">
      <label class="form-label" for="demoServicesInput">¿Qué servicios ofrece tu empresa?</label>
      <textarea id="demoServicesInput" class="form-input" rows="3" placeholder="Describe brevemente tus servicios logísticos">Hacemos envíos nacionales e internacionales de paquetería.</textarea>
    </div>

    <div class="form-group">
      <label class="form-label">Sube tu Logotipo</label>
      <div class="logo-uploaded-preview" id="logoUploader">
        <span><img src="images/logo.jpg" alt="Logo" style="height: 16px; width: 16px; object-fit: contain; border-radius: 2px; vertical-align: middle; margin-right: 4px;"> <strong>TRACKLY</strong></span>
        <svg class="logo-check" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3" style="width:14px; height:14px; color:var(--success);">
          <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>
    </div>

    <button class="btn btn-primary btn-sm" id="btnDemoNext" style="width: 100%; justify-content: center; margin-top: 4px;">Siguiente Paso</button>
  `;

  const setupStepEvents = () => {
    const nextBtn = document.getElementById('btnDemoNext');
    if (nextBtn) {
      nextBtn.addEventListener('click', handleNextStep);
    }
    
    // Re-attach input event listeners in Step 2
    const nameInput = document.getElementById('demoCompanyName');
    const servInput = document.getElementById('demoServicesInput');
    
    if (nameInput) {
      nameInput.addEventListener('input', (e) => {
        const name = e.target.value.trim();
        const brandText = document.getElementById('brandNameText');
        if (brandText) brandText.textContent = name ? name.toUpperCase() : "MARCA";
      });
    }
    
    if (servInput) {
      servInput.addEventListener('input', (e) => {
        const text = e.target.value.trim();
        const subText = document.getElementById('previewSubtitleText');
        if (subText) subText.textContent = text ? text : "Hacemos envíos nacionales e internacionales de paquetería.";
      });
    }
  };

  const handleNextStep = () => {
    currentStep++;
    const demoControls = document.querySelector('.demo-controls');
    
    if (currentStep === 3) {
      // Transition to Step 3: Color Palette & Typography Picker
      demoControls.innerHTML = `
        <span class="demo-title">Personaliza tu portal con IA</span>
        
        <div class="demo-progress">
          <div class="progress-labels">
            <span>Paleta de Colores</span>
            <span id="stepLabel">Paso 3 de 4</span>
          </div>
          <div class="progress-bar-bg">
            <div class="progress-bar-fill" id="progressBar" style="width: 75%;"></div>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Elige un Color de Marca</label>
          <p style="font-size: 10px; color: var(--gray-400); margin-top: -6px; margin-bottom: 6px;">Selecciona el color primario de tu portal de rastreo.</p>
          
          <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px;">
            <button class="color-opt-btn active" data-color="#FF6F00" style="background-color:#FF6F00; border:2px solid var(--secondary); border-radius:8px; height:32px; cursor:pointer;" aria-label="Orange"></button>
            <button class="color-opt-btn" data-color="#FF9E00" style="background-color:#FF9E00; border:1px solid var(--gray-200); border-radius:8px; height:32px; cursor:pointer;" aria-label="Gold"></button>
            <button class="color-opt-btn" data-color="#3B82F6" style="background-color:#3B82F6; border:1px solid var(--gray-200); border-radius:8px; height:32px; cursor:pointer;" aria-label="Blue"></button>
            <button class="color-opt-btn" data-color="#10B981" style="background-color:#10B981; border:1px solid var(--gray-200); border-radius:8px; height:32px; cursor:pointer;" aria-label="Green"></button>
          </div>
        </div>

        <div class="form-group" style="margin-top: 10px;">
          <label class="form-label">Elige una Tipografía</label>
          <div style="display: flex; gap: 8px;">
            <button class="font-opt-btn active" data-font="sans" style="flex:1; padding:8px; border:2px solid var(--secondary); border-radius:8px; background:none; cursor:pointer; font-size:11px; font-weight:600;">Sleek (Outfit)</button>
            <button class="font-opt-btn" data-font="serif" style="flex:1; padding:8px; border:1px solid var(--gray-200); border-radius:8px; background:none; cursor:pointer; font-size:11px; font-weight:600; font-family:Georgia, serif;">Classic (Serif)</button>
            <button class="font-opt-btn" data-font="mono" style="flex:1; padding:8px; border:1px solid var(--gray-200); border-radius:8px; background:none; cursor:pointer; font-size:11px; font-weight:600; font-family:monospace;">Tech (Mono)</button>
          </div>
        </div>

        <button class="btn btn-primary btn-sm" id="btnDemoNext" style="width: 100%; justify-content: center; margin-top: 14px;">Siguiente Paso</button>
      `;
      
      // Setup click listeners for Color Palette options
      const colorBtns = demoControls.querySelectorAll('.color-opt-btn');
      colorBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          colorBtns.forEach(b => {
            b.style.border = '1px solid var(--gray-200)';
            b.classList.remove('active');
          });
          btn.style.border = '2px solid var(--secondary)';
          btn.classList.add('active');
          
          // Apply color dynamically to preview elements
          const selectedColor = btn.getAttribute('data-color');
          previewPortal.style.setProperty('--accent-purple', selectedColor);
          
          // Re-apply style for elements inside preview
          const portalBtn = document.getElementById('previewSearchBtn');
          if (portalBtn) {
            portalBtn.style.backgroundColor = selectedColor;
            portalBtn.style.boxShadow = `0 2px 6px ${selectedColor}55`;
          }
          const activeDot = previewPortal.querySelector('.timeline-step.active .timeline-dot');
          if (activeDot) {
            activeDot.style.borderColor = selectedColor;
          }
          const completedDots = previewPortal.querySelectorAll('.timeline-step.completed .timeline-dot');
          completedDots.forEach(dot => {
            dot.style.backgroundColor = selectedColor;
            dot.style.borderColor = selectedColor;
            dot.style.boxShadow = `0 0 6px ${selectedColor}`;
          });
          const completedLines = previewPortal.querySelectorAll('.timeline-step.completed');
          // Update timeline vertical lines
          completedLines.forEach(line => {
            line.style.setProperty('--accent-purple', selectedColor); // Handled by CSS variable
          });
        });
      });

      // Setup click listeners for Font options
      const fontBtns = demoControls.querySelectorAll('.font-opt-btn');
      fontBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          fontBtns.forEach(b => {
            b.style.border = '1px solid var(--gray-200)';
            b.classList.remove('active');
          });
          btn.style.border = '2px solid var(--secondary)';
          btn.classList.add('active');
          
          const selFont = btn.getAttribute('data-font');
          if (selFont === 'sans') {
            previewPortal.style.fontFamily = "var(--font-family-body)";
          } else if (selFont === 'serif') {
            previewPortal.style.fontFamily = "Georgia, serif";
          } else if (selFont === 'mono') {
            previewPortal.style.fontFamily = "monospace";
          }
        });
      });
      
      setupStepEvents();
      
    } else if (currentStep === 4) {
      // Transition to Step 4: Ready & Success Screen
      demoControls.innerHTML = `
        <span class="demo-title">Personaliza tu portal con IA</span>
        
        <div class="demo-progress">
          <div class="progress-labels">
            <span>¡Listo para Publicar!</span>
            <span id="stepLabel">Paso 4 de 4</span>
          </div>
          <div class="progress-bar-bg">
            <div class="progress-bar-fill" id="progressBar" style="width: 100%;"></div>
          </div>
        </div>

        <div style="text-align: center; padding: 12px 0; display:flex; flex-direction:column; gap:12px; align-items:center;">
          <div class="success-checkmark-wrapper">
            <svg class="success-checkmark" viewBox="0 0 24 24" fill="none" stroke="var(--success)" stroke-width="3" style="width: 48px; height: 48px; margin: 0 auto; display: block;">
              <circle cx="12" cy="12" r="10" stroke="var(--success)" stroke-width="2" fill="none"/>
              <path d="M8 12l3 3 5-5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <span style="font-size: 13px; font-weight:700; color:var(--secondary); margin-top:4px;">¡Tu Portal está listo!</span>
          <p style="font-size:11px; color:var(--gray-500);">La Inteligencia Artificial ha configurado la página de rastreo final de acuerdo a tus preferencias.</p>
        </div>

        <div style="display:flex; flex-direction:column; gap:8px; margin-top:4px;">
          <button class="btn btn-primary btn-sm" id="btnPublishPortal" style="width:100%; justify-content:center;">Publicar Portal en Vivo</button>
          <button class="btn btn-secondary btn-sm" id="btnDemoRestart" style="width:100%; justify-content:center;">Personalizar otro</button>
        </div>
      `;
      
      // Bind Restart button
      const restartBtn = document.getElementById('btnDemoRestart');
      if (restartBtn) {
        restartBtn.addEventListener('click', () => {
          currentStep = 2;
          demoControls.innerHTML = originalControlsHTML;
          
          // Reset colors and text in preview
          previewPortal.style.setProperty('--accent-purple', '#FF6F00');
          previewPortal.style.fontFamily = "var(--font-family-body)";
          const portalBtn = document.getElementById('previewSearchBtn');
          if (portalBtn) {
            portalBtn.style.backgroundColor = '#FF6F00';
            portalBtn.style.boxShadow = '0 2px 6px rgba(255, 111, 0, 0.3)';
          }
          const brandText = document.getElementById('brandNameText');
          if (brandText) brandText.textContent = "TRACKLY";
          const subText = document.getElementById('previewSubtitleText');
          if (subText) subText.textContent = "Hacemos envíos nacionales e internacionales de paquetería.";
          const previewLogo = document.getElementById('previewBrandLogo');
          if (previewLogo) {
            previewLogo.src = "images/logo.jpg";
            previewLogo.style.display = "inline-block";
          }

          setupStepEvents();
        });
      }

      // Bind Publish success modal
      const publishBtn = document.getElementById('btnPublishPortal');
      if (publishBtn) {
        publishBtn.addEventListener('click', () => {
          alert('¡Portal publicado! Tu página de rastreo ahora está disponible en: trackly.com/p/trackly');
        });
      }
    }
  };
  
  if (btnDemoNext) {
    btnDemoNext.addEventListener('click', handleNextStep);
  }


  // ================= 6. FAQ Accordion Engine =================
  const faqItems = document.querySelectorAll('.faq-item');
  
  faqItems.forEach(item => {
    const faqHeader = item.querySelector('.faq-header');
    const faqBody = item.querySelector('.faq-body');
    
    if (faqHeader && faqBody) {
      faqHeader.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        
        // Close all other FAQ items for neatness
        faqItems.forEach(otherItem => {
          if (otherItem !== item) {
            otherItem.classList.remove('active');
            const otherBody = otherItem.querySelector('.faq-body');
            if (otherBody) {
              otherBody.style.height = '0';
            }
          }
        });
        
        // Toggle active state on clicked item
        item.classList.toggle('active', !isActive);
        
        // Animate height
        if (!isActive) {
          faqBody.style.height = `${faqBody.scrollHeight}px`;
        } else {
          faqBody.style.height = '0';
        }
      });
    }
  });

  // ================= 7. PayPal Checkout Integration =================
  const checkoutModal = document.getElementById('checkoutModal');
  const closeCheckoutBtn = document.getElementById('closeCheckoutBtn');
  const checkoutPlanName = document.getElementById('checkoutPlanName');
  const checkoutPlanBilling = document.getElementById('checkoutPlanBilling');
  const checkoutPlanPrice = document.getElementById('checkoutPlanPrice');
  
  // Close Checkout Modal helper
  const closeCheckout = () => {
    if (checkoutModal) {
      checkoutModal.classList.remove('active');
      document.body.style.overflow = '';
    }
  };

  // Close Checkout Modal
  if (closeCheckoutBtn && checkoutModal) {
    closeCheckoutBtn.addEventListener('click', closeCheckout);
    
    // Close on click outside modal card
    checkoutModal.addEventListener('click', (e) => {
      if (e.target === checkoutModal) {
        closeCheckout();
      }
    });
  }

  // Handle plan buttons click
  const pricingCards = document.querySelectorAll('.pricing-card');
  
  pricingCards.forEach(card => {
    const btn = card.querySelector('.pricing-btn');
    if (!btn) return;
    
    btn.addEventListener('click', () => {
      const planName = card.querySelector('.plan-name').textContent.trim();
      const rawPrice = card.querySelector('.plan-price').textContent.trim();
      const priceValue = parseFloat(rawPrice);
      
      // Gratis plan bypasses checkout
      if (planName.toLowerCase() === 'gratis' || priceValue === 0) {
        window.location.href = 'signup.html?plan=gratis';
        return;
      }
      
      // Open Checkout Modal for Paid Plans
      checkoutPlanName.textContent = planName;
      
      const billingFreq = isYearly ? 'Facturación Anual' : 'Facturación Mensual';
      checkoutPlanBilling.textContent = billingFreq;
      
      const formattedPrice = `US$ ${rawPrice}.00` + (isYearly ? ' /año' : ' /mes');
      checkoutPlanPrice.textContent = formattedPrice;
      
      checkoutModal.classList.add('active');
      document.body.style.overflow = 'hidden';
      
      // Clear previous PayPal buttons to avoid duplication
      const buttonContainer = document.getElementById('paypal-button-container');
      if (buttonContainer) {
        buttonContainer.innerHTML = '';
        
        // Check if PayPal is loaded successfully
        if (typeof paypal !== 'undefined') {
          paypal.Buttons({
            style: {
              layout: 'vertical',
              color:  'gold',
              shape:  'rect',
              label:  'paypal'
            },
            createOrder: function(data, actions) {
              // Calculate final billing amount: if yearly, we charge the monthly price times 12!
              const totalAmount = isYearly ? (priceValue * 12) : priceValue;
              return actions.order.create({
                purchase_units: [{
                  amount: {
                    value: totalAmount.toString()
                  },
                  description: `Suscripción ${planName} de Trackly - ${billingFreq}`
                }]
              });
            },
            onApprove: function(data, actions) {
              return actions.order.capture().then(function(details) {
                closeCheckout();
                alert(`¡Gracias, ${details.payer.name.given_name}! Tu suscripción al plan ${planName} (${billingFreq}) ha sido procesada con éxito por PayPal.`);
                window.location.href = `login.html?registered=true&plan=${encodeURIComponent(planName + ' ' + (isYearly ? 'Anual' : 'Mensual'))}`;
              });
            },
            onError: function(err) {
              console.error(err);
              alert('Ocurrió un error al procesar el pago con PayPal. Por favor, intenta de nuevo.');
            }
          }).render('#paypal-button-container');
        } else {
          // Fallback if PayPal SDK is blocked or offline
          buttonContainer.innerHTML = `
            <button class="btn btn-purple" id="fallbackPayBtn" style="width: 100%; justify-content: center; height: 45px; font-weight:600; font-size:14px; border:none; cursor:pointer;">
              Pagar con Tarjeta / PayPal
            </button>
          `;
          
          document.getElementById('fallbackPayBtn').addEventListener('click', () => {
            closeCheckout();
            alert(`¡Suscripción Procesada! Te has registrado con éxito en el plan ${planName} (${billingFreq}).`);
            window.location.href = `login.html?registered=true&plan=${encodeURIComponent(planName + ' ' + (isYearly ? 'Anual' : 'Mensual'))}`;
          });
        }
      }
    });
  });


  // ================= 9. Logistics Image Carousel =================
  const carouselTrack = document.getElementById('carouselTrack');
  const carouselPrev  = document.getElementById('carouselPrev');
  const carouselNext  = document.getElementById('carouselNext');
  const carouselDots  = document.querySelectorAll('.carousel-dot');

  if (carouselTrack && carouselPrev && carouselNext) {
    const totalSlides = carouselTrack.children.length;
    let currentSlide  = 0;
    let autoTimer     = null;

    const goTo = (index) => {
      // Wrap around
      if (index < 0) index = totalSlides - 1;
      if (index >= totalSlides) index = 0;
      currentSlide = index;

      carouselTrack.style.transform = `translateX(-${currentSlide * 100}%)`;

      carouselDots.forEach((dot, i) => {
        dot.classList.toggle('active', i === currentSlide);
      });
    };

    const startAuto = () => {
      stopAuto();
      autoTimer = setInterval(() => goTo(currentSlide + 1), 4000);
    };

    const stopAuto = () => {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
    };

    // Arrows
    carouselPrev.addEventListener('click', () => {
      goTo(currentSlide - 1);
      stopAuto();
      // Resume autoplay after 8s of user inactivity
      setTimeout(startAuto, 8000);
    });

    carouselNext.addEventListener('click', () => {
      goTo(currentSlide + 1);
      stopAuto();
      setTimeout(startAuto, 8000);
    });

    // Dot navigation
    carouselDots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = parseInt(dot.getAttribute('data-index'), 10);
        goTo(idx);
        stopAuto();
        setTimeout(startAuto, 8000);
      });
    });

    // Touch/swipe support
    let touchStartX = 0;
    carouselTrack.addEventListener('pointerdown', (e) => { touchStartX = e.clientX; });
    carouselTrack.addEventListener('pointerup', (e) => {
      const delta = e.clientX - touchStartX;
      if (Math.abs(delta) > 40) {
        goTo(delta < 0 ? currentSlide + 1 : currentSlide - 1);
        stopAuto();
        setTimeout(startAuto, 8000);
      }
    });

    // Pause on hover
    const carouselOuter = document.getElementById('logisticsCarousel');
    if (carouselOuter) {
      carouselOuter.addEventListener('mouseenter', stopAuto);
      carouselOuter.addEventListener('mouseleave', startAuto);
    }

    // Kick off
    goTo(0);
    startAuto();
  }

  // ================= 8. Dynamic Verified Company Logos Marquee =================
  async function loadVerifiedLogos() {
    const marqueeContent = document.getElementById('marqueeContent');
    const socialProofSection = document.querySelector('.social-proof-section');
    if (!marqueeContent || !socialProofSection) return;

    try {
      const res = await fetch(`${API_BASE}/api/companies/verified-logos`);
      if (res.ok) {
        const companies = await res.json();
        if (companies && companies.length > 0) {
          marqueeContent.innerHTML = companies.map(company => {
            const logoSrc = company.logo_path.startsWith('http') || company.logo_path.startsWith('/')
              ? company.logo_path
              : `${API_BASE}/${company.logo_path}`;
            return `
              <span class="logo-item" style="display: inline-flex; align-items: center; gap: 8px;">
                <img src="${logoSrc}" alt="${company.name}" style="height: 24px; max-width: 120px; object-fit: contain; border-radius: 4px; filter: grayscale(100%) brightness(1.2); opacity: 0.85; transition: all 0.2s ease;">
                <strong style="font-size: 14px; letter-spacing: 0.05em; text-transform: uppercase;">${company.name}</strong>
              </span>
            `;
          }).join('');
          
          socialProofSection.style.display = 'block';
        } else {
          socialProofSection.style.display = 'none';
        }
      } else {
        socialProofSection.style.display = 'none';
      }
    } catch (err) {
      console.warn("Failed to load verified logos:", err);
      socialProofSection.style.display = 'none';
    }
  }

  // Trigger loading of verified logos
  loadVerifiedLogos();

});
