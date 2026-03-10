import { useState, useRef, useEffect } from 'react';

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const [animatedCalories, setAnimatedCalories] = useState(0);

  // --- Page Navigation ---
  const [currentPage, setCurrentPage] = useState(() => {
    return localStorage.getItem('webkalori_page') || 'landing';
  });
  const goToDashboard = () => { setCurrentPage('dashboard'); localStorage.setItem('webkalori_page', 'dashboard'); window.scrollTo(0, 0); };
  const goToLanding = () => { setCurrentPage('landing'); localStorage.setItem('webkalori_page', 'landing'); window.scrollTo(0, 0); };

  // --- Dark Mode System ---
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('webkalori_theme') || 'light';
  });

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('webkalori_theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  // --- CUSTOM NOTIFICATION SYSTEM ---
  const [toast, setToast] = useState(null); // { message, type: 'success'|'error'|'info' }
  const [modal, setModal] = useState(null); // { type: 'confirm'|'prompt', title, message, onConfirm, defaultValue }
  const [promptValue, setPromptValue] = useState('');
  const toastTimerRef = useRef(null);

  const showToast = (message, type = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  };

  const showConfirm = (title, message, onConfirm) => {
    setModal({ type: 'confirm', title, message, onConfirm });
  };

  const showPromptModal = (title, message, defaultValue, onConfirm) => {
    setPromptValue(String(defaultValue));
    setModal({ type: 'prompt', title, message, onConfirm, defaultValue });
  };

  // --- Fitur 3: Jam Real-Time & Download Laporan ---
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatDate = (date) => {
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };
  const formatTime = (date) => date.toLocaleTimeString('id-ID'); // "09:08:16"

  // --- Fitur 2: Target Harian & Progress Bar Memori ---
  const [dailyGoal, setDailyGoal] = useState(() => {
    return parseInt(localStorage.getItem('webkalori_goal')) || 2000;
  });

  const [consumedToday, setConsumedToday] = useState(() => {
    return parseInt(localStorage.getItem('webkalori_consumed')) || 0;
  });

  // --- Fitur 4: History / Riwayat Jurnal ---
  const [journalHistory, setJournalHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('webkalori_history')) || [];
    } catch {
      return [];
    }
  });

  // --- Fitur 6: Dashboard Progres Multi-Hari ---
  const getTodayKey = () => new Date().toISOString().split('T')[0]; // "2026-03-09"
  const [dailyLogs, setDailyLogs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('webkalori_dailylogs')) || {};
    } catch {
      return {};
    }
  });

  // Auto-detect day change & archive
  useEffect(() => {
    const savedDate = localStorage.getItem('webkalori_lastdate');
    const today = getTodayKey();
    if (savedDate && savedDate !== today) {
      // Hari berganti! Arsipkan data kemarin
      const updatedLogs = { ...dailyLogs };
      updatedLogs[savedDate] = {
        consumed: consumedToday,
        goal: dailyGoal,
        achieved: consumedToday <= dailyGoal && consumedToday > 0,
        items: journalHistory.length
      };
      setDailyLogs(updatedLogs);
      localStorage.setItem('webkalori_dailylogs', JSON.stringify(updatedLogs));
      // Reset hari baru
      setConsumedToday(0);
      localStorage.setItem('webkalori_consumed', 0);
      setJournalHistory([]);
      localStorage.setItem('webkalori_history', '[]');
    }
    localStorage.setItem('webkalori_lastdate', today);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveDailyLog = () => {
    const today = getTodayKey();
    const updatedLogs = { ...dailyLogs };
    updatedLogs[today] = {
      consumed: consumedToday,
      goal: dailyGoal,
      achieved: consumedToday <= dailyGoal && consumedToday > 0,
      items: journalHistory.length
    };
    setDailyLogs(updatedLogs);
    localStorage.setItem('webkalori_dailylogs', JSON.stringify(updatedLogs));
  };

  // Update daily log whenever consumed changes
  useEffect(() => {
    if (consumedToday > 0) saveDailyLog();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [consumedToday]);

  const getWeekData = () => {
    const result = [];
    const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      const isToday = i === 0;
      const log = isToday
        ? { consumed: consumedToday, goal: dailyGoal, achieved: consumedToday <= dailyGoal && consumedToday > 0, items: journalHistory.length }
        : (dailyLogs[key] || null);
      result.push({ key, dayName: dayNames[d.getDay()], date: d.getDate(), isToday, log });
    }
    return result;
  };

  const getStreak = () => {
    let streak = 0;
    for (let i = 1; i <= 30; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      const log = dailyLogs[key];
      if (log && log.achieved) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  };

  // --- Fitur 5: BMI & TDEE Calculator ---
  const [showTdeeCalc, setShowTdeeCalc] = useState(false);
  const [userProfile, setUserProfile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('webkalori_profile')) || { gender: 'male', age: 25, height: 170, weight: 75, activity: 1.55 };
    } catch {
      return { gender: 'male', age: 25, height: 170, weight: 75, activity: 1.55 };
    }
  });

  const calculateTdee = () => {
    const { gender, age, height, weight, activity } = userProfile;
    // Mifflin-St Jeor Equation
    let bmr;
    if (gender === 'male') {
      bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
    } else {
      bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
    }
    const tdee = Math.round(bmr * activity);
    const bmi = (weight / Math.pow(height / 100, 2)).toFixed(1);
    let bmiCategory = '';
    if (bmi < 18.5) bmiCategory = 'Berat Badan Kurang';
    else if (bmi < 25) bmiCategory = 'Normal (Ideal)';
    else if (bmi < 30) bmiCategory = 'Berat Badan Berlebih';
    else bmiCategory = 'Obesitas';
    return { bmr: Math.round(bmr), tdee, bmi: parseFloat(bmi), bmiCategory };
  };

  const applyTdee = () => {
    const { tdee } = calculateTdee();
    // Defisit 300-500 kcal untuk penurunan BB aman
    const deficit = Math.round(tdee - 400);
    setDailyGoal(deficit);
    localStorage.setItem('webkalori_goal', deficit);
    localStorage.setItem('webkalori_profile', JSON.stringify(userProfile));
    setShowTdeeCalc(false);
    showToast(`Target defisit ditetapkan: ${deficit} Kcal/hari (TDEE ${tdee} - 400)`, 'success');
  };

  const downloadReport = () => {
    const historyText = journalHistory.length > 0
      ? journalHistory.map(item => `[${item.time}] ${item.label} : ${item.calories} Kcal`).join('\n')
      : '- Belum ada riwayat konsumsi hari ini -';

    const reportContent = `=============================================
         LAPORAN HARIAN FOODSCAN
=============================================
Tanggal       : ${formatDate(currentTime)}
Waktu Cetak   : ${formatTime(currentTime)}
=============================================
TARGET KALORI : ${dailyGoal} Kcal
KONSUMSI HARI INI : ${consumedToday} Kcal
SISA JATAH    : ${Math.max(0, dailyGoal - consumedToday)} Kcal
STATUS        : ${consumedToday >= dailyGoal ? 'TARGET HARIAN TERPENUHI (Atau Melebihi)' : 'MASIH DALAM PROSES DEFISIT'}
---------------------------------------------
RIWAYAT KONSUMSI HARI INI:
${historyText}
---------------------------------------------
Terus pantau asupan Anda untuk mencapai
berat badan ideal yang diimpikan!
=============================================
`;
    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `FoodScan_Laporan_${currentTime.toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSetGoal = () => {
    showPromptModal(
      'Target Kalori Personal',
      'Masukkan Batas Kalori (TDEE) Harian Anda dalam angka:',
      dailyGoal,
      (val) => {
        if (val && !isNaN(val)) {
          const goal = parseInt(val);
          setDailyGoal(goal);
          localStorage.setItem('webkalori_goal', goal);
          showToast(`Target harian diubah ke ${goal} Kcal`, 'success');
        }
      }
    );
  };

  const handleSaveToJournal = () => {
    if (!results) return;
    const newTotal = consumedToday + results.total_calories;
    setConsumedToday(newTotal);
    localStorage.setItem('webkalori_consumed', newTotal);

    const newItem = {
      id: Date.now(),
      time: formatTime(currentTime),
      label: results.foods.map(f => f.name).join(', '),
      calories: results.total_calories,
      protein: results.total_protein || 0,
      carbs: results.total_carbs || 0,
      fat: results.total_fat || 0
    };
    const newHistory = [newItem, ...journalHistory];
    setJournalHistory(newHistory);
    localStorage.setItem('webkalori_history', JSON.stringify(newHistory));

    showToast(`+${results.total_calories} Kcal berhasil dicatat ke jurnal harian!`, 'success');
  };

  const getNutritionAdvice = () => {
    if (!results) return null;
    const { total_protein, total_carbs, total_fat } = results;

    if (total_protein > total_carbs && total_protein > total_fat) {
      return { icon: "fitness_center", text: "Hidangan Tinggi Protein! Sangat bagus untuk pemulihan otot.", color: "text-blue-700 bg-blue-50 border-blue-200" };
    } else if (total_carbs > total_protein * 2) {
      return { icon: "speed", text: "Didominasi Karbohidrat. Cocok untuk cadangan energi instan.", color: "text-orange-700 bg-orange-50 border-orange-200" };
    } else if (total_fat > total_protein && total_fat > total_carbs) {
      return { icon: "warning", text: "Cukup tinggi Lemak. Perhatikan porsi harian Anda.", color: "text-red-700 bg-red-50 border-red-200" };
    }
    return { icon: "balance", text: "Komposisi Makronutrisi cukup seimbang.", color: "text-green-700 bg-green-50 border-green-200" };
  };

  const scannerRef = useRef(null);

  const handleFileSelect = (file) => {
    if (!file || !file.type.startsWith('image/')) {
      showToast('Tolong unggah file gambar (JPG/PNG).', 'error');
      return;
    }
    setSelectedFile(file);
    setErrorMsg('');
    setResults(null);
    setAnimatedCalories(0);

    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewUrl(e.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const removePreview = () => {
    setSelectedFile(null);
    setPreviewUrl('');
    setResults(null);
    setErrorMsg('');
  };

  const scanFood = async () => {
    if (!selectedFile) return;

    setIsLoading(true);
    setErrorMsg('');
    setResults(null);

    const formData = new FormData();
    formData.append('image', selectedFile);

    try {
      const response = await fetch('/api/scan-food', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Terjadi kesalahan pada server');
      }

      const data = await response.json();
      setResults(data);
    } catch (error) {
      setErrorMsg(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (results && results.total_calories >= 0) {
      let startTimestamp = null;
      const duration = 800;
      const target = results.total_calories;

      const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        setAnimatedCalories(Math.floor(progress * target));

        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          setAnimatedCalories(target);
        }
      };

      window.requestAnimationFrame(step);
    }
  }, [results]);

  return (
    <div className={`font-display bg-lightBg text-textMain min-h-screen selection:bg-primary/20 selection:text-primary ${currentPage === 'dashboard' ? 'flex flex-col md:flex-row' : 'flex flex-col'}`}>

      {/* === LANDING NAVBAR === */}
      {currentPage === 'landing' && (
        <header className="w-full bg-lightBg/80 backdrop-blur-xl border-b border-borderLight/50 sticky top-0 z-50 transition-all">
          <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
            <div onClick={goToLanding} className="flex items-center gap-2 cursor-pointer transition-opacity duration-200 hover:opacity-80">
              <span className="material-symbols-outlined text-[28px] text-primary" style={{ fontVariationSettings: "'wght' 600" }}>document_scanner</span>
              <h2 className="text-[22px] font-black tracking-tight text-textMain">Food<span className="text-primary">Scan</span></h2>
            </div>
            <nav className="hidden md:flex items-center gap-8">
              <a className="text-sm font-semibold text-textMuted hover:text-primary transition-colors cursor-pointer" href="#hero">Beranda</a>
              <a className="text-sm font-semibold text-textMuted hover:text-primary transition-colors cursor-pointer" href="#features">Fitur</a>
              <a className="text-sm font-semibold text-textMuted hover:text-primary transition-colors cursor-pointer" href="#articles">Artikel</a>
            </nav>
            <div className="flex items-center gap-4">
              <button onClick={toggleTheme} className="w-10 h-10 rounded-full bg-cardBg border border-borderLight flex items-center justify-center text-textMuted hover:text-primary transition-colors shadow-sm" title="Ubah Tema">
                <span className="material-symbols-outlined text-[20px]">{theme === 'dark' ? 'light_mode' : 'dark_mode'}</span>
              </button>
              <button onClick={goToDashboard} className="bg-primary hover:bg-primaryHover text-white px-5 py-2 rounded-full text-sm font-bold transition-all shadow-sm hover:shadow-md flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">login</span> Masuk
              </button>
            </div>
          </div>
        </header>
      )}

      {/* ========== LANDING PAGE ========== */}
      {currentPage === 'landing' && (<>
        <section id="hero" className="w-full relative py-20 md:py-32 overflow-hidden bg-lightBg">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-accent/10 rounded-full blur-[120px] translate-y-1/3 -translate-x-1/4 pointer-events-none"></div>
          <div className="relative z-10 max-w-6xl mx-auto px-6">
            <div className="grid md:grid-cols-2 gap-16 md:gap-8 items-center">
              <div className="space-y-8 text-center md:text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cardBg border border-borderLight shadow-sm text-xs font-bold text-textMuted">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span> Dilengkapi AI Kimi 2.5
                </div>
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-black tracking-tight text-textMain leading-[1.1]">Makan sadar, <br /><span className="text-primary">tanpa tebak<br className="hidden md:block" /> tebakan.</span></h1>
                <p className="text-lg text-textMuted leading-relaxed max-w-md mx-auto md:mx-0 font-medium">Cukup ambil foto piring Anda, dan biarkan AI menghitung kalori seketika.</p>
                <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                  <button onClick={goToDashboard} className="bg-primary hover:bg-primaryHover text-white px-8 py-4 rounded-full font-bold transition-all shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30 hover:-translate-y-0.5 flex items-center justify-center gap-2">
                    <span className="material-symbols-outlined text-[20px]">dashboard</span> Masuk Dashboard
                  </button>
                  <a href="#features" className="bg-cardBg text-textMain hover:text-primary border border-borderLight px-8 py-4 rounded-full font-bold transition-all shadow-sm hover:shadow-md hover:border-primary/30 flex items-center justify-center">Cara Kerjanya</a>
                </div>
              </div>
              <div className="relative w-full max-w-md mx-auto aspect-square md:transform md:translate-x-4">
                <div className="absolute inset-0 rounded-[3rem] overflow-hidden shadow-2xl border-[6px] border-white transform md:rotate-3 hover:rotate-0 transition-transform duration-500">
                  <img src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=1200&auto=format&fit=crop" alt="Makanan sehat" className="w-full h-full object-cover scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
                </div>
                <div className="absolute -bottom-6 -left-6 md:-left-12 bg-cardBg/95 backdrop-blur-md px-5 py-4 rounded-2xl shadow-xl border border-borderLight flex items-center gap-4 animate-[bounce_3s_infinite_alternate]" style={{ animationDuration: '4s' }}>
                  <div className="w-10 h-10 rounded-full bg-green-100 text-green-600 flex items-center justify-center ring-4 ring-white"><span className="material-symbols-outlined font-bold text-[18px]">check</span></div>
                  <div><h4 className="text-sm font-black text-textMain tracking-tight">Oatmeal Mix</h4><p className="text-xs font-bold text-primary">Terditeksi AI</p></div>
                </div>
                <div className="absolute top-12 -right-4 md:-right-8 bg-cardBg/95 backdrop-blur-md px-6 py-4 rounded-2xl shadow-xl border border-borderLight flex flex-col gap-1 transform -rotate-3 animate-[pulse_3s_infinite_alternate]" style={{ animationDuration: '5s' }}>
                  <span className="text-[10px] font-bold text-textMuted uppercase tracking-widest leading-none">Total Kalori</span>
                  <div className="flex items-baseline gap-1"><span className="text-4xl font-black text-textMain leading-none">320</span><span className="text-sm font-bold text-textMuted">Kcal</span></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="py-24 max-w-5xl mx-auto px-6">
          <div className="mb-16 text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-textMain">Pendekatan Lebih Baik</h2>
            <p className="text-textMuted mt-3 font-medium text-lg">Solusi elegan untuk melacak kebiasaan tanpa membebani hari Anda.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[{ icon: 'bolt', title: 'Serba Cepat', desc: 'Lewati penimbangan makanan manual. Dapatkan instan makro langsung diujung jari.' }, { icon: 'insights', title: 'Kesadaran Tinggi', desc: 'Pemahaman instan atas seporsi hidangan merevolusi pola pikir Anda tentang nutrisi.' }, { icon: 'done_all', title: 'Fokus Target', desc: 'Sistem logging ringan namun akurat untuk target defisit kalori.' }].map((item, i) => (
              <div key={i} className="bg-cardBg border border-borderLight p-8 rounded-[2rem] shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6 shadow-sm"><span className="material-symbols-outlined">{item.icon}</span></div>
                <h3 className="text-xl font-extrabold text-textMain mb-3 tracking-tight">{item.title}</h3>
                <p className="text-sm text-textMuted font-medium leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="py-24 bg-cardBg border-y border-borderLight/50">
          <div className="max-w-5xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">
            <div className="space-y-6">
              <h2 className="text-3xl font-extrabold text-textMain tracking-tight">Ilmu Diet Terbukti</h2>
              <p className="text-textMuted font-medium text-lg leading-relaxed">Manajemen berat badan tidak diatur oleh mitos. Pahami cara paling rasional.</p>
              <div className="space-y-4 pt-2">
                {[{ title: "Ketahui TDEE", desc: "Besaran kalori harian pembakaran tubuh netral anda." }, { title: "Verifikasi Otomatis", desc: "Scan otomatis asupan lauk harian via unggahan foto." }, { title: "Selalu Dalam Batas Defisit", desc: "Atur limit lebih rendah dari kebutuhan normal." }].map((step, idx) => (
                  <div className="flex gap-4 items-start" key={idx}>
                    <div className="w-8 h-8 rounded-full bg-lightBg border border-borderLight flex items-center justify-center flex-shrink-0 text-sm font-bold text-textMain">{idx + 1}</div>
                    <div><h4 className="font-extrabold text-textMain text-sm mb-1">{step.title}</h4><p className="text-sm font-medium text-textMuted">{step.desc}</p></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-darkBg rounded-[2rem] text-white p-10 relative overflow-hidden shadow-xl">
              <div className="absolute top-0 right-0 w-40 h-40 bg-cardBg/5 rounded-full blur-3xl -translate-y-1/2"></div>
              <h3 className="text-2xl font-extrabold mb-2 tracking-tight">Defisit Kalori</h3>
              <p className="text-white/60 font-medium mb-8 text-sm leading-relaxed">Kunci satu-satunya penurunan berat badan yang terbukti secara ilmiah.</p>
              <div className="space-y-5">
                <div><div className="flex justify-between mb-1.5"><span className="text-sm font-bold text-white/80">TDEE</span><span className="text-sm font-bold text-white/50">2.400 Kcal</span></div><div className="w-full h-2 bg-cardBg/10 rounded-full"><div className="h-full bg-cardBg/30 rounded-full" style={{ width: '100%' }}></div></div></div>
                <div><div className="flex justify-between mb-1.5"><span className="text-sm font-bold text-primary">Target Defisit</span><span className="text-sm font-bold text-primary">2.000 Kcal</span></div><div className="w-full h-2 bg-cardBg/10 rounded-full"><div className="h-full bg-primary rounded-full" style={{ width: '83%' }}></div></div></div>
              </div>
              <p className="text-white/40 text-xs font-bold mt-8">≈ 0.4 kg penurunan / minggu</p>
            </div>
          </div>
        </section>

        <section id="articles" className="py-24 max-w-5xl mx-auto px-6">
          <div className="flex justify-between items-end mb-12">
            <div><h2 className="text-3xl font-extrabold tracking-tight text-textMain">Jurnal Kesehatan</h2><p className="text-textMuted mt-3 font-medium text-lg">Artikel kurasi seputar metabolisme dan defisit kalori.</p></div>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {[{ tag: 'Menu Sehat', time: 'Alodokter', title: 'Aneka Menu Diet Defisit Kalori', desc: 'Tidak perlu kelaparan untuk sukses diet. Yuk, intip variasi makanan lezat rendah kalori.', img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop', url: 'https://www.alodokter.com/aneka-menu-diet-defisit-kalori-yang-sehat-dan-enak' }, { tag: 'Panduan', time: 'Halodoc', title: 'Cara Defisit Kalori dengan Aman', desc: 'Pemangkasan kalori sembarangan justru berdampak buruk pada metabolisme.', img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=800&auto=format&fit=crop', url: 'https://www.halodoc.com/artikel/diet-defisit-kalori-ini-cara-melakukannya-dengan-aman' }].map((article, i) => (
              <a href={article.url} target="_blank" rel="noopener noreferrer" key={i} className="group flex flex-col bg-cardBg border border-borderLight rounded-[2rem] overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <div className="relative w-full h-48 overflow-hidden bg-lightBg"><img src={article.img} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" /><div className="absolute top-4 left-4 inline-flex items-center px-3 py-1 rounded-full bg-cardBg/90 backdrop-blur-sm shadow-sm text-xs font-bold text-textMain">{article.tag}</div></div>
                <div className="p-6 md:p-8 flex flex-col flex-1">
                  <div className="text-xs font-bold text-textMuted uppercase tracking-wider mb-3 flex items-center gap-2"><span className="material-symbols-outlined text-[14px]">public</span> Sumber: {article.time}</div>
                  <h3 className="text-xl font-extrabold text-textMain mb-3 tracking-tight group-hover:text-primary transition-colors">{article.title}</h3>
                  <p className="text-sm text-textMuted font-medium leading-relaxed mb-6 flex-1">{article.desc}</p>
                  <div className="flex items-center gap-2 text-sm font-bold text-textMain group-hover:text-primary transition-colors">Baca Selengkapnya <span className="material-symbols-outlined text-sm opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all">arrow_forward</span></div>
                </div>
              </a>
            ))}
          </div>
        </section>

        <footer className="py-12 bg-lightBg">
          <div className="max-w-5xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2"><span className="material-symbols-outlined text-[24px] text-primary" style={{ fontVariationSettings: "'wght' 600" }}>document_scanner</span><h2 className="text-[20px] font-black tracking-tight text-textMain">Food<span className="text-primary">Scan</span></h2></div>
            <div className="text-xs font-bold text-textMuted/70">&copy; {new Date().getFullYear()} Hak Cipta Dilindungi.</div>
          </div>
        </footer>
      </>)}

      {/* ========== DASHBOARD PAGE ========== */}
      {currentPage === 'dashboard' && (<>
        {/* SIDEBAR FOR DESKTOP */}
        <aside className="hidden md:flex flex-col w-72 bg-cardBg border-r border-borderLight sticky top-0 h-screen shrink-0 z-40">
          <div className="p-6">
            <div onClick={goToLanding} className="flex items-center gap-2 cursor-pointer transition-opacity duration-200 hover:opacity-80 mb-10">
              <span className="material-symbols-outlined text-[28px] text-primary" style={{ fontVariationSettings: "'wght' 600" }}>document_scanner</span>
              <h2 className="text-[22px] font-black tracking-tight text-textMain">Food<span className="text-primary">Scan</span></h2>
            </div>
            <nav className="space-y-2">
              <a href="#dashboard-progress" className="flex items-center gap-3 px-4 py-3 bg-primary/10 text-primary rounded-xl font-bold transition-colors">
                <span className="material-symbols-outlined text-xl">dashboard</span> Dashboard Progres
              </a>
              <a href="#scanner-tool" className="flex items-center gap-3 px-4 py-3 text-textMuted hover:bg-lightBg hover:text-textMain rounded-xl font-bold transition-colors">
                <span className="material-symbols-outlined text-xl">center_focus_strong</span> Pemindai Otomatis
              </a>
            </nav>
          </div>
          <div className="mt-auto p-6 space-y-3">
            <button onClick={toggleTheme} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-cardBg border border-borderLight hover:bg-lightBg text-textMain rounded-xl font-bold transition-colors">
              <span className="material-symbols-outlined text-[18px]">{theme === 'dark' ? 'light_mode' : 'dark_mode'}</span> {theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
            </button>
            <button onClick={goToLanding} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl font-bold transition-colors">
              <span className="material-symbols-outlined text-[18px]">logout</span> Keluar ke Beranda
            </button>
          </div>
        </aside>

        {/* MOBILE HEADER FOR DASHBOARD */}
        <div className="md:hidden w-full bg-cardBg border-b border-borderLight flex items-center justify-between px-6 py-4 sticky top-0 z-50">
          <div onClick={goToLanding} className="flex items-center gap-2 cursor-pointer">
            <span className="material-symbols-outlined text-[24px] text-primary" style={{ fontVariationSettings: "'wght' 600" }}>document_scanner</span>
            <h2 className="text-[20px] font-black tracking-tight text-textMain">Food<span className="text-primary">Scan</span></h2>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={toggleTheme} className="w-10 h-10 rounded-full bg-cardBg border border-borderLight flex items-center justify-center text-textMuted hover:text-primary transition-colors" title="Ubah Tema">
              <span className="material-symbols-outlined text-[20px]">{theme === 'dark' ? 'light_mode' : 'dark_mode'}</span>
            </button>
            <button onClick={goToLanding} className="w-10 h-10 rounded-full bg-red-50 text-red-500 flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">logout</span>
            </button>
          </div>
        </div>

        {/* MAIN DASHBOARD CONTENT */}
        <main className="flex-1 w-full bg-lightBg">

          {/* PROGRES SECTION */}
          <section id="dashboard-progress" className="w-full py-16 bg-cardBg border-y border-borderLight/50">
            <div className="max-w-5xl mx-auto px-6">
              <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h2 className="text-3xl font-extrabold tracking-tight text-textMain mb-2 flex items-center gap-3"><span className="material-symbols-outlined text-primary text-3xl">dashboard</span> Dashboard Progres</h2>
                  <p className="text-textMuted font-medium">Pantau konsistensi diet defisit Anda selama 7 hari terakhir.</p>
                </div>
                <div className="flex items-center gap-3">
                  {getStreak() > 0 && (
                    <div className="flex items-center gap-3 bg-orange-50 border border-orange-200 px-5 py-3 rounded-2xl shadow-sm">
                      <span className="text-2xl">🔥</span>
                      <div><p className="text-xs font-extrabold text-orange-700 uppercase tracking-widest">Streak</p><p className="text-2xl font-black text-orange-900 leading-none">{getStreak()} <span className="text-sm font-bold text-orange-600">Hari</span></p></div>
                    </div>
                  )}
                  <button onClick={() => setShowTdeeCalc(true)} className="bg-cardBg hover:bg-lightBg text-textMain px-4 py-2.5 rounded-xl font-bold transition-all flex items-center justify-center gap-2 border border-borderLight hover:border-primary/50 shadow-sm text-sm">
                    <span className="material-symbols-outlined text-primary text-lg">calculate</span> BMI & TDEE
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
                {[{ label: 'Target Hari Ini', value: `${dailyGoal}`, unit: 'Kcal', icon: 'flag', color: 'text-primary bg-primary/10' }, { label: 'Sudah Masuk', value: `${consumedToday}`, unit: 'Kcal', icon: 'restaurant', color: 'text-orange-600 bg-orange-50' }, { label: 'Sisa Jatah', value: `${Math.max(0, dailyGoal - consumedToday)}`, unit: 'Kcal', icon: 'data_usage', color: consumedToday > dailyGoal ? 'text-red-600 bg-red-50' : 'text-green-600 bg-green-50' }, { label: 'Entri Hari Ini', value: `${journalHistory.length}`, unit: 'Item', icon: 'fact_check', color: 'text-violet-600 bg-violet-50' }].map((card, i) => (
                  <div key={i} className="bg-lightBg border border-borderLight p-4 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-2 mb-2"><div className={`w-8 h-8 rounded-lg flex items-center justify-center ${card.color}`}><span className="material-symbols-outlined text-[16px]">{card.icon}</span></div><span className="text-[10px] font-extrabold text-textMuted uppercase tracking-widest">{card.label}</span></div>
                    <p className="text-2xl font-black text-textMain">{card.value} <span className="text-xs font-bold text-textMuted">{card.unit}</span></p>
                  </div>
                ))}
              </div>

              <div className="bg-lightBg border border-borderLight rounded-[2rem] p-6 md:p-8 shadow-sm">
                <h3 className="text-sm font-extrabold text-textMuted uppercase tracking-widest mb-6 flex items-center gap-2"><span className="material-symbols-outlined text-primary text-lg">bar_chart</span> Progres 7 Hari Terakhir</h3>
                <div className="grid grid-cols-7 gap-2 md:gap-4">
                  {getWeekData().map((day) => {
                    const pct = day.log ? Math.min((day.log.consumed / day.log.goal) * 100, 100) : 0; const hasData = day.log && day.log.consumed > 0; const achieved = day.log && day.log.achieved; const overBudget = day.log && day.log.consumed > day.log.goal; return (
                      <div key={day.key} className="flex flex-col items-center">
                        <div className={`relative w-full rounded-xl overflow-hidden mb-2 ${day.isToday ? 'h-28 md:h-36' : 'h-24 md:h-32'} bg-cardBg border ${day.isToday ? 'border-primary/50 shadow-md ring-2 ring-primary/20' : 'border-borderLight'}`}>
                          <div className={`absolute bottom-0 w-full rounded-b-lg transition-all duration-700 ${overBudget ? 'bg-red-400' : achieved ? 'bg-green-400' : hasData ? 'bg-primary/60' : 'bg-gray-100'}`} style={{ height: `${pct}%` }}></div>
                          {hasData && <div className="absolute inset-0 flex items-center justify-center"><span className="text-[10px] md:text-xs font-black text-textMain/80 drop-shadow-sm">{day.log.consumed}</span></div>}
                          {!hasData && !day.isToday && <div className="absolute inset-0 flex items-center justify-center"><span className="text-textMuted/30 text-lg">—</span></div>}
                        </div>
                        <div className="mb-1">{overBudget ? <span className="material-symbols-outlined text-red-500 text-[16px]">warning</span> : achieved ? <span className="material-symbols-outlined text-green-500 text-[16px]">check_circle</span> : day.isToday && hasData ? <span className="material-symbols-outlined text-primary text-[16px] animate-pulse">pending</span> : <span className="w-4 h-4 block"></span>}</div>
                        <p className={`text-[10px] font-extrabold uppercase tracking-wider ${day.isToday ? 'text-primary' : 'text-textMuted'}`}>{day.dayName}</p>
                        <p className={`text-[10px] font-bold ${day.isToday ? 'text-primary bg-primary/10 w-5 h-5 rounded-full flex items-center justify-center' : 'text-textMuted/60'}`}>{day.date}</p>
                      </div>
                    );
                  })}
                </div>
                <div className="flex flex-wrap gap-4 mt-6 pt-4 border-t border-borderLight/50">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-textMuted"><span className="w-3 h-3 rounded-sm bg-green-400"></span> Tercapai</div>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-textMuted"><span className="w-3 h-3 rounded-sm bg-primary/60"></span> Proses</div>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-textMuted"><span className="w-3 h-3 rounded-sm bg-red-400"></span> Melebihi</div>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-textMuted"><span className="w-3 h-3 rounded-sm bg-gray-100 border border-gray-200"></span> Kosong</div>
                </div>
              </div>

              <div className="mt-6 bg-cardBg border border-borderLight rounded-2xl p-5 shadow-sm">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-extrabold text-textMuted uppercase tracking-widest flex items-center gap-1.5"><span className="material-symbols-outlined text-primary text-[16px]">today</span> {formatDate(currentTime)} — {formatTime(currentTime)}</span>
                  <span className="text-sm font-black text-textMain">{consumedToday} <span className="text-textMuted font-bold">/ {dailyGoal} Kcal</span>
                    <button onClick={handleSetGoal} className="ml-1.5 hover:bg-lightBg hover:text-primary transition-colors rounded p-0.5 inline-flex items-center justify-center text-textMuted" title="Ubah Target"><span className="material-symbols-outlined text-[14px]">edit</span></button>
                  </span>
                </div>
                <div className="w-full h-4 bg-borderLight rounded-full overflow-hidden shadow-inner"><div className={`h-full rounded-full transition-all duration-1000 ease-out ${consumedToday > dailyGoal ? 'bg-red-500' : 'bg-primary'}`} style={{ width: `${Math.min((consumedToday / dailyGoal) * 100, 100)}%` }}></div></div>
                <div className="flex justify-between items-center mt-2">
                  <p className={`text-[11px] font-bold ${consumedToday > dailyGoal ? 'text-red-500' : 'text-textMuted'}`}>{dailyGoal - consumedToday >= 0 ? `Sisa: ${dailyGoal - consumedToday} Kcal 💪` : `Melebihi! (+${Math.abs(dailyGoal - consumedToday)} Kcal) ⚠️`}</p>
                  <button onClick={consumedToday > 0 ? downloadReport : null} className={`text-[11px] font-bold flex items-center gap-1 ${consumedToday > 0 ? 'text-primary hover:underline cursor-pointer' : 'text-textMuted/40 cursor-not-allowed'}`}><span className="material-symbols-outlined text-[14px]">download</span> Unduh Laporan</button>
                </div>
              </div>
            </div>
          </section>

          {/* SCANNER TOOL */}
          <section ref={scannerRef} id="scanner-tool" className="w-full py-20 bg-lightBg">
            <div className="max-w-5xl mx-auto px-6">
              <div className="mb-12 text-center">
                <h2 className="text-3xl font-extrabold tracking-tight text-textMain mb-3">Kalkulator Visual</h2>
                <p className="text-textMuted font-medium">Unggah gambar hidangan Anda dan temukan hasil rinciannya.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                {/* UPLOADER */}
                <div className="flex flex-col bg-cardBg border border-borderLight p-8 rounded-[2rem] min-h-[420px] shadow-sm hover:shadow-md transition-shadow">
                  <h3 className="text-lg font-bold text-textMain mb-6 flex items-center gap-2"><span className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs">1</span> Pilih Foto Makanan</h3>
                  {!previewUrl ? (
                    <div onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }} onDragLeave={() => setIsDragOver(false)} onDrop={handleDrop} className={`flex-1 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all p-6 ${isDragOver ? 'border-primary bg-primary/5 scale-[1.02]' : 'border-borderLight hover:border-primary/50 bg-lightBg/50'}`}>
                      <span className="material-symbols-outlined text-5xl text-textMuted/30 mb-4">add_photo_alternate</span>
                      <p className="text-sm font-bold text-textMuted mb-2">Seret & Lepas gambar di sini</p>
                      <p className="text-xs text-textMuted/70 font-medium mb-4">atau</p>
                      <label className="bg-primary hover:bg-primaryHover text-white px-6 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer shadow-sm">Pilih File<input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileSelect(e.target.files[0])} /></label>
                      <label className="mt-3 bg-cardBg border border-borderLight text-textMuted hover:text-primary px-5 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer flex items-center gap-2 shadow-sm"><span className="material-symbols-outlined text-[18px]">photo_camera</span> Kamera<input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => handleFileSelect(e.target.files[0])} /></label>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col">
                      <div className="relative rounded-2xl overflow-hidden shadow-md border border-borderLight mb-4">
                        <img src={previewUrl} alt="Preview" className="w-full h-56 object-cover" />
                        <button onClick={removePreview} className="absolute top-3 right-3 w-8 h-8 bg-cardBg/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md hover:bg-red-50 hover:text-red-500 transition-colors border border-borderLight"><span className="material-symbols-outlined text-[16px]">close</span></button>
                      </div>
                      <button onClick={scanFood} disabled={isLoading} className={`w-full py-3.5 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 shadow-md ${isLoading ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-primary hover:bg-primaryHover text-white hover:shadow-lg'}`}>
                        {isLoading ? (<><span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span> Menganalisis...</>) : (<><span className="material-symbols-outlined text-[18px]">search</span> Analisa Sekarang</>)}
                      </button>
                      {errorMsg && <p className="mt-3 text-sm font-bold text-red-500 text-center flex items-center justify-center gap-1"><span className="material-symbols-outlined text-[16px]">error</span>{errorMsg}</p>}
                    </div>
                  )}
                </div>
                {/* RESULTS */}
                <div className="flex flex-col bg-cardBg border border-borderLight p-8 rounded-[2rem] min-h-[420px] shadow-sm">
                  <h3 className="text-lg font-bold text-textMain mb-6 flex items-center gap-2"><span className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs">2</span> Hasil Analisa</h3>
                  {!results ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
                      <span className="material-symbols-outlined text-6xl text-borderLight mb-4">query_stats</span>
                      <p className="text-sm font-bold text-textMuted/50">Hasil analisa akan tampil di sini setelah Anda memindai foto makanan.</p>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col">
                      <div className="text-center mb-4"><span className="text-[10px] font-bold text-textMuted uppercase tracking-widest">Estimasi Total Energi</span><p className="text-5xl font-black text-textMain leading-none mt-1">{animatedCalories}<span className="text-lg font-bold text-textMuted ml-1">Kcal</span></p></div>
                      {getNutritionAdvice() && <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold mb-3 ${getNutritionAdvice().color}`}><span className="material-symbols-outlined text-[16px]">{getNutritionAdvice().icon}</span> {getNutritionAdvice().text}</div>}
                      <div className="grid grid-cols-3 gap-2 mb-4">
                        <div className="bg-blue-50 border border-blue-100 rounded-lg p-2 text-center"><p className="text-lg font-black text-blue-800">{results.total_protein || 0}g</p><p className="text-[9px] font-bold text-blue-600">Protein</p></div>
                        <div className="bg-orange-50 border border-orange-100 rounded-lg p-2 text-center"><p className="text-lg font-black text-orange-800">{results.total_carbs || 0}g</p><p className="text-[9px] font-bold text-orange-600">Karbo</p></div>
                        <div className="bg-rose-50 border border-rose-100 rounded-lg p-2 text-center"><p className="text-lg font-black text-rose-800">{results.total_fat || 0}g</p><p className="text-[9px] font-bold text-rose-600">Lemak</p></div>
                      </div>
                      <div className="space-y-2 mb-4 max-h-32 overflow-y-auto">{results.foods.map((food, i) => (<div key={i} className="flex justify-between items-center bg-lightBg px-3 py-2 rounded-lg border border-borderLight/50"><span className="text-sm font-bold text-textMain">{food.name}</span><span className="text-sm font-black text-primary">{food.calories} Kcal</span></div>))}</div>
                      <div className="bg-orange-50 border border-orange-100 rounded-xl p-3 mb-4">
                        <p className="text-[10px] font-extrabold text-orange-700 uppercase tracking-widest mb-2">Harga Olahraga</p>
                        <div className="flex gap-4"><div><p className="text-xl font-black text-orange-900">{Math.ceil((results.total_calories || 0) / 10)}<span className="text-xs font-bold text-orange-700 ml-1">Mnt</span></p><p className="text-[10px] font-bold text-orange-700">Jogging</p></div><div className="border-l border-orange-200/50 pl-4"><p className="text-xl font-black text-orange-900">{Math.ceil((results.total_calories || 0) / 5)}<span className="text-xs font-bold text-orange-700 ml-1">Mnt</span></p><p className="text-[10px] font-bold text-orange-700">Jalan Kaki</p></div></div>
                      </div>
                      <div className="mt-auto pt-4 border-t border-borderLight/50">
                        <div className="flex gap-2">
                          <button onClick={handleSaveToJournal} className="flex-1 bg-cardBg border border-borderLight hover:border-primary hover:text-primary text-textMain py-3 rounded-xl text-sm font-bold transition-all shadow-sm flex items-center justify-center gap-2 group"><span className="material-symbols-outlined text-[18px] group-hover:scale-110 transition-transform">bookmark_add</span> Catat ke Jurnal</button>
                          <button onClick={() => { showConfirm('Reset Jurnal', 'Yakin ingin mereset jurnal hari ini? Seluruh riwayat kalori akan dihapus.', () => { setConsumedToday(0); localStorage.setItem('webkalori_consumed', 0); setJournalHistory([]); localStorage.setItem('webkalori_history', '[]'); showToast('Jurnal harian berhasil direset.', 'info'); }); }} className="px-4 bg-red-50 text-red-600/80 hover:bg-red-100 hover:text-red-600 border border-red-100 py-3 rounded-xl text-sm font-bold transition-all shadow-sm flex items-center justify-center group"><span className="material-symbols-outlined text-[18px] group-hover:scale-110 transition-transform">delete_sweep</span></button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* JOURNAL HISTORY */}
              {journalHistory.length > 0 && (
                <div className="mt-12 max-w-2xl mx-auto bg-cardBg border border-borderLight rounded-[2rem] p-8 shadow-sm">
                  <h3 className="text-lg font-bold text-textMain mb-6 flex items-center gap-2"><span className="material-symbols-outlined text-primary">history</span> Riwayat Jurnal Hari Ini <span className="ml-auto text-[10px] font-extrabold text-textMuted uppercase tracking-widest bg-lightBg px-2.5 py-1 rounded-full border border-borderLight">{journalHistory.length} entri</span></h3>
                  <div className="space-y-4 relative before:absolute before:inset-y-0 before:left-3.5 before:w-px before:bg-borderLight">
                    {journalHistory.map((item) => (
                      <div key={item.id} className="relative pl-10">
                        <div className="absolute left-1.5 top-1.5 w-4 h-4 rounded-full bg-cardBg border-4 border-primary shadow-sm z-10"></div>
                        <div className="bg-lightBg p-4 rounded-xl border border-borderLight hover:border-primary/30 transition-colors">
                          <div className="flex justify-between items-start mb-1"><span className="text-xs font-bold text-textMuted flex items-center gap-1.5"><span className="material-symbols-outlined text-[12px]">schedule</span> {item.time}</span><span className="text-sm font-black text-textMain">{item.calories} <span className="text-[10px] uppercase font-bold text-textMuted ml-0.5">kcal</span></span></div>
                          <h4 className="text-sm font-bold text-textMain leading-tight mb-3 pr-8">{item.label}</h4>
                          <div className="flex gap-2"><span className="text-[9px] font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100/50">P: {item.protein}g</span><span className="text-[9px] font-bold text-orange-700 bg-orange-50 px-1.5 py-0.5 rounded border border-orange-100/50">K: {item.carbs}g</span><span className="text-[9px] font-bold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-100/50">L: {item.fat}g</span></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        </main>
      </>)}

      {/* === TDEE CALCULATOR MODAL === */}
      {showTdeeCalc && (() => {
        const calc = calculateTdee(); return (
          <div className="fixed inset-0 z-[9997] flex items-center justify-center p-4" onClick={() => setShowTdeeCalc(false)}>
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm"></div>
            <div className="relative bg-cardBg rounded-2xl shadow-2xl border border-borderLight w-full max-w-md p-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-5"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center"><span className="material-symbols-outlined">calculate</span></div><h3 className="text-lg font-black text-textMain tracking-tight">Kalkulator BMI & TDEE</h3></div><button onClick={() => setShowTdeeCalc(false)} className="text-textMuted hover:text-textMain transition-colors"><span className="material-symbols-outlined">close</span></button></div>
              <p className="text-xs font-medium text-textMuted mb-5">Isi data tubuh Anda. Rumus: <b>Mifflin-St Jeor</b>.</p>
              <div className="mb-4"><label className="text-[10px] font-extrabold text-textMuted uppercase tracking-widest mb-2 block">Jenis Kelamin</label><div className="grid grid-cols-2 gap-2">{[{ v: 'male', l: 'Laki-laki', ic: 'male' }, { v: 'female', l: 'Perempuan', ic: 'female' }].map(g => <button key={g.v} onClick={() => setUserProfile(p => ({ ...p, gender: g.v }))} className={`py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 border transition-all ${userProfile.gender === g.v ? 'bg-primary text-white border-primary shadow-md' : 'bg-lightBg text-textMuted border-borderLight'}`}><span className="material-symbols-outlined text-lg">{g.ic}</span> {g.l}</button>)}</div></div>
              <div className="grid grid-cols-3 gap-3 mb-4">{[{ k: 'age', l: 'Usia', u: 'Tahun' }, { k: 'height', l: 'Tinggi', u: 'cm' }, { k: 'weight', l: 'Berat', u: 'kg' }].map(f => <div key={f.k}><label className="text-[10px] font-extrabold text-textMuted uppercase tracking-widest mb-1.5 block">{f.l}</label><input type="number" value={userProfile[f.k]} onChange={(e) => setUserProfile(p => ({ ...p, [f.k]: parseInt(e.target.value) || 0 }))} className="w-full border border-borderLight rounded-xl px-3 py-2.5 text-center font-black text-textMain focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" /><span className="text-[9px] font-bold text-textMuted block text-center mt-1">{f.u}</span></div>)}</div>
              <div className="mb-5"><label className="text-[10px] font-extrabold text-textMuted uppercase tracking-widest mb-2 block">Aktivitas</label><div className="space-y-1.5">{[{ v: 1.2, l: 'Sangat Jarang Gerak', d: 'Duduk seharian' }, { v: 1.375, l: 'Ringan', d: '1-3x/minggu' }, { v: 1.55, l: 'Sedang', d: '3-5x/minggu' }, { v: 1.725, l: 'Aktif', d: '6-7x/minggu' }, { v: 1.9, l: 'Sangat Aktif', d: 'Atlet' }].map(a => <button key={a.v} onClick={() => setUserProfile(p => ({ ...p, activity: a.v }))} className={`w-full text-left px-3 py-2 rounded-xl border text-sm transition-all flex justify-between items-center ${userProfile.activity === a.v ? 'bg-primary/10 border-primary/50 text-primary font-bold' : 'bg-lightBg border-borderLight text-textMuted font-medium'}`}><span>{a.l}</span><span className="text-[10px] opacity-70">{a.d}</span></button>)}</div></div>
              <div className="bg-lightBg border border-borderLight rounded-xl p-4 mb-5">
                <div className="grid grid-cols-2 gap-4 mb-3"><div><p className="text-[9px] font-extrabold text-textMuted uppercase tracking-widest mb-0.5">BMI</p><p className="text-2xl font-black text-textMain">{calc.bmi}</p><p className={`text-[10px] font-bold mt-0.5 ${calc.bmi < 18.5 ? 'text-blue-600' : calc.bmi < 25 ? 'text-green-600' : calc.bmi < 30 ? 'text-orange-600' : 'text-red-600'}`}>{calc.bmiCategory}</p></div><div><p className="text-[9px] font-extrabold text-textMuted uppercase tracking-widest mb-0.5">TDEE</p><p className="text-2xl font-black text-primary">{calc.tdee}<span className="text-sm font-bold text-textMuted ml-1">Kcal</span></p><p className="text-[10px] font-bold text-textMuted mt-0.5">BMR: {calc.bmr} Kcal</p></div></div>
                <div className="bg-green-50 border border-green-100 rounded-lg p-2.5"><p className="text-[10px] font-bold text-green-700 flex items-center gap-1.5"><span className="material-symbols-outlined text-[14px]">trending_down</span> Target Defisit: <b className="text-green-900">{Math.round(calc.tdee - 400)} Kcal/hari</b></p></div>
              </div>
              <button onClick={applyTdee} className="w-full py-3.5 rounded-xl text-sm font-bold text-white bg-primary hover:bg-primaryHover transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"><span className="material-symbols-outlined text-lg">check_circle</span> Terapkan Sebagai Target</button>
            </div>
          </div>
        );
      })()}

      {/* === TOAST === */}
      <div className={`fixed top-6 left-1/2 -translate-x-1/2 z-[9999] transition-all duration-500 ${toast ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'}`}>
        {toast && <div className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl border backdrop-blur-md min-w-[300px] max-w-md ${toast.type === 'success' ? 'bg-green-50/95 border-green-200 text-green-800' : toast.type === 'error' ? 'bg-red-50/95 border-red-200 text-red-800' : 'bg-cardBg/95 border-borderLight text-textMain'}`}><span className="material-symbols-outlined text-lg">{toast.type === 'success' ? 'check_circle' : toast.type === 'error' ? 'error' : 'info'}</span><p className="text-sm font-bold flex-1">{toast.message}</p><button onClick={() => setToast(null)} className="opacity-50 hover:opacity-100 transition-opacity ml-2"><span className="material-symbols-outlined text-[16px]">close</span></button></div>}
      </div>

      {/* === MODAL === */}
      {modal && (
        <div className="fixed inset-0 z-[9998] flex items-center justify-center p-4" onClick={() => setModal(null)}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm"></div>
          <div className="relative bg-cardBg rounded-2xl shadow-2xl border border-borderLight w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4"><div className={`w-10 h-10 rounded-xl flex items-center justify-center ${modal.type === 'confirm' ? 'bg-red-100 text-red-600' : 'bg-primary/15 text-primary'}`}><span className="material-symbols-outlined">{modal.type === 'confirm' ? 'warning' : 'tune'}</span></div><h3 className="text-lg font-black text-textMain tracking-tight">{modal.title}</h3></div>
            <p className="text-sm font-medium text-textMuted mb-5 leading-relaxed">{modal.message}</p>
            {modal.type === 'prompt' && <input type="number" value={promptValue} onChange={(e) => setPromptValue(e.target.value)} className="w-full border border-borderLight rounded-xl px-4 py-3 text-lg font-black text-textMain mb-5 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-center" autoFocus />}
            <div className="flex gap-3">
              <button onClick={() => setModal(null)} className="flex-1 py-3 rounded-xl text-sm font-bold text-textMuted bg-lightBg border border-borderLight hover:bg-cardBg transition-colors">Batal</button>
              <button onClick={() => { if (modal.type === 'prompt') { modal.onConfirm(promptValue); } else { modal.onConfirm(); } setModal(null); }} className={`flex-1 py-3 rounded-xl text-sm font-bold text-white transition-all shadow-sm hover:shadow-md ${modal.type === 'confirm' ? 'bg-red-500 hover:bg-red-600' : 'bg-primary hover:bg-primaryHover'}`}>{modal.type === 'confirm' ? 'Ya, Hapus' : 'Simpan'}</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
