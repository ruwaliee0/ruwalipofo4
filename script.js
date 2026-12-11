/**
 * Sharan Ruwali Portfolio Engine
 * Features: Mobile & Desktop Responsive Logic, Direct LocalStorage Auth, 
 * Strict Device Email Match Validation, Web3Forms Alerts, Google Identity SDK.
 */

// ------------------------------------------------------------------
// API Configurations
// ------------------------------------------------------------------
const WEB3FORMS_ACCESS_KEY = "ddee9129-153a-41f6-bc3b-320a4563aabb";
const EMAILVERIFY_API_KEY = "YOUR_EMAILVERIFY_API_KEY"; 
const GOOGLE_CLIENT_ID = "915820950265-ofrd7v6p7cvues6i5vd865ci8jqlj2v6.apps.googleusercontent.com";

// Temporary Holder for Registration Data 
window.pendingRegistrationData = null;

// ------------------------------------------------------------------
// Web3Forms Configuration & Admin Notification Helper
// ------------------------------------------------------------------
async function sendAdminAuthNotification(userName, userEmail, actionType) {
  try {
    await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: `New Auth Alert: ${actionType} (${userName || "User"})`,
        from_name: "Portfolio Auth Alert",
        email: userEmail,
        message: `User Auth Event Notification:\n\nEvent Type: ${actionType}\nName: ${userName || "N/A"}\nEmail: ${userEmail}\nTime: ${new Date().toLocaleString()}`
      })
    });
    console.log(`Admin notification email sent via Web3Forms for: ${actionType}`);
  } catch (err) {
    console.error('Failed to send admin notification email:', err);
  }
}

// ------------------------------------------------------------------
// Async Email Strict Validator (Blocks Fake Mailboxes & Random Formats)
// ------------------------------------------------------------------
const DISPOSABLE_DOMAINS = [
  'mailinator.com', '10minutemail.com', 'tempmail.com', 'yopmail.com',
  'guerrillamail.com', 'dispostable.com', 'sharklasers.com', 'getnada.com',
  'throwawaymail.com', 'temp-mail.org', 'fake-box.com', 'maildrop.cc'
];

