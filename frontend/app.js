// State Management
let allVoices = []; // Holds raw voices from backend API
let voiceCatalog = []; // Holds dynamically expanded voice catalog (variations)
let selectedLanguage = "vi-VN";
let selectedVoiceId = null; // ID of selected item in voiceCatalog
let generatedAudioUrl = null;
let previewAudio = null; // For playing voice card previews
let previewPlayingButton = null;

// Speech Recognition & Microphone Tracking States
let v2vTranscribedText = "";
let isSttMicrophone = false;
let isV2vMicrophone = false;

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let recognitionActive = false;

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = true;
}


// DOM Elements
const langDropdown = document.getElementById("lang-dropdown");
const langDropdownTrigger = document.getElementById("lang-dropdown-trigger");
const langDropdownFlag = document.getElementById("lang-dropdown-flag");
const langDropdownText = document.getElementById("lang-dropdown-text");
const langDropdownMenu = document.getElementById("lang-dropdown-menu");
const langSearchInput = document.getElementById("lang-search-input");
const langDropdownOptions = document.getElementById("lang-dropdown-options");

const filterGender = document.getElementById("filter-gender");
const filterAge = document.getElementById("filter-age");
const voiceCardsContainer = document.getElementById("voice-cards-container");
const voiceCountBadge = document.getElementById("voice-count-badge");

const selectSpeed = document.getElementById("select-speed");
const selectPitch = document.getElementById("select-pitch");
const selectVolume = document.getElementById("select-volume");

const textInput = document.getElementById("text-input");
const btnSampleText = document.getElementById("btn-sample-text");
const btnClearText = document.getElementById("btn-clear-text");
const charCurrent = document.getElementById("char-current");

// Audio Player controls
const playerTimeCurrent = document.getElementById("player-time-current");
const playerTimeTotal = document.getElementById("player-time-total");
const timelineProgress = document.getElementById("timeline-progress");
const playerSeek = document.getElementById("player-seek");
const convertStatusText = document.getElementById("convert-status-text");

const btnRewind = document.getElementById("btn-rewind");
const btnPlayPauseMain = document.getElementById("btn-play-pause-main");
const playPauseIcon = document.getElementById("play-pause-icon");
const btnForward = document.getElementById("btn-forward");

const btnConvert = document.getElementById("btn-convert");
const btnDownload = document.getElementById("btn-download");
const audioElement = document.getElementById("audio-element");

// Toast Notification
const toast = document.getElementById("toast");
const toastIcon = document.getElementById("toast-icon");
const toastMessage = document.getElementById("toast-message");

// Lang Locales Friendly Name Mapping
const localeNames = {
  "vi-vn": "Tiếng Việt (Việt Nam)",
  "en-us": "English (United States)",
  "en-gb": "English (United Kingdom)",
  "ko-kr": "한국어 (South Korea)",
  "ja-jp": "日本語 (Japan)",
  "zh-cn": "中文 (China)",
  "fr-fr": "Français (France)",
  "de-de": "Deutsch (Germany)",
  "ru-ru": "Русский (Russia)",
  "es-es": "Español (Spain)",
  "it-it": "Italiano (Italy)",
  "pt-br": "Português (Brazil)",
  "th-th": "ไทย (Thailand)",
  "id-id": "Bahasa Indonesia (Indonesia)",
  "tr-tr": "Türkçe (Turkey)",
  "pl-pl": "Polski (Poland)",
  "hi-in": "हिन्दी (India)",
  "ar-sa": "العربية (Saudi Arabia)",
  "nl-nl": "Nederlands (Netherlands)",
  "sv-se": "Svenska (Sweden)",
};

// Sample Texts by Language
const sampleTexts = {
  "vi-VN":
    "Chào mừng bạn đến với PTH AI! Đây là công cụ chuyển đổi văn bản thành giọng đọc tự nhiên phát triển bởi nhà lập trình Nguyễn Thanh Hải. Bạn có thể chọn bất kỳ giọng nói nào ở danh mục bên trái, sau đó cấu hình các thông số tốc độ, cao độ ở thanh công cụ phía trên và tiến hành chuyển đổi. Chúc bạn tạo được những file âm thanh chất lượng!",
  "en-US":
    "Welcome to PTH AI! This is a premium text-to-speech studio developed by Nguyễn Thanh Hải. Choose a voice from the left card list, customize speed and pitch parameters above, and generate your high-quality speech. Enjoy the app!",
  "en-GB":
    "Hello, welcome to PTH AI Speech Studio. Simply insert your text here, pick a speaker on the left side, configure volume and rate options, then convert and download your speech as an MP3 file.",
  "ja-JP":
    "PTH AI へようこそ！これは、テキストを極めて自然な音声に変換する高度なシステムです。左側のリストから好みの声を選択し、上部バーで速度や音量を調整して、音声を生成してください。",
  "ko-KR":
    "PTH AI 스튜디오에 오신 것을 환영합니다! 이 도구는 매우 자연스러운 AI 목소리로 텍스트를 오디오로 합성해 줍니다. 왼쪽 카드에서 목소리를 선택하고 실행해 보세요.",
  "zh-CN":
    "欢迎使用 PTH AI 智能语音合成服务！这是一款由阮青海（Nguyễn Thanh Hải）开发的AI配音系统。请在左侧选择发音人，调整上方音量及语速，即可一键合成并下载高保真音频。",
  "fr-FR":
    "Bienvenue sur PTH AI ! Il s'agit d'un outil de synthèse vocale haut de gamme. Choisissez une voix à gauche, ajustez les paramètres ci-dessus et téléchargez votre fichier MP3.",
  "de-DE":
    "Willkommen bei PTH AI! Dies ist ein fortschrittliches Text-to-Speech-Studio. Wählen Sie links eine Stimme, passen Sie die Parameter an und konvertieren Sie Ihren Text.",
  "ru-RU":
    "Добро пожаловать в PTH AI! Это студия озвучивания текста. Выберите голос слева, настройте скорость и высоту тона вверху и скачайте готовый аудиофайл.",
  "es-ES":
    "¡Bienvenido a PTH AI! Esta es una plataforma profesional de texto a voz. Selecciona un locutor a la izquierda, ajusta la velocidad y el tono, y genera tu audio en segundos.",
};

// Preview Texts for Voice Cards (quick click preview)
const previewTexts = {
  vi: "Xin chào! Đây là giọng đọc thử nghiệm của tôi trên hệ thống PTH AI.",
  en: "Hello! This is a quick preview of my voice on PTH AI.",
  ja: "こんにちは！これは PTH AI で의私の音声プレビューです。",
  ko: "안녕하세요! PTH AI 스튜디오 목소리 미리듣기입니다.",
  zh: "您好！这是我在 PTH AI 系统中的声音预览。",
  fr: "Bonjour! Ceci est un aperçu rapide de ma voix sur PTH AI.",
  de: "Hallo! Dies ist eine kurze Vorschau meiner Stimme auf PTH AI.",
  ru: "Привет! Это пример моего голоса в системе PTH AI.",
  es: "¡Hola! Esta es una vista previa de mi voz en PTH AI.",
  default: "Hello! This is a voice preview.",
};

