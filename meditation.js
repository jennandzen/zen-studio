(() => {
  const page = $('#meditation');
  const start = $('#meditation-start');
  const reset = $('#meditation-reset');
  const status = $('#meditation-status');
  const minutes = $('#meditation-minutes');
  const seconds = $('#meditation-seconds');
  const musicToggle = $('#music-toggle');
  const musicPanel = $('#music-panel');
  const play = $('#music-play');
  const stopMusic = $('#music-stop');
  const loop = $('#music-loop');
  const close = $('#music-close');
  const seek = $('#music-seek');
  const meter = $('#music-meter');
  const clock = $('#music-time');
  const audio = $('#meditation-audio');
  const volume = $('#music-volume');
  const error = $('#music-error');
  const labels = {
    zh: ['冥想计时', '分钟', '秒', '开始', '暂停', '继续', '重置', '音乐', '播放', '音量', '倒计时结束', '音频暂时无法播放'],
    tw: ['冥想計時', '分鐘', '秒', '開始', '暫停', '繼續', '重置', '音樂', '播放', '音量', '倒數計時結束', '音訊暫時無法播放'],
    en: ['Meditation timer', 'Minutes', 'Seconds', 'Start', 'Pause', 'Resume', 'Reset', 'Music', 'Play', 'Volume', 'Countdown complete', 'Audio is temporarily unavailable']
  };
  const musicLabels = {
    zh: ['音乐播放器', '收起播放器', '停止', '循环', '播放进度'],
    tw: ['音樂播放器', '收起播放器', '停止', '循環', '播放進度'],
    en: ['Music player', 'Close player', 'Stop', 'Loop', 'Playback position']
  };
  const words = () => labels[lang];
  const pad = number => String(number).padStart(2, '0');
  let duration = 300;
  let remaining = duration;
  let deadline = 0;
  let tick = 0;
  let running = false;
  let paused = false;
  let previousFocus;

  function updateWheel(input, value, limit) {
    input.value = pad(value);
    input.setAttribute('aria-valuenow', value);
    const wheel = input.parentElement;
    wheel.querySelector('.wheel-previous').textContent = running ? '' : pad((value + limit - 1) % limit);
    wheel.querySelector('.wheel-next').textContent = running ? '' : pad((value + 1) % limit);
    input.disabled = running;
  }

  function render() {
    const [title, minLabel, secLabel, begin, pause, resume, resetLabel, music, playLabel, volumeLabel] = words();
    page.setAttribute('aria-label', title);
    $('#home-logo').setAttribute('aria-label', page.hidden ? title : ['返回首页', '返回首頁', 'Back to home'][['zh', 'tw', 'en'].indexOf(lang)]);
    minutes.setAttribute('aria-label', minLabel);
    seconds.setAttribute('aria-label', secLabel);
    updateWheel(minutes, Math.floor(remaining / 60), 100);
    updateWheel(seconds, remaining % 60, 60);
    start.textContent = running ? pause : paused ? resume : begin;
    start.disabled = !running && remaining === 0;
    reset.textContent = resetLabel;
    musicToggle.setAttribute('aria-label', music);
    musicToggle.classList.toggle('playing', !audio.paused);
    play.textContent = audio.paused ? '▶' : 'Ⅱ';
    play.setAttribute('aria-label', audio.paused ? playLabel : pause);
    const [playerLabel, closeLabel, stopLabel, loopLabel, seekLabel] = musicLabels[lang];
    musicPanel.setAttribute('aria-label', playerLabel);
    close.setAttribute('aria-label', closeLabel);
    stopMusic.setAttribute('aria-label', stopLabel);
    loop.setAttribute('aria-label', loopLabel);
    seek.setAttribute('aria-label', seekLabel);
    $('#music-volume-label').textContent = volumeLabel;
  }

  function edit(input, limit, step) {
    if (running) return;
    const current = input === minutes ? Math.floor(remaining / 60) : remaining % 60;
    const newValue = step === undefined
      ? Math.min(limit - 1, Number(input.value.replace(/\D/g, '')) || 0)
      : (current + step + limit) % limit;
    remaining = input === minutes ? newValue * 60 + remaining % 60 : Math.floor(remaining / 60) * 60 + newValue;
    duration = remaining;
    paused = false;
    status.textContent = '';
    render();
  }

  function bindWheel(input, limit) {
    input.addEventListener('change', () => edit(input, limit));
    input.addEventListener('keydown', event => {
      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
      event.preventDefault();
      edit(input, limit, event.key === 'ArrowUp' ? 1 : -1);
    });
    const wheel = input.parentElement;
    wheel.addEventListener('wheel', event => {
      if (running || !event.deltaY) return;
      event.preventDefault();
      edit(input, limit, event.deltaY > 0 ? 1 : -1);
    }, { passive: false });
    let gesture;
    wheel.addEventListener('pointerdown', event => {
      if (running || event.button !== 0) return;
      gesture = { id: event.pointerId, y: event.clientY };
    });
    wheel.addEventListener('pointermove', event => {
      if (gesture?.id !== event.pointerId) return;
      const steps = Math.trunc((gesture.y - event.clientY) / 22);
      if (!steps) return;
      if (!wheel.hasPointerCapture(event.pointerId)) wheel.setPointerCapture(event.pointerId);
      gesture.y -= steps * 22;
      edit(input, limit, steps);
    });
    function end(event) {
      if (gesture?.id === event.pointerId) gesture = null;
    }
    wheel.addEventListener('pointerup', end);
    wheel.addEventListener('pointercancel', end);
    wheel.addEventListener('pointerleave', event => {
      if (!wheel.hasPointerCapture(event.pointerId)) end(event);
    });
  }

  function stop() {
    clearInterval(tick);
    running = false;
  }

  function updateCountdown() {
    const time = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    if (time === remaining) return;
    remaining = time;
    if (remaining === 0) {
      stop();
      paused = false;
      status.textContent = words()[10];
    }
    render();
  }

  start.addEventListener('click', () => {
    if (running) {
      updateCountdown();
      stop();
      paused = remaining > 0;
    } else if (remaining > 0) {
      status.textContent = '';
      deadline = Date.now() + remaining * 1000;
      running = true;
      tick = setInterval(updateCountdown, 150);
    }
    render();
  });
  reset.addEventListener('click', () => {
    stop();
    paused = false;
    remaining = duration || 300;
    status.textContent = '';
    render();
  });
  bindWheel(minutes, 100);
  bindWheel(seconds, 60);

  audio.volume = Number(volume.value);
  const fmt = time => `${Math.floor(time / 60)}:${pad(Math.floor(time % 60))}`;
  function renderPlayback() {
    const total = audio.duration;
    const available = Number.isFinite(total) && total > 0;
    seek.disabled = !available;
    if (!available) return;
    const progress = Math.max(0, Math.min(1, audio.currentTime / total));
    clock.textContent = `${fmt(audio.currentTime)} / ${fmt(total)}`;
    seek.value = Math.round(progress * 1000);
    seek.setAttribute('aria-valuetext', clock.textContent);
    meter.style.width = `${progress * 100}%`;
  }
  ['loadedmetadata', 'durationchange', 'timeupdate', 'seeked'].forEach(event => audio.addEventListener(event, renderPlayback));
  seek.addEventListener('input', () => {
    if (Number.isFinite(audio.duration)) audio.currentTime = Number(seek.value) / 1000 * audio.duration;
    renderPlayback();
  });
  stopMusic.addEventListener('click', () => {
    audio.pause();
    if (audio.readyState) audio.currentTime = 0;
    renderPlayback();
  });
  loop.addEventListener('click', () => {
    audio.loop = !audio.loop;
    loop.setAttribute('aria-pressed', String(audio.loop));
  });
  volume.addEventListener('input', () => { audio.volume = Number(volume.value); });
  audio.addEventListener('play', render);
  audio.addEventListener('pause', render);
  play.addEventListener('click', async () => {
    error.hidden = true;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    try {
      await audio.play();
    } catch (failure) {
      if (failure.name === 'AbortError') return;
      error.textContent = words()[11];
      error.hidden = false;
    }
  });
  function setMusicPanel(open) {
    musicPanel.hidden = !open;
    musicToggle.setAttribute('aria-expanded', String(open));
    if (open) {
      audio.preload = 'metadata';
      renderPlayback();
    }
  }
  musicToggle.addEventListener('click', () => setMusicPanel(musicPanel.hidden));
  close.addEventListener('click', () => {
    setMusicPanel(false);
    musicToggle.focus();
  });
  document.addEventListener('pointerdown', event => {
    if (!page.hidden && !musicPanel.hidden && !event.target.closest('.meditation-music')) setMusicPanel(false);
  });
  $('#home-logo').addEventListener('click', event => {
    event.preventDefault();
    if (!page.hidden) {
      page.hidden = true;
      audio.pause();
      if (running) {
        updateCountdown();
        stop();
        paused = remaining > 0;
      }
      showHome();
      render();
      previousFocus?.focus();
      return;
    }
    previousFocus = document.activeElement;
    $('#home').hidden = true;
    $('#editor').hidden = true;
    selected = -1;
    page.hidden = false;
    render();
    minutes.focus({ preventScroll: true });
  });
  document.addEventListener('keydown', event => {
    if (page.hidden || event.key !== 'Escape' || musicPanel.hidden) return;
    musicToggle.click();
    musicToggle.focus();
  });
  $$('[data-lang]').forEach(button => button.addEventListener('click', render));
  render();
})();
