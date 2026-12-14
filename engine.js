// Visual Novel Engine for "Как хорошо и удобно быть Светой"
(() => {
  const STORAGE_KEY = 'sveta_vn_unlocked_endings_v2';
  const SAVE_KEY = 'sveta_vn_autosave_v2';

  const state = {
    nodeIndex: 0,
    stats: { energy: 50, villainess: 40, kindness: 40 },
    flags: {},
    isTyping: false,
    fullTextHtml: '',
    typingTimer: null,
    waitingChoice: false,
    waitingOverlay: false,
    activeBgLayer: 'a',
    pendingReply: null
  };

  // DOM Elements
  const $ = (id) => document.getElementById(id);
  const el = {
    shell: $('game-shell'),
    titleScreen: $('title-screen'),
    playScreen: $('play-screen'),
    endingScreen: $('ending-screen'),
    bgA: $('bg-layer-a'),
    bgB: $('bg-layer-b'),
    fxFlash: $('fx-flash'),
    chapterPill: $('chapter-pill'),
    locationPill: $('location-pill'),
    valEnergy: $('val-energy'),
    valVillainess: $('val-villainess'),
    valKindness: $('val-kindness'),
    barEnergy: $('bar-energy'),
    barVillainess: $('bar-villainess'),
    barKindness: $('bar-kindness'),
    statToasts: $('stat-toasts'),
    charWrapper: $('char-wrapper'),
    charSprite: $('char-sprite'),
    npcCard: $('npc-card'),
    npcAvatar: $('npc-avatar'),
    npcRole: $('npc-role'),
    choicesContainer: $('choices-container'),
    dialogueBox: $('dialogue-box'),
    speakerTag: $('speaker-tag'),
    dialogueText: $('dialogue-text'),
    continueHint: $('continue-hint'),
    chapterOverlay: $('chapter-overlay'),
    chapterNum: $('chapter-num'),
    chapterTitle: $('chapter-title'),
    chapterSub: $('chapter-sub'),
    systemOverlay: $('system-overlay'),
    systemRank: $('system-rank'),
    systemTitle: $('system-title'),
    systemBody: $('system-body'),
    systemRewards: $('system-rewards'),
    btnSystemOk: $('btn-system-ok'),
    tgOverlay: $('tg-overlay'),
    tgAvatar: $('tg-chat-avatar'),
    tgName: $('tg-chat-name'),
    tgStatus: $('tg-chat-status'),
    tgMessages: $('tg-messages'),
    tgReplies: $('tg-replies'),
    callOverlay: $('call-overlay'),
    callName: $('call-name'),
    callStatus: $('call-status'),
    callIncomingActions: $('call-incoming-actions'),
    callBtnDecline: $('call-btn-decline'),
    callBtnAccept: $('call-btn-accept'),
    callActiveBody: $('call-active-body'),
    callTranscript: $('call-transcript'),
    callReplies: $('call-replies'),
    alarmOverlay: $('alarm-overlay'),
    alarmTimer: $('alarm-timer'),
    alarmArena: $('alarm-arena'),
    alarmCount: $('alarm-count'),
    awakeOverlay: $('awake-overlay'),
    awakeTimer: $('awake-timer'),
    awakeArena: $('awake-arena'),
    awakeHpFill: $('awake-hp-fill'),
    rhythmOverlay: $('rhythm-overlay'),
    rhythmStep: $('rhythm-step'),
    rhythmMarker: $('rhythm-marker'),
    rhythmScore: $('rhythm-score'),
    rhythmBtnHit: $('rhythm-btn-hit'),
    aimOverlay: $('aim-overlay'),
    aimTimer: $('aim-timer'),
    aimArena: $('aim-arena'),
    aimScore: $('aim-score'),
    sushiOverlay: $('sushi-overlay'),
    sushiTimer: $('sushi-timer'),
    sushiArena: $('sushi-arena'),
    sushiScore: $('sushi-score'),
    btnContinue: $('btn-continue'),
    iceOverlay: $('ice-overlay'),
    iceTimer: $('ice-timer'),
    iceMarker: $('ice-marker'),
    iceHpFill: $('ice-hp-fill'),
    iceBtnLeft: $('ice-btn-left'),
    iceBtnRight: $('ice-btn-right'),
    tilesOverlay: $('tiles-overlay'),
    tilesStepBadge: $('tiles-step-badge'),
    tilesTimerFill: $('tiles-timer-fill'),
    tilesGrid: $('tiles-grid'),
    tilesScore: $('tiles-score'),
    dodgeOverlay: $('dodge-overlay'),
    dodgeTimer: $('dodge-timer'),
    dodgeArena: $('dodge-arena'),
    dodgeItems: $('dodge-items'),
    dodgePlayer: $('dodge-player'),
    dodgeHpFill: $('dodge-hp-fill'),
    dodgeCocoa: $('dodge-cocoa'),
    repoOverlay: $('repo-overlay'),
    repoStatusBadge: $('repo-status-badge'),
    repoEyeBox: $('repo-eye-box'),
    repoEyeIcon: $('repo-eye-icon'),
    repoEyeText: $('repo-eye-text'),
    repoProgressFill: $('repo-progress-fill'),
    repoProgressVal: $('repo-progress-val'),
    repoVaseFill: $('repo-vase-fill'),
    repoBtnPull: $('repo-btn-pull'),
    endingSprite: $('ending-sprite'),
    endingBadge: $('ending-badge'),
    endingTitle: $('ending-title'),
    endingDesc: $('ending-desc'),
    endingStats: $('ending-stats'),
    galleryOverlay: $('gallery-overlay'),
    galleryGrid: $('gallery-grid'),
    galleryCountBadge: $('gallery-count-badge'),
    btnStart: $('btn-start'),
    btnGalleryOpen: $('btn-gallery-open'),
    btnGalleryClose: $('btn-gallery-close'),
    btnEndingGallery: $('btn-ending-gallery'),
    btnReplay: $('btn-replay'),
    btnSound: $('btn-sound'),
    btnMenu: $('btn-menu')
  };

  // ==================== SNOW PARTICLE CANVAS ====================
  function initSnow() {
    const canvas = $('snow-canvas');
    const ctx = canvas.getContext('2d');
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const flakes = Array.from({ length: 70 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2.4 + 0.8,
      vy: Math.random() * 0.9 + 0.35,
      vx: Math.random() * 0.5 - 0.25,
      alpha: Math.random() * 0.55 + 0.2
    }));

    window.addEventListener('resize', () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });

    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.y * 0.01) * 0.25;
        if (f.y > h) {
          f.y = -6;
          f.x = Math.random() * w;
        }
        if (f.x > w) f.x = 0;
        if (f.x < 0) f.x = w;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(235, 244, 255, ${f.alpha})`;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    tick();
  }

  // ==================== STORAGE & GALLERY ====================
  function getUnlockedEndings() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function unlockEnding(id) {
    const list = getUnlockedEndings();
    if (!list.includes(id)) {
      list.push(id);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      } catch {}
    }
    updateGalleryBadge();
  }

  function updateGalleryBadge() {
    const count = getUnlockedEndings().length;
    el.galleryCountBadge.textContent = `${count}/${STORY.endings.length}`;
  }

  function saveProgress() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        nodeIndex: state.nodeIndex,
        stats: state.stats,
        flags: state.flags,
        pill: el.chapterPill.textContent,
        location: el.locationPill.textContent
      }));
    } catch {}
  }

  function clearSave() {
    try { localStorage.removeItem(SAVE_KEY); } catch {}
    updateContinueBtn();
  }

  function updateContinueBtn() {
    if (!el.btnContinue) return;
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        if (data && data.nodeIndex > 0 && data.nodeIndex < STORY.nodes.length - 1) {
          el.btnContinue.classList.remove('hidden');
          return;
        }
      }
    } catch {}
    el.btnContinue.classList.add('hidden');
  }

  function openGallery() {
    SoundFX.click();
    const unlocked = getUnlockedEndings();
    el.galleryGrid.innerHTML = '';
    STORY.endings.forEach((end, idx) => {
      const isUnlocked = unlocked.includes(end.id);
      const card = document.createElement('div');
      card.className = `gallery-item ${isUnlocked ? '' : 'locked'}`;
      card.innerHTML = isUnlocked
        ? `<h4>${idx + 1}. ${end.title}</h4><p>${end.desc}</p>`
        : `<h4>${idx + 1}. ??? (Закрыто)</h4><p>Сделай другие выборы в течение дня, чтобы открыть эту концовку.</p>`;
      el.galleryGrid.appendChild(card);
    });
    el.galleryOverlay.classList.remove('hidden');
  }

  // ==================== STATS & FX ====================
  function clamp(v) {
    return Math.max(0, Math.min(100, v));
  }

  function renderStats() {
    el.valEnergy.textContent = state.stats.energy;
    el.valVillainess.textContent = state.stats.villainess;
    el.valKindness.textContent = state.stats.kindness;
    el.barEnergy.style.width = `${state.stats.energy}%`;
    el.barVillainess.style.width = `${state.stats.villainess}%`;
    el.barKindness.style.width = `${state.stats.kindness}%`;
  }

  function applyEffects(effects) {
    if (!effects) return;
    const labels = {
      energy: '⚡ Энергия',
      villainess: '👑 Вайб Злодейки',
      kindness: '💖 Карма Доброты'
    };
    Object.entries(effects).forEach(([key, delta]) => {
      if (!(key in state.stats) || !delta) return;
      state.stats[key] = clamp(state.stats[key] + delta);
      const toast = document.createElement('div');
      toast.className = `stat-toast ${delta < 0 ? 'neg' : ''}`;
      toast.textContent = `${delta > 0 ? '+' : ''}${delta} ${labels[key]}`;
      el.statToasts.appendChild(toast);
      setTimeout(() => toast.remove(), 2250);
    });
    renderStats();
  }

  function setBackground(url) {
    if (!url) return;
    const nextLayer = state.activeBgLayer === 'a' ? el.bgB : el.bgA;
    const prevLayer = state.activeBgLayer === 'a' ? el.bgA : el.bgB;
    nextLayer.style.backgroundImage = `url('${url}')`;
    nextLayer.classList.add('active');
    prevLayer.classList.remove('active');
    state.activeBgLayer = state.activeBgLayer === 'a' ? 'b' : 'a';
  }

  function triggerFx(fx) {
    if (fx === 'shake') {
      el.shell.classList.remove('shake');
      void el.shell.offsetWidth;
      el.shell.classList.add('shake');
      SoundFX.slip();
    } else if (fx === 'flash') {
      el.fxFlash.classList.add('flash');
      setTimeout(() => el.fxFlash.classList.remove('flash'), 240);
    }
  }

  function setSprite(url) {
    if (!url) {
      el.charWrapper.classList.add('hidden');
      return;
    }
    const changed = !el.charSprite.src.endsWith(url);
    el.charSprite.src = url;
    el.charWrapper.classList.remove('hidden');
    if (changed) {
      el.charWrapper.classList.remove('char-bounce');
      void el.charWrapper.offsetWidth;
      el.charWrapper.classList.add('char-bounce');
    }
  }

  function setNpc(npc) {
    if (!npc) {
      el.npcCard.classList.add('hidden');
      return;
    }
    el.npcAvatar.textContent = npc.avatar;
    el.npcRole.innerHTML = `<strong>${npc.name}</strong>${npc.sub}`;
    el.npcCard.classList.remove('hidden');
  }

  // ==================== TYPEWRITER ====================
  function showLine(lineObj) {
    setSprite(lineObj.sprite);
    setNpc(lineObj.npc || null);
    if (lineObj.fx) triggerFx(lineObj.fx);

    if (lineObj.speaker) {
      el.speakerTag.textContent = lineObj.speaker;
      el.speakerTag.classList.remove('hidden');
    } else {
      el.speakerTag.classList.add('hidden');
    }

    el.continueHint.style.visibility = 'hidden';
    state.fullTextHtml = lineObj.text;
    state.isTyping = true;

    // Strip HTML tags only for smooth character count, or reveal progressively cleanly
    const plain = lineObj.text.replace(/<[^>]+>/g, '');
    let i = 0;
    clearInterval(state.typingTimer);
    el.dialogueText.textContent = '';

    state.typingTimer = setInterval(() => {
      i += 2;
      if (i >= plain.length) {
        finishTyping();
      } else {
        el.dialogueText.textContent = plain.slice(0, i);
      }
    }, 18);
  }

  function finishTyping() {
    clearInterval(state.typingTimer);
    state.isTyping = false;
    el.dialogueText.innerHTML = state.fullTextHtml;
    el.continueHint.style.visibility = 'visible';
  }

  // ==================== INTERACTIVE MODULES ====================
  function showChapterCard(node) {
    state.waitingOverlay = true;
    SoundFX.chapter();
    setBackground(node.bg);
    el.chapterPill.textContent = node.pill;
    el.locationPill.textContent = node.location;
    el.chapterNum.textContent = node.num;
    el.chapterTitle.textContent = node.title;
    el.chapterSub.textContent = node.sub;
    el.chapterOverlay.classList.remove('hidden');

    const close = () => {
      el.chapterOverlay.classList.add('hidden');
      el.chapterOverlay.removeEventListener('click', close);
      state.waitingOverlay = false;
      nextNode();
    };
    el.chapterOverlay.addEventListener('click', close);
    setTimeout(() => {
      if (!el.chapterOverlay.classList.contains('hidden')) close();
    }, 2400);
  }

  function showSystemPopup(node) {
    state.waitingOverlay = true;
    SoundFX.system();
    el.systemRank.textContent = node.rank;
    el.systemTitle.textContent = node.title;
    el.systemBody.textContent = node.body;
    el.systemRewards.textContent = node.rewards;
    el.systemOverlay.classList.remove('hidden');

    el.btnSystemOk.onclick = () => {
      SoundFX.choice();
      el.systemOverlay.classList.add('hidden');
      state.waitingOverlay = false;
      nextNode();
    };
  }

  function showTelegram(node) {
    state.waitingOverlay = true;
    el.tgAvatar.textContent = node.avatar;
    el.tgName.textContent = node.chatName;
    el.tgStatus.textContent = 'печатает...';
    el.tgMessages.innerHTML = '';
    el.tgReplies.innerHTML = '';
    el.tgOverlay.classList.remove('hidden');

    let delay = 250;
    node.messages.forEach((m) => {
      setTimeout(() => {
        SoundFX.tgPing();
        const div = document.createElement('div');
        div.className = `tg-msg ${m.from}`;
        div.innerHTML = `${m.sender ? `<div class="tg-sender">${m.sender}</div>` : ''}${m.text}`;
        el.tgMessages.appendChild(div);
        el.tgMessages.scrollTop = el.tgMessages.scrollHeight;
      }, delay);
      delay += 650;
    });

    setTimeout(() => {
      el.tgStatus.textContent = node.status;
      node.replies.forEach((rep) => {
        const btn = document.createElement('button');
        btn.className = 'tg-reply-btn';
        btn.textContent = rep.text;
        btn.onclick = () => {
          SoundFX.choice();
          el.tgReplies.innerHTML = '';
          const outMsg = document.createElement('div');
          outMsg.className = 'tg-msg out';
          outMsg.textContent = rep.text;
          el.tgMessages.appendChild(outMsg);
          el.tgMessages.scrollTop = el.tgMessages.scrollHeight;
          applyEffects(rep.effects);

          setTimeout(() => {
            SoundFX.tgPing();
            const inMsg = document.createElement('div');
            inMsg.className = 'tg-msg in';
            inMsg.textContent = rep.afterIn;
            el.tgMessages.appendChild(inMsg);
            el.tgMessages.scrollTop = el.tgMessages.scrollHeight;

            const doneBtn = document.createElement('button');
            doneBtn.className = 'rofan-btn primary small';
            doneBtn.textContent = 'Убрать телефон ✦';
            doneBtn.onclick = () => {
              SoundFX.click();
              el.tgOverlay.classList.add('hidden');
              state.waitingOverlay = false;
              nextNode();
            };
            el.tgReplies.appendChild(doneBtn);
          }, 550);
        };
        el.tgReplies.appendChild(btn);
      });
    }, delay);
  }

  function runIceMinigame() {
    state.waitingOverlay = true;
    el.iceOverlay.classList.remove('hidden');

    let pos = 50; // 0..100
    let vel = 0;
    let hp = 100;
    let timeLeft = 8.0;
    let pushDir = 0;
    let gust = 0;
    let gustTimer = 0;
    let lastTs = performance.now();
    let rafId = null;

    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a' || e.key.toLowerCase() === 'ф') pushDir = -1;
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd' || e.key.toLowerCase() === 'в') pushDir = 1;
    };
    const onKeyUp = (e) => {
      if (['ArrowLeft', 'ArrowRight', 'a', 'd', 'A', 'D', 'ф', 'в', 'Ф', 'В'].includes(e.key)) pushDir = 0;
    };

    const pressLeft = (e) => { if (e && e.preventDefault) e.preventDefault(); pushDir = -1; };
    const pressRight = (e) => { if (e && e.preventDefault) e.preventDefault(); pushDir = 1; };
    const release = () => (pushDir = 0);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    el.iceBtnLeft.onpointerdown = pressLeft;
    el.iceBtnRight.onpointerdown = pressRight;
    el.iceBtnLeft.onpointerup = el.iceBtnLeft.onpointerleave = el.iceBtnLeft.onpointercancel = release;
    el.iceBtnRight.onpointerup = el.iceBtnRight.onpointerleave = el.iceBtnRight.onpointercancel = release;

    function cleanup() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      el.iceOverlay.classList.add('hidden');
      state.waitingOverlay = false;
    }

    function loop(now) {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      timeLeft = Math.max(0, timeLeft - dt);

      gustTimer -= dt;
      if (gustTimer <= 0) {
        gust = (Math.random() > 0.5 ? 1 : -1) * (24 + Math.random() * 20);
        gustTimer = 0.7 + Math.random() * 0.7;
      }

      vel += (gust + pushDir * 68) * dt;
      vel *= 0.94;
      pos = Math.max(6, Math.min(94, pos + vel * dt));

      const inSafe = pos >= 32 && pos <= 68;
      if (!inSafe) {
        hp = Math.max(0, hp - 34 * dt);
      } else {
        hp = Math.min(100, hp + 8 * dt);
      }

      el.iceMarker.style.left = `${pos}%`;
      el.iceTimer.textContent = `${timeLeft.toFixed(1)}с`;
      el.iceHpFill.style.width = `${hp}%`;

      if (hp <= 0 || timeLeft <= 0) {
        cleanup();
        if (hp > 0) {
          applyEffects({ villainess: 15, energy: 10 });
          state.pendingReply = {
            sprite: 'assets/sprites/sveta_winter_smug.png',
            speaker: 'Света',
            text: 'ХА! Ни единого падения! Грация олимпийской чемпионки в белой шубке. Ледяной Барон Гололёд повержен!'
          };
        } else {
          applyEffects({ energy: -10, villainess: 5 });
          state.pendingReply = {
            sprite: 'assets/sprites/sveta_winter_annoyed.png',
            fx: 'shake',
            speaker: 'Света',
            text: 'ОЙ! Едва удержалась за сугроб, но шубка цела и стрелки не смазались! Кто вообще придумал эту зиму?!'
          };
        }
        showLine(state.pendingReply);
        state.pendingReply = null;
        return;
      }

      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);
  }

  // ==================== PHONE CALL FROM MOM ====================
  function showPhoneCall(node) {
    state.waitingOverlay = true;
    el.callName.textContent = node.caller || 'Мама ❤️';
    el.callStatus.textContent = 'Входящий вызов...';
    el.callIncomingActions.classList.remove('hidden');
    el.callActiveBody.classList.add('hidden');
    el.callTranscript.innerHTML = '';
    el.callReplies.innerHTML = '';
    el.callOverlay.classList.remove('hidden');

    SoundFX.ring();
    let ringInterval = setInterval(() => SoundFX.ring(), 1800);
    let secInterval = null;

    function stopTimers() {
      clearInterval(ringInterval);
      clearInterval(secInterval);
    }

    el.callBtnDecline.onclick = () => {
      stopTimers();
      SoundFX.slip();
      el.callOverlay.classList.add('hidden');
      state.waitingOverlay = false;
      applyEffects(node.declineEffects || { kindness: -12, energy: 6 });
      showLine(node.declineLine || {
        sprite: 'assets/sprites/sveta_home_shock.png',
        speaker: 'Света',
        text: 'Ой, сбросила… Мама точно через минуту перезвонит и спросит, всё ли у меня в порядке! Надо будет обязательно написать ей.'
      });
    };

    el.callBtnAccept.onclick = () => {
      stopTimers();
      SoundFX.choice();
      el.callIncomingActions.classList.add('hidden');
      el.callActiveBody.classList.remove('hidden');
      let secs = 0;
      el.callStatus.textContent = '00:00';
      secInterval = setInterval(() => {
        secs += 1;
        el.callStatus.textContent = `00:${String(secs).padStart(2, '0')}`;
      }, 1000);

      let delay = 200;
      node.lines.forEach((txt) => {
        setTimeout(() => {
          const div = document.createElement('div');
          div.className = 'tg-msg in';
          div.innerHTML = `<div class="tg-sender">${node.caller || 'Мама ❤️'}</div>${txt}`;
          el.callTranscript.appendChild(div);
          el.callTranscript.scrollTop = el.callTranscript.scrollHeight;
        }, delay);
        delay += 600;
      });

      setTimeout(() => {
        node.replies.forEach((rep) => {
          const btn = document.createElement('button');
          btn.className = 'tg-reply-btn';
          btn.textContent = rep.text;
          btn.onclick = () => {
            SoundFX.choice();
            el.callReplies.innerHTML = '';
            const outDiv = document.createElement('div');
            outDiv.className = 'tg-msg out';
            outDiv.textContent = rep.text;
            el.callTranscript.appendChild(outDiv);
            applyEffects(rep.effects);

            setTimeout(() => {
              const momEnd = document.createElement('div');
              momEnd.className = 'tg-msg in';
              momEnd.innerHTML = `<div class="tg-sender">${node.caller || 'Мама ❤️'}</div>${rep.momReply}`;
              el.callTranscript.appendChild(momEnd);
              el.callTranscript.scrollTop = el.callTranscript.scrollHeight;

              const hangBtn = document.createElement('button');
              hangBtn.className = 'rofan-btn primary small';
              hangBtn.textContent = 'Положить трубку ✦';
              hangBtn.onclick = () => {
                stopTimers();
                SoundFX.click();
                el.callOverlay.classList.add('hidden');
                state.waitingOverlay = false;
                nextNode();
              };
              el.callReplies.appendChild(hangBtn);
            }, 500);
          };
          el.callReplies.appendChild(btn);
        });
      }, delay);
    };
  }

  // ==================== MINI-GAME: MORNING ALARMS ====================
  function runAlarmMinigame() {
    state.waitingOverlay = true;
    el.alarmOverlay.classList.remove('hidden');

    const goal = 5;
    let count = 0;
    let timeLeft = 7.0;
    let finished = false;
    let lastTs = performance.now();
    let rafId = null;

    function spawnAlarm() {
      el.alarmArena.innerHTML = '';
      if (count >= goal) {
        finish(true);
        return;
      }
      const btn = document.createElement('button');
      btn.className = 'tap-target';
      btn.textContent = '⏰';
      btn.style.left = `${15 + Math.random() * 70}%`;
      btn.style.top = `${20 + Math.random() * 60}%`;
      btn.onpointerdown = (e) => {
        e.preventDefault();
        if (finished) return;
        SoundFX.choice();
        count += 1;
        el.alarmCount.textContent = `${count} / ${goal}`;
        spawnAlarm();
      };
      el.alarmArena.appendChild(btn);
    }

    function finish(won) {
      finished = true;
      cancelAnimationFrame(rafId);
      el.alarmOverlay.classList.add('hidden');
      state.waitingOverlay = false;

      if (won) {
        applyEffects({ energy: 10, villainess: 8 });
        showLine({
          sprite: 'assets/sprites/sveta_home_neutral.png',
          speaker: 'Света',
          text: 'Все пять будильников обезврежены за рекордное время! Утро начинается с чистой победы.'
        });
      } else {
        applyEffects({ energy: -14, villainess: -6 });
        showLine({
          sprite: 'assets/sprites/sveta_home_shock.png',
          fx: 'shake',
          speaker: 'Света',
          text: 'Ууух, они звонили слишком долго! Половина утренней маны сгорела ещё до того, как я встала с кровати…'
        });
      }
    }

    function loop(now) {
      if (finished) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      timeLeft = Math.max(0, timeLeft - dt);
      el.alarmTimer.textContent = `${timeLeft.toFixed(1)}с`;
      if (timeLeft <= 0) {
        finish(false);
        return;
      }
      rafId = requestAnimationFrame(loop);
    }

    el.alarmCount.textContent = `0 / ${goal}`;
    spawnAlarm();
    rafId = requestAnimationFrame(loop);
  }

  // ==================== MINI-GAME: STAY AWAKE IN LECTURE ====================
  function runAwakeMinigame() {
    state.waitingOverlay = true;
    el.awakeOverlay.classList.remove('hidden');

    let hp = 68;
    let timeLeft = 9.0;
    let spawnTimer = 0.15;
    let finished = false;
    let lastTs = performance.now();
    let rafId = null;

    el.awakeArena.innerHTML = '';

    function spawnBubble() {
      const isGood = Math.random() < 0.68;
      const btn = document.createElement('button');
      btn.className = `tap-target ${isGood ? 'good' : 'bad'}`;
      btn.textContent = isGood ? (Math.random() < 0.5 ? '☕' : '⚡') : '💤';
      btn.style.left = `${14 + Math.random() * 72}%`;
      btn.style.top = `${18 + Math.random() * 64}%`;
      btn.onpointerdown = (e) => {
        e.preventDefault();
        if (finished) return;
        if (isGood) {
          SoundFX.choice();
          hp = Math.min(100, hp + 15);
        } else {
          SoundFX.slip();
          hp = Math.max(0, hp - 22);
        }
        btn.remove();
      };
      el.awakeArena.appendChild(btn);
      setTimeout(() => btn.remove(), 1450);
    }

    function finish(won) {
      finished = true;
      cancelAnimationFrame(rafId);
      el.awakeArena.innerHTML = '';
      el.awakeOverlay.classList.add('hidden');
      state.waitingOverlay = false;

      if (won) {
        applyEffects({ energy: 8, villainess: 10 });
        showLine({
          sprite: 'assets/sprites/sveta_home_neutral.png',
          speaker: 'Света',
          text: 'Выдержала всю лекцию с безупречной осанкой и ни разу не зевнула! Преподаватель явно впечатлён.'
        });
      } else {
        applyEffects({ energy: -14, villainess: -8 });
        showLine({
          sprite: 'assets/sprites/sveta_home_shock.png',
          fx: 'shake',
          speaker: 'Света',
          text: 'Клевала носом последние десять минут и чуть не заснула прямо на конспекте… Ну и скукотища была!'
        });
      }
    }

    function loop(now) {
      if (finished) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      timeLeft = Math.max(0, timeLeft - dt);
      hp = Math.max(0, hp - 14 * dt);
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnBubble();
        spawnTimer = 0.62;
      }
      el.awakeTimer.textContent = `${timeLeft.toFixed(1)}с`;
      el.awakeHpFill.style.width = `${hp}%`;

      if (hp <= 0) {
        finish(false);
        return;
      }
      if (timeLeft <= 0) {
        finish(true);
        return;
      }
      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);
  }

  // ==================== MINI-GAME: SERGEY LAZAREV RHYTHM ====================
  function runRhythmMinigame() {
    state.waitingOverlay = true;
    el.rhythmOverlay.classList.remove('hidden');

    const total = 5;
    let note = 1;
    let score = 0;
    let pos = 8;
    let dir = 1;
    let speed = 78;
    let finished = false;
    let lastTs = performance.now();
    let rafId = null;

    function updateLabels() {
      el.rhythmStep.textContent = `НОТА ${Math.min(note, total)}/${total}`;
      el.rhythmScore.textContent = `${score} / ${total}`;
    }

    function hit() {
      if (finished) return;
      if (pos >= 30 && pos <= 70) {
        score += 1;
        SoundFX.choice();
      } else {
        SoundFX.slip();
      }
      note += 1;
      speed += 14;
      pos = dir > 0 ? 8 : 92;
      if (note > total) {
        finish();
      } else {
        updateLabels();
      }
    }

    const onKeyDown = (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        hit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    el.rhythmBtnHit.onclick = hit;

    function finish() {
      finished = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      el.rhythmBtnHit.onclick = null;
      el.rhythmOverlay.classList.add('hidden');
      state.waitingOverlay = false;

      if (score >= 4) {
        applyEffects({ villainess: 14, energy: 10 });
        showLine({
          sprite: 'assets/sprites/sveta_home_happy.png',
          npc: { avatar: '💙', name: 'Саша', sub: 'Аплодирует' },
          speaker: 'Саша',
          text: `ОГО, ${score} из ${total} в самую ноту!! Сергей Лазарев бы лично позвал тебя на подпевку! Браво!!`
        });
      } else {
        applyEffects({ kindness: 8, villainess: -6 });
        showLine({
          sprite: 'assets/sprites/sveta_home_happy.png',
          npc: { avatar: '👵', name: 'Бабушка', sub: 'Смеётся' },
          speaker: 'Бабушка',
          text: `Ой, повеселили меня (${score} из ${total})! Зато от души спела, аж теплее дома стало!`
        });
      }
    }

    function loop(now) {
      if (finished) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      pos += dir * speed * dt;
      if (pos >= 94) { pos = 94; dir = -1; }
      if (pos <= 6) { pos = 6; dir = 1; }
      el.rhythmMarker.style.left = `${pos}%`;
      rafId = requestAnimationFrame(loop);
    }

    updateLabels();
    rafId = requestAnimationFrame(loop);
  }

  // ==================== MINI-GAME: AIM TRAINER (VALORANT VS CS) ====================
  function runAimMinigame() {
    state.waitingOverlay = true;
    el.aimOverlay.classList.remove('hidden');

    const goal = 8;
    let score = 0;
    let timeLeft = 8.0;
    let finished = false;
    let lastTs = performance.now();
    let rafId = null;

    function spawnTarget() {
      el.aimArena.innerHTML = '';
      if (score >= goal) {
        finish(true);
        return;
      }
      const btn = document.createElement('button');
      btn.className = 'tap-target';
      btn.textContent = '🎯';
      btn.style.left = `${14 + Math.random() * 72}%`;
      btn.style.top = `${18 + Math.random() * 64}%`;
      btn.onpointerdown = (e) => {
        e.preventDefault();
        if (finished) return;
        SoundFX.choice();
        score += 1;
        el.aimScore.textContent = `${score} / ${goal}`;
        spawnTarget();
      };
      el.aimArena.appendChild(btn);
    }

    function finish(won) {
      finished = true;
      cancelAnimationFrame(rafId);
      el.aimArena.innerHTML = '';
      el.aimOverlay.classList.add('hidden');
      state.waitingOverlay = false;

      if (won) {
        applyEffects({ energy: 10, villainess: 12 });
        state.flags.aimGod = true;
        showLine({
          sprite: 'assets/sprites/sveta_home_neutral.png',
          npc: { avatar: '💙', name: 'Саша', sub: 'В шоке' },
          speaker: 'Саша',
          text: 'ОГО!! Все 8 хэдшотов подряд!! Ладно, признаю — с таким аимом ты и в Валике, и на FACEIT в КС всех разнесёшь!'
        });
      } else {
        applyEffects({ energy: -8, villainess: -6 });
        showLine({
          sprite: 'assets/sprites/sveta_home_shock.png',
          npc: { avatar: '🎧', name: 'Влад', sub: 'Угарает' },
          speaker: 'Влад',
          text: `Ахаха, ${score} из ${goal}! Всё, Света, официальный приговор — сегодня идём тренировать стрельбу, а не спорить про Валик!`
        });
      }
    }

    function loop(now) {
      if (finished) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      timeLeft = Math.max(0, timeLeft - dt);
      el.aimTimer.textContent = `${timeLeft.toFixed(1)}с`;
      if (timeLeft <= 0) {
        finish(false);
        return;
      }
      rafId = requestAnimationFrame(loop);
    }

    el.aimScore.textContent = `0 / ${goal}`;
    spawnTarget();
    rafId = requestAnimationFrame(loop);
  }

  // ==================== MINI-GAME: SUSHI ROLLS CATCH ====================
  function runSushiMinigame() {
    state.waitingOverlay = true;
    el.sushiOverlay.classList.remove('hidden');

    const goal = 7;
    let score = 0;
    let timeLeft = 9.0;
    let spawnTimer = 0.1;
    let finished = false;
    let lastTs = performance.now();
    let rafId = null;

    el.sushiArena.innerHTML = '';

    function spawnRoll() {
      const isGood = Math.random() < 0.72;
      const btn = document.createElement('button');
      btn.className = `tap-target ${isGood ? 'good' : 'bad'}`;
      btn.textContent = isGood ? (Math.random() < 0.5 ? '🍣' : '🍙') : '🌶️';
      btn.style.left = `${14 + Math.random() * 72}%`;
      btn.style.top = `${18 + Math.random() * 64}%`;
      btn.onpointerdown = (e) => {
        e.preventDefault();
        if (finished) return;
        if (isGood) {
          SoundFX.choice();
          score += 1;
        } else {
          SoundFX.slip();
          score = Math.max(0, score - 1);
        }
        el.sushiScore.textContent = `${score} / ${goal}`;
        btn.remove();
        if (score >= goal) finish(true);
      };
      el.sushiArena.appendChild(btn);
      setTimeout(() => btn.remove(), 1450);
    }

    function finish(won) {
      finished = true;
      cancelAnimationFrame(rafId);
      el.sushiArena.innerHTML = '';
      el.sushiOverlay.classList.add('hidden');
      state.waitingOverlay = false;

      if (won) {
        applyEffects({ energy: 14, kindness: 8 });
        showLine({
          sprite: 'assets/sprites/sveta_home_happy.png',
          npc: { avatar: '💙', name: 'Саша', sub: 'Довольный' },
          speaker: 'Саша',
          text: 'Идеальный сет роллов собран! И Филадельфия, и запечённые, и ни грамма лишнего васаби — сейчас будем вкусно кушать!'
        });
      } else {
        applyEffects({ energy: 4, villainess: -6 });
        showLine({
          sprite: 'assets/sprites/sveta_home_happy.png',
          speaker: 'Света',
          text: `Собрала ${score} роллов — зато чуть не схватила ложку васаби! Всё равно роллы — это лучшее изобретение человечества.`
        });
      }
    }

    function loop(now) {
      if (finished) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      timeLeft = Math.max(0, timeLeft - dt);
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnRoll();
        spawnTimer = 0.52;
      }
      el.sushiTimer.textContent = `${timeLeft.toFixed(1)}с`;
      if (timeLeft <= 0) {
        finish(score >= goal);
        return;
      }
      rafId = requestAnimationFrame(loop);
    }

    el.sushiScore.textContent = `0 / ${goal}`;
    rafId = requestAnimationFrame(loop);
  }

  // ==================== ANTI-ICE MINI-GAME 2: TILES ====================
  function runTilesMinigame() {
    state.waitingOverlay = true;
    el.tilesOverlay.classList.remove('hidden');

    const totalSteps = 6;
    let step = 0;
    let score = 0;
    let stepTime = 2.0;
    let timeLeft = stepTime;
    let safeIndex = 0;
    let rafId = null;
    let lastTs = performance.now();
    let finished = false;

    function renderStep() {
      step += 1;
      if (step > totalSteps) {
        finish();
        return;
      }
      safeIndex = Math.floor(Math.random() * 3);
      stepTime = Math.max(1.35, 2.05 - step * 0.1);
      timeLeft = stepTime;
      el.tilesStepBadge.textContent = `ШАГ ${step}/${totalSteps}`;
      el.tilesScore.textContent = `${score} / ${totalSteps}`;
      el.tilesGrid.innerHTML = '';

      for (let i = 0; i < 3; i++) {
        const isSafe = i === safeIndex;
        const btn = document.createElement('button');
        btn.className = `tile-btn ${isSafe ? 'safe' : ''}`;
        btn.innerHTML = isSafe
          ? `<span class="tile-emoji">🏜️</span><span>Песок!</span>`
          : `<span class="tile-emoji">🧊</span><span>Гололёд</span>`;
        btn.onclick = () => pick(i);
        el.tilesGrid.appendChild(btn);
      }
    }

    function pick(idx) {
      if (finished) return;
      if (idx === safeIndex) {
        score += 1;
        SoundFX.choice();
      } else {
        SoundFX.slip();
      }
      renderStep();
    }

    const onKeyDown = (e) => {
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= 3) pick(n - 1);
    };
    window.addEventListener('keydown', onKeyDown);

    function finish() {
      finished = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      el.tilesOverlay.classList.add('hidden');
      state.waitingOverlay = false;

      if (score >= 5) {
        applyEffects({ villainess: 14, energy: 8 });
        showLine({
          sprite: 'assets/sprites/sveta_winter_smug.png',
          speaker: 'Света',
          text: `Успела прямо перед закрытием дверей трамвая (${score} из ${totalSteps} идеальных шагов)! Паркур по зимним тротуарам освоен в совершенстве!`
        });
      } else {
        applyEffects({ energy: -6, kindness: 6 });
        showLine({
          sprite: 'assets/sprites/sveta_winter_annoyed.png',
          fx: 'shake',
          speaker: 'Света',
          text: `Фух, пару раз чуть не сделала шпагат на льду (${score} из ${totalSteps}), но водитель трамвая сжалился и подождал! Спасибо добрым людям!`
        });
      }
    }

    function loop(now) {
      if (finished) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      timeLeft -= dt;
      el.tilesTimerFill.style.width = `${Math.max(0, (timeLeft / stepTime) * 100)}%`;
      if (timeLeft <= 0) {
        SoundFX.slip();
        renderStep();
      }
      if (!finished) rafId = requestAnimationFrame(loop);
    }

    renderStep();
    rafId = requestAnimationFrame(loop);
  }

  // ==================== PHONE CALL FROM MOM ====================
  function showPhoneCall(node) {
    state.waitingOverlay = true;
    el.callName.textContent = node.caller || 'Мама ❤️';
    el.callStatus.textContent = 'Входящий вызов...';
    el.callIncomingActions.classList.remove('hidden');
    el.callActiveBody.classList.add('hidden');
    el.callTranscript.innerHTML = '';
    el.callReplies.innerHTML = '';
    el.callOverlay.classList.remove('hidden');

    SoundFX.ring();
    let ringInterval = setInterval(() => SoundFX.ring(), 1800);
    let secInterval = null;

    function stopTimers() {
      clearInterval(ringInterval);
      clearInterval(secInterval);
    }

    el.callBtnDecline.onclick = () => {
      stopTimers();
      SoundFX.slip();
      el.callOverlay.classList.add('hidden');
      state.waitingOverlay = false;
      applyEffects(node.declineEffects || { kindness: -12, energy: 6 });
      showLine(node.declineLine || {
        sprite: 'assets/sprites/sveta_home_shock.png',
        speaker: 'Света',
        text: 'Ой, сбросила… Мама точно через минуту перезвонит и спросит, всё ли у меня в порядке! Надо будет обязательно написать ей.'
      });
    };

    el.callBtnAccept.onclick = () => {
      stopTimers();
      SoundFX.choice();
      el.callIncomingActions.classList.add('hidden');
      el.callActiveBody.classList.remove('hidden');
      let secs = 0;
      el.callStatus.textContent = '00:00';
      secInterval = setInterval(() => {
        secs += 1;
        el.callStatus.textContent = `00:${String(secs).padStart(2, '0')}`;
      }, 1000);

      let delay = 200;
      node.lines.forEach((txt) => {
        setTimeout(() => {
          const div = document.createElement('div');
          div.className = 'tg-msg in';
          div.innerHTML = `<div class="tg-sender">${node.caller || 'Мама ❤️'}</div>${txt}`;
          el.callTranscript.appendChild(div);
          el.callTranscript.scrollTop = el.callTranscript.scrollHeight;
        }, delay);
        delay += 600;
      });

      setTimeout(() => {
        node.replies.forEach((rep) => {
          const btn = document.createElement('button');
          btn.className = 'tg-reply-btn';
          btn.textContent = rep.text;
          btn.onclick = () => {
            SoundFX.choice();
            el.callReplies.innerHTML = '';
            const outDiv = document.createElement('div');
            outDiv.className = 'tg-msg out';
            outDiv.textContent = rep.text;
            el.callTranscript.appendChild(outDiv);
            applyEffects(rep.effects);

            setTimeout(() => {
              const momEnd = document.createElement('div');
              momEnd.className = 'tg-msg in';
              momEnd.innerHTML = `<div class="tg-sender">${node.caller || 'Мама ❤️'}</div>${rep.momReply}`;
              el.callTranscript.appendChild(momEnd);
              el.callTranscript.scrollTop = el.callTranscript.scrollHeight;

              const hangBtn = document.createElement('button');
              hangBtn.className = 'rofan-btn primary small';
              hangBtn.textContent = 'Положить трубку ✦';
              hangBtn.onclick = () => {
                stopTimers();
                SoundFX.click();
                el.callOverlay.classList.add('hidden');
                state.waitingOverlay = false;
                nextNode();
              };
              el.callReplies.appendChild(hangBtn);
            }, 500);
          };
          el.callReplies.appendChild(btn);
        });
      }, delay);
    };
  }

  // ==================== MINI-GAME: MORNING ALARMS ====================
  function runAlarmMinigame() {
    state.waitingOverlay = true;
    el.alarmOverlay.classList.remove('hidden');

    const goal = 5;
    let count = 0;
    let timeLeft = 7.0;
    let finished = false;
    let lastTs = performance.now();
    let rafId = null;

    function spawnAlarm() {
      el.alarmArena.innerHTML = '';
      if (count >= goal) {
        finish(true);
        return;
      }
      const btn = document.createElement('button');
      btn.className = 'tap-target';
      btn.textContent = '⏰';
      btn.style.left = `${15 + Math.random() * 70}%`;
      btn.style.top = `${20 + Math.random() * 60}%`;
      btn.onpointerdown = (e) => {
        e.preventDefault();
        if (finished) return;
        SoundFX.choice();
        count += 1;
        el.alarmCount.textContent = `${count} / ${goal}`;
        spawnAlarm();
      };
      el.alarmArena.appendChild(btn);
    }

    function finish(won) {
      finished = true;
      cancelAnimationFrame(rafId);
      el.alarmOverlay.classList.add('hidden');
      state.waitingOverlay = false;

      if (won) {
        applyEffects({ energy: 10, villainess: 8 });
        showLine({
          sprite: 'assets/sprites/sveta_home_neutral.png',
          speaker: 'Света',
          text: 'Все пять будильников обезврежены за рекордное время! Утро начинается с чистой победы.'
        });
      } else {
        applyEffects({ energy: -14, villainess: -6 });
        showLine({
          sprite: 'assets/sprites/sveta_home_shock.png',
          fx: 'shake',
          speaker: 'Света',
          text: 'Ууух, они звонили слишком долго! Половина утренней маны сгорела ещё до того, как я встала с кровати…'
        });
      }
    }

    function loop(now) {
      if (finished) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      timeLeft = Math.max(0, timeLeft - dt);
      el.alarmTimer.textContent = `${timeLeft.toFixed(1)}с`;
      if (timeLeft <= 0) {
        finish(false);
        return;
      }
      rafId = requestAnimationFrame(loop);
    }

    el.alarmCount.textContent = `0 / ${goal}`;
    spawnAlarm();
    rafId = requestAnimationFrame(loop);
  }

  // ==================== MINI-GAME: STAY AWAKE IN LECTURE ====================
  function runAwakeMinigame() {
    state.waitingOverlay = true;
    el.awakeOverlay.classList.remove('hidden');

    let hp = 68;
    let timeLeft = 9.0;
    let spawnTimer = 0.15;
    let finished = false;
    let lastTs = performance.now();
    let rafId = null;

    el.awakeArena.innerHTML = '';

    function spawnBubble() {
      const isGood = Math.random() < 0.68;
      const btn = document.createElement('button');
      btn.className = `tap-target ${isGood ? 'good' : 'bad'}`;
      btn.textContent = isGood ? (Math.random() < 0.5 ? '☕' : '⚡') : '💤';
      btn.style.left = `${14 + Math.random() * 72}%`;
      btn.style.top = `${18 + Math.random() * 64}%`;
      btn.onpointerdown = (e) => {
        e.preventDefault();
        if (finished) return;
        if (isGood) {
          SoundFX.choice();
          hp = Math.min(100, hp + 15);
        } else {
          SoundFX.slip();
          hp = Math.max(0, hp - 22);
        }
        btn.remove();
      };
      el.awakeArena.appendChild(btn);
      setTimeout(() => btn.remove(), 1450);
    }

    function finish(won) {
      finished = true;
      cancelAnimationFrame(rafId);
      el.awakeArena.innerHTML = '';
      el.awakeOverlay.classList.add('hidden');
      state.waitingOverlay = false;

      if (won) {
        applyEffects({ energy: 8, villainess: 10 });
        showLine({
          sprite: 'assets/sprites/sveta_home_neutral.png',
          speaker: 'Света',
          text: 'Выдержала всю лекцию с безупречной осанкой и ни разу не зевнула! Преподаватель явно впечатлён.'
        });
      } else {
        applyEffects({ energy: -14, villainess: -8 });
        showLine({
          sprite: 'assets/sprites/sveta_home_shock.png',
          fx: 'shake',
          speaker: 'Света',
          text: 'Клевала носом последние десять минут и чуть не заснула прямо на конспекте… Ну и скукотища была!'
        });
      }
    }

    function loop(now) {
      if (finished) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      timeLeft = Math.max(0, timeLeft - dt);
      hp = Math.max(0, hp - 14 * dt);
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnBubble();
        spawnTimer = 0.62;
      }
      el.awakeTimer.textContent = `${timeLeft.toFixed(1)}с`;
      el.awakeHpFill.style.width = `${hp}%`;

      if (hp <= 0) {
        finish(false);
        return;
      }
      if (timeLeft <= 0) {
        finish(true);
        return;
      }
      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);
  }

  // ==================== MINI-GAME: SERGEY LAZAREV RHYTHM ====================
  function runRhythmMinigame() {
    state.waitingOverlay = true;
    el.rhythmOverlay.classList.remove('hidden');

    const total = 5;
    let note = 1;
    let score = 0;
    let pos = 8;
    let dir = 1;
    let speed = 78;
    let finished = false;
    let lastTs = performance.now();
    let rafId = null;

    function updateLabels() {
      el.rhythmStep.textContent = `НОТА ${Math.min(note, total)}/${total}`;
      el.rhythmScore.textContent = `${score} / ${total}`;
    }

    function hit() {
      if (finished) return;
      if (pos >= 30 && pos <= 70) {
        score += 1;
        SoundFX.choice();
      } else {
        SoundFX.slip();
      }
      note += 1;
      speed += 14;
      pos = dir > 0 ? 8 : 92;
      if (note > total) {
        finish();
      } else {
        updateLabels();
      }
    }

    const onKeyDown = (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        hit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    el.rhythmBtnHit.onclick = hit;

    function finish() {
      finished = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      el.rhythmBtnHit.onclick = null;
      el.rhythmOverlay.classList.add('hidden');
      state.waitingOverlay = false;

      if (score >= 4) {
        applyEffects({ villainess: 14, energy: 10 });
        showLine({
          sprite: 'assets/sprites/sveta_home_happy.png',
          npc: { avatar: '💙', name: 'Саша', sub: 'Аплодирует' },
          speaker: 'Саша',
          text: `ОГО, ${score} из ${total} в самую ноту!! Сергей Лазарев бы лично позвал тебя на подпевку! Браво!!`
        });
      } else {
        applyEffects({ kindness: 8, villainess: -6 });
        showLine({
          sprite: 'assets/sprites/sveta_home_happy.png',
          npc: { avatar: '👵', name: 'Бабушка', sub: 'Смеётся' },
          speaker: 'Бабушка',
          text: `Ой, повеселили меня (${score} из ${total})! Зато от души спела, аж теплее дома стало!`
        });
      }
    }

    function loop(now) {
      if (finished) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      pos += dir * speed * dt;
      if (pos >= 94) { pos = 94; dir = -1; }
      if (pos <= 6) { pos = 6; dir = 1; }
      el.rhythmMarker.style.left = `${pos}%`;
      rafId = requestAnimationFrame(loop);
    }

    updateLabels();
    rafId = requestAnimationFrame(loop);
  }

  // ==================== MINI-GAME: AIM TRAINER (VALORANT VS CS) ====================
  function runAimMinigame() {
    state.waitingOverlay = true;
    el.aimOverlay.classList.remove('hidden');

    const goal = 8;
    let score = 0;
    let timeLeft = 8.0;
    let finished = false;
    let lastTs = performance.now();
    let rafId = null;

    function spawnTarget() {
      el.aimArena.innerHTML = '';
      if (score >= goal) {
        finish(true);
        return;
      }
      const btn = document.createElement('button');
      btn.className = 'tap-target';
      btn.textContent = '🎯';
      btn.style.left = `${14 + Math.random() * 72}%`;
      btn.style.top = `${18 + Math.random() * 64}%`;
      btn.onpointerdown = (e) => {
        e.preventDefault();
        if (finished) return;
        SoundFX.choice();
        score += 1;
        el.aimScore.textContent = `${score} / ${goal}`;
        spawnTarget();
      };
      el.aimArena.appendChild(btn);
    }

    function finish(won) {
      finished = true;
      cancelAnimationFrame(rafId);
      el.aimArena.innerHTML = '';
      el.aimOverlay.classList.add('hidden');
      state.waitingOverlay = false;

      if (won) {
        applyEffects({ energy: 10, villainess: 12 });
        state.flags.aimGod = true;
        showLine({
          sprite: 'assets/sprites/sveta_home_neutral.png',
          npc: { avatar: '💙', name: 'Саша', sub: 'В шоке' },
          speaker: 'Саша',
          text: 'ОГО!! Все 8 хэдшотов подряд!! Ладно, признаю — с таким аимом ты и в Валике, и на FACEIT в КС всех разнесёшь!'
        });
      } else {
        applyEffects({ energy: -8, villainess: -6 });
        showLine({
          sprite: 'assets/sprites/sveta_home_shock.png',
          npc: { avatar: '🎧', name: 'Влад', sub: 'Угарает' },
          speaker: 'Влад',
          text: `Ахаха, ${score} из ${goal}! Всё, Света, официальный приговор — сегодня идём тренировать стрельбу, а не спорить про Валик!`
        });
      }
    }

    function loop(now) {
      if (finished) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      timeLeft = Math.max(0, timeLeft - dt);
      el.aimTimer.textContent = `${timeLeft.toFixed(1)}с`;
      if (timeLeft <= 0) {
        finish(false);
        return;
      }
      rafId = requestAnimationFrame(loop);
    }

    el.aimScore.textContent = `0 / ${goal}`;
    spawnTarget();
    rafId = requestAnimationFrame(loop);
  }

  // ==================== MINI-GAME: SUSHI ROLLS CATCH ====================
  function runSushiMinigame() {
    state.waitingOverlay = true;
    el.sushiOverlay.classList.remove('hidden');

    const goal = 7;
    let score = 0;
    let timeLeft = 9.0;
    let spawnTimer = 0.1;
    let finished = false;
    let lastTs = performance.now();
    let rafId = null;

    el.sushiArena.innerHTML = '';

    function spawnRoll() {
      const isGood = Math.random() < 0.72;
      const btn = document.createElement('button');
      btn.className = `tap-target ${isGood ? 'good' : 'bad'}`;
      btn.textContent = isGood ? (Math.random() < 0.5 ? '🍣' : '🍙') : '🌶️';
      btn.style.left = `${14 + Math.random() * 72}%`;
      btn.style.top = `${18 + Math.random() * 64}%`;
      btn.onpointerdown = (e) => {
        e.preventDefault();
        if (finished) return;
        if (isGood) {
          SoundFX.choice();
          score += 1;
        } else {
          SoundFX.slip();
          score = Math.max(0, score - 1);
        }
        el.sushiScore.textContent = `${score} / ${goal}`;
        btn.remove();
        if (score >= goal) finish(true);
      };
      el.sushiArena.appendChild(btn);
      setTimeout(() => btn.remove(), 1450);
    }

    function finish(won) {
      finished = true;
      cancelAnimationFrame(rafId);
      el.sushiArena.innerHTML = '';
      el.sushiOverlay.classList.add('hidden');
      state.waitingOverlay = false;

      if (won) {
        applyEffects({ energy: 14, kindness: 8 });
        showLine({
          sprite: 'assets/sprites/sveta_home_happy.png',
          npc: { avatar: '💙', name: 'Саша', sub: 'Довольный' },
          speaker: 'Саша',
          text: 'Идеальный сет роллов собран! И Филадельфия, и запечённые, и ни грамма лишнего васаби — сейчас будем вкусно кушать!'
        });
      } else {
        applyEffects({ energy: 4, villainess: -6 });
        showLine({
          sprite: 'assets/sprites/sveta_home_happy.png',
          speaker: 'Света',
          text: `Собрала ${score} роллов — зато чуть не схватила ложку васаби! Всё равно роллы — это лучшее изобретение человечества.`
        });
      }
    }

    function loop(now) {
      if (finished) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      timeLeft = Math.max(0, timeLeft - dt);
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnRoll();
        spawnTimer = 0.52;
      }
      el.sushiTimer.textContent = `${timeLeft.toFixed(1)}с`;
      if (timeLeft <= 0) {
        finish(score >= goal);
        return;
      }
      rafId = requestAnimationFrame(loop);
    }

    el.sushiScore.textContent = `0 / ${goal}`;
    rafId = requestAnimationFrame(loop);
  }

  // ==================== ANTI-ICE MINI-GAME 3: LANE DODGE ====================
  function runDodgeMinigame() {
    state.waitingOverlay = true;
    el.dodgeOverlay.classList.remove('hidden');

    const laneX = [16.66, 50, 83.33];
    let lane = 1;
    let hp = 100;
    let cocoa = 0;
    let timeLeft = 10.0;
    let spawnTimer = 0.2;
    let items = [];
    let lastTs = performance.now();
    let rafId = null;
    let finished = false;

    el.dodgeItems.innerHTML = '';
    el.dodgePlayer.style.left = `${laneX[lane]}%`;

    function setLane(newLane) {
      lane = Math.max(0, Math.min(2, newLane));
      el.dodgePlayer.style.left = `${laneX[lane]}%`;
    }

    const lanes = el.dodgeArena.querySelectorAll('.dodge-lane');
    lanes.forEach((ln) => {
      ln.onpointerdown = (e) => {
        e.preventDefault();
        setLane(parseInt(ln.dataset.lane, 10));
      };
    });

    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a' || e.key.toLowerCase() === 'ф') setLane(lane - 1);
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd' || e.key.toLowerCase() === 'в') setLane(lane + 1);
    };
    window.addEventListener('keydown', onKeyDown);

    function finish() {
      finished = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      el.dodgeOverlay.classList.add('hidden');
      state.waitingOverlay = false;

      if (hp > 0) {
        applyEffects({ villainess: 12, energy: 8 + cocoa * 3 });
        showLine({
          sprite: 'assets/sprites/sveta_winter_smug.png',
          speaker: 'Света',
          text: `Вечерний гололёд повержен! Собрано ${cocoa} чашек горячего вдохновения, и ни одного падения. Вся улица может аплодировать стоя!`
        });
      } else {
        applyEffects({ energy: -8, villainess: 4 });
        showLine({
          sprite: 'assets/sprites/sveta_winter_annoyed.png',
          fx: 'shake',
          speaker: 'Света',
          text: 'Всё, официально объявляю гололёд главным злодеем этого сезона! Хорошо хоть дом уже прямо за углом!'
        });
      }
    }

    function loop(now) {
      if (finished) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      timeLeft = Math.max(0, timeLeft - dt);
      spawnTimer -= dt;

      if (spawnTimer <= 0) {
        const isGood = Math.random() < 0.32;
        const itemLane = Math.floor(Math.random() * 3);
        const div = document.createElement('div');
        div.className = 'dodge-item';
        div.textContent = isGood ? '☕' : '🧊';
        div.style.left = `${laneX[itemLane]}%`;
        div.style.top = '0%';
        el.dodgeItems.appendChild(div);
        items.push({ lane: itemLane, y: 0, speed: 58 + Math.random() * 24, isGood, el: div });
        spawnTimer = 0.52 + Math.random() * 0.25;
      }

      const nextItems = [];
      for (const it of items) {
        it.y += it.speed * dt;
        it.el.style.top = `${it.y}%`;

        if (it.y >= 78 && it.y <= 94 && it.lane === lane) {
          if (it.isGood) {
            cocoa += 1;
            SoundFX.choice();
          } else {
            hp = Math.max(0, hp - 34);
            SoundFX.slip();
          }
          it.el.remove();
          continue;
        }
        if (it.y > 105) {
          it.el.remove();
          continue;
        }
        nextItems.push(it);
      }
      items = nextItems;

      el.dodgeTimer.textContent = `${timeLeft.toFixed(1)}с`;
      el.dodgeHpFill.style.width = `${hp}%`;
      el.dodgeCocoa.textContent = `☕ ${cocoa}`;

      if (hp <= 0 || timeLeft <= 0) {
        finish();
        return;
      }
      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);
  }

  // ==================== PHONE CALL FROM MOM ====================
  function showPhoneCall(node) {
    state.waitingOverlay = true;
    el.callName.textContent = node.caller || 'Мама ❤️';
    el.callStatus.textContent = 'Входящий вызов...';
    el.callIncomingActions.classList.remove('hidden');
    el.callActiveBody.classList.add('hidden');
    el.callTranscript.innerHTML = '';
    el.callReplies.innerHTML = '';
    el.callOverlay.classList.remove('hidden');

    SoundFX.ring();
    let ringInterval = setInterval(() => SoundFX.ring(), 1800);
    let secInterval = null;

    function stopTimers() {
      clearInterval(ringInterval);
      clearInterval(secInterval);
    }

    el.callBtnDecline.onclick = () => {
      stopTimers();
      SoundFX.slip();
      el.callOverlay.classList.add('hidden');
      state.waitingOverlay = false;
      applyEffects(node.declineEffects || { kindness: -12, energy: 6 });
      showLine(node.declineLine || {
        sprite: 'assets/sprites/sveta_home_shock.png',
        speaker: 'Света',
        text: 'Ой, сбросила… Мама точно через минуту перезвонит и спросит, всё ли у меня в порядке! Надо будет обязательно написать ей.'
      });
    };

    el.callBtnAccept.onclick = () => {
      stopTimers();
      SoundFX.choice();
      el.callIncomingActions.classList.add('hidden');
      el.callActiveBody.classList.remove('hidden');
      let secs = 0;
      el.callStatus.textContent = '00:00';
      secInterval = setInterval(() => {
        secs += 1;
        el.callStatus.textContent = `00:${String(secs).padStart(2, '0')}`;
      }, 1000);

      let delay = 200;
      node.lines.forEach((txt) => {
        setTimeout(() => {
          const div = document.createElement('div');
          div.className = 'tg-msg in';
          div.innerHTML = `<div class="tg-sender">${node.caller || 'Мама ❤️'}</div>${txt}`;
          el.callTranscript.appendChild(div);
          el.callTranscript.scrollTop = el.callTranscript.scrollHeight;
        }, delay);
        delay += 600;
      });

      setTimeout(() => {
        node.replies.forEach((rep) => {
          const btn = document.createElement('button');
          btn.className = 'tg-reply-btn';
          btn.textContent = rep.text;
          btn.onclick = () => {
            SoundFX.choice();
            el.callReplies.innerHTML = '';
            const outDiv = document.createElement('div');
            outDiv.className = 'tg-msg out';
            outDiv.textContent = rep.text;
            el.callTranscript.appendChild(outDiv);
            applyEffects(rep.effects);

            setTimeout(() => {
              const momEnd = document.createElement('div');
              momEnd.className = 'tg-msg in';
              momEnd.innerHTML = `<div class="tg-sender">${node.caller || 'Мама ❤️'}</div>${rep.momReply}`;
              el.callTranscript.appendChild(momEnd);
              el.callTranscript.scrollTop = el.callTranscript.scrollHeight;

              const hangBtn = document.createElement('button');
              hangBtn.className = 'rofan-btn primary small';
              hangBtn.textContent = 'Положить трубку ✦';
              hangBtn.onclick = () => {
                stopTimers();
                SoundFX.click();
                el.callOverlay.classList.add('hidden');
                state.waitingOverlay = false;
                nextNode();
              };
              el.callReplies.appendChild(hangBtn);
            }, 500);
          };
          el.callReplies.appendChild(btn);
        });
      }, delay);
    };
  }

  // ==================== MINI-GAME: MORNING ALARMS ====================
  function runAlarmMinigame() {
    state.waitingOverlay = true;
    el.alarmOverlay.classList.remove('hidden');

    const goal = 5;
    let count = 0;
    let timeLeft = 7.0;
    let finished = false;
    let lastTs = performance.now();
    let rafId = null;

    function spawnAlarm() {
      el.alarmArena.innerHTML = '';
      if (count >= goal) {
        finish(true);
        return;
      }
      const btn = document.createElement('button');
      btn.className = 'tap-target';
      btn.textContent = '⏰';
      btn.style.left = `${15 + Math.random() * 70}%`;
      btn.style.top = `${20 + Math.random() * 60}%`;
      btn.onpointerdown = (e) => {
        e.preventDefault();
        if (finished) return;
        SoundFX.choice();
        count += 1;
        el.alarmCount.textContent = `${count} / ${goal}`;
        spawnAlarm();
      };
      el.alarmArena.appendChild(btn);
    }

    function finish(won) {
      finished = true;
      cancelAnimationFrame(rafId);
      el.alarmOverlay.classList.add('hidden');
      state.waitingOverlay = false;

      if (won) {
        applyEffects({ energy: 10, villainess: 8 });
        showLine({
          sprite: 'assets/sprites/sveta_home_neutral.png',
          speaker: 'Света',
          text: 'Все пять будильников обезврежены за рекордное время! Утро начинается с чистой победы.'
        });
      } else {
        applyEffects({ energy: -14, villainess: -6 });
        showLine({
          sprite: 'assets/sprites/sveta_home_shock.png',
          fx: 'shake',
          speaker: 'Света',
          text: 'Ууух, они звонили слишком долго! Половина утренней маны сгорела ещё до того, как я встала с кровати…'
        });
      }
    }

    function loop(now) {
      if (finished) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      timeLeft = Math.max(0, timeLeft - dt);
      el.alarmTimer.textContent = `${timeLeft.toFixed(1)}с`;
      if (timeLeft <= 0) {
        finish(false);
        return;
      }
      rafId = requestAnimationFrame(loop);
    }

    el.alarmCount.textContent = `0 / ${goal}`;
    spawnAlarm();
    rafId = requestAnimationFrame(loop);
  }

  // ==================== MINI-GAME: STAY AWAKE IN LECTURE ====================
  function runAwakeMinigame() {
    state.waitingOverlay = true;
    el.awakeOverlay.classList.remove('hidden');

    let hp = 68;
    let timeLeft = 9.0;
    let spawnTimer = 0.15;
    let finished = false;
    let lastTs = performance.now();
    let rafId = null;

    el.awakeArena.innerHTML = '';

    function spawnBubble() {
      const isGood = Math.random() < 0.68;
      const btn = document.createElement('button');
      btn.className = `tap-target ${isGood ? 'good' : 'bad'}`;
      btn.textContent = isGood ? (Math.random() < 0.5 ? '☕' : '⚡') : '💤';
      btn.style.left = `${14 + Math.random() * 72}%`;
      btn.style.top = `${18 + Math.random() * 64}%`;
      btn.onpointerdown = (e) => {
        e.preventDefault();
        if (finished) return;
        if (isGood) {
          SoundFX.choice();
          hp = Math.min(100, hp + 15);
        } else {
          SoundFX.slip();
          hp = Math.max(0, hp - 22);
        }
        btn.remove();
      };
      el.awakeArena.appendChild(btn);
      setTimeout(() => btn.remove(), 1450);
    }

    function finish(won) {
      finished = true;
      cancelAnimationFrame(rafId);
      el.awakeArena.innerHTML = '';
      el.awakeOverlay.classList.add('hidden');
      state.waitingOverlay = false;

      if (won) {
        applyEffects({ energy: 8, villainess: 10 });
        showLine({
          sprite: 'assets/sprites/sveta_home_neutral.png',
          speaker: 'Света',
          text: 'Выдержала всю лекцию с безупречной осанкой и ни разу не зевнула! Преподаватель явно впечатлён.'
        });
      } else {
        applyEffects({ energy: -14, villainess: -8 });
        showLine({
          sprite: 'assets/sprites/sveta_home_shock.png',
          fx: 'shake',
          speaker: 'Света',
          text: 'Клевала носом последние десять минут и чуть не заснула прямо на конспекте… Ну и скукотища была!'
        });
      }
    }

    function loop(now) {
      if (finished) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      timeLeft = Math.max(0, timeLeft - dt);
      hp = Math.max(0, hp - 14 * dt);
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnBubble();
        spawnTimer = 0.62;
      }
      el.awakeTimer.textContent = `${timeLeft.toFixed(1)}с`;
      el.awakeHpFill.style.width = `${hp}%`;

      if (hp <= 0) {
        finish(false);
        return;
      }
      if (timeLeft <= 0) {
        finish(true);
        return;
      }
      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);
  }

  // ==================== MINI-GAME: SERGEY LAZAREV RHYTHM ====================
  function runRhythmMinigame() {
    state.waitingOverlay = true;
    el.rhythmOverlay.classList.remove('hidden');

    const total = 5;
    let note = 1;
    let score = 0;
    let pos = 8;
    let dir = 1;
    let speed = 78;
    let finished = false;
    let lastTs = performance.now();
    let rafId = null;

    function updateLabels() {
      el.rhythmStep.textContent = `НОТА ${Math.min(note, total)}/${total}`;
      el.rhythmScore.textContent = `${score} / ${total}`;
    }

    function hit() {
      if (finished) return;
      if (pos >= 30 && pos <= 70) {
        score += 1;
        SoundFX.choice();
      } else {
        SoundFX.slip();
      }
      note += 1;
      speed += 14;
      pos = dir > 0 ? 8 : 92;
      if (note > total) {
        finish();
      } else {
        updateLabels();
      }
    }

    const onKeyDown = (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        hit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    el.rhythmBtnHit.onclick = hit;

    function finish() {
      finished = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      el.rhythmBtnHit.onclick = null;
      el.rhythmOverlay.classList.add('hidden');
      state.waitingOverlay = false;

      if (score >= 4) {
        applyEffects({ villainess: 14, energy: 10 });
        showLine({
          sprite: 'assets/sprites/sveta_home_happy.png',
          npc: { avatar: '💙', name: 'Саша', sub: 'Аплодирует' },
          speaker: 'Саша',
          text: `ОГО, ${score} из ${total} в самую ноту!! Сергей Лазарев бы лично позвал тебя на подпевку! Браво!!`
        });
      } else {
        applyEffects({ kindness: 8, villainess: -6 });
        showLine({
          sprite: 'assets/sprites/sveta_home_happy.png',
          npc: { avatar: '👵', name: 'Бабушка', sub: 'Смеётся' },
          speaker: 'Бабушка',
          text: `Ой, повеселили меня (${score} из ${total})! Зато от души спела, аж теплее дома стало!`
        });
      }
    }

    function loop(now) {
      if (finished) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      pos += dir * speed * dt;
      if (pos >= 94) { pos = 94; dir = -1; }
      if (pos <= 6) { pos = 6; dir = 1; }
      el.rhythmMarker.style.left = `${pos}%`;
      rafId = requestAnimationFrame(loop);
    }

    updateLabels();
    rafId = requestAnimationFrame(loop);
  }

  // ==================== MINI-GAME: AIM TRAINER (VALORANT VS CS) ====================
  function runAimMinigame() {
    state.waitingOverlay = true;
    el.aimOverlay.classList.remove('hidden');

    const goal = 8;
    let score = 0;
    let timeLeft = 8.0;
    let finished = false;
    let lastTs = performance.now();
    let rafId = null;

    function spawnTarget() {
      el.aimArena.innerHTML = '';
      if (score >= goal) {
        finish(true);
        return;
      }
      const btn = document.createElement('button');
      btn.className = 'tap-target';
      btn.textContent = '🎯';
      btn.style.left = `${14 + Math.random() * 72}%`;
      btn.style.top = `${18 + Math.random() * 64}%`;
      btn.onpointerdown = (e) => {
        e.preventDefault();
        if (finished) return;
        SoundFX.choice();
        score += 1;
        el.aimScore.textContent = `${score} / ${goal}`;
        spawnTarget();
      };
      el.aimArena.appendChild(btn);
    }

    function finish(won) {
      finished = true;
      cancelAnimationFrame(rafId);
      el.aimArena.innerHTML = '';
      el.aimOverlay.classList.add('hidden');
      state.waitingOverlay = false;

      if (won) {
        applyEffects({ energy: 10, villainess: 12 });
        state.flags.aimGod = true;
        showLine({
          sprite: 'assets/sprites/sveta_home_neutral.png',
          npc: { avatar: '💙', name: 'Саша', sub: 'В шоке' },
          speaker: 'Саша',
          text: 'ОГО!! Все 8 хэдшотов подряд!! Ладно, признаю — с таким аимом ты и в Валике, и на FACEIT в КС всех разнесёшь!'
        });
      } else {
        applyEffects({ energy: -8, villainess: -6 });
        showLine({
          sprite: 'assets/sprites/sveta_home_shock.png',
          npc: { avatar: '🎧', name: 'Влад', sub: 'Угарает' },
          speaker: 'Влад',
          text: `Ахаха, ${score} из ${goal}! Всё, Света, официальный приговор — сегодня идём тренировать стрельбу, а не спорить про Валик!`
        });
      }
    }

    function loop(now) {
      if (finished) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      timeLeft = Math.max(0, timeLeft - dt);
      el.aimTimer.textContent = `${timeLeft.toFixed(1)}с`;
      if (timeLeft <= 0) {
        finish(false);
        return;
      }
      rafId = requestAnimationFrame(loop);
    }

    el.aimScore.textContent = `0 / ${goal}`;
    spawnTarget();
    rafId = requestAnimationFrame(loop);
  }

  // ==================== MINI-GAME: SUSHI ROLLS CATCH ====================
  function runSushiMinigame() {
    state.waitingOverlay = true;
    el.sushiOverlay.classList.remove('hidden');

    const goal = 7;
    let score = 0;
    let timeLeft = 9.0;
    let spawnTimer = 0.1;
    let finished = false;
    let lastTs = performance.now();
    let rafId = null;

    el.sushiArena.innerHTML = '';

    function spawnRoll() {
      const isGood = Math.random() < 0.72;
      const btn = document.createElement('button');
      btn.className = `tap-target ${isGood ? 'good' : 'bad'}`;
      btn.textContent = isGood ? (Math.random() < 0.5 ? '🍣' : '🍙') : '🌶️';
      btn.style.left = `${14 + Math.random() * 72}%`;
      btn.style.top = `${18 + Math.random() * 64}%`;
      btn.onpointerdown = (e) => {
        e.preventDefault();
        if (finished) return;
        if (isGood) {
          SoundFX.choice();
          score += 1;
        } else {
          SoundFX.slip();
          score = Math.max(0, score - 1);
        }
        el.sushiScore.textContent = `${score} / ${goal}`;
        btn.remove();
        if (score >= goal) finish(true);
      };
      el.sushiArena.appendChild(btn);
      setTimeout(() => btn.remove(), 1450);
    }

    function finish(won) {
      finished = true;
      cancelAnimationFrame(rafId);
      el.sushiArena.innerHTML = '';
      el.sushiOverlay.classList.add('hidden');
      state.waitingOverlay = false;

      if (won) {
        applyEffects({ energy: 14, kindness: 8 });
        showLine({
          sprite: 'assets/sprites/sveta_home_happy.png',
          npc: { avatar: '💙', name: 'Саша', sub: 'Довольный' },
          speaker: 'Саша',
          text: 'Идеальный сет роллов собран! И Филадельфия, и запечённые, и ни грамма лишнего васаби — сейчас будем вкусно кушать!'
        });
      } else {
        applyEffects({ energy: 4, villainess: -6 });
        showLine({
          sprite: 'assets/sprites/sveta_home_happy.png',
          speaker: 'Света',
          text: `Собрала ${score} роллов — зато чуть не схватила ложку васаби! Всё равно роллы — это лучшее изобретение человечества.`
        });
      }
    }

    function loop(now) {
      if (finished) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      timeLeft = Math.max(0, timeLeft - dt);
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnRoll();
        spawnTimer = 0.52;
      }
      el.sushiTimer.textContent = `${timeLeft.toFixed(1)}с`;
      if (timeLeft <= 0) {
        finish(score >= goal);
        return;
      }
      rafId = requestAnimationFrame(loop);
    }

    el.sushiScore.textContent = `0 / ${goal}`;
    rafId = requestAnimationFrame(loop);
  }

  function runRepoMinigame() {
    state.waitingOverlay = true;
    el.repoOverlay.classList.remove('hidden');

    let progress = 0;
    let vaseHp = 100;
    let danger = false;
    let stateTimer = null;
    let finished = false;

    function updateUi() {
      el.repoProgressFill.style.width = `${progress}%`;
      el.repoProgressVal.textContent = `${progress}%`;
      el.repoVaseFill.style.width = `${vaseHp}%`;
      if (danger) {
        el.repoStatusBadge.textContent = '🔴 МОНСТР СМОТРИТ — ЗАМРИ!';
        el.repoEyeBox.classList.add('danger');
        el.repoEyeIcon.textContent = '👁️';
        el.repoEyeText.textContent = 'ОН ПОВЕРНУЛСЯ! НЕ ШЕВЕЛИСЬ!';
      } else {
        el.repoStatusBadge.textContent = '🟢 ТИХО — ТАЩИ!';
        el.repoEyeBox.classList.remove('danger');
        el.repoEyeIcon.textContent = '👀';
        el.repoEyeText.textContent = 'Монстр отвернулся — тащи тележку!';
      }
    }

    function scheduleToggle() {
      if (finished) return;
      const delay = danger ? 1150 + Math.random() * 650 : 1200 + Math.random() * 900;
      stateTimer = setTimeout(() => {
        if (finished) return;
        danger = !danger;
        if (danger) SoundFX.slip();
        updateUi();
        scheduleToggle();
      }, delay);
    }

    function finish(won) {
      finished = true;
      clearTimeout(stateTimer);
      window.removeEventListener('keydown', onKeyDown);
      el.repoBtnPull.onclick = null;
      el.repoOverlay.classList.add('hidden');
      state.waitingOverlay = false;

      if (won) {
        applyEffects({ energy: 12, villainess: 12 });
        state.flags.repoWin = true;
        showLine({
          sprite: 'assets/sprites/sveta_home_happy.png',
          npc: { avatar: '🎧', name: 'Влад', sub: 'В шоке' },
          speaker: 'Влад',
          text: 'ДАААА!! Тележка на базе, антикварная ваза цела! Саша, ты видел, как Света на миллиметрах от монстра протащила?!'
        });
      } else {
        applyEffects({ energy: -5, kindness: 8 });
        showLine({
          sprite: 'assets/sprites/sveta_home_shock.png',
          fx: 'shake',
          npc: { avatar: '💙', name: 'Саша', sub: 'Смеётся в голос' },
          speaker: 'Саша',
          text: 'АХАХАХА, ВАЗА РАЗБИЛАСЬ ПРЯМО У ПОРОГА!! Но мы хотя бы живые выбрались, это уже победа!'
        });
      }
    }

    function pull() {
      if (finished) return;
      if (danger) {
        SoundFX.slip();
        vaseHp = Math.max(0, vaseHp - 34);
        updateUi();
        if (vaseHp <= 0) finish(false);
      } else {
        SoundFX.click();
        progress = Math.min(100, progress + 9);
        updateUi();
        if (progress >= 100) finish(true);
      }
    }

    const onKeyDown = (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        pull();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    el.repoBtnPull.onclick = pull;
    updateUi();
    scheduleToggle();
  }

  function showChoices(node) {
    state.waitingChoice = true;
    el.choicesContainer.innerHTML = '';
    el.choicesContainer.classList.remove('hidden');

    node.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.innerHTML = `<span>${opt.text}</span><span class="choice-key">${idx + 1}</span>`;
      btn.onclick = () => selectChoice(opt);
      el.choicesContainer.appendChild(btn);
    });
  }

  function selectChoice(opt) {
    SoundFX.choice();
    state.waitingChoice = false;
    el.choicesContainer.classList.add('hidden');
    applyEffects(opt.effects);
    if (opt.flag) state.flags[opt.flag] = true;
    if (opt.reply) {
      showLine(opt.reply);
    } else {
      nextNode();
    }
  }

  function showEnding() {
    SoundFX.ending();
    const { energy, villainess, kindness } = state.stats;
    const maxStat = Math.max(energy, villainess, kindness);
    const minStat = Math.min(energy, villainess, kindness);

    let chosen;
    if (energy <= 34) {
      // Ending 5: Cozy Blanket / Exhausted
      chosen = STORY.endings[4];
    } else if (energy >= 62 && villainess >= 62 && kindness >= 62 && (maxStat - minStat <= 14)) {
      // Ending 4: True Balanced Ending
      chosen = STORY.endings[3];
    } else if (state.flags.romanceClub && villainess >= 58 && kindness >= 52) {
      // Ending 6: Romance Club & 62 Manhwa Queen
      chosen = STORY.endings[5];
    } else if (
      (energy > villainess && energy > kindness) ||
      ((state.flags.clutch || state.flags.aimGod) && energy >= villainess - 4 && energy >= kindness - 4)
    ) {
      // Ending 3: R.E.P.O. / Valorant Gamer Legend
      chosen = STORY.endings[2];
    } else if (villainess > kindness || (villainess === kindness && state.flags.boss)) {
      // Ending 1: Villainess Chic
      chosen = STORY.endings[0];
    } else {
      // Ending 2: Kindness / Telegram Saint
      chosen = STORY.endings[1];
    }

    clearSave();
    unlockEnding(chosen.id);
    el.endingSprite.src = chosen.sprite;
    el.endingBadge.textContent = chosen.badge;
    el.endingTitle.textContent = chosen.title;
    el.endingDesc.textContent = chosen.desc;
    el.endingStats.innerHTML = `
      <div class="ending-stat-chip">⚡ Энергия: <strong>${energy}</strong></div>
      <div class="ending-stat-chip">👑 Вайб Злодейки: <strong>${villainess}</strong></div>
      <div class="ending-stat-chip">💖 Карма Доброты: <strong>${kindness}</strong></div>
    `;

    el.playScreen.classList.remove('active');
    el.endingScreen.classList.add('active');
  }

  // ==================== FLOW CONTROLLER ====================
  function runCurrentNode() {
    const node = STORY.nodes[state.nodeIndex];
    if (!node) return;

    switch (node.type) {
      case 'chapter':
        showChapterCard(node);
        break;
      case 'line':
        showLine(node);
        break;
      case 'choice':
        showChoices(node);
        break;
      case 'system':
        showSystemPopup(node);
        break;
      case 'telegram':
        showTelegram(node);
        break;
      case 'phone_call':
        showPhoneCall(node);
        break;
      case 'minigame_alarm':
        runAlarmMinigame();
        break;
      case 'minigame_awake':
        runAwakeMinigame();
        break;
      case 'minigame_rhythm':
        runRhythmMinigame();
        break;
      case 'minigame_aim':
        runAimMinigame();
        break;
      case 'minigame_sushi':
        runSushiMinigame();
        break;
      case 'minigame_ice':
        runIceMinigame();
        break;
      case 'minigame_tiles':
        runTilesMinigame();
        break;
      case 'minigame_dodge':
        runDodgeMinigame();
        break;
      case 'minigame_repo':
        runRepoMinigame();
        break;
      case 'ending':
        showEnding();
        break;
    }
  }

  function nextNode() {
    state.nodeIndex += 1;
    saveProgress();
    runCurrentNode();
  }

  function advanceDialogue() {
    if (state.waitingChoice || state.waitingOverlay) return;
    if (!el.playScreen.classList.contains('active')) return;
    if (state.isTyping) {
      finishTyping();
      return;
    }
    SoundFX.click();
    nextNode();
  }

  function startGame() {
    SoundFX.choice();
    state.nodeIndex = 0;
    state.stats = { energy: 50, villainess: 40, kindness: 40 };
    state.flags = {};
    state.waitingChoice = false;
    state.waitingOverlay = false;
    el.choicesContainer.classList.add('hidden');
    el.titleScreen.classList.remove('active');
    el.endingScreen.classList.remove('active');
    el.playScreen.classList.add('active');
    renderStats();
    runCurrentNode();
  }

  function continueGame() {
    try {
      const data = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (!data) return startGame();
      SoundFX.choice();
      state.nodeIndex = data.nodeIndex || 0;
      state.stats = data.stats || { energy: 50, villainess: 40, kindness: 40 };
      state.flags = data.flags || {};
      state.waitingChoice = false;
      state.waitingOverlay = false;
      el.choicesContainer.classList.add('hidden');
      el.titleScreen.classList.remove('active');
      el.endingScreen.classList.remove('active');
      el.playScreen.classList.add('active');
      if (data.pill) el.chapterPill.textContent = data.pill;
      if (data.location) el.locationPill.textContent = data.location;
      renderStats();
      // Find last background before nodeIndex
      for (let i = state.nodeIndex; i >= 0; i--) {
        if (STORY.nodes[i] && STORY.nodes[i].bg) {
          setBackground(STORY.nodes[i].bg);
          break;
        }
      }
      runCurrentNode();
    } catch {
      startGame();
    }
  }

  // ==================== EVENTS ====================
  el.btnStart.addEventListener('click', startGame);
  if (el.btnContinue) el.btnContinue.addEventListener('click', continueGame);
  el.btnReplay.addEventListener('click', startGame);
  el.btnGalleryOpen.addEventListener('click', openGallery);
  el.btnEndingGallery.addEventListener('click', openGallery);
  const closeGallery = () => {
    SoundFX.click();
    el.galleryOverlay.classList.add('hidden');
  };
  el.btnGalleryClose.addEventListener('click', closeGallery);
  const btnGalleryCloseBottom = $('btn-gallery-close-bottom');
  if (btnGalleryCloseBottom) btnGalleryCloseBottom.addEventListener('click', closeGallery);
  el.galleryOverlay.addEventListener('click', (e) => {
    if (e.target === el.galleryOverlay) closeGallery();
  });
  el.btnMenu.addEventListener('click', () => {
    SoundFX.click();
    saveProgress();
    updateContinueBtn();
    el.playScreen.classList.remove('active');
    el.titleScreen.classList.add('active');
  });
  el.btnSound.addEventListener('click', () => {
    const on = SoundFX.toggle();
    el.btnSound.textContent = on ? '🔊' : '🔇';
  });

  el.dialogueBox.addEventListener('click', advanceDialogue);
  el.playScreen.addEventListener('click', (e) => {
    if (e.target.closest('#hud-bar') || e.target.closest('#choices-container') || e.target.closest('#dialogue-box')) return;
    advanceDialogue();
  });

  window.addEventListener('keydown', (e) => {
    if (!el.playScreen.classList.contains('active')) return;
    if (state.waitingOverlay) return;
    if (state.waitingChoice) {
      const idx = parseInt(e.key, 10) - 1;
      const buttons = el.choicesContainer.querySelectorAll('.choice-btn');
      if (idx >= 0 && idx < buttons.length) buttons[idx].click();
      return;
    }
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      advanceDialogue();
    }
  });

  // Init
  setBackground('assets/bg/bg_winter_street.png');
  updateGalleryBadge();
  updateContinueBtn();
  initSnow();
})();