// Initialize App
document.addEventListener("DOMContentLoaded", () => {
  fetchVoices();
  setupEventListeners();
  updateCharCount();
  initializeAudioEvents();
  initNewFeatures();
});

// Toast Notifications
function showToast(message, type = "info") {
  toastMessage.textContent = message;
  toast.className = "toast show";

  if (type === "success") {
    toast.classList.add("success");
    toastIcon.textContent = "check_circle";
  } else if (type === "error") {
    toast.classList.add("error");
    toastIcon.textContent = "error";
  } else {
    toast.classList.add("info");
    toastIcon.textContent = "info";
  }

  setTimeout(() => {
    toast.classList.remove("show");
  }, 4000);
}

// Safe response error detail extractor
async function getResponseError(response, defaultMsg) {
  try {
    const clone = response.clone();
    const data = await clone.json();
    return data.detail || defaultMsg;
  } catch (e) {
    try {
      const text = await response.text();
      return text || defaultMsg;
    } catch (err) {
      return defaultMsg;
    }
  }
}

// Fetch Voices from Backend

async function fetchVoices() {
  try {
    const response = await fetch("/api/voices");
    if (!response.ok) throw new Error("Failed to load voices");

    allVoices = await response.json();

    // Build the dynamic searchable language list first
    populateLanguages();

    // Build voice variations catalog
    buildVoiceCatalog();

    // Populate V2V voices selector
    populateV2vVoices();

    // Initial render
    filterAndRenderVoices();
  } catch (error) {
    console.error(error);
    showToast(
      "Lỗi kết nối server backend. Hãy chạy file run.bat trước.",
      "error",
    );
    voiceCardsContainer.innerHTML = `
            <div class="voice-loading-placeholder">
                <span class="material-icons-round" style="color: var(--danger); font-size: 40px;">error</span>
                <p>Không thể kết nối với server backend.</p>
            </div>
        `;
  }
}

// Deterministic Classification for Voice Age
function classifyVoiceAge(shortName) {
  const nameLower = shortName.toLowerCase();

  // Known child voices keywords
  const childKeywords = [
    "ana",
    "oliver",
    "maisie",
    "albert",
    "kid",
    "child",
    "boy",
    "girl",
    "xiaoxiao",
  ];
  if (childKeywords.some((kw) => nameLower.includes(kw))) {
    return "young";
  }

  // Senior voices keywords
  const seniorKeywords = [
    "senior",
    "old",
    "grandfather",
    "grandmother",
    "mature",
    "trungnien",
  ];
  if (seniorKeywords.some((kw) => nameLower.includes(kw))) {
    return "senior";
  }

  // Deterministic hash code fallback
  let hash = 0;
  for (let i = 0; i < shortName.length; i++) {
    hash = shortName.charCodeAt(i) + ((hash << 5) - hash);
  }
  hash = Math.abs(hash);
  const mod = hash % 100;

  if (mod < 10) {
    return "young"; // 10% child
  } else if (mod < 22) {
    return "senior"; // 12% senior
  } else {
    return "adult"; // 78% adult
  }
}

// Populate languages dynamically into the custom searchable dropdown list
function populateLanguages() {
  // Extract unique locales from the fetched voices
  const uniqueLocales = [...new Set(allVoices.map((v) => v.locale))];

  // Sort locales: Vietnamese and English first, then alphabetical
  uniqueLocales.sort((a, b) => {
    if (a === "vi-VN") return -1;
    if (b === "vi-VN") return 1;
    if (a === "en-US") return -1;
    if (b === "en-US") return 1;
    return a.localeCompare(b);
  });

  // Render options
  langDropdownOptions.innerHTML = "";

  uniqueLocales.forEach((loc) => {
    const key = loc.toLowerCase();
    const displayName = localeNames[key] || `${loc} (International)`;
    const country = loc.split("-")[1]?.toLowerCase() || "un";

    const option = document.createElement("div");
    option.className = "dropdown-option";
    if (loc === selectedLanguage) {
      option.classList.add("selected");
    }
    option.setAttribute("data-value", loc);

    option.innerHTML = `
            <img src="https://flagcdn.com/w40/${country}.png" alt="${loc}">
            <span>${displayName}</span>
        `;

    option.addEventListener("click", () => {
      selectLanguageOption(loc, displayName, country);
    });

    langDropdownOptions.appendChild(option);
  });

  // Set initial trigger state
  const defaultDisplayName =
    localeNames[selectedLanguage.toLowerCase()] || selectedLanguage;
  const defaultCountry = selectedLanguage.split("-")[1].toLowerCase();
  langDropdownText.textContent = defaultDisplayName;
  langDropdownFlag.src = `https://flagcdn.com/w40/${defaultCountry}.png`;
}

// Select a language option in custom dropdown
function selectLanguageOption(loc, displayName, country) {
  selectedLanguage = loc;

  // Update active trigger text & flag
  langDropdownText.textContent = displayName;
  langDropdownFlag.src = `https://flagcdn.com/w40/${country}.png`;

  // Mark active item in dropdown menu list
  const options = langDropdownOptions.querySelectorAll(".dropdown-option");
  options.forEach((opt) => {
    if (opt.getAttribute("data-value") === loc) {
      opt.classList.add("selected");
    } else {
      opt.classList.remove("selected");
    }
  });

  // Close dropdown
  langDropdown.classList.remove("open");

  // Reset search query
  langSearchInput.value = "";
  filterLanguageOptions("");

  // Update list of voices matching this language
  filterAndRenderVoices();

  // Load matching sample text automatically (no loud toast)
  loadSampleText(false);
}

// Filter language dropdown options on search
function filterLanguageOptions(query) {
  const q = query.toLowerCase().trim();
  const options = langDropdownOptions.querySelectorAll(".dropdown-option");

  options.forEach((opt) => {
    const text = opt.querySelector("span").textContent.toLowerCase();
    const value = opt.getAttribute("data-value").toLowerCase();

    if (text.includes(q) || value.includes(q)) {
      opt.style.display = "flex";
    } else {
      opt.style.display = "none";
    }
  });
}