async function isStrictValidEmail(email) {
  if (!email) return false;
  
  // Standard RFC Email Regex Check
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(email)) return false;

  const domain = email.split('@')[1]?.toLowerCase();
  
  // Block Disposable / Temporary Email Domains
  if (DISPOSABLE_DOMAINS.includes(domain)) {
    return false;
  }

  // Live Check via Verification API
  if (EMAILVERIFY_API_KEY && EMAILVERIFY_API_KEY !== "YOUR_EMAILVERIFY_API_KEY") {
    try {
      const res = await fetch(`https://emailvalidation.abstractapi.com/v1/?api_key=${EMAILVERIFY_API_KEY}&email=${encodeURIComponent(email)}`);
      const data = await res.json();
      if (data.deliverability !== "DELIVERABLE" || data.is_disposable_email?.value) {
        return false;
      }
    } catch (e) {
      console.warn("Live API check failed, falling back to local domain validation.");
    }
  }

  return true;
}

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // ------------------------------------------------------------------
  // 1. Mobile Navigation & Responsive Drawer Toggle
  // ------------------------------------------------------------------
  const navbar = document.getElementById('navbar');
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');

  const handleScrollNavbar = () => {
    if (!navbar) return;
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  const toggleMobileMenu = () => {
    if (!navMenu) return;
    const isOpen = navMenu.classList.contains('is-open');
    if (isOpen) {
      navMenu.classList.remove('is-open');
      hamburgerBtn?.classList.remove('is-active');
      hamburgerBtn?.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    } else {
      navMenu.classList.add('is-open');
      hamburgerBtn?.classList.add('is-active');
      hamburgerBtn?.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    }
  };

  hamburgerBtn?.addEventListener('click', toggleMobileMenu);

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (navMenu?.classList.contains('is-open')) {
        toggleMobileMenu();
      }
    });
  });

  // Active Navigation Scroll Tracking
  const sections = document.querySelectorAll('section[id]');
  const observeActiveSection = () => {
    const scrollPosition = window.scrollY + 200;

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollPosition >= top && scrollPosition < top + height) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  };

  // ------------------------------------------------------------------
  // 2. Scroll Progress Bar
  // ------------------------------------------------------------------
  const progressBar = document.getElementById('progressBar');

  const updateProgressBar = () => {
    if (!progressBar) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = `${scrollPercent}%`;
  };

  // ------------------------------------------------------------------
  // 3. Custom Cursor Follower (Disabled for Touch Devices)
  // ------------------------------------------------------------------
  const cursorDot = document.getElementById('cursorDot');
  const cursorOutline = document.getElementById('cursorOutline');
  const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;

  if (!isTouchDevice && cursorDot && cursorOutline) {
    const moveCursor = (e) => {
      document.body.classList.add('cursor-active');
      const posX = e.clientX;
      const posY = e.clientY;

      cursorDot.style.left = `${posX}px`;
      cursorDot.style.top = `${posY}px`;

      cursorOutline.animate({
        left: `${posX}px`,
        top: `${posY}px`
      }, { duration: 400, fill: 'forwards' });
    };

    window.addEventListener('mousemove', moveCursor);

    const hoverTargets = document.querySelectorAll('a, button, input, textarea, .service-bw-card, .project-card, .filter-btn');
    hoverTargets.forEach(target => {
      target.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      target.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
  }

  // ------------------------------------------------------------------
  // 4. Scroll Reveal Observer
  // ------------------------------------------------------------------
  const revealItems = document.querySelectorAll('.reveal-item');
  if (revealItems.length > 0) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -30px 0px'
    });

    revealItems.forEach(item => revealObserver.observe(item));
  }

  // ------------------------------------------------------------------
  // 5. Portfolio Filtering Logic
  // ------------------------------------------------------------------
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });

      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const filterValue = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filterValue === 'all' || filterValue === category) {
          card.style.display = 'block';
          setTimeout(() => card.classList.remove('is-hidden'), 10);
        } else {
          card.classList.add('is-hidden');
          setTimeout(() => { card.style.display = 'none'; }, 300);
        }
      });
    });
  });

  // ------------------------------------------------------------------
  // 6. Contact Form Validation & Mail Dispatch
  // ------------------------------------------------------------------
  const contactForm = document.getElementById('contactForm');
  const nameInput = document.getElementById('userName');
  const emailInput = document.getElementById('userEmail');
  const messageInput = document.getElementById('userMessage');
  const formStatus = document.getElementById('formStatus');

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      let isValid = true;

      document.querySelectorAll('.form-group').forEach(group => group.classList.remove('has-error'));

      if (!nameInput?.value.trim()) {
        nameInput?.parentElement?.classList.add('has-error');
        isValid = false;
      }

      const isEmailValid = await isStrictValidEmail(emailInput?.value.trim());
      if (!emailInput?.value.trim() || !isEmailValid) {
        emailInput?.parentElement?.classList.add('has-error');
        alert("Please provide a valid, active email address.");
        isValid = false;
      }

      if (!messageInput?.value.trim()) {
        messageInput?.parentElement?.classList.add('has-error');
        isValid = false;
      }

      if (isValid) {
        if (formStatus) {
          formStatus.textContent = 'Sending message...';
          formStatus.style.color = '#000';
        }

        setTimeout(() => {
          if (formStatus) {
            formStatus.textContent = 'Thank you! Your message has been submitted.';
            formStatus.style.color = 'green';
          }
          contactForm.reset();
        }, 1000);
      }
    });
  }

  // ------------------------------------------------------------------
  // 7. Global Listeners & Back To Top
  // ------------------------------------------------------------------
  const backToTopBtn = document.getElementById('backToTop');
  backToTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('scroll', () => {
    handleScrollNavbar();
    updateProgressBar();
    observeActiveSection();
  });
});

// ------------------------------------------------------------------
// 8. Auth Modal Tabs Switching
// ------------------------------------------------------------------
const tabLoginBtn = document.getElementById('tabLoginBtn');
const tabRegisterBtn = document.getElementById('tabRegisterBtn');
const loginSection = document.getElementById('loginSection');
const registerSection = document.getElementById('registerSection');

tabLoginBtn?.addEventListener('click', () => {
  tabLoginBtn.classList.add('active');
  tabRegisterBtn?.classList.remove('active');
  loginSection?.classList.add('active');
  registerSection?.classList.remove('active');
});

tabRegisterBtn?.addEventListener('click', () => {
  tabRegisterBtn?.classList.add('active');
  tabLoginBtn?.classList.remove('active');
  registerSection?.classList.add('active');
  loginSection?.classList.remove('active');
});

