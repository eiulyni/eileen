(() => {
  "use strict";
  const SUPABASE_URL = "https://enrfkwzrpwxlohfxhkuc.supabase.co";
  const SUPABASE_KEY = "sb_publishable_cpOmq8zCPG7rPie2lTQ04Q_beRPaoK7";
  const sb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

  const $ = (id) => document.getElementById(id);
  const screens = [...document.querySelectorAll(".screen")];
  const sessionId = (crypto && crypto.randomUUID) ? crypto.randomUUID() : "sess_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);

  const state = { player: "المحقق", chapter: 0, clues: [], trust: 0, bold: 0, careful: 0, choices: [], solved: false };

  const clueNames = {
    signal: "تسجيل الإشارة — عند 00:07 يظهر انعكاس لمبة زرقاء، والظاهر أحد ناسي النور شغال ورايح ينام.",
    chat: "رسالة الدردشة — لا تبحث عن الرقم، ابحث عمّن بقي بعده.",
    badge: "شارة البث — الرمز الصغير على الشارة هو 071، أرقام مختصرة على الطاير.",
    voice: "مقطع صوتي — صوت يقول: الجمهور هو السر، وسط ضجة نوم واضحة.",
    key: "مفتاح الخزنة — محفور عليه حرف E، يلمع كأنه يأشر ويقول: افتحني وخلّص القضية."
  };

  let chapters = [
    {
      title: "مسرح الجريمة والكرسي الفاضي", art: "SIGNAL ROOM", speaker: "النظام", role: "INCOMING TRANSMISSION", avatar: "⌁",
      text: "تدخل غرفة المليون والكرسي فاضي، والشاشة واقفة على 1,000,000؛ وفجأة تسمع ثلاث نقرات وتسجيل مدته سبع ثوانٍ ينتهي بصرخة غريبة.",
      clue: "signal",
      choices: [
        { label: "أفتّش حول الكرسي والطاولة", desc: "ألقى أثر مخدة صغيرة وورقة مكتوب عليها: غفوة دقيقتين بس.", trust: 1, careful: 1, next: "chat" },
        { label: "أفحص الشاشة والتسجيل الأخير", desc: "أركّز على الثانية 07 والصرخة.", bold: 1, careful: 1, next: "chat" },
        { label: "أنادي أبو سويحل بصوت عالي", desc: "ألو؟ وصلنا المليون ولا لسى في سابع نومة؟", trust: 0, bold: 1, next: "abu" }
      ]
    },
    {
      title: "استجواب المتهم الأول", art: "THE STREAMER", speaker: "أبو سويحل", role: "VOICE CHANNEL / PRIVATE", avatar: "AS",
      text: "يشتغل المايك فجأة ويطلع أبو سويحل: لحظة، أنت كيف دخلت هنا؟ اسمع، فيه رسالة طلعت من الحساب وأنا ما لمست شيء، الظاهر كنت مغفّل وقتها.",
      clue: "voice",
      choices: [
        { label: "أحقّق معه في موضوع الرسالة", desc: "أشوف وش السالفة بالضبط وليه طلعت الرسالة.", trust: 2, next: "witness" },
        { label: "أفاجئه وأسأله وين كان وقت انقطاع الإشارة", desc: "أختبر رده وأشوف وش يطلع منه.", bold: 1, careful: 1, next: "witness" },
        { label: "أطلب منه يفتح سجل البث مباشرة", desc: "نطلع الأثر الرقمي بدل الكلام والترقيع.", careful: 2, next: "witness" }
      ]
    },
    {
      title: "تفتيش خزنة السيرفرات", art: "SERVER VAULT", speaker: "كيلر", role: "UNKNOWN USER / ENCRYPTED", avatar: "K",
      text: "يدخل كيلر ويقول: المليون وصل، بس فيه سجل مقفول برمز من ثلاث خانات، والشارة القديمة فيها الجواب، وبعدها يختفي كأنه فص ملح وذاب.",
      clue: "badge",
      puzzle: "071",
      choices: [
        { label: "أفك الرمز بنفسي", desc: "ما يحتاج لف ودوران، نفتح السجل على طول.", careful: 1, next: "puzzle" },
        { label: "أشوف وش ورا رسالة كيلر", desc: "نختبر كلامه ونفتح السجل.", trust: 1, next: "puzzle" }
      ]
    },
    {
      title: "قراءة الملف السري", art: "THE LOCKED ARCHIVE", speaker: "أبو سويحل", role: "LIVE CONNECTION", avatar: "AS",
      text: "ينفتح السجل وتبان رسالة قديمة: إذا وصلنا للمليون، لا يلهينا الرقم عن الناس اللي كانوا هنا من البداية، ويعلّق كيلر إن الاختبار كان يشوف مين ينتبه للمعنى الحقيقي.",
      clue: "chat",
      choices: [
        { label: "أواجه كيلر وأسأله عن سبب الاختبار", desc: "نعرف وش كان يبي من البداية.", bold: 2, next: "reveal" },
        { label: "أقرأ الرسالة القديمة بتركيز", desc: "أربط الكلام بالمشوار والناس.", trust: 2, next: "reveal" },
        { label: "أحفظ الملف وأسكّر السجل", desc: "نمسك الخيط قبل الخزنة الأخيرة.", careful: 2, next: "reveal" }
      ]
    },
    {
      title: "الحكم الأخير وفتح الخزنة", art: "THE FINAL VAULT", speaker: "النظام", role: "FINAL AUTHORIZATION", avatar: "⌑",
      text: "تظهر الخزنة الأخيرة ومعها مفتاح عليه حرف E، والسؤال: وش اللي خلّى المليون يصير؟",
      clue: "key",
      choices: [
        { label: "الجمهور والناس اللي كانوا هنا من البداية", desc: "الرقم يجي والناس هي الأساس.", trust: 2, correct: true },
        { label: "الشهرة لحالها هي اللي سوت كل شيء", desc: "الرقم أهم من أي شيء.", bold: 2, correct: false },
        { label: "نومة وضربت حظ كذا", desc: "يمكن صدفة وخلاص.", careful: 0, correct: false }
      ]
    }
  ];

  async function logEvent(eventType, chapterNum = null, endingName = null) {
    if (!sb) return;
    try {
      await sb.from("player_events").insert([{
        session_id: sessionId,
        player_name: state.player || "زائر",
        event_type: eventType,
        chapter: chapterNum,
        ending: endingName
      }]);
    } catch (e) {
      console.warn("Event log skipped:", e);
    }
  }

  function applyConfig(cfg) {
    if (!cfg || typeof cfg !== "object") return;
    if (cfg.colors) {
      const root = document.documentElement.style;
      Object.entries(cfg.colors).forEach(([k, v]) => {
        if (v) root.setProperty(`--${k}`, v);
      });
    }
    if (cfg.texts) {
      if (cfg.texts.heroIntro && $("heroIntro")) $("heroIntro").textContent = cfg.texts.heroIntro;
      if (cfg.texts.wishAr && $("wishAr")) $("wishAr").textContent = cfg.texts.wishAr;
    }
    if (Array.isArray(cfg.chapters) && cfg.chapters.length > 0) {
      chapters = cfg.chapters;
    }
  }

  async function loadGameSettings() {
    const cached = sessionStorage.getItem("eileen_game_cfg");
    if (cached) {
      try { applyConfig(JSON.parse(cached)); } catch {}
    }
    if (!sb) return;
    try {
      const { data, error } = await sb.from("game_settings").select("config").order("updated_at", { ascending: false }).limit(1).maybeSingle();
      if (!error && data && data.config) {
        sessionStorage.setItem("eileen_game_cfg", JSON.stringify(data.config));
        applyConfig(data.config);
      }
    } catch (e) {
      console.warn("Settings load skipped:", e);
    }
  }

  function show(id) {
    screens.forEach(s => s.classList.toggle("active", s.id === id));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toast(msg) {
    $("toast").textContent = msg;
    $("toast").classList.add("show");
    setTimeout(() => $("toast").classList.remove("show"), 2200);
  }

  function addClue(key) {
    if (!state.clues.includes(key)) {
      state.clues.push(key);
      renderInventory();
    }
  }

  function renderInventory() {
    $("clueCount").textContent = `${state.clues.length} / 5`;
    $("inventory").innerHTML = state.clues.length
      ? state.clues.map(k => `<div class="inventory-item"><span>✦</span><p>${clueNames[k] || k}</p></div>`).join("")
      : '<p class="empty-inventory">الأدلة اللي تكتشفها بتظهر هنا.</p>';
  }

  function enterGame() {
    state.player = $("playerName").value.trim().replace(/[<>]/g, "").slice(0, 22) || "المحقق";
    $("playerLabel").textContent = state.player;
    state.chapter = 0; state.clues = []; state.trust = 0; state.bold = 0; state.careful = 0; state.choices = []; state.solved = false;
    renderInventory();
    show("game");
    logEvent("game_start", 1, null);
    renderChapter();
  }

  function renderChapter() {
    const c = chapters[state.chapter];
    const total = chapters.length;
    $("chapterLabel").textContent = `CHAPTER 0${state.chapter + 1}`;
    $("chapterTitle").textContent = c.title;
    $("progressText").textContent = `${state.chapter + 1} / ${total}`;
    $("progressBar").style.width = `${((state.chapter + 1) / total) * 100}%`;
    $("storyArt").className = `story-art art-${(state.chapter % 5) + 1}`;
    $("artCaption").textContent = c.art || "INVESTIGATION";
    $("speakerName").textContent = c.speaker || "النظام";
    $("speakerRole").textContent = c.role || "SYSTEM";
    $("speakerAvatar").textContent = c.avatar || "⌁";
    $("storyText").textContent = c.text;
    $("clueBox").hidden = true;
    $("puzzleArea").hidden = true;
    $("choiceArea").innerHTML = "";

    if (c.clue && !state.clues.includes(c.clue)) {
      addClue(c.clue);
      $("clueText").textContent = clueNames[c.clue] || c.clue;
      $("clueBox").hidden = false;
    }

    if (c.puzzle) {
      $("puzzleArea").hidden = false;
      $("puzzleInput").value = "";
      $("puzzleError").textContent = "";
      $("puzzleHint").textContent = "تلميح: ثلاث خانات، وهي رقم الثانية اللي طفت فيها الإشارة.";
      $("choiceArea").innerHTML = '<p class="choice-instruction">وبعدها اختر كيف تتعامل مع السجل:</p>';
    }

    (c.choices || []).forEach((choice, i) => {
      const b = document.createElement("button");
      b.className = "choice";
      b.innerHTML = `<span class="choice-index">0${i + 1}</span><span class="choice-copy"><b>${choice.label}</b><small>${choice.desc || ""}</small></span><span class="choice-arrow">↙</span>`;
      b.addEventListener("click", () => choose(choice));
      $("choiceArea").appendChild(b);
    });
  }

  function choose(ch) {
    state.trust += ch.trust || 0;
    state.bold += ch.bold || 0;
    state.careful += ch.careful || 0;
    state.choices.push(ch.label);

    if (ch.correct !== undefined) {
      state.solved = ch.correct;
      if (ch.correct) { state.trust += 2; addClue("key"); }
      else toast("سجّلنا إجابتك، بس متأكد؟");
      finish();
      return;
    }

    if (ch.next === "puzzle") {
      $("puzzleInput").focus();
      toast("دخّل الرمز أول عشان يفتح السجل.");
      return;
    }
    if (ch.next === "abu") toast("ما فيه رد، الظاهر أحد نايم.");
    advance();
  }

  function advance() {
    if (state.chapter < chapters.length - 1) {
      state.chapter++;
      logEvent("stage_progress", state.chapter + 1, null);
      renderChapter();
    } else {
      finish();
    }
  }

  const puzzleContinue = document.createElement("button");
  puzzleContinue.className = "btn btn-primary puzzle-continue";
  puzzleContinue.textContent = "كمّل التحقيق ←";
  puzzleContinue.hidden = true;
  $("puzzleArea").after(puzzleContinue);

  $("puzzleSubmit").addEventListener("click", () => {
    const val = $("puzzleInput").value.trim();
    const expected = chapters[state.chapter]?.puzzle || "071";
    if (val === expected) {
      state.solved = true;
      addClue("badge");
      $("puzzleError").textContent = "مضبوط، الرمز صح وفتحنا السجل.";
      toast("ACCESS GRANTED");
      $("puzzleArea").hidden = true;
      puzzleContinue.hidden = false;
    } else {
      $("puzzleError").textContent = "لا مو كذا، ارجع لأول دليل: الإشارة طفت عند الثانية 07.";
    }
  });

  $("puzzleInput").addEventListener("keydown", e => { if (e.key === "Enter") $("puzzleSubmit").click(); });
  puzzleContinue.addEventListener("click", () => { puzzleContinue.hidden = true; advance(); });

  function finish() {
    let title, copy, symbol, type;
    if (state.solved && state.clues.length >= 4 && state.trust >= 3) {
      title = "الحقيقة الكاملة";
      copy = "قفلت الملف صح وعرفت السر الحقيقي: المليون مو مجرد رقم على الشاشة، هو مليون لحظة وناس وقفت معك. يضحك السجل ويقول: كذا الشغل المضبوط.";
      symbol = "✦"; type = "THE GOLDEN ENDING";
    } else if (state.solved || state.clues.length >= 3) {
      title = "نصف الحقيقة";
      copy = "وصلت لنص السالفة وباقي شوي تفاصيل مستخبية، بس الفكرة وصلت والرحلة مكملة.";
      symbol = "◈"; type = "THE SILVER ENDING";
    } else {
      title = "إشارة لم تنطفئ";
      copy = "ما جمعت كل الأدلة، بس الرسالة وصلت، وتقدر تعيدها وتجرّب مسار ثاني بكل رواقة.";
      symbol = "⌁"; type = "THE HIDDEN CLUE ENDING";
    }
    $("endingTitle").textContent = title;
    $("endingCopy").textContent = copy;
    $("endingSymbol").textContent = symbol;
    $("endingType").textContent = type;
    $("finalEvidence").textContent = `الأدلة اللي جمعتها: ${state.clues.length} من 5  •  المحقق: ${state.player}`;
    logEvent("game_completed", chapters.length, title);
    show("ending");
  }

  $("startBtn").addEventListener("click", () => show("identify"));
  $("enterBtn").addEventListener("click", enterGame);
  $("skipName").addEventListener("click", enterGame);
  $("toCelebration").addEventListener("click", () => show("celebration"));
  $("replayBtn").addEventListener("click", () => {
    state.chapter = 0; state.clues = []; state.trust = 0; state.bold = 0; state.careful = 0; state.choices = []; state.solved = false;
    $("playerName").value = "";
    renderInventory();
    show("home");
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && $("game").classList.contains("active")) toast("كمّل التحقيق من الخيارات اللي قدامك.");
  });

  loadGameSettings().then(() => logEvent("visit", 0, null));
})();