// Dynamically expand Edge TTS voices count by cloning into age styles
// HAND-CRAFTED VIRTUAL SPEAKER PROFILES FOR SCARCE LOCALES
const customSpeakers = {
  "vi-VN": [
    {
      id_suffix: "LanAnh",
      base_voice: "vi-VN-HoaiMyNeural",
      style_name: "Lan Anh (Ấm áp)",
      gender: "Female",
      age: "adult",
      pitch_offset: "+2Hz",
      rate_offset: "-2%"
    },
    {
      id_suffix: "BaoVy",
      base_voice: "vi-VN-HoaiMyNeural",
      style_name: "Bảo Vy (Dịu dàng)",
      gender: "Female",
      age: "adult",
      pitch_offset: "+4Hz",
      rate_offset: "-5%"
    },
    {
      id_suffix: "KhanhHuyen",
      base_voice: "vi-VN-HoaiMyNeural",
      style_name: "Khánh Huyền (Truyền cảm)",
      gender: "Female",
      age: "adult",
      pitch_offset: "-2Hz",
      rate_offset: "-6%"
    },
    {
      id_suffix: "HoaiMy",
      base_voice: "vi-VN-HoaiMyNeural",
      style_name: "Hoài Mỹ (Giọng gốc)",
      gender: "Female",
      age: "adult",
      pitch_offset: "+0Hz",
      rate_offset: "+0%"
    },
    {
      id_suffix: "TuongVy",
      base_voice: "vi-VN-HoaiMyNeural",
      style_name: "Tường Vy (Trẻ em)",
      gender: "Female",
      age: "young",
      pitch_offset: "+10Hz",
      rate_offset: "+8%"
    },
    {
      id_suffix: "ThanhHa",
      base_voice: "vi-VN-HoaiMyNeural",
      style_name: "Thanh Hà (Trung niên)",
      gender: "Female",
      age: "senior",
      pitch_offset: "-5Hz",
      rate_offset: "-8%"
    },
    {
      id_suffix: "GoogleVoice",
      base_voice: "google-vi",
      style_name: "Google (Nữ miền Bắc - Giọng mới)",
      gender: "Female",
      age: "adult",
      pitch_offset: "+0Hz",
      rate_offset: "+0%"
    },
    {
      id_suffix: "MinhQuan",
      base_voice: "vi-VN-NamMinhNeural",
      style_name: "Minh Quân (Trầm ấm)",
      gender: "Male",
      age: "adult",
      pitch_offset: "-3Hz",
      rate_offset: "-5%"
    },
    {
      id_suffix: "HoangNam",
      base_voice: "vi-VN-NamMinhNeural",
      style_name: "Hoàng Nam (Mạnh mẽ)",
      gender: "Male",
      age: "adult",
      pitch_offset: "+2Hz",
      rate_offset: "+5%"
    },
    {
      id_suffix: "NamMinh",
      base_voice: "vi-VN-NamMinhNeural",
      style_name: "Nam Minh (Giọng gốc)",
      gender: "Male",
      age: "adult",
      pitch_offset: "+0Hz",
      rate_offset: "+0%"
    },
    {
      id_suffix: "DangKhoa",
      base_voice: "vi-VN-NamMinhNeural",
      style_name: "Đăng Khoa (Trẻ em)",
      gender: "Male",
      age: "young",
      pitch_offset: "+12Hz",
      rate_offset: "+10%"
    },
    {
      id_suffix: "QuocKhanh",
      base_voice: "vi-VN-NamMinhNeural",
      style_name: "Quốc Khánh (Trung niên)",
      gender: "Male",
      age: "senior",
      pitch_offset: "-6Hz",
      rate_offset: "-8%"
    }
  ],
  "ko-KR": [
    {
      id_suffix: "JiSoo",
      base_voice: "ko-KR-SunHiNeural",
      style_name: "Ji-soo (지수 - Nữ trẻ trung)",
      gender: "Female",
      age: "young",
      pitch_offset: "+6Hz",
      rate_offset: "+4%"
    },
    {
      id_suffix: "SunHi",
      base_voice: "ko-KR-SunHiNeural",
      style_name: "Sun-Hi (선희 - Giọng gốc)",
      gender: "Female",
      age: "adult",
      pitch_offset: "+0Hz",
      rate_offset: "+0%"
    },
    {
      id_suffix: "YeJin",
      base_voice: "ko-KR-SunHiNeural",
      style_name: "Ye-jin (예진 - Nữ truyền cảm)",
      gender: "Female",
      age: "adult",
      pitch_offset: "-2Hz",
      rate_offset: "-4%"
    },
    {
      id_suffix: "JiMin",
      base_voice: "ko-KR-JiMinNeural",
      style_name: "Ji-Min (지민 - Giọng gốc)",
      gender: "Female",
      age: "adult",
      pitch_offset: "+0Hz",
      rate_offset: "+0%"
    },
    {
      id_suffix: "HyeKyo",
      base_voice: "ko-KR-JiMinNeural",
      style_name: "Hye-kyo (혜교 - Nữ ấm áp)",
      gender: "Female",
      age: "adult",
      pitch_offset: "+2Hz",
      rate_offset: "-2%"
    },
    {
      id_suffix: "InJoon",
      base_voice: "ko-KR-InJoonNeural",
      style_name: "In-Joon (인준 - Giọng gốc)",
      gender: "Male",
      age: "adult",
      pitch_offset: "+0Hz",
      rate_offset: "+0%"
    },
    {
      id_suffix: "MinHo",
      base_voice: "ko-KR-InJoonNeural",
      style_name: "Min-ho (민호 - Nam trẻ trung)",
      gender: "Male",
      age: "young",
      pitch_offset: "+6Hz",
      rate_offset: "+5%"
    },
    {
      id_suffix: "WooBin",
      base_voice: "ko-KR-InJoonNeural",
      style_name: "Woo-bin (우빈 - Nam trầm ấm)",
      gender: "Male",
      age: "adult",
      pitch_offset: "-3Hz",
      rate_offset: "-6%"
    },
    {
      id_suffix: "DaeHyun",
      base_voice: "ko-KR-InJoonNeural",
      style_name: "Dae-hyun (대현 - Trung niên)",
      gender: "Male",
      age: "senior",
      pitch_offset: "-6Hz",
      rate_offset: "-8%"
    }
  ],
  "ja-JP": [
    {
      id_suffix: "Sakura",
      base_voice: "ja-JP-NanamiNeural",
      style_name: "Sakura (Nữ trẻ trung)",
      gender: "Female",
      age: "young",
      pitch_offset: "+6Hz",
      rate_offset: "+4%"
    },
    {
      id_suffix: "Nanami",
      base_voice: "ja-JP-NanamiNeural",
      style_name: "Nanami (Giọng gốc)",
      gender: "Female",
      age: "adult",
      pitch_offset: "+0Hz",
      rate_offset: "+0%"
    },
    {
      id_suffix: "Aoi",
      base_voice: "ja-JP-NanamiNeural",
      style_name: "Aoi (Nữ trầm ấm)",
      gender: "Female",
      age: "adult",
      pitch_offset: "-2Hz",
      rate_offset: "-4%"
    },
    {
      id_suffix: "Keita",
      base_voice: "ja-JP-KeitaNeural",
      style_name: "Keita (Giọng gốc)",
      gender: "Male",
      age: "adult",
      pitch_offset: "+0Hz",
      rate_offset: "+0%"
    },
    {
      id_suffix: "Hiroto",
      base_voice: "ja-JP-KeitaNeural",
      style_name: "Hiroto (Nam trẻ trung)",
      gender: "Male",
      age: "young",
      pitch_offset: "+5Hz",
      rate_offset: "+4%"
    },
    {
      id_suffix: "Takashi",
      base_voice: "ja-JP-KeitaNeural",
      style_name: "Takashi (Trung niên)",
      gender: "Male",
      age: "senior",
      pitch_offset: "-5Hz",
      rate_offset: "-8%"
    }
  ]
};

// Dynamically expand Edge TTS voices count by cloning into age styles
function buildVoiceCatalog() {
  voiceCatalog = [];

  // Group base voices by locale first to know counts
  const localeCounts = {};
  allVoices.forEach(v => {
    localeCounts[v.locale] = (localeCounts[v.locale] || 0) + 1;
  });

  const customLocales = Object.keys(customSpeakers);

  allVoices.forEach((voice) => {
    const loc = voice.locale;

    // Handled separately below if it is a handcrafted locale
    if (customLocales.includes(loc)) {
      return;
    }

    const baseName = voice.friendly_name
      .replace("Microsoft Server Speech Text to Speech Voice", "")
      .trim();
    const cleanName = baseName
      .replace(`(${voice.locale})`, "")
      .replace("Online (Natural)", "")
      .replace("Online (Roleplay)", "")
      .trim();

    // If this language has sparse voices (< 4), auto-generate 3 variations
    if (localeCounts[loc] < 4) {
      // 1. Giọng gốc
      voiceCatalog.push({
        id: `${voice.short_name}-Original`,
        base_id: voice.short_name,
        locale: voice.locale,
        gender: voice.gender,
        age: "adult",
        style_name: `${cleanName} (Giọng gốc)`,
        pitch_offset: "+0Hz",
        rate_offset: "+0%",
      });
      // 2. Trẻ em
      voiceCatalog.push({
        id: `${voice.short_name}-Young`,
        base_id: voice.short_name,
        locale: voice.locale,
        gender: voice.gender,
        age: "young",
        style_name: `${cleanName} (Trẻ em)`,
        pitch_offset: "+8Hz",
        rate_offset: "+5%",
      });
      // 3. Trung niên
      voiceCatalog.push({
        id: `${voice.short_name}-Senior`,
        base_id: voice.short_name,
        locale: voice.locale,
        gender: voice.gender,
        age: "senior",
        style_name: `${cleanName} (Trung niên)`,
        pitch_offset: "-5Hz",
        rate_offset: "-8%",
      });
    } else {
      // Otherwise, keep standard
      voiceCatalog.push({
        id: voice.short_name,
        base_id: voice.short_name,
        locale: voice.locale,
        gender: voice.gender,
        age: classifyVoiceAge(voice.short_name),
        style_name: cleanName,
        pitch_offset: "+0Hz",
        rate_offset: "+0%",
      });
    }
  });

  // Now append the handcrafted premium custom speaker profiles
  customLocales.forEach((loc) => {
    const hasBaseVoices = allVoices.some((v) => v.locale === loc);
    if (!hasBaseVoices) return;

    const profiles = customSpeakers[loc];
    profiles.forEach((prof) => {
      const baseExists = prof.base_voice.startsWith("google-") || allVoices.some((v) => v.short_name === prof.base_voice);
      if (baseExists) {
        voiceCatalog.push({
          id: prof.base_voice.startsWith("google-") ? prof.base_voice : `${prof.base_voice}-${prof.id_suffix}`,
          base_id: prof.base_voice,
          locale: loc,
          gender: prof.gender,
          age: prof.age,
          style_name: prof.style_name,
          pitch_offset: prof.pitch_offset,
          rate_offset: prof.rate_offset,
        });
      }
    });
  });
}

// Filter and Render Voice Cards in Left Panel
function filterAndRenderVoices() {
  const gender = filterGender.value; // 'all', 'Male', 'Female'
  const age = filterAge.value; // 'all', 'young', 'adult', 'senior'

  // Filter expanded catalog
  const filtered = voiceCatalog.filter((v) => {
    const matchLang = v.locale
      .toLowerCase()
      .startsWith(selectedLanguage.toLowerCase().split("-")[0]);
    const matchGender = gender === "all" || v.gender === gender;
    const matchAge = age === "all" || v.age === age;
    return matchLang && matchGender && matchAge;
  });

  // Render
  voiceCardsContainer.innerHTML = "";
  voiceCountBadge.textContent = `${filtered.length} giọng đọc`;

  if (filtered.length === 0) {
    voiceCardsContainer.innerHTML = `
            <div class="voice-loading-placeholder">
                <span class="material-icons-round">sentiment_dissatisfied</span>
                <p>Không tìm thấy giọng nói phù hợp.</p>
            </div>
        `;
    return;
  }

  filtered.forEach((voice) => {
    const card = document.createElement("div");
    card.className = "voice-card";
    if (voice.id === selectedVoiceId) {
      card.classList.add("selected");
    }
    card.setAttribute("data-voice-id", voice.id);

    // Gender labels
    const genderText = voice.gender === "Male" ? "Nam" : "Nữ";
    const genderClass = voice.gender === "Male" ? "" : "female";

    // Age labels
    let ageText = "Trưởng thành";
    let ageClass = "";
    if (voice.age === "young") {
      ageText = "Trẻ em";
      ageClass = "young";
    } else if (voice.age === "senior") {
      ageText = "Trung niên";
      ageClass = "senior";
    }

    // Dicebear avatar seeding
    const avatarSeed = voice.id.replace(/[^a-zA-Z]/g, "");
    const avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed}`;

    card.innerHTML = `
            <img class="voice-avatar" src="${avatarUrl}" alt="Avatar">
            <div class="voice-info">
                <span class="voice-name">${voice.style_name}</span>
                <span class="voice-tagline">Mã: ${voice.base_id.startsWith("google-") ? "Google TTS" : voice.base_id.split("-").slice(2).join("-")}</span>
                <div class="voice-tags">
                    <span class="voice-tag tag-gender ${genderClass}">${genderText}</span>
                    <span class="voice-tag tag-age ${ageClass}">${ageText}</span>
                </div>
            </div>
            <button class="btn-voice-preview" title="Nghe thử">
                <span class="material-icons-round">play_arrow</span>
            </button>
        `;

    // Click: select voice
    card.addEventListener("click", (e) => {
      if (e.target.closest(".btn-voice-preview")) return;
      selectVoice(voice.id);
    });

    // Click: preview play
    const btnPreview = card.querySelector(".btn-voice-preview");
    btnPreview.addEventListener("click", () => {
      playVoicePreview(voice.id, btnPreview);
    });

    voiceCardsContainer.appendChild(card);
  });

  // Auto-select first in filtered list if current selection is invalid
  const containsSelected = filtered.some((v) => v.id === selectedVoiceId);
  if (!containsSelected && filtered.length > 0) {
    selectVoice(filtered[0].id);
  }
}

// Select a voice and update active styles
function selectVoice(voiceCatalogId) {
  selectedVoiceId = voiceCatalogId;

  const cards = voiceCardsContainer.querySelectorAll(".voice-card");
  cards.forEach((c) => {
    if (c.getAttribute("data-voice-id") === voiceCatalogId) {
      c.classList.add("selected");
    } else {
      c.classList.remove("selected");
    }
  });

  const activeVoice = voiceCatalog.find((v) => v.id === voiceCatalogId);
  if (activeVoice) {
    // Update short status bar
    convertStatusText.textContent = `Giọng đọc: ${activeVoice.style_name.split(" (")[0]}`;
  }
}

// Play Voice Card Short Preview
async function playVoicePreview(voiceCatalogId, button) {
  if (previewAudio && previewPlayingButton === button) {
    stopVoicePreview();
    return;
  }

  stopVoicePreview();

  previewPlayingButton = button;
  button.classList.add("playing");
  button.innerHTML =
    '<span class="material-icons-round loading-spinner">sync</span>';

  const voiceItem = voiceCatalog.find((v) => v.id === voiceCatalogId);
  if (!voiceItem) {
    stopVoicePreview();
    return;
  }

  const langPrefix = voiceItem.locale.split("-")[0];
  const previewText = previewTexts[langPrefix] || previewTexts["default"];

  try {
    const response = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: previewText,
        voice: voiceItem.base_id,
        rate: voiceItem.rate_offset,
        pitch: voiceItem.pitch_offset,
        volume: "+0%",
      }),
    });

    if (!response.ok) throw new Error("Preview failed");

    const audioBlob = await response.blob();
    const url = URL.createObjectURL(audioBlob);

    previewAudio = new Audio(url);
    previewAudio.play();

    button.innerHTML = '<span class="material-icons-round">stop</span>';

    previewAudio.onended = () => {
      stopVoicePreview();
    };
    previewAudio.onerror = () => {
      stopVoicePreview();
      showToast("Lỗi phát âm thanh xem trước", "error");
    };
  } catch (error) {
    console.error(error);
    stopVoicePreview();
    showToast("Không thể phát thử giọng đọc này.", "error");
  }
}

function stopVoicePreview() {
  if (previewAudio) {
    previewAudio.pause();
    previewAudio = null;
  }
  if (previewPlayingButton) {
    previewPlayingButton.classList.remove("playing");
    previewPlayingButton.innerHTML =
      '<span class="material-icons-round">play_arrow</span>';
    previewPlayingButton = null;
  }
}

// Setup Event Listeners
function setupEventListeners() {
  // Custom Dropdown toggle
  langDropdownTrigger.addEventListener("click", (e) => {
    e.stopPropagation();
    langDropdown.classList.toggle("open");
    if (langDropdown.classList.contains("open")) {
      langSearchInput.focus();
    }
  });

  // Close dropdown on click outside
  document.addEventListener("click", (e) => {
    if (!langDropdown.contains(e.target)) {
      langDropdown.classList.remove("open");
    }
  });

  // Search input inside dropdown typing listener
  langSearchInput.addEventListener("input", (e) => {
    filterLanguageOptions(e.target.value);
  });

  // Stop event propagation inside dropdown menu clicks (prevent auto-close on search click)
  langDropdownMenu.addEventListener("click", (e) => {
    e.stopPropagation();
  });

  // Gender & Age filters changes
  filterGender.addEventListener("change", filterAndRenderVoices);
  filterAge.addEventListener("change", filterAndRenderVoices);

  // Sample text loader
  btnSampleText.addEventListener("click", () => loadSampleText(true));

  // Clear text area
  btnClearText.addEventListener("click", () => {
    textInput.value = "";
    updateCharCount();
    showToast("Đã xóa văn bản.", "info");
  });

  // Textarea input
  textInput.addEventListener("input", updateCharCount);

  // TTS generate button
  btnConvert.addEventListener("click", handleConvertTTS);
}

// Update text characters count
function updateCharCount() {
  const len = textInput.value.length;
  charCurrent.textContent = len;
  if (len > 4500) {
    charCurrent.style.color = "var(--danger)";
  } else {
    charCurrent.style.color = "var(--text-muted)";
  }
}

// Load sample text
function loadSampleText(notify = true) {
  textInput.value = sampleTexts[selectedLanguage] || sampleTexts["vi-VN"];
  updateCharCount();
  if (notify) {
    showToast("Đã áp dụng văn bản mẫu cho ngôn ngữ này.", "info");
  }
}

// Custom timeline playbar hooks
function initializeAudioEvents() {
  // Rewind 10s
  btnRewind.addEventListener("click", () => {
    if (audioElement.src) {
      audioElement.currentTime = Math.max(0, audioElement.currentTime - 10);
    }
  });

  // Forward 10s
  btnForward.addEventListener("click", () => {
    if (audioElement.src && !isNaN(audioElement.duration)) {
      audioElement.currentTime = Math.min(
        audioElement.duration,
        audioElement.currentTime + 10,
      );
    }
  });

  // Main Play / Pause
  btnPlayPauseMain.addEventListener("click", () => {
    if (!audioElement.src) {
      showToast("Vui lòng soạn văn bản và nhấn chuyển đổi trước.", "info");
      return;
    }

    if (audioElement.paused) {
      audioElement.play();
      playPauseIcon.textContent = "pause";
    } else {
      audioElement.pause();
      playPauseIcon.textContent = "play_arrow";
    }
  });

  // Seek timeline dragging
  playerSeek.addEventListener("input", () => {
    if (audioElement.src && !isNaN(audioElement.duration)) {
      const pct = parseFloat(playerSeek.value);
      audioElement.currentTime = (pct / 100) * audioElement.duration;
    }
  });

  // Audio progress updates
  audioElement.ontimeupdate = () => {
    const curTime = audioElement.currentTime || 0;
    const durTime = audioElement.duration || 0;

    const pct = durTime > 0 ? (curTime / durTime) * 100 : 0;
    timelineProgress.style.width = `${pct}%`;
    playerSeek.value = pct;

    playerTimeCurrent.textContent = formatTimeMMSS(curTime);
    playerTimeTotal.textContent = formatTimeMMSS(durTime);
  };

  audioElement.onloadedmetadata = () => {
    playerTimeTotal.textContent = formatTimeMMSS(audioElement.duration);
  };

  audioElement.onended = () => {
    playPauseIcon.textContent = "play_arrow";
    timelineProgress.style.width = "0%";
    playerSeek.value = 0;
  };
}

// Format seconds to MM:SS
function formatTimeMMSS(secs) {
  if (isNaN(secs) || secs === Infinity) return "00:00";
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
}

// Combine offset parameters with sliders (rate/pitch values)
function combineOffsets(varVal, sliderVal, unit) {
  const parseNum = (str) => {
    if (!str) return 0;
    return parseInt(str.replace(/[^0-9-]/g, "")) || 0;
  };
  const varNum = parseNum(varVal);
  const sliderNum = parseNum(sliderVal);
  const sum = varNum + sliderNum;
  return sum >= 0 ? `+${sum}${unit}` : `${sum}${unit}`;
}

// API convert text speech call
async function handleConvertTTS() {
  const text = textInput.value.trim();
  if (!text) {
    showToast("Vui lòng nhập văn bản cần đọc!", "error");
    textInput.focus();
    return;
  }
  if (!selectedVoiceId) {
    showToast("Vui lòng chọn giọng đọc ở danh sách bên trái!", "error");
    return;
  }

  stopVoicePreview();

  const voiceItem = voiceCatalog.find((v) => v.id === selectedVoiceId);
  if (!voiceItem) {
    showToast("Giọng đọc được chọn không hợp lệ.", "error");
    return;
  }

  // Combine base style offset with user sliders
  const combinedRate = combineOffsets(
    voiceItem.rate_offset,
    selectSpeed.value,
    "%",
  );
  const combinedPitch = combineOffsets(
    voiceItem.pitch_offset,
    selectPitch.value,
    "Hz",
  );
  const combinedVolume = selectVolume.value;

  // UI Load state
  btnConvert.disabled = true;
  btnConvert.innerHTML =
    '<span class="material-icons-round loading-spinner">sync</span><span>ĐANG XỬ LÝ...</span>';
  convertStatusText.textContent = "Đang tổng hợp giọng nói...";
  showToast("Bắt đầu chuyển đổi văn bản sang âm thanh...", "info");

  try {
    const response = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        voice: voiceItem.base_id,
        rate: combinedRate,
        pitch: combinedPitch,
        volume: combinedVolume,
      }),
    });

    if (!response.ok) {
      const errMsg = await getResponseError(response, "Lỗi xử lý âm thanh");
      throw new Error(errMsg);
    }

    const audioBlob = await response.blob();

    if (generatedAudioUrl) {
      URL.revokeObjectURL(generatedAudioUrl);
    }

    generatedAudioUrl = URL.createObjectURL(audioBlob);
    audioElement.src = generatedAudioUrl;
    audioElement.load();

    btnDownload.disabled = false;
    playPauseIcon.textContent = "play_arrow";

    btnDownload.onclick = () => {
      const a = document.createElement("a");
      a.href = generatedAudioUrl;

      const dateSuffix = new Date().toISOString().slice(0, 10);
      const voiceShortName = voiceItem.id.startsWith("google-") ? "google_vi" : voiceItem.id.split("-").slice(2, 4).join("_");
      a.download = `PTH_AI_${voiceShortName}_${dateSuffix}.mp3`;

      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast("Tải file âm thanh thành công.", "success");
    };

    showToast("Chuyển đổi thành công! Sẵn sàng phát nhạc.", "success");
    convertStatusText.textContent = "Tạo thành công!";
  } catch (error) {
    console.error(error);
    showToast(`Lỗi: ${error.message}`, "error");
    convertStatusText.textContent = "Lỗi chuyển đổi";
  } finally {
    btnConvert.disabled = false;
    btnConvert.innerHTML =
      '<span class="material-icons-round">play_circle</span><span>CHUYỂN THÀNH GIỌNG NÓI</span>';
  }
}

// ==========================================
// NEW FEATURE BUNDLES (TAB CONVERT, STT, V2V)
// ==========================================

let sttSelectedFile = null;
let v2vSelectedFile = null;
let sttMediaRecorder = null;
let sttAudioChunks = [];
let sttRecordedBlob = null;
let v2vMediaRecorder = null;
let v2vAudioChunks = [];
let v2vRecordedBlob = null;
let v2vGeneratedUrl = null;

// Populate dropdown select for V2V with all custom AI voices
function populateV2vVoices() {
  const select = document.getElementById("v2v-voice-select");
  if (!select) return;
  
  select.innerHTML = "";
  
  voiceCatalog.forEach(voice => {
    const opt = document.createElement("option");
    opt.value = voice.id;
    const langName = localeNames[voice.locale.toLowerCase()] || voice.locale;
    opt.textContent = `${voice.style_name} - [${langName}]`;
    if (voice.id === selectedVoiceId) {
      opt.selected = true;
    }
    select.appendChild(opt);
  });
}

// Toggle recording for STT tab
async function toggleSttRecording() {
  const btn = document.getElementById("btn-stt-record");
  const status = document.getElementById("stt-record-status");
  const wave = document.getElementById("stt-wave-animation");
  const textOutput = document.getElementById("stt-text-output");
  
  if (btn.classList.contains("recording")) {
    if (sttMediaRecorder && sttMediaRecorder.state !== "inactive") {
      sttMediaRecorder.stop();
    }
    if (recognition && recognitionActive) {
      recognition.stop();
      recognitionActive = false;
    }
    btn.classList.remove("recording");
    wave.style.display = "none";
    status.textContent = "Ghi âm thành công! Sẵn sàng chuyển chữ.";
  } else {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      sttAudioChunks = [];
      sttMediaRecorder = new MediaRecorder(stream);
      sttMediaRecorder.ondataavailable = (e) => {
        sttAudioChunks.push(e.data);
      };
      sttMediaRecorder.onstop = () => {
        sttRecordedBlob = new Blob(sttAudioChunks, { type: "audio/wav" });
        sttSelectedFile = new File([sttRecordedBlob], "recording.wav", { type: "audio/wav" });
        document.getElementById("stt-file-name").textContent = "Ghi âm cá nhân (WAV)";
        document.getElementById("stt-file-info").style.display = "flex";
        document.getElementById("stt-upload-area").style.display = "none";
      };
      sttMediaRecorder.start();
      
      isSttMicrophone = true;
      btn.classList.add("recording");
      wave.style.display = "flex";
      status.textContent = "Đang ghi âm và nhận diện giọng nói... Click lại để dừng.";
      
      if (recognition) {
        textOutput.value = "";
        recognition.lang = selectedLanguage;
        recognition.onresult = (event) => {
          let resultText = "";
          for (let i = 0; i < event.results.length; ++i) {
            resultText += event.results[i][0].transcript;
          }
          textOutput.value = resultText;
        };
        recognitionActive = true;
        recognition.start();
      }
    } catch (err) {
      console.error(err);
      showToast("Không thể truy cập Microphone: " + err.message, "error");
    }
  }
}

// Toggle recording for V2V tab
async function toggleV2vRecording() {
  const btn = document.getElementById("btn-v2v-record");
  const status = document.getElementById("v2v-record-status");
  const wave = document.getElementById("v2v-wave-animation");
  
  if (btn.classList.contains("recording")) {
    if (v2vMediaRecorder && v2vMediaRecorder.state !== "inactive") {
      v2vMediaRecorder.stop();
    }
    if (recognition && recognitionActive) {
      recognition.stop();
      recognitionActive = false;
    }
    btn.classList.remove("recording");
    wave.style.display = "none";
    status.textContent = "Ghi âm thành công! Sẵn sàng chuyển giọng.";
  } else {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      v2vAudioChunks = [];
      v2vMediaRecorder = new MediaRecorder(stream);
      v2vMediaRecorder.ondataavailable = (e) => {
        v2vAudioChunks.push(e.data);
      };
      v2vMediaRecorder.onstop = () => {
        v2vRecordedBlob = new Blob(v2vAudioChunks, { type: "audio/wav" });
        v2vSelectedFile = new File([v2vRecordedBlob], "my_voice.wav", { type: "audio/wav" });
        document.getElementById("v2v-file-name").textContent = "Ghi âm cá nhân (WAV)";
        document.getElementById("v2v-file-info").style.display = "flex";
        document.getElementById("v2v-upload-area").style.display = "none";
      };
      v2vMediaRecorder.start();
      
      isV2vMicrophone = true;
      btn.classList.add("recording");
      wave.style.display = "flex";
      status.textContent = "Đang ghi âm giọng nói... Click lại để dừng.";
      
      if (recognition) {
        v2vTranscribedText = "";
        recognition.lang = selectedLanguage;
        recognition.onresult = (event) => {
          let resultText = "";
          for (let i = 0; i < event.results.length; ++i) {
            resultText += event.results[i][0].transcript;
          }
          v2vTranscribedText = resultText;
        };
        recognitionActive = true;
        recognition.start();
      }
    } catch (err) {
      console.error(err);
      showToast("Không thể truy cập Microphone: " + err.message, "error");
    }
  }
}

// Post file transcription request
async function handleSttFileTranscribe() {
  if (!sttSelectedFile) {
    showToast("Vui lòng ghi âm hoặc tải tệp lên trước!", "error");
    return;
  }
  
  const textOutput = document.getElementById("stt-text-output");
  if (isSttMicrophone && textOutput.value.trim()) {
    showToast("Nhận diện giọng nói từ Microphone hoàn tất!", "success");
    return;
  }
  
  const btn = document.getElementById("btn-stt-transcribe");
  btn.disabled = true;
  btn.innerHTML = '<span class="material-icons-round loading-spinner">sync</span><span>ĐANG DỊCH GIỌNG NÓI...</span>';
  
  const formData = new FormData();
  formData.append("file", sttSelectedFile);
  
  try {
    const response = await fetch("/api/stt", {
      method: "POST",
      body: formData
    });
    if (!response.ok) {
      const errMsg = await getResponseError(response, "Lỗi dịch tệp âm thanh");
      throw new Error(errMsg);
    }
    const data = await response.json();
    textOutput.value = data.text;
    showToast("Dịch giọng nói thành văn bản thành công!", "success");
  } catch (error) {
    console.error(error);
    showToast("Lỗi: " + error.message, "error");
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<span class="material-icons-round">spellcheck</span><span>BẮT ĐẦU CHUYỂN THÀNH CHỮ</span>';
  }
}

// V2V speech convert triggers
async function handleV2vConvert() {
  if (!v2vSelectedFile) {
    showToast("Vui lòng ghi âm hoặc tải tệp lên trước!", "error");
    return;
  }
  
  const targetVoice = document.getElementById("v2v-voice-select").value;
  if (!targetVoice) {
    showToast("Vui lòng chọn giọng nói đích!", "error");
    return;
  }
  
  const speedVal = document.getElementById("v2v-select-speed").value;
  const pitchVal = document.getElementById("v2v-select-pitch").value;
  const volumeVal = document.getElementById("v2v-select-volume").value;
  
  const btn = document.getElementById("btn-v2v-convert");
  const status = document.getElementById("v2v-status-text");
  const btnDownload = document.getElementById("btn-v2v-download");
  const audioEl = document.getElementById("v2v-audio-element");
  
  const voiceItem = voiceCatalog.find(v => v.id === targetVoice);
  let combinedRate = speedVal;
  let combinedPitch = pitchVal;
  
  if (voiceItem) {
    combinedRate = combineOffsets(voiceItem.rate_offset, speedVal, "%");
    combinedPitch = combineOffsets(voiceItem.pitch_offset, pitchVal, "Hz");
  }
  
  btn.disabled = true;
  btn.innerHTML = '<span class="material-icons-round loading-spinner">sync</span><span>ĐANG BIẾN ĐỔI GIỌNG...</span>';
  status.textContent = "Đang nhận dạng và chuyển đổi giọng đọc...";
  showToast("Bắt đầu quy trình chuyển đổi giọng nói V2V...", "info");
  
  if (isV2vMicrophone && v2vTranscribedText.trim()) {
    try {
      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: v2vTranscribedText,
          voice: voiceItem ? voiceItem.base_id : targetVoice,
          rate: combinedRate,
          pitch: combinedPitch,
          volume: volumeVal,
        }),
      });
      if (!response.ok) {
        const errMsg = await getResponseError(response, "Lỗi tổng hợp giọng nói V2V");
        throw new Error(errMsg);
      }
      const audioBlob = await response.blob();
      if (v2vGeneratedUrl) {
        URL.revokeObjectURL(v2vGeneratedUrl);
      }
      v2vGeneratedUrl = URL.createObjectURL(audioBlob);
      audioEl.src = v2vGeneratedUrl;
      audioEl.load();
      btnDownload.disabled = false;
      document.getElementById("v2v-play-pause-icon").textContent = "play_arrow";
      btnDownload.onclick = () => {
        const a = document.createElement("a");
        a.href = v2vGeneratedUrl;
        const targetShort = targetVoice.split("-").slice(2, 4).join("_");
        a.download = `V2V_PTH_AI_${targetShort}.mp3`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showToast("Tải tệp chuyển giọng nói thành công.", "success");
      };
      status.textContent = "Chuyển đổi thành công!";
      showToast("Đổi giọng thành công! Sẵn sàng phát.", "success");
    } catch (err) {
      console.error(err);
      status.textContent = "Lỗi chuyển đổi";
      showToast("Lỗi: " + err.message, "error");
    } finally {
      btn.disabled = false;
      btn.innerHTML = '<span class="material-icons-round">sync</span><span>CHUYỂN ĐỔI GIỌNG NÓI (V2V)</span>';
    }
    return;
  }
  
  const formData = new FormData();
  formData.append("file", v2vSelectedFile);
  formData.append("voice", voiceItem ? voiceItem.base_id : targetVoice);
  formData.append("rate", combinedRate);
  formData.append("pitch", combinedPitch);
  formData.append("volume", volumeVal);
  
  try {
    const response = await fetch("/api/v2v", {
      method: "POST",
      body: formData
    });
    if (!response.ok) {
      const errMsg = await getResponseError(response, "Lỗi chuyển đổi V2V");
      throw new Error(errMsg);
    }
    
    const audioBlob = await response.blob();
    
    if (v2vGeneratedUrl) {
      URL.revokeObjectURL(v2vGeneratedUrl);
    }
    
    v2vGeneratedUrl = URL.createObjectURL(audioBlob);
    audioEl.src = v2vGeneratedUrl;
    audioEl.load();
    
    btnDownload.disabled = false;
    document.getElementById("v2v-play-pause-icon").textContent = "play_arrow";
    
    btnDownload.onclick = () => {
      const a = document.createElement("a");
      a.href = v2vGeneratedUrl;
      const targetShort = targetVoice.split("-").slice(2, 4).join("_");
      a.download = `V2V_PTH_AI_${targetShort}.mp3`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast("Tải tệp chuyển giọng nói thành công.", "success");
    };
    
    status.textContent = "Chuyển đổi thành công!";
    showToast("Đổi giọng thành công! Sẵn sàng phát.", "success");
  } catch (err) {
    console.error(err);
    status.textContent = "Lỗi chuyển đổi";
    showToast("Lỗi: " + err.message, "error");
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<span class="material-icons-round">sync</span><span>CHUYỂN ĐỔI GIỌNG NÓI (V2V)</span>';
  }
}

// Initialize V2V Audio Player Events
function initV2vAudioEvents() {
  const audioEl = document.getElementById("v2v-audio-element");
  const playPauseBtn = document.getElementById("btn-v2v-play-pause");
  const playPauseIcon = document.getElementById("v2v-play-pause-icon");
  const timelineProgress = document.getElementById("v2v-timeline-progress");
  const playerSeek = document.getElementById("v2v-player-seek");
  const playerTimeCurrent = document.getElementById("v2v-time-current");
  const playerTimeTotal = document.getElementById("v2v-time-total");
  const btnRewind = document.getElementById("btn-v2v-rewind");
  const btnForward = document.getElementById("btn-v2v-forward");

  btnRewind.addEventListener("click", () => {
    if (audioEl.src) {
      audioEl.currentTime = Math.max(0, audioEl.currentTime - 10);
    }
  });

  btnForward.addEventListener("click", () => {
    if (audioEl.src && !isNaN(audioEl.duration)) {
      audioEl.currentTime = Math.min(audioEl.duration, audioEl.currentTime + 10);
    }
  });

  playPauseBtn.addEventListener("click", () => {
    if (!audioEl.src) {
      showToast("Vui lòng thực hiện chuyển đổi giọng nói trước.", "info");
      return;
    }
    if (audioEl.paused) {
      audioEl.play();
      playPauseIcon.textContent = "pause";
    } else {
      audioEl.pause();
      playPauseIcon.textContent = "play_arrow";
    }
  });

  playerSeek.addEventListener("input", () => {
    if (audioEl.src && !isNaN(audioEl.duration)) {
      const pct = parseFloat(playerSeek.value);
      audioEl.currentTime = (pct / 100) * audioEl.duration;
    }
  });

  audioEl.ontimeupdate = () => {
    const curTime = audioEl.currentTime || 0;
    const durTime = audioEl.duration || 0;
    const pct = durTime > 0 ? (curTime / durTime) * 100 : 0;
    timelineProgress.style.width = `${pct}%`;
    playerSeek.value = pct;
    playerTimeCurrent.textContent = formatTimeMMSS(curTime);
    playerTimeTotal.textContent = formatTimeMMSS(durTime);
  };

  audioEl.onloadedmetadata = () => {
    playerTimeTotal.textContent = formatTimeMMSS(audioEl.duration);
  };

  audioEl.onended = () => {
    playPauseIcon.textContent = "play_arrow";
    timelineProgress.style.width = "0%";
    playerSeek.value = 0;
  };
}

// Bind drag-drop and tabs logic
function initNewFeatures() {
  // 1. Tab Switching Controller
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabContents = document.querySelectorAll(".tab-content");
  
  tabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const targetTab = btn.getAttribute("data-tab");
      
      tabBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      
      tabContents.forEach(c => {
        if (c.id === targetTab) {
          c.classList.add("active");
        } else {
          c.classList.remove("active");
        }
      });
      
      stopVoicePreview();
      if (audioElement) {
        audioElement.pause();
        playPauseIcon.textContent = "play_arrow";
      }
      const v2vAudio = document.getElementById("v2v-audio-element");
      if (v2vAudio) {
        v2vAudio.pause();
        document.getElementById("v2v-play-pause-icon").textContent = "play_arrow";
      }
    });
  });
  
  // 2. STT File Input / Drag & Drop
  const sttUploadArea = document.getElementById("stt-upload-area");
  const sttFileInput = document.getElementById("stt-file-input");
  const btnSttRemove = document.getElementById("btn-stt-remove-file");
  
  sttUploadArea.addEventListener("click", () => sttFileInput.click());
  
  sttFileInput.addEventListener("change", (e) => {
    if (e.target.files.length > 0) {
      selectSttFile(e.target.files[0]);
    }
  });
  
  sttUploadArea.addEventListener("dragover", (e) => {
    e.preventDefault();
    sttUploadArea.classList.add("dragover");
  });
  
  sttUploadArea.addEventListener("dragleave", () => {
    sttUploadArea.classList.remove("dragover");
  });
  
  sttUploadArea.addEventListener("drop", (e) => {
    e.preventDefault();
    sttUploadArea.classList.remove("dragover");
    if (e.dataTransfer.files.length > 0) {
      selectSttFile(e.dataTransfer.files[0]);
    }
  });
  
  btnSttRemove.addEventListener("click", () => {
    sttSelectedFile = null;
    isSttMicrophone = false;
    sttFileInput.value = "";
    document.getElementById("stt-file-info").style.display = "none";
    sttUploadArea.style.display = "flex";
  });
  
  function selectSttFile(file) {
    sttSelectedFile = file;
    isSttMicrophone = false;
    document.getElementById("stt-file-name").textContent = file.name;
    document.getElementById("stt-file-info").style.display = "flex";
    sttUploadArea.style.display = "none";
    sttRecordedBlob = null;
    document.getElementById("stt-record-status").textContent = "Ghi âm kết thúc. Nhấp để ghi lại.";
  }
  
  // 3. STT Live Recording
  document.getElementById("btn-stt-record").addEventListener("click", toggleSttRecording);
  
  // 4. STT Transcribe Button
  document.getElementById("btn-stt-transcribe").addEventListener("click", handleSttFileTranscribe);
  
  // 5. STT Download text / Copy
  document.getElementById("btn-stt-copy").addEventListener("click", () => {
    const txt = document.getElementById("stt-text-output").value;
    if (!txt.trim()) {
      showToast("Không có văn bản nào để sao chép!", "error");
      return;
    }
    navigator.clipboard.writeText(txt).then(() => {
      showToast("Đã sao chép văn bản vào bộ nhớ tạm.", "success");
    });
  });
  
  document.getElementById("btn-stt-download-txt").addEventListener("click", () => {
    const txt = document.getElementById("stt-text-output").value;
    if (!txt.trim()) {
      showToast("Văn bản trống, không thể tải về!", "error");
      return;
    }
    const blob = new Blob([txt], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "PTH_AI_STT_Result.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Đã tải tệp văn bản .txt thành công.", "success");
  });
  
  // 6. V2V File Input / Drag & Drop
  const v2vUploadArea = document.getElementById("v2v-upload-area");
  const v2vFileInput = document.getElementById("v2v-file-input");
  const btnV2vRemove = document.getElementById("btn-v2v-remove-file");
  
  v2vUploadArea.addEventListener("click", () => v2vFileInput.click());
  
  v2vFileInput.addEventListener("change", (e) => {
    if (e.target.files.length > 0) {
      selectV2vFile(e.target.files[0]);
    }
  });
  
  v2vUploadArea.addEventListener("dragover", (e) => {
    e.preventDefault();
    v2vUploadArea.classList.add("dragover");
  });
  
  v2vUploadArea.addEventListener("dragleave", () => {
    v2vUploadArea.classList.remove("dragover");
  });
  
  v2vUploadArea.addEventListener("drop", (e) => {
    e.preventDefault();
    v2vUploadArea.classList.remove("dragover");
    if (e.dataTransfer.files.length > 0) {
      selectV2vFile(e.dataTransfer.files[0]);
    }
  });
  
  btnV2vRemove.addEventListener("click", () => {
    v2vSelectedFile = null;
    isV2vMicrophone = false;
    v2vTranscribedText = "";
    v2vFileInput.value = "";
    document.getElementById("v2v-file-info").style.display = "none";
    v2vUploadArea.style.display = "flex";
  });
  
  function selectV2vFile(file) {
    v2vSelectedFile = file;
    isV2vMicrophone = false;
    v2vTranscribedText = "";
    document.getElementById("v2v-file-name").textContent = file.name;
    document.getElementById("v2v-file-info").style.display = "flex";
    v2vUploadArea.style.display = "none";
    v2vRecordedBlob = null;
    document.getElementById("v2v-record-status").textContent = "Ghi âm kết thúc. Nhấp để ghi lại.";
  }
  
  // 7. V2V Live Recording
  document.getElementById("btn-v2v-record").addEventListener("click", toggleV2vRecording);
  
  // 8. V2V Convert Trigger
  document.getElementById("btn-v2v-convert").addEventListener("click", handleV2vConvert);
  
  // 9. V2V Audio Events Initialize
  initV2vAudioEvents();
}