// ------------------------------------------------------------------
// 9. Sign Up with Google Device Email Verification Match
// ------------------------------------------------------------------
const registerForm = document.getElementById('registerForm');
registerForm?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const name = document.getElementById('regName')?.value.trim();
  const email = document.getElementById('regEmail')?.value.trim().toLowerCase();
  const password = document.getElementById('regPassword')?.value;

  if (!name || !email || !password) return;

  const isValid = await isStrictValidEmail(email);
  if (!isValid) {
    alert('Invalid or temporary email format. Please provide a valid email address.');
    return;
  }

  if (localStorage.getItem(`user_${email}`)) {
    alert('An account with this email already exists. Please sign in.');
    tabLoginBtn?.click();
    return;
  }

  // Save temporary registration data to global window object
  window.pendingRegistrationData = { name, email, password };

  alert(`Device Verification Required:\n\nPlease select the Google Account (${email}) from the pop-up to confirm ownership.`);

  // Trigger Google Prompt Modal on Desktop/Mobile
  if (typeof google !== 'undefined' && google.accounts) {
    google.accounts.id.prompt();
  } else {
    alert('Google Identity SDK failed to load. Please reload the page.');
  }
});

// ------------------------------------------------------------------
// 10. Direct Sign In Handler
// ------------------------------------------------------------------
const loginForm = document.getElementById('loginForm');
loginForm?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.getElementById('loginEmail')?.value.trim().toLowerCase();
  const password = document.getElementById('loginPassword')?.value;

  if (!email || !password) return;

  const isValid = await isStrictValidEmail(email);
  if (!isValid) {
    alert('Invalid email format or non-existent email.');
    return;
  }

  const storedData = localStorage.getItem(`user_${email}`);

  if (!storedData) {
    alert('No account found with this email. Please create an account or sign in with Google.');
    tabRegisterBtn?.click();
    return;
  }

  const userData = JSON.parse(storedData);

  if (userData.password === password) {
    alert(`Welcome back, ${userData.name}!`);
    localStorage.setItem('user_authenticated', 'true');
    
    sendAdminAuthNotification(userData.name, email, "User Sign In (Password)");

    const authModal = document.getElementById('authModal');
    if (authModal) authModal.style.display = 'none';
  } else {
    alert('Incorrect password! Please try again.');
  }
});

// ------------------------------------------------------------------
// 11. Fixed & Robust Forgot Password Handler
// ------------------------------------------------------------------
const forgotPasswordLink = document.getElementById('forgotPasswordLink');
forgotPasswordLink?.addEventListener('click', (e) => {
  e.preventDefault();

  const email = prompt('Enter your registered Email Address:');
  if (!email) return;

  const cleanEmail = email.trim().toLowerCase();
  
  // Basic Format Regex Check (Avoid API Deadlocks during Password Reset)
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(cleanEmail)) {
    alert('Please enter a valid email address format.');
    return;
  }

  const storedData = localStorage.getItem(`user_${cleanEmail}`);

  if (!storedData) {
    alert('No account found with this email address. Please register first.');
    return;
  }

  const userData = JSON.parse(storedData);

  // Handle Google Signed In Users trying to reset password
  if (userData.googleAuth && !userData.password) {
    alert('This email was registered using Google Sign-In. Please click "Sign in with Google" instead.');
    return;
  }

  const newPassword = prompt('Enter your new password:');
  if (!newPassword || newPassword.trim() === '') {
    alert('Password update cancelled or invalid password provided.');
    return;
  }

  userData.password = newPassword.trim();
  localStorage.setItem(`user_${cleanEmail}`, JSON.stringify(userData));

  sendAdminAuthNotification(userData.name || "User", cleanEmail, "Password Reset Success");

  alert('Password reset successfully! You can now sign in with your new password.');
  tabLoginBtn?.click();
});

// ------------------------------------------------------------------
// 12. Google Identity Integration (With Strict Email Matching Logic)
// ------------------------------------------------------------------
function parseJwt(token) {
  try {
    let base64Url = token.split('.')[1];
    let base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    let jsonPayload = decodeURIComponent(window.atob(base64).split('').map(c => {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

window.handleGoogleCredentialResponse = function(response) {
  const payload = parseJwt(response.credential);
  if (!payload) {
    alert("Google Sign-In verification failed. Please try again.");
    return;
  }

  const googleEmail = payload.email.toLowerCase();
  const googleName = payload.name;

  // Check if this response originated from Form Registration
  if (window.pendingRegistrationData) {
    const typedEmail = window.pendingRegistrationData.email;

    // Strict Validation: Typed Email vs Device Google Email
    if (typedEmail !== googleEmail) {
      alert(`Account Creation Failed!\n\nTyped Email: ${typedEmail}\nSelected Device Email: ${googleEmail}\n\nBoth emails must match to verify your account.`);
      window.pendingRegistrationData = null; // Clear state
      return;
    }

    // Emails Match: Complete Account Creation
    const newUserData = {
      name: window.pendingRegistrationData.name,
      email: typedEmail,
      password: window.pendingRegistrationData.password
    };

    localStorage.setItem(`user_${typedEmail}`, JSON.stringify(newUserData));
    localStorage.setItem('user_authenticated', 'true');

    sendAdminAuthNotification(newUserData.name, typedEmail, "Verified Form Sign Up");

    alert(`Account created successfully for ${typedEmail}!`);
    window.pendingRegistrationData = null;

    registerForm?.reset();
    tabLoginBtn?.click();

    const authModal = document.getElementById('authModal');
    if (authModal) authModal.style.display = 'none';
    return;
  }

  // Direct Google Sign In Button Flow
  alert(`Welcome ${googleName}! Signed in with Google.`);
  localStorage.setItem('user_authenticated', 'true');
  localStorage.setItem(`user_${googleEmail}`, JSON.stringify({ name: googleName, email: googleEmail, googleAuth: true }));

  sendAdminAuthNotification(googleName, googleEmail, "Google Direct Sign In");

  const authModal = document.getElementById('authModal');
  if (authModal) authModal.style.display = 'none';
};

window.renderGoogleAuthButton = function() {
  if (typeof google !== 'undefined' && google.accounts) {
    google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: window.handleGoogleCredentialResponse,
      auto_select: false,
      locale: "en"
    });

    // Render buttons across layout elements
    document.querySelectorAll('.google-auth-btn').forEach(btn => {
      btn.innerHTML = "";
      google.accounts.id.renderButton(
        btn,
        { 
          theme: "outline", 
          size: "large", 
          width: "100%", 
          type: "standard", 
          shape: "pill" 
        }
      );
    });
  }
};

window.addEventListener('load', () => {
  window.renderGoogleAuthButton();
});
/* ================= PRE-LOGIN ADVERTISEMENT SCRIPT ================= */
const ENABLE_AD = true; // false banaye paxi ad sidhai bypass hunchha

document.addEventListener("DOMContentLoaded", () => {
    const adScreen = document.getElementById("pre-login-ad");
    const loginSection = document.getElementById("login-section");

    if (!ENABLE_AD) {
        if (adScreen) adScreen.style.display = "none";
        if (loginSection) loginSection.style.display = "block";
        return;
    }

    // Ensure initial state: Ad visible, Login hidden
    if (adScreen) adScreen.style.display = "flex";
    if (loginSection) loginSection.style.display = "none";

    const skipBtn = document.getElementById("ad-skip-btn");
    const cancelBtn = document.getElementById("ad-cancel-btn");

    function closeAdvertisement() {
        if (adScreen) adScreen.style.display = "none";
        if (loginSection) loginSection.style.display = "block"; // Login section dekhauxa
    }

    if (skipBtn) skipBtn.onclick = closeAdvertisement;
    if (cancelBtn) cancelBtn.onclick = closeAdvertisement;
});
/**
 * ============================================================================
 * TIME-BASED GREETING & ADVERTISEMENT POPUP — CONFIGURATION & ENGINE
 * ============================================================================
 * Each time period (Morning, Afternoon, Evening, Night) has its own 2 photos
 * that rotate serially every 3 seconds during that specific Nepal time window.
 */

const TIME_AD_CONFIG = {
  // Master enable/disable switch
  enabled: true,

  // Fixed Nepal timezone (UTC+05:45) — never uses visitor device timezone
  timeZone: "Asia/Kathmandu",

  // Popup delay in milliseconds on page load / refresh
  delayMs: 400,

  // Closing behavior
  closeOnOverlayClick: true,
  closeOnEscapeKey: true,

  // Display frequency options:
  //   "always"   -> Show on every website load & page refresh
  //   "session"  -> Show once per browser session (sessionStorage)
  //   "interval" -> Show once per 'intervalMinutes' window (localStorage)
  frequencyMode: "always",
  intervalMinutes: 60,
  storageKey: "nepal_time_ad_popup_v1",

  // ==========================================================================
  // PER-PERIOD PHOTO ROTATION (2 PHOTOS PER PERIOD, EVERY 3 SECONDS)
  // ==========================================================================
  periodPhotoRotation: {
    enabled: true,       // Rotate each period's 2 photos serially
    intervalMs: 3000,    // Switch between photo 1 and photo 2 every 3000ms (3s)
    pauseOnHover: true,  // Pause rotation when mouse hovers over the image
    showCounter: true    // Show "1 / 2" or "2 / 2" badge on the image
  },

  // Optional offline folder base path (set useFolderPrefix: true to prepend folderPath)
  offlineFolder: {
    useFolderPrefix: false,
    folderPath: "images" // Used only when useFolderPrefix is true, e.g. "images/night-1.jpg"
  },

  // Fallback image if any photo URL or local file fails to load
  fallbackImageUrl:
    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=85",

  // Advertisement details
  adTitle: "HELLO!! pretty stranger how can I help you? ",
  adDescription:
    "Discover tailored web solutions, responsive design systems, and featured resources curated for modern creators and businesses.",
  buttonText: "Visit Now",
  destinationUrl: "https://example.com",
  openInNewTab: true,

  // Optional secondary link (leave empty "" to hide)
  secondaryLinkText: "Follow on Instagram",
  secondaryLinkUrl: "https://instagram.com",

  // Time-period greetings, messages, and 2 photos per period
  periods: {
    morning: {
      label: "Morning",
      heading: "Good Morning, Pretty Stranger! ",
      message: "Have a beautiful day ahead. Keep smiling and stay happy!",
      photos: [
        {
          url: "img/finaliest",
          alt: "Morning photo 1 - fresh flowers in soft light"
        },
        {
          url: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1200&q=85",
          alt: "Morning photo 2 - sunrise glow over nature"
        }
      ]
    },
    afternoon: {
      label: "Afternoon",
      heading: "Good Afternoon, Pretty Stranger! ",
      message: "Hope your day is going wonderfully. Have a lovely afternoon!",
      photos: [
        {
          url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=85",
          alt: "Afternoon photo 1 - bright sunny sky"
        },
        {
          url: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=85",
          alt: "Afternoon photo 2 - sunlit mountain landscape"
        }
      ]
    },
    evening: {
      label: "Evening",
      heading: "Good Evening, Pretty Stranger! \u{1F305}",
      message: "Relax, smile and enjoy the beautiful moments of your evening!",
      photos: [
        {
          url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=85",
          alt: "Evening photo 1 - warm sunset reflection"
        },
        {
          url: "https://images.unsplash.com/photo-1495616880078-5d79be0829bd?auto=format&fit=crop&w=1200&q=85",
          alt: "Evening photo 2 - golden dusk horizon"
        }
      ]
    },
    night: {
      label: "Night",
      heading: "Good Night, Pretty Stranger!",
      message: "Sweet dreams, sleep peacefully and have a wonderful night!",
      photos: [
        {
         url: "C:\\Users\\DELL\\OneDrive\\Desktop\\ruwalipofo4-main\\ruwalipofo4-main\\img\\finaliest.png",
          alt: "Night photo 1 - starry sky over peaks"
        },
        {
          url: "img/finalies",
          alt: "Night photo 2 - peaceful night sky and moonlight"
        }
      ]
    }
  }
};

(function runTimeBasedAdPopup() {
  "use strict";

  const overlay = document.getElementById("tbaOverlay");
  const card = document.getElementById("tbaCard");
  const closeBtn = document.getElementById("tbaCloseBtn");
  const imageEl = document.getElementById("tbaImage");
  const imageLinkEl = document.getElementById("tbaImageLink");
  const dateEl = document.getElementById("tbaNepalDate");
  const clockEl = document.getElementById("tbaNepalClock");
  const headingEl = document.getElementById("tbaGreetingHeading");
  const messageEl = document.getElementById("tbaGreetingMessage");
  const adTitleEl = document.getElementById("tbaAdTitle");
  const adDescEl = document.getElementById("tbaAdDescription");
  const ctaBtnEl = document.getElementById("tbaCtaBtn");
  const secondaryLinkEl = document.getElementById("tbaSecondaryLink");
  const reopenBtnEl = document.getElementById("tbaReopenBtn");

  if (!overlay || !card) return;

  const mediaWrapper = imageEl ? imageEl.closest(".tba-media-wrap") : null;
  let activePeriodKey = null;
  let periodTimerId = null;
  let fadeTimerId = null;
  let currentPhotoIndex = 0;
  let isRotationPaused = false;
  let photoCounterEl = null;
  const failedUrls = new Set();

  /**
   * Resolve photo path (supports full URL, relative path, or folderPrefix + filename)
   */
  function resolvePhotoUrl(rawUrl) {
    if (typeof rawUrl !== "string") return "";
    const trimmed = rawUrl.trim();
    if (!trimmed) return "";

    if (/^(https?:\/\/|data:|blob:)/i.test(trimmed)) {
      return trimmed;
    }

    const folderCfg = TIME_AD_CONFIG.offlineFolder;
    if (folderCfg && folderCfg.useFolderPrefix) {
      const cleanFolder = String(folderCfg.folderPath || "images")
        .trim()
        .replace(/^\/+|\/+$/g, "");
      const cleanFile = trimmed.replace(/^\/+/, "");
      if (cleanFolder && !cleanFile.startsWith(`${cleanFolder}/`)) {
        return `${cleanFolder}/${cleanFile}`;
      }
    }

    return trimmed.replace(/^\/+/, "");
  }

  /**
   * Get the photo list for a given time period
   */
  function getPhotosForPeriod(periodKey) {
    const periodCfg = TIME_AD_CONFIG.periods[periodKey];
    if (!periodCfg || !Array.isArray(periodCfg.photos)) return [];

    return periodCfg.photos
      .map((item, idx) => {
        if (typeof item === "string") {
          return {
            url: resolvePhotoUrl(item),
            alt: `${periodCfg.label || periodKey} photo ${idx + 1}`
          };
        }
        if (item && typeof item.url === "string") {
          return {
            url: resolvePhotoUrl(item.url),
            alt: item.alt || `${periodCfg.label || periodKey} photo ${idx + 1}`
          };
        }
        return null;
      })
      .filter((entry) => entry && entry.url !== "");
  }

  /**
   * Create optional photo counter badge ("1 / 2", "2 / 2")
   */
  function ensurePhotoCounter() {
    if (!mediaWrapper || !TIME_AD_CONFIG.periodPhotoRotation.showCounter) return null;
    if (!photoCounterEl) {
      photoCounterEl = document.createElement("span");
      photoCounterEl.className = "tba-slide-indicator";
      mediaWrapper.appendChild(photoCounterEl);
    }
    return photoCounterEl;
  }

  /**
   * Set image source with fallback protection
   */
  function setImageSource(src, altText) {
    if (!imageEl) return;
    if (mediaWrapper) mediaWrapper.style.display = "";

    imageEl.alt = altText || TIME_AD_CONFIG.adTitle;
    imageEl.onerror = function onPrimaryImageError() {
      failedUrls.add(src);
      const fallback = resolvePhotoUrl(TIME_AD_CONFIG.fallbackImageUrl);
      if (fallback && src !== fallback && !failedUrls.has(fallback)) {
        imageEl.onerror = function onFallbackError() {
          if (mediaWrapper) mediaWrapper.style.display = "none";
        };
        imageEl.src = fallback;
      } else if (mediaWrapper) {
        mediaWrapper.style.display = "none";
      }
    };
    imageEl.src = src;
    imageEl.classList.remove("is-fading");
  }

  /**
   * Render a photo from the active period's photo pair
   */
  function renderPeriodPhoto(periodKey, index, instant = false) {
    const photos = getPhotosForPeriod(periodKey);
    if (!imageEl || photos.length === 0) return;

    const total = photos.length;
    currentPhotoIndex = ((index % total) + total) % total;
    const item = photos[currentPhotoIndex];

    const counter = ensurePhotoCounter();
    if (counter) {
      counter.textContent = `${currentPhotoIndex + 1} / ${total}`;
      counter.style.display = total > 1 ? "" : "none";
    }

    if (fadeTimerId) {
      clearTimeout(fadeTimerId);
      fadeTimerId = null;
    }

    if (instant) {
      setImageSource(item.url, item.alt);
    } else {
      imageEl.classList.add("is-fading");
      fadeTimerId = setTimeout(() => {
        setImageSource(item.url, item.alt);
      }, 180);
    }
  }

  /**
   * Stop active period photo rotation timer
   */
  function stopPeriodPhotoRotation() {
    if (periodTimerId) {
      clearInterval(periodTimerId);
      periodTimerId = null;
    }
    if (fadeTimerId) {
      clearTimeout(fadeTimerId);
      fadeTimerId = null;
    }
  }

  /**
   * Start serial rotation (e.g. photo 1 -> photo 2 -> photo 1 every 3s)
   * exclusively using the photos defined for `periodKey`
   */
  function startPeriodPhotoRotation(periodKey) {
    stopPeriodPhotoRotation();

    const rotCfg = TIME_AD_CONFIG.periodPhotoRotation;
    const photos = getPhotosForPeriod(periodKey);
    if (photos.length === 0) return;

    // Preload this period's photos
    photos.forEach((p) => {
      if (!failedUrls.has(p.url)) {
        const pre = new Image();
        pre.src = p.url;
      }
    });

    currentPhotoIndex = 0;
    renderPeriodPhoto(periodKey, 0, true);

    if (rotCfg && rotCfg.enabled && photos.length > 1) {
      periodTimerId = setInterval(() => {
        if (!isRotationPaused && overlay.classList.contains("is-open")) {
          renderPeriodPhoto(periodKey, currentPhotoIndex + 1, false);
        }
      }, Math.max(1000, rotCfg.intervalMs || 3000));
    }
  }

  /**
   * Extract current hour (0-23) in Asia/Kathmandu (UTC+05:45)
   */
  function getNepalHour24(nowDate) {
    const hourFormatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: TIME_AD_CONFIG.timeZone,
      hour: "2-digit",
      hour12: false
    });
    const parts = hourFormatter.formatToParts(nowDate);
    const hourPart = parts.find((part) => part.type === "hour");
    return hourPart ? parseInt(hourPart.value, 10) : 0;
  }

  /**
   * Map Nepal 24-hour time to period windows:
   * - Morning:   05:00 - 11:59 (5..11)
   * - Afternoon: 12:00 - 16:59 (12..16)
   * - Evening:   17:00 - 19:59 (17..19)
   * - Night:     20:00 - 04:59 (20..23 and 0..4)
   */
  function getPeriodKeyFromHour(hour24) {
    if (hour24 >= 5 && hour24 <= 11) return "morning";
    if (hour24 >= 12 && hour24 <= 16) return "afternoon";
    if (hour24 >= 17 && hour24 <= 19) return "evening";
    return "night";
  }

  /**
   * Format readable Nepal date and live Nepal clock
   */
  function updateNepalClockAndDate(nowDate) {
    if (dateEl) {
      dateEl.textContent = new Intl.DateTimeFormat("en-US", {
        timeZone: TIME_AD_CONFIG.timeZone,
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric"
      }).format(nowDate);
    }

    if (clockEl) {
      const formattedTime = new Intl.DateTimeFormat("en-US", {
        timeZone: TIME_AD_CONFIG.timeZone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
      }).format(nowDate);

      clockEl.textContent = `${formattedTime} NPT`;
    }
  }

  /**
   * Apply greeting, theme, and start that period's serial 2-photo rotation
   */
  function applyPeriodState(periodKey, forceRefresh = false) {
    const periodConfig = TIME_AD_CONFIG.periods[periodKey];
    if (!periodConfig) return;

    const periodChanged = periodKey !== activePeriodKey;
    if (!forceRefresh && !periodChanged) return;

    activePeriodKey = periodKey;
    card.setAttribute("data-period", periodKey);

    if (headingEl) headingEl.textContent = periodConfig.heading;
    if (messageEl) messageEl.textContent = periodConfig.message;

    if (overlay.classList.contains("is-open") || forceRefresh) {
      startPeriodPhotoRotation(periodKey);
    }
  }

  /**
   * Populate static advertisement details and links
   */
  function populateStaticAdFields() {
    if (adTitleEl) adTitleEl.textContent = TIME_AD_CONFIG.adTitle;
    if (adDescEl) adDescEl.textContent = TIME_AD_CONFIG.adDescription;
    if (ctaBtnEl) ctaBtnEl.textContent = TIME_AD_CONFIG.buttonText;

    const target = TIME_AD_CONFIG.openInNewTab ? "_blank" : "_self";
    const hasMainUrl =
      typeof TIME_AD_CONFIG.destinationUrl === "string" &&
      TIME_AD_CONFIG.destinationUrl.trim() !== "" &&
      TIME_AD_CONFIG.destinationUrl !== "#";

    if (ctaBtnEl) {
      if (hasMainUrl) {
        ctaBtnEl.href = TIME_AD_CONFIG.destinationUrl;
        ctaBtnEl.target = target;
        ctaBtnEl.style.display = "";
      } else {
        ctaBtnEl.style.display = "none";
      }
    }

    if (imageLinkEl) {
      if (hasMainUrl) {
        imageLinkEl.href = TIME_AD_CONFIG.destinationUrl;
        imageLinkEl.target = target;
      } else {
        imageLinkEl.removeAttribute("href");
      }
    }

    if (secondaryLinkEl) {
      const hasSecondary =
        TIME_AD_CONFIG.secondaryLinkText &&
        TIME_AD_CONFIG.secondaryLinkUrl &&
        TIME_AD_CONFIG.secondaryLinkUrl.trim() !== "";

      if (hasSecondary) {
        secondaryLinkEl.textContent = TIME_AD_CONFIG.secondaryLinkText;
        secondaryLinkEl.href = TIME_AD_CONFIG.secondaryLinkUrl;
        secondaryLinkEl.target = target;
        secondaryLinkEl.style.display = "";
      } else {
        secondaryLinkEl.style.display = "none";
      }
    }
  }

  /**
   * Sync clock, date, and time-period greeting/theme/photos in real time
   */
  function syncNepalTime(forceRefresh = false) {
    const now = new Date();
    updateNepalClockAndDate(now);
    const hour24 = getNepalHour24(now);
    const periodKey = getPeriodKeyFromHour(hour24);
    applyPeriodState(periodKey, forceRefresh);
  }

  /**
   * Determine whether popup should open based on frequency settings
   */
  function shouldOpenPopup() {
    if (!TIME_AD_CONFIG.enabled) return false;
    if (TIME_AD_CONFIG.frequencyMode === "always") return true;

    try {
      if (TIME_AD_CONFIG.frequencyMode === "session") {
        return sessionStorage.getItem(TIME_AD_CONFIG.storageKey) !== "shown";
      }
      if (TIME_AD_CONFIG.frequencyMode === "interval") {
        const stored = localStorage.getItem(TIME_AD_CONFIG.storageKey);
        if (!stored) return true;
        const lastShown = parseInt(stored, 10);
        const cooldownMs = TIME_AD_CONFIG.intervalMinutes * 60 * 1000;
        return Date.now() - lastShown >= cooldownMs;
      }
    } catch (err) {
      return true;
    }

    return true;
  }

  /**
   * Persist display record according to frequency mode
   */
  function recordPopupShown() {
    try {
      if (TIME_AD_CONFIG.frequencyMode === "session") {
        sessionStorage.setItem(TIME_AD_CONFIG.storageKey, "shown");
      } else if (TIME_AD_CONFIG.frequencyMode === "interval") {
        localStorage.setItem(TIME_AD_CONFIG.storageKey, Date.now().toString());
      }
    } catch (err) {
      // Ignore restricted storage mode
    }
  }

  /**
   * Open popup and lock background scrolling
   */
  function openPopup(ignoreFrequency = false) {
    if (!ignoreFrequency && !shouldOpenPopup()) return;

    const now = new Date();
    updateNepalClockAndDate(now);
    const periodKey = getPeriodKeyFromHour(getNepalHour24(now));
    activePeriodKey = periodKey;

    const periodConfig = TIME_AD_CONFIG.periods[periodKey];
    if (periodConfig) {
      card.setAttribute("data-period", periodKey);
      if (headingEl) headingEl.textContent = periodConfig.heading;
      if (messageEl) messageEl.textContent = periodConfig.message;
    }

    document.body.classList.add("tba-lock-scroll");
    overlay.setAttribute("aria-hidden", "false");

    requestAnimationFrame(() => {
      overlay.classList.add("is-open");
      startPeriodPhotoRotation(periodKey);
    });

    if (!ignoreFrequency) {
      recordPopupShown();
    }
  }

  /**
   * Close popup and stop active period rotation timer
   */
  function closePopup() {
    overlay.classList.remove("is-open");
    overlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("tba-lock-scroll");
    stopPeriodPhotoRotation();
  }

  // Pause photo rotation on hover if enabled
  if (mediaWrapper && TIME_AD_CONFIG.periodPhotoRotation.pauseOnHover) {
    mediaWrapper.addEventListener("mouseenter", () => {
      isRotationPaused = true;
    });
    mediaWrapper.addEventListener("mouseleave", () => {
      isRotationPaused = false;
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", closePopup);
  }

  if (TIME_AD_CONFIG.closeOnOverlayClick) {
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) closePopup();
    });
  }

  if (TIME_AD_CONFIG.closeOnEscapeKey) {
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && overlay.classList.contains("is-open")) {
        closePopup();
      }
    });
  }

  if (reopenBtnEl) {
    reopenBtnEl.addEventListener("click", () => openPopup(true));
  }

  function bootPopup() {
    populateStaticAdFields();
    syncNepalTime(true);

    if (shouldOpenPopup()) {
      setTimeout(() => {
        openPopup(false);
      }, Math.max(0, TIME_AD_CONFIG.delayMs));
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    bootPopup();

    setInterval(() => {
      syncNepalTime(false);
    }, 1000);
  });

  window.addEventListener("pageshow", (event) => {
    if (event.persisted && shouldOpenPopup()) {
      openPopup(false);
    }
  });
})();