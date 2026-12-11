
    /* =====================================================
       LIFE.EXE JavaScript
       1. 本地資料：六種 BUG 與對應的行動補丁
       2. 手機導覽：展開、收合、Escape、aria-expanded
       3. 趣味診斷：讀取表單、模擬進度、產生結果
       4. BUG 圖鑑：分類與搜尋
       5. 每日任務 / 已安裝補丁：localStorage，僅保存在本機
       6. 無障礙 / 錯誤處理：狀態提示、鍵盤操作
       ===================================================== */
    'use strict';

    // 第一部分：網站使用的原創趣味文案與分類資料。
    const bugs = [
      {
        id: 'procrastination', code: 'ERR_001', icon: '⏰', name: '拖延症發作', group: 'daily', groupName: '日常運作',
        teaser: '待辦清單很長，開始鍵卻好像被藏起來了。',
        patch: 'START_SMALL_v1.0', summary: '你的行動按鈕需要一個溫柔的重新啟動，而不是新的自責視窗。',
        steps: ['挑一件最小的事情，先做 5 分鐘。', '把任務縮成下一個具體動作，例如「開啟檔案」。', '做完第一步，給自己一個小小的完成記號。']
      },
      {
        id: 'indecision', code: 'ERR_002', icon: '🍱', name: '選擇困難', group: 'daily', groupName: '日常運作',
        teaser: '到底要 A 還是 B？連早餐都像選人生方向。',
        patch: 'DECIDE_IN_TWO_v1.1', summary: '你的選項分頁開太多了。不是每個小決定，都需要召開董事會。',
        steps: ['把候選選項縮成最多兩個。', '為這件小事設定 60 秒的選擇時間。', '如果兩個都可以，就選較方便的那個。']
      },
      {
        id: 'monday', code: 'ERR_003', icon: '🔋', name: '週一沒電', group: 'energy', groupName: '能量不足',
        teaser: '鬧鐘響了，靈魂卻還在週末的床上。',
        patch: 'SOFT_REBOOT_v2.0', summary: '目前電量適合使用省電模式，先不要要求自己開到最高效能。',
        steps: ['先安排一件容易完成的小事。', '給今天的重要任務排一個優先順序。', '把休息時間也排進行程，避免超載。']
      },
      {
        id: 'nightowl', code: 'ERR_004', icon: '🌙', name: '夜貓迴圈', group: 'energy', groupName: '能量不足',
        teaser: '凌晨思路超清晰，早晨卻一直顯示載入中。',
        patch: 'SLEEP_MODE_v1.5', summary: '你的睡眠時鐘正在跑自己的時區。試著為夜晚設下溫柔的結束訊號。',
        steps: ['設定一個固定的睡前準備提醒。', '睡前把明天要做的第一件事簡單寫下。', '今晚先比平常早一點放下螢幕。']
      },
      {
        id: 'social', code: 'ERR_005', icon: '🪫', name: '社交電量低', group: 'energy', groupName: '能量不足',
        teaser: '不是不喜歡大家，只是我的電池要充一下。',
        patch: 'RECHARGE_BOUNDARY_v1.2', summary: '社交電量不是比賽，暫時安靜不等於不合群。',
        steps: ['為自己保留一段安靜的時間。', '用簡單一句話告知他人你需要休息。', '挑一個舒服的方式聯繫重要的人。']
      },
      {
        id: 'overthinking', code: 'ERR_006', icon: '🧠', name: '腦內分頁爆炸', group: 'mind', groupName: '腦內運算',
        teaser: '同時想十件事，結果一件都沒有按下儲存。',
        patch: 'CLOSE_TABS_v3.0', summary: '腦袋太吵時，不妨把分頁移到紙上，讓自己只處理眼前這一頁。',
        steps: ['把腦中所有待辦快速寫在紙上。', '圈出現在能做的一件事。', '其餘事情先放進「稍後再看」清單。']
      }
    ];

    // 使用者主觀選擇的「當機程度」會對應到不同的修復策略與三步行動。
    // 6 種 BUG × 5 個程度 = 30 組建議；僅提供趣味自我整理，並非身心健康評估。
    const severityPlans = {
      procrastination: {
        1: { label: '輕量開工', intro: '只是稍微延遲，就從最簡單的按鍵開始。', steps: ['打開今天想處理的檔案或筆記。', '設定 2 分鐘，只完成一個小段落。', '替這次開始留下勾選記號，不必一次做完。'] },
        2: { label: '拆小啟動', intro: '把起步阻力縮小，讓行動自然接上。', steps: ['選一件最容易完成的待辦事項。', '把它拆成一個 5 分鐘能做的動作。', '完成後決定要繼續 5 分鐘，或先休息一下。'] },
        3: { label: '五分鐘補丁', intro: '今天需要具體的起點，而不是更長的待辦清單。', steps: ['從待辦清單圈出今天最重要的一件事。', '把第一步寫成具體動詞，例如「開啟簡報」。', '專心做 5 分鐘，結束後記下目前進度。'] },
        4: { label: '減載救援', intro: '當待辦擠成一團，先減少負擔再開始。', steps: ['把今天的任務分成「必要」與「可延後」。', '只挑一項必要任務，先做 2 分鐘的開頭。', '若時間真的不足，提早告知相關的人並協調順序。'] },
        5: { label: '省電重啟', intro: '先照顧眼前的負荷，不必逼自己立刻恢復滿格。', steps: ['暫停 1 分鐘，喝點水並確認眼前最急迫的事。', '只做一個 30 秒能完成的起手式，例如開啟檔案。', '若進度已經失控，向可信任的人請求協助或討論延後。'] }
      },
      indecision: {
        1: { label: '快速選擇', intro: '這個小決定可以交給直覺，不用開會。', steps: ['確認這是不是可以輕鬆更改的小決定。', '設定 30 秒，選出第一個可接受的答案。', '選好就先往前，不再反覆比較。'] },
        2: { label: '單一標準', intro: '少一個比較維度，選擇就容易一點。', steps: ['寫下這次選擇最重要的一個條件。', '比較選項誰最符合這個條件。', '給自己 1 分鐘做決定，然後執行。'] },
        3: { label: '二選一模式', intro: '今天的選擇視窗太多，先關掉幾個。', steps: ['把候選選項縮成最多兩個。', '列出兩者各自最明顯的一項優點。', '如果都可接受，就選較容易執行的那一個。'] },
        4: { label: '降低比較量', intro: '資訊過載時，先釐清哪些事情真的不能忽略。', steps: ['先確認這個決定能不能之後調整。', '只保留兩個必要條件，暫停新增資料。', '若是重要決定，先安排一個明確的討論或決定時間。'] },
        5: { label: '暫停決策', intro: '先讓選擇減壓，重要的事不需要在混亂中硬做。', steps: ['把「現在非決定不可」與「可以明天再說」分開。', '先處理一個簡單且可逆的小決定。', '對重要或難以逆轉的選擇，找可信任的人一起釐清。'] }
      },
      monday: {
        1: { label: '溫和開機', intro: '電量還在，先做暖機就好。', steps: ['起身活動一下，讓自己離開待機狀態。', '確認今天第一件簡單的任務。', '完成後安排下一個小目標。'] },
        2: { label: '低耗能啟動', intro: '先用省電模式進入今天的節奏。', steps: ['喝水、整理桌面，給自己一個開始訊號。', '先花 10 分鐘處理容易完成的事情。', '把比較耗神的任務排到精神較好的時段。'] },
        3: { label: '節奏修復', intro: '今天不必衝刺，穩穩完成重點更重要。', steps: ['只列出今天最重要的兩件事。', '用一段 15 分鐘的專注時間處理第一件。', '完成一段工作後，安排短暫休息再繼續。'] },
        4: { label: '工作減載', intro: '電量明顯不足，讓行程留出緩衝。', steps: ['刪減今天非必要的安排。', '把最重要的任務拆成兩段簡短工作時間。', '需要協作時，提早說明進度與可完成的範圍。'] },
        5: { label: '優先充電', intro: '現在先顧好基本需求，別要求自己滿載運轉。', steps: ['確認飲水、飲食與休息是否被忽略。', '只保留今天真正不能延後的一項事情。', '若狀態持續影響日常，向可信任的人尋求支持。'] }
      },
      nightowl: {
        1: { label: '夜晚提醒', intro: '睡前流程只需小小調整。', steps: ['替今晚設定一個上床準備提醒。', '睡前 10 分鐘先收好明天要用的東西。', '到時間就把一個不必要的螢幕分頁關掉。'] },
        2: { label: '柔和收尾', intro: '讓大腦知道今天已經接近尾聲。', steps: ['設定睡前 15 分鐘的收尾時段。', '把隔天第一件待辦簡短寫下來。', '在提醒響起時，先離開滑不完的內容。'] },
        3: { label: '睡眠模式', intro: '先建立固定的收工訊號，不用強求一步到位。', steps: ['選一個今晚做得到的停止滑手機時間。', '準備簡單的放鬆活動，取代最後一輪追劇。', '明早醒來記下這次調整是否容易做到。'] },
        4: { label: '熄燈緩衝', intro: '夜晚可能已經過載，先減少干擾。', steps: ['先暫停一件可以明天完成的深夜任務。', '降低通知與螢幕干擾，開始安靜的收尾流程。', '明天的行程預留喘息，不用用熬夜補償熬夜。'] },
        5: { label: '休息優先', intro: '先把休息放回重要位置，別責備自己。', steps: ['停止非緊急的深夜工作與滑動。', '把明早最必要的事情留下，其餘先記錄後擱置。', '如果這種情況長期影響白天生活，可考慮尋求專業建議。'] }
      },
      social: {
        1: { label: '小幅充電', intro: '只是短暫安靜，留一點自己的空間就好。', steps: ['給自己 5 分鐘不回訊息的小空檔。', '選一個舒服的方式回應重要的人。', '做完後留意自己是不是比較放鬆。'] },
        2: { label: '保留空檔', intro: '適度留白，社交才不會變成消耗賽。', steps: ['在今天的行程中預留一段獨處時間。', '用簡單的句子說明你需要稍微休息。', '之後挑一則想回的訊息慢慢回覆。'] },
        3: { label: '界線設定', intro: '社交電量需要管理，不是靠硬撐。', steps: ['辨認今天最消耗能量的一種互動。', '為聚會或聊天先設定自己舒服的時間長度。', '結束後安排不用表現、能安心放鬆的活動。'] },
        4: { label: '低刺激模式', intro: '先降低互動密度，保護自己的節奏。', steps: ['把非必要的社交邀約改期或縮短。', '直接說「我需要休息，晚點再回覆」即可。', '找一個安靜的地方恢復能量，不必勉強解釋。'] },
        5: { label: '安心充電', intro: '先不要勉強自己熱鬧起來，讓支持保持可及。', steps: ['暫停可以延後的社交活動。', '只回覆必要訊息，其他留待有精神時處理。', '若需要幫忙，可以主動聯絡一位讓你感到安心的人。'] }
      },
      overthinking: {
        1: { label: '關閉一頁', intro: '腦中開太多分頁時，先收一個就好。', steps: ['寫下現在最常冒出的那個念頭。', '確認它是否需要今天處理。', '若不需要，先把它移到「稍後再看」。'] },
        2: { label: '想法分類', intro: '先整理分頁標籤，別急著全部解決。', steps: ['花 2 分鐘列出目前想到的事情。', '標出「現在可做」與「暫時無法控制」。', '只選一件可做的事開始。'] },
        3: { label: '分頁清理', intro: '讓紙張幫你暫存想法，把注意力還給當下。', steps: ['把腦中的待辦快速寫成清單。', '圈出今天可以推進的一個具體步驟。', '用 10 分鐘做這一步，其他想法先不打開。'] },
        4: { label: '停止多工', intro: '現在最重要的不是想更多，而是少開幾個視窗。', steps: ['把新冒出的想法集中寫到一張紙上。', '選出一項可控制且最急迫的事情。', '為它安排短時間處理；不急的先放到明天。'] },
        5: { label: '思緒降載', intro: '先降低腦內噪音，允許自己暫停。', steps: ['停下手邊多工，慢慢注意周圍看得見的事物。', '把眼前最迫切的需求寫成一句話。', '只做一個安全的小行動；如果仍感到難以負荷，找可信任的人聊聊。'] }
      }
    };
    function getSeverityPlan(bug, severity) {
      const level = Math.max(1, Math.min(5, Number(severity) || 3));
      return severityPlans[bug.id][level];
    }

    const STORAGE_PATCHES = 'lifeexe-installed-v1';
    const STORAGE_TASKS = 'lifeexe-tasks-v1';
    const STORAGE_REWARDS = 'lifeexe-rewards-v1';
    const $ = (selector, parent = document) => parent.querySelector(selector);
    const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

    // localStorage 在某些瀏覽器隱私模式下可能無法寫入，因此以 try/catch 安全處理。
    function loadJSON(key, fallback) {
      try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
      catch (error) { return fallback; }
    }
    function saveJSON(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); return true; }
      catch (error) { return false; }
    }
    function getLocalDateKey() {
      const d = new Date();
      return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
    }
    let installed = loadJSON(STORAGE_PATCHES, []);
    if (!Array.isArray(installed)) installed = [];
    installed = installed.filter(id => bugs.some(bug => bug.id === id));
    let currentDiagnosis = null;
    let selectedFilter = 'all';
    let scanning = false;
    let toastTimeout;

    function showToast(message) {
      const box = $('#toast');
      box.textContent = message;
      box.classList.add('show');
      clearTimeout(toastTimeout);
      toastTimeout = setTimeout(() => box.classList.remove('show'), 3200);
    }
    function updateInstalledCount() { $('#installedCount').textContent = String(installed.length).padStart(2, '0'); }

    // 第二部分：行動版導覽列。
    const menuButton = $('#menuToggle');
    const mainNav = $('#mainNav');
    function setMenu(open) {
      mainNav.classList.toggle('open', open);
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? '關閉導覽選單' : '開啟導覽選單');
      menuButton.textContent = open ? '×' : '☰';
    }
    menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
    $$('#mainNav a').forEach(link => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', event => { if (event.key === 'Escape') setMenu(false); });
    window.matchMedia('(min-width: 741px)').addEventListener('change', event => { if (event.matches) setMenu(false); });

    // 第三部分：顯示當機程度的量尺，meter 與 output 使用正確的 HTML5 語意。
    const severityInput = $('#severity');
    const severityWords = ['', '幾乎正常', '輕微延遲', '有點卡', '需要整理', '系統冒煙'];
    function updateSeverity() {
      const value = Number(severityInput.value);
      $('#severityOutput').textContent = `${value} / 5｜${severityWords[value]}`;
      $('#severityMeter').value = value;
      $('#severityMeter').textContent = `${value} / 5`;
    }
    severityInput.addEventListener('input', updateSeverity);

    // 第四部分：診斷中心：模擬進度只表示「趣味掃描動畫」，不是真實身心狀態評估。
    const diagnosisForm = $('#diagnosisForm');
    function setConsole(lines, progressValue = null) {
      const terminal = $('#consoleBody');
      terminal.replaceChildren();
      const heading = document.createElement('p');
      heading.className = 'prompt';
      heading.textContent = 'user@life:~$ ./diagnose --demo';
      terminal.appendChild(heading);
      lines.forEach(text => {
        const p = document.createElement('p');
        p.textContent = `> ${text}`;
        terminal.appendChild(p);
      });
      if (progressValue !== null) {
        const progress = document.createElement('progress');
        progress.setAttribute('aria-label', '趣味診斷模擬進度');
        progress.max = 100;
        progress.value = progressValue;
        progress.textContent = `${progressValue}%`;
        terminal.appendChild(progress);
        const number = document.createElement('p');
        number.textContent = `掃描進度：${progressValue}%`;
        terminal.appendChild(number);
      }
    }
    function hideResult() {
      $('#resultCard').hidden = true;
      $('#resultCard').classList.remove('show');
      $('#copyManual').hidden = true;
      currentDiagnosis = null;
    }
    function renderResult(bug, severity) {
      const plan = getSeverityPlan(bug, severity);
      currentDiagnosis = { bug, severity, plan };
      $('#resultCode').textContent = `${bug.code} / LEVEL ${severity}`;
      $('#resultLevel').textContent = `LEVEL ${severity}｜${severityWords[severity]}`;
      $('#resultTitle').textContent = `${bug.icon} 偵測完成：${bug.name}`;
      $('#resultDescription').textContent = `${bug.summary}　${plan.intro}`;
      $('#patchName').textContent = `推薦補丁：${bug.patch}｜${plan.label}`;
      const list = $('#patchSteps');
      list.replaceChildren();
      plan.steps.forEach(step => { const li = document.createElement('li'); li.textContent = step; list.appendChild(li); });
      $('#installButton').disabled = installed.includes(bug.id);
      $('#installButton').textContent = installed.includes(bug.id) ? '✓ 這種補丁已收錄' : '✓ 我已完成這份小補丁';
      $('#resultCard').hidden = false;
      $('#resultCard').classList.add('show');
      $('#resultCard').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      $('#resultCard').focus({ preventScroll: true });
    }
    diagnosisForm.addEventListener('submit', event => {
      event.preventDefault();
      if (scanning) return;
      const chosen = $('input[name="bug"]:checked', diagnosisForm);
      const bug = chosen && bugs.find(item => item.id === chosen.value);
      if (!bug) { showToast('請先選擇一個 BUG 類型。'); return; }
      const severity = Number(severityInput.value);
      scanning = true;
      hideResult();
      $('#scanButton').disabled = true;
      $('#scanButton').textContent = '掃描中…';
      $('#resetButton').disabled = true;
      let index = 0;
      const phases = [
        { progress: 16, message: '確認生活小故障中…' },
        { progress: 43, message: '正在比對常見狀況…' },
        { progress: 76, message: '產生溫柔的修復建議…' },
        { progress: 100, message: '趣味診斷完成，補丁已準備好！' }
      ];
      setConsole([`偵測項目：${bug.name}`, '請稍候，系統正在進行趣味模擬…'], 0);
      const timer = setInterval(() => {
        const phase = phases[index];
        setConsole([`偵測項目：${bug.name}`, phase.message], phase.progress);
        index++;
        if (index === phases.length) {
          clearInterval(timer);
          scanning = false;
          $('#scanButton').disabled = false;
          $('#scanButton').textContent = '重新啟動趣味診斷 ↗';
          $('#resetButton').disabled = false;
          renderResult(bug, severity);
        }
      }, 340);
    });
    diagnosisForm.addEventListener('reset', () => {
      if (scanning) return;
      setTimeout(updateSeverity, 0);
      hideResult();
      setConsole(['已重設選擇。', '等待下一個生活 BUG。']);
    });
    $('#installButton').addEventListener('click', () => {
      if (!currentDiagnosis) return;
      const id = currentDiagnosis.bug.id;
      if (!installed.includes(id)) installed.push(id);
      const ok = saveJSON(STORAGE_PATCHES, installed);
      updateInstalledCount();
      $('#installButton').disabled = true;
      $('#installButton').textContent = '✓ 這種補丁已收錄';
      const newBadges = refreshRewards();
      const badgeNote = newBadges.includes('allbugs') ? '，解鎖「除錯大師」徽章！🏅' : '';
      showToast(ok ? `補丁已收錄${badgeNote || '！每一個小行動都值得紀錄 ✨'}` : '補丁已完成！目前瀏覽器無法儲存紀錄。');
    });
    function createCopyText({ bug, severity, plan }) {
      return `LIFE.EXE｜人生 BUG 修復卡\n${bug.code}｜${bug.name}｜當機程度 ${severity}/5（${severityWords[severity]}）\n${bug.summary} ${plan.intro}\n推薦補丁：${bug.patch}｜${plan.label}\n${plan.steps.map((step, index) => `${index + 1}. ${step}`).join('\n')}\n— 人生 BUG 修復站（趣味互動，非專業診斷）`;
    }
    function fallbackCopy(text) {
      const previousFocus = document.activeElement;
      const selection = window.getSelection();
      const savedRanges = [];
      if (selection) for (let i = 0; i < selection.rangeCount; i++) savedRanges.push(selection.getRangeAt(i).cloneRange());
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      document.body.appendChild(area);
      let copied = false;
      try { area.focus(); area.select(); copied = document.execCommand('copy'); }
      catch (error) { copied = false; }
      finally {
        area.remove();
        if (selection) { selection.removeAllRanges(); savedRanges.forEach(range => selection.addRange(range)); }
        if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus({ preventScroll: true });
      }
      return copied;
    }
    $('#copyButton').addEventListener('click', async () => {
      if (!currentDiagnosis) return;
      const text = createCopyText(currentDiagnosis);
      let copied = false;
      if (navigator.clipboard && window.isSecureContext) {
        try { await navigator.clipboard.writeText(text); copied = true; }
        catch (error) { /* 權限被拒絕時，改試備援。 */ }
      }
      if (!copied) copied = fallbackCopy(text);
      if (copied) {
        $('#copyManual').hidden = true;
        showToast('修復卡已複製！內容包含這次程度專屬的三步建議 ✨');
      } else {
        $('#copyManualText').value = text;
        $('#copyManual').hidden = false;
        $('#copyManualText').focus();
        $('#copyManualText').select();
        showToast('無法自動複製，已為你選取可手動複製的文字。');
      }
    });
    $('#closeCopyManual').addEventListener('click', () => { $('#copyManual').hidden = true; $('#copyButton').focus(); });

    // 第五部分：BUG 圖鑑產生器與分類搜尋（所有資料來自原創本地常數）。
    function renderLibrary() {
      const query = $('#bugSearch').value.trim().toLocaleLowerCase();
      const matches = bugs.filter(bug => (selectedFilter === 'all' || bug.group === selectedFilter) &&
        `${bug.name} ${bug.teaser} ${bug.code} ${bug.groupName}`.toLocaleLowerCase().includes(query));
      const grid = $('#bugGrid');
      grid.replaceChildren();
      matches.forEach(bug => {
        const card = document.createElement('article');
        card.className = 'bug-card';
        const meta = document.createElement('div');
        meta.className = 'card-meta';
        const code = document.createElement('span'); code.className = 'tiny-label'; code.textContent = bug.code;
        const category = document.createElement('span'); category.className = 'pill'; category.textContent = bug.groupName;
        meta.append(code, category);
        const icon = document.createElement('div'); icon.className = 'card-icon'; icon.setAttribute('aria-hidden', 'true'); icon.textContent = bug.icon;
        const title = document.createElement('h3'); title.textContent = bug.name;
        const desc = document.createElement('p'); desc.textContent = bug.teaser;
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'btn small arrow'; button.textContent = '診斷這個 BUG';
        button.setAttribute('aria-label', `選擇${bug.name}並前往診斷中心`);
        button.addEventListener('click', () => {
          const radio = $(`input[name="bug"][value="${bug.id}"]`);
          radio.checked = true;
          hideResult();
          document.getElementById('diagnose').scrollIntoView({ behavior: 'smooth' });
          showToast(`已選擇「${bug.name}」，請設定當機程度後啟動診斷！`);
        });
        card.append(meta, icon, title, desc, button);
        grid.appendChild(card);
      });
      $('#emptyState').classList.toggle('visible', matches.length === 0);
    }
    $$('.filter-btn').forEach(button => button.addEventListener('click', () => {
      selectedFilter = button.dataset.filter;
      $$('.filter-btn').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      renderLibrary();
    }));
    $('#bugSearch').addEventListener('input', renderLibrary);

    // 第六部分：每日任務 + 正向增強 / 酬賞。XP 從每天已完成的項目計算，避免反覆勾選刷分。
    // 同一天完成 3 項可取得一張固定保存的隨機鼓勵卡；成就徽章達成後永久保留，直到清除本機紀錄。
    const giftMessages = [
      '今天不需要成為完美版本。願意開始，就是值得收藏的更新。',
      '恭喜完成今天的微小修復！每一步，都在讓生活變得更柔軟。',
      '你沒有落後，只是在用自己的速度，把生活慢慢整理好。',
      '三項補丁已完成！記得也為願意休息的自己按個讚。',
      '別小看今天的 1%。它已經是你親手完成的進步。',
      '系統通知：今日努力已成功存檔。明天也可以重新開始。',
      '你不必一直保持滿電，也值得被溫柔地對待。',
      '生活偶爾卡住沒關係，今天的你已經勇敢按下開始鍵。'
    ];
    const achievementNames = { first: '修復新手', daily: '今日修復達人', allbugs: '除錯大師' };
    function blankRewards() { return { days: {}, badges: [], gifts: {} }; }
    function readRewards() {
      const raw = loadJSON(STORAGE_REWARDS, {});
      const data = blankRewards();
      if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
        if (raw.days && typeof raw.days === 'object' && !Array.isArray(raw.days)) {
          Object.entries(raw.days).forEach(([day, checks]) => {
            if (/^\d{4}-\d{2}-\d{2}$/.test(day) && Array.isArray(checks)) {
              data.days[day] = [0, 1, 2].map(i => checks[i] === true);
            }
          });
        }
        if (Array.isArray(raw.badges)) data.badges = raw.badges.filter(id => Object.hasOwn(achievementNames, id));
        if (raw.gifts && typeof raw.gifts === 'object' && !Array.isArray(raw.gifts)) {
          Object.entries(raw.gifts).forEach(([day, index]) => {
            if (/^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isInteger(index) && index >= 0 && index < giftMessages.length) data.gifts[day] = index;
          });
        }
      }
      // 相容舊版已完成的當日任務：讀取原本 lifeexe-tasks-v1，首次升級不會丟失進度。
      const legacy = loadJSON(STORAGE_TASKS, null);
      const today = getLocalDateKey();
      if (!Object.hasOwn(data.days, today) && legacy && legacy.date === today && Array.isArray(legacy.checks)) {
        data.days[today] = [0, 1, 2].map(i => legacy.checks[i] === true);
      }
      return data;
    }
    let rewardState = readRewards();
    let activeTaskDate = getLocalDateKey();
    let earnedAllTasksBefore = false;
    const taskInputs = () => $$('.task input');
    const dayChecks = (day = getLocalDateKey()) => rewardState.days[day] || [false, false, false];
    const currentXP = () => Object.values(rewardState.days).reduce((sum, checks) => sum + checks.filter(Boolean).length * 10, 0);
    function recognizeAchievements() {
      const newBadges = [];
      const hasAny = Object.values(rewardState.days).some(checks => checks.some(Boolean));
      const hasFullDay = Object.values(rewardState.days).some(checks => checks.every(Boolean));
      [['first', hasAny], ['daily', hasFullDay], ['allbugs', installed.length === bugs.length]].forEach(([id, met]) => {
        if (met && !rewardState.badges.includes(id)) { rewardState.badges.push(id); newBadges.push(id); }
      });
      return newBadges;
    }
    function refreshRewards() {
      const newBadges = recognizeAchievements();
      if (newBadges.length) saveJSON(STORAGE_REWARDS, rewardState);
      const xp = currentXP();
      $('#totalXp').textContent = String(xp);
      // 里程碑：30、90、210 XP；達上限後保持完成狀態，不虛構下一關。
      const targets = [30, 90, 210];
      const next = targets.find(value => xp < value);
      const meter = $('#xpMeter');
      meter.max = next || 210;
      meter.value = next ? xp : 210;
      meter.textContent = next ? `${xp} / ${next} XP` : '全部能量里程碑達成';
      $('#xpHint').textContent = next ? `每項 +10 XP；距離下一個修復能量里程碑還差 ${next - xp} XP。` : '全部修復能量里程碑已完成！持續用自己的速度前進。';
      $$('.reward-badge').forEach(el => {
        const unlocked = rewardState.badges.includes(el.dataset.badge);
        el.classList.toggle('unlocked', unlocked);
        el.setAttribute('aria-label', `${achievementNames[el.dataset.badge]}，${unlocked ? '已解鎖' : '尚未解鎖'}`);
      });
      const today = getLocalDateKey();
      const count = dayChecks(today).filter(Boolean).length;
      const index = rewardState.gifts[today];
      const unlocked = Number.isInteger(index) && index >= 0 && index < giftMessages.length;
      $('#giftStatus').textContent = unlocked ? `今日已成功解鎖鼓勵卡（目前任務 ${count} / 3），重新整理後也會保留。` : `完成當日 3 項小任務，就能解鎖一張鼓勵卡（目前 ${count} / 3）。`;
      $('#giftTicket').hidden = !unlocked;
      $('#giftQuote').textContent = unlocked ? giftMessages[index] : '';
      $('#copyGiftButton').disabled = !unlocked;
      $('#copyGiftButton').textContent = unlocked ? '複製今日鼓勵卡 ↗' : '🔒 完成任務後解鎖禮物';
      if (!unlocked) $('#giftManual').hidden = true;
      return newBadges;
    }
    function showXPFeedback(delta) {
      const badge = $('#xpFeedback');
      badge.textContent = delta > 0 ? `+${delta * 10} XP ✦` : '';
      badge.classList.remove('pulse');
      if (delta > 0) { void badge.offsetWidth; badge.classList.add('pulse'); }
    }
    function paintTasks(persist = true) {
      const values = taskInputs().map(input => input.checked);
      const completed = values.filter(Boolean).length;
      $('#taskProgress').value = completed;
      $('#taskProgress').textContent = `${completed} / 3`;
      $('#taskPercent').textContent = `${completed} / 3 已完成`;
      $('#taskMessage').textContent = completed === 3 ? '今日更新完成！你已經做得很好了 🎉' : completed === 0 ? '每完成一件小事，都值得一個讚。' : '更新正在進行中，繼續慢慢來就好。';
      if (!persist) { refreshRewards(); return; }
      const today = getLocalDateKey();
      const beforeCount = dayChecks(today).filter(Boolean).length;
      rewardState.days[today] = values;
      const delta = completed - beforeCount;
      if (completed === 3 && !Object.hasOwn(rewardState.gifts, today)) {
        rewardState.gifts[today] = Math.floor(Math.random() * giftMessages.length);
      }
      const savedTasks = saveJSON(STORAGE_TASKS, { date: today, checks: values });
      const savedRewards = saveJSON(STORAGE_REWARDS, rewardState);
      const newBadges = refreshRewards();
      showXPFeedback(delta);
      if (completed === 3 && beforeCount < 3) {
        showToast('🎁 今日修復禮物已解鎖！你的三項微任務全部完成！');
      } else if (newBadges.length) {
        showToast(`🏅 解鎖「${newBadges.map(id => achievementNames[id]).join('、')}」成就！`);
      } else if (delta > 0) {
        showToast(`+${delta * 10} XP！小小的進步，也值得被看見 ✨`);
      } else if (delta < 0) {
        showToast('勾選已更新，照自己的步調來就好。');
      }
      if (!savedTasks || !savedRewards) $('#taskMessage').textContent += '（目前瀏覽器無法保存完整紀錄）';
    }
    function syncTaskDate() {
      const today = getLocalDateKey();
      if (today === activeTaskDate) return false;
      activeTaskDate = today;
      taskInputs().forEach((input, i) => { input.checked = dayChecks(today)[i] === true; });
      $('#todayDate').textContent = new Intl.DateTimeFormat('zh-TW', { month: '2-digit', day: '2-digit' }).format(new Date());
      $('#xpFeedback').textContent = '';
      paintTasks(false);
      return true;
    }
    function updateTasks(persist = true) {
      if (syncTaskDate()) return; // 跨日時先更新清單，避免把昨天的點選誤算到今天。
      paintTasks(persist);
    }
    function initializeTasks() {
      const checks = dayChecks();
      taskInputs().forEach((input, index) => {
        input.checked = checks[index] === true;
        input.addEventListener('change', () => updateTasks(true));
      });
      $('#todayDate').textContent = new Intl.DateTimeFormat('zh-TW', { month: '2-digit', day: '2-digit' }).format(new Date());
      refreshRewards();
      paintTasks(false);
      // 原本當日清單可能已勾選；保留，不額外補送彈出提示。
      saveJSON(STORAGE_REWARDS, rewardState);
    }
    $('#copyGiftButton').addEventListener('click', async () => {
      syncTaskDate();
      const index = rewardState.gifts[getLocalDateKey()];
      if (!Number.isInteger(index) || !giftMessages[index]) return;
      const message = `🎁 LIFE.EXE｜今日修復禮物\n${giftMessages[index]}\n— 人生 BUG 修復站`;
      $('#giftManual').hidden = true;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(message);
        } else {
          const temp = document.createElement('textarea');
          temp.value = message;
          temp.style.position = 'fixed'; temp.style.opacity = '0';
          document.body.appendChild(temp); temp.select();
          let copied = false;
          try { copied = document.execCommand('copy'); } finally { temp.remove(); }
          if (!copied) throw new Error('clipboard unavailable');
        }
        showToast('今日鼓勵卡已複製，可以留給自己或分享給朋友！');
      } catch (error) {
        $('#giftManualText').value = message;
        $('#giftManual').hidden = false;
        $('#giftManualText').focus(); $('#giftManualText').select();
        showToast('瀏覽器未允許複製，已展開可手動複製的文字。');
      }
    });
    // 切回分頁或日期變更時，重新確認今日任務，避免舊清單跨日沿用。
    document.addEventListener('visibilitychange', () => { if (!document.hidden) syncTaskDate(); });
    window.setInterval(syncTaskDate, 60000);
    // 資料清除需人工確認，避免誤觸清空所有進度。
    $('#clearData').addEventListener('click', () => {
      if (!window.confirm('確定清除這個瀏覽器中 LIFE.EXE 的補丁、每日任務、XP、徽章與禮物紀錄嗎？')) return;
      try { localStorage.removeItem(STORAGE_PATCHES); localStorage.removeItem(STORAGE_TASKS); localStorage.removeItem(STORAGE_REWARDS); }
      catch (error) { /* 瀏覽器可能禁止本機儲存；畫面仍會重設。 */ }
      installed = [];
      rewardState = blankRewards();
      activeTaskDate = getLocalDateKey();
      updateInstalledCount();
      $$('.task input').forEach(input => { input.checked = false; });
      $('#xpFeedback').textContent = '';
      $('#giftManual').hidden = true;
      updateTasks(false);
      // 若使用者已取得診斷結果，只重設按鈕，不要突然捲回診斷區。
      if (currentDiagnosis) {
        $('#installButton').disabled = false;
        $('#installButton').textContent = '✓ 我已完成這份小補丁';
      }
      showToast('LIFE.EXE 本機紀錄已重設，歡迎重新開機！');
    });

    // 啟動網站：不需要後端、外部 API 或網路連線。
    updateSeverity();
    updateInstalledCount();
    renderLibrary();
    initializeTasks();
  