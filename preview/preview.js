/** @file 체험판의 레벨 기준과 퀘스트별 임시 보상을 설정합니다. */
const growthRules = {
  startLevel: 1,
  xpPerLevel: 100,
  maxReward: 9999,
  defaultReward: { xp: 20, stat: '自己管理', gain: 1 },
  samples: {
    collision: { xp: 60, stat: 'プログラミング', gain: 3 },
    video: { xp: 40, stat: 'デザイン', gain: 2 },
  },
};
const previewMode = true;
async function loadDashboard() {
  const subjects = [
    ['ゲーム数学','プログラミング演習','作品制作'],
    ['ゲーム企画','キャラクターデザイン','サウンド制作'],
    ['ゲーム制作','チーム演習','ゲーム研究'],
    ['プログラミング演習','ゲームデザイン','ポートフォリオ制作'],
    ['ゲーム企画','チーム制作','作品発表']
  ];
  const week = subjects.map(names => names.flatMap((name,i) => {
    const entry = {name,period:i+1, time:['09:00～10:30','10:45～12:15','13:15～14:45'][i],room:'第'+(i+1)+'実習室'};
    if (i !== 1) return [entry];
    return [{...entry,track:'体験コースA'},{...entry,track:'体験コースB',name:'デザイン演習',room:'アトリエ'}];
  }));
  return {demo:true, level:growthRules.startLevel, week, stats:[['プログラミング',80],['デザイン',65],['企画力',55],['協調性',90],['自己管理',70]]};
}
async function plannerRequest(change) { return previewRecords(change); }
;/** @file 여러 화면에서 공통으로 사용하는 HTML 요소 생성과 버튼 처리입니다. */
/** id로 화면 요소를 찾습니다. */
function el(id) {
  return document.getElementById(id);
}
/** 문자열을 HTML로 해석하지 않고 요소 안에 넣습니다. */
function make(tag, text = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
/** 선택된 버튼을 표시하고 목록이 바뀐 뒤에도 키보드 초점을 유지합니다. */
function buttons(parent, labels, active, choose) {
  parent.replaceChildren(
    ...labels.map((label, i) => {
      const button = make('button', label);
      button.setAttribute('aria-pressed', i === active);
      button.onclick = () => {
        choose(i);
        parent.children[i].focus({ preventScroll: true });
      };
      return button;
    }),
  );
}

;/** @file 프로필 안에서 능력치 표시만 전환합니다. */
/** 능력치를 레이더 차트와 수치로 표시합니다. */
function radar(stats) {
  const chart = el('stats');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '-54 -54 108 100');
  svg.setAttribute('aria-hidden', 'true');
  /** 항목 번호와 반지름을 화면 좌표로 변환합니다. */
  function point(i, radius) {
    const angle = (i * 2 * Math.PI) / stats.length;
    return [radius * Math.sin(angle), -radius * Math.cos(angle)];
  }
  /** 반지름이 있으면 눈금을, 없으면 실제 점수를 연결합니다. */
  function polygon(radius, fill, stroke) {
    const shape = document.createElementNS(svg.namespaceURI, 'polygon');
    shape.setAttribute('points', stats.map(([, value], i) => point(i, radius ?? value / 2)).join(' '));
    shape.setAttribute('stroke', stroke);
    shape.setAttribute('fill', fill);
    svg.append(shape);
  }
  for (let i = 5; i > 0; i--) polygon(i * 10, i === 5 ? '#ecfaf3' : 'none', '#90bdb0');
  polygon(null, '#50ceb588', '#15755c');
  chart.append(svg);
  stats.forEach(([name, value], i) => {
    const label = make('span', name + ' ');
    label.append(make('b', value));
    chart.append(label);
  });
}

/** 막대와 레이더 차트의 표시를 전환합니다. */
function bindChart() {
  const button = el('flip');
  button.onclick = () => {
    const showRadar = el('stats').hidden;
    el('stats').hidden = !showRadar;
    el('bars').hidden = showRadar;
    button.setAttribute('aria-pressed', showRadar);
    button.title = showRadar ? '棒グラフに戻す' : 'レーダーチャートに切り替える';
  };
}

;/** @file 상단 학생 정보와 능력치 막대, 데모 애니메이션 설정입니다. */
/** 주소의 motion 옵션을 우선하고 데모는 기본 재생합니다. */
function motionEnabled(demo) {
  const motion = new URLSearchParams(location.search).get('motion');
  return (
    motion === 'on' ||
    (motion !== 'off' && (demo || !matchMedia('(prefers-reduced-motion: reduce)').matches))
  );
}
/** 학생 정보와 막대를 만들고 차트 전환을 연결합니다. */
function renderProfile(data, profile) {
  if (previewMode && new URLSearchParams(location.search).get('design') === 'retro') {
    document.documentElement.classList.add('retro');
    el('avatar').replaceChildren();
    el('avatar').setAttribute('aria-description', '赤い帽子をかぶったアバターと、おもちゃが並ぶ部屋');
    el('portrait').replaceChildren();
  }
  el('level').textContent = 'Lv. ' + data.level;
  el('student').textContent = profile.name;
  el('classLabel').textContent = profile.classNumber;
  el('course').textContent = [profile.department, profile.specialization].filter(Boolean).join('\n');
  if (data.demo) document.title += '（プレビュー版）';
  const animate = motionEnabled(data.demo);
  document.documentElement.classList.toggle('animated', animate);
  renderStats(data.stats, animate);
  bindChart();
  bindRoom();
}

/** 능력치가 바뀌면 기존 애니메이션을 중단하고 막대와 차트를 함께 갱신합니다. */
function renderStats(stats, animate = false) {
  el('bars').replaceChildren();
  el('stats').replaceChildren();
  const bars = stats.map(([name, value], i) => {
    const label = make('label', name);
    const bar = make('progress', '');
    bar.max = 100;
    bar.value = 0;
    bar.style.setProperty('--fill', ['#609eff', '#fa86ab', '#ffc546', '#51d5ad', '#ae8cf7'][i]);
    const count = make('b', 0);
    label.append(count, bar);
    el('bars').append(label);
    return { bar, count, value };
  });
  const started = performance.now();
  /** 1.3초 동안 점점 느리게 막대와 숫자를 올립니다. */
  function fillStats(now) {
    if (!bars[0]?.bar.isConnected) return;
    const t = animate ? Math.min(1, Math.max(0, (now - started) / 1300)) : 1;
    const fraction = 1 - (1 - t) ** 3;
    for (const { bar, count, value } of bars) {
      bar.value = value * fraction;
      count.textContent = Math.round(bar.value);
    }
    if (t < 1) requestAnimationFrame(fillStats);
  }
  fillStats(started);
  radar(stats);
}

/** 포인터는 연속 두 번, 키보드와 보조 기술은 한 번으로 전환합니다. */
function bindRoom() {
  const avatar = el('avatar');
  const close = el('closeRoom');
  let lastTap = -Infinity;
  /** 미니룸의 확대 상태와 키보드 초점을 맞춥니다. */
  function expand(open) {
    lastTap = -Infinity;
    el('front').classList.toggle('expanded', open);
    el('profile').inert = open;
    el('classLabel').hidden = open;
    close.hidden = !open;
    avatar.setAttribute('aria-expanded', open);
    avatar.setAttribute('aria-label', open ? 'ミニルームを閉じる' : 'ミニルームを拡大する');
    (open ? close : avatar).focus({ preventScroll: true });
  }
  avatar.onclick = event => {
    const now = performance.now();
    if (event.detail === 0 || now - lastTap < 400) expand(close.hidden);
    else lastTap = now;
  };
  close.onclick = () => expand(false);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !close.hidden) expand(false);
  });
}

;/** @file 요일과 과정에 따라 수업을 걸러 시간표를 표시합니다. */
/** 월요일을 0으로 계산하고 주말에는 월요일을 보여 줍니다. */
function initialDay() {
  let day = (new Date().getDay() + 6) % 7;
  if (day > 4) day = 0;
  return day;
}
/** 같은 교시에 여러 과목이 있으면 전각 ／ 순서대로 교실을 연결합니다. */
function lessonRow(lesson) {
  const item = createRow(lesson.period - 1);
  const { name: label, room: detail } = lesson;
  const period = make('strong', lesson.period + '限');
  period.append(make('small', lesson.time));
  const title = make('div', '');
  // 교실이 빠져도 다른 수업의 교실을 대신 표시하지 않습니다.
  const rooms = (detail ?? '').split('／');
  const names = label.split('／');
  names.forEach((name, i) => {
    const line = make('b', name);
    const room = names.length === 1 ? detail : rooms[i];
    if (room) line.append(make('span', room));
    title.append(line);
  });
  item.classList.add('lesson');
  item.append(period, title);
  return item;
}
/** 마지막으로 고른 요일을 기억하는 시간표 표시 함수를 반환합니다. */
function createSchedule(week) {
  let day = initialDay();
  const list = el('list');
  /** 선택 과정에 해당하는 수업만 표시하고 빈 요일에는 안내를 출력합니다. */
  function schedule(i = day) {
    day = i;
    buttons(el('days'), ['月', '火', '水', '木', '金'], day, schedule);
    list.replaceChildren();
    week[day].forEach((lesson) => {
      if (lesson.track && lesson.track !== el('track').value) return;
      list.append(lessonRow(lesson));
    });
    if (!list.childElementCount) list.textContent = 'この日は授業がありません。';
  }
  el('track').onchange = () => schedule();
  return schedule;
}

;const previewRecords = (() => {
  let nextId = 1;
  let items;
  return change => {
    if (!items) {
      const day = plannerDate();
      items = [
        { id: nextId++, kind: 'task', title: 'ジャンプの当たり判定を直す', day, at: '13:00', done: false, reward: growthRules.samples.collision },
        { id: nextId++, kind: 'task', title: '発表用の動画を撮る', day, at: '14:00', done: false, reward: growthRules.samples.video },
        { id: nextId++, kind: 'event', title: '作品発表会（第2実習室）', day, at: '15:00', done: false },
      ];
    }
    if (change) {
      const { action, id, kind, title, day, at, done } = change;
      const target = items.find(item => item.id === id);
      // 사라진 기록을 성공으로 표시하지 않도록 계정 모드와 같은 오류를 전달합니다.
      if (action !== 'add' && !target) {
        throw Error('記録が見つかりません。再読み込みしてください。');
      }
      const fields = { title, day, at };
      if ((target?.kind ?? kind) === 'task' && (action === 'add' || action === 'edit')) {
        fields.reward = change.reward ?? target?.reward ?? growthRules.defaultReward;
      }
      if (action === 'add') items.push({ id: nextId++, kind, ...fields, done: false });
      if (action === 'edit') Object.assign(target, fields);
      if (action === 'check') target.done = done;
      if (action === 'delete') items = items.filter(item => item.id !== id);
    }
    return [...items].sort((a, b) => Number(a.done) - Number(b.done) ||
      (a.day || '9999-99-99').localeCompare(b.day || '9999-99-99') ||
      (a.at || '24:00').localeCompare(b.at || '24:00') || a.id - b.id);
  };
})();

;/** @file 완료된 체험판 퀘스트로 레벨과 능력치를 계산하고 변화를 표시합니다. */
/** 완료 기록에서 매번 다시 계산해 취소, 편집, 삭제 시 보상이 중복되지 않게 합니다. */
function calculateGrowth(entries, data) {
  let total = 0;
  const values = new Map(data.stats);
  for (const { kind, done, reward } of entries) {
    if (kind !== 'task' || !done || !reward) continue;
    total += reward.xp;
    values.set(reward.stat, Math.min(100, values.get(reward.stat) + reward.gain));
  }
  const level = data.level + Math.floor(total / growthRules.xpPerLevel);
  return { level, total, stats: [...values] };
}

/** 홈과 퀘스트에서 경험치를 표시하고 실제 증감량을 일본어로 안내합니다. */
function displayGrowth(current, previous) {
  const { level, total, stats } = current;
  const goal = growthRules.xpPerLevel;
  const xp = total % goal;
  const label = 'Lv. ' + level;
  for (const id of ['level', 'miniLevel']) el(id).textContent = label;
  el('growthLevel').textContent = 'Lv. ' + (level + 1) + ' まであと ' + (goal - xp) + ' XP';
  el('xpBar').max = goal;
  el('xpBar').value = xp;
  el('xpLabel').textContent = xp + ' / ' + goal + ' XP';
  if (!previous) return '';
  const changes = [];
  const signed = n => (n > 0 ? '+' : '') + n;
  if (total !== previous.total) changes.push(signed(total - previous.total) + ' XP');
  stats.forEach(([name, value], i) => {
    const delta = value - previous.stats[i][1];
    if (delta) changes.push(name + ' ' + signed(delta));
  });
  if (changes.length) renderStats(stats);
  if (level > previous.level) changes.unshift('★ レベルアップ！ ' + label);
  if (level < previous.level) changes.unshift(label + ' に戻りました');
  return changes.join('　');
}

;/** 기기의 현지 날짜를 연월일 순으로 반환합니다. */
function plannerDate() {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')].join('-');
}

/** 오늘 여부와 연도에 따라 날짜와 시간을 표시합니다. */
function entryDate(item) {
  if (!item.day) return '締切なし';
  const [year, month, day] = item.day.split('-');
  const prefix = year === plannerDate().slice(0, 4) ? '' : year + '年';
  const label = item.day === plannerDate() ? '今日' : prefix + Number(month) + '月' + Number(day) + '日';
  return label + (item.at ? ' ' + item.at : '');
}

/** 새 항목과 기존 항목 편집을 같은 창에서 처리한다. */
function bindEditor(save, stats) {
  const dialog = el('editor');
  const form = el('entryForm');
  const kind = el('kind');
  const title = el('entryTitle');
  const day = el('entryDay');
  const at = el('entryTime');
  const xp = el('rewardXP');
  const stat = el('rewardStat');
  const gain = el('rewardGain');
  xp.max = growthRules.maxReward;
  for (const [name] of stats) stat.add(new Option(name, name));
  let editing = null;
  let saving = false;

  /** 종류와 시간에 따라 날짜의 필수 여부를 바꿉니다. */
  function updateFields() {
    const event = kind.value === 'event';
    el('rewards').hidden = !previewMode || event;
    for (const field of [xp, stat, gain]) field.disabled = !previewMode || event;
    day.required = event || !!at.value;
    el('dayLabel').textContent = (event ? '日付' : '締切日') + (day.required ? '（必須）' : '（任意）');
    title.placeholder = event ? '例：作品発表会' : '例：ジャンプの判定を直す';
  }
  kind.onchange = updateFields;
  at.oninput = updateFields;
  title.oninput = () => title.setCustomValidity('');
  el('cancelEntry').onclick = () => dialog.close();
  dialog.oncancel = event => { if (saving) event.preventDefault(); };

  /** 저장 중 중복 제출을 막고 실패하면 편집 창에 알립니다. */
  async function submit(change) {
    if (saving) return;
    saving = true;
    el('editError').textContent = '';
    for (const field of form.elements) field.disabled = true;
    try {
      await save(change);
      dialog.close();
    } catch (error) {
      el('editError').textContent = error instanceof TypeError
        ? '接続を確認して、もう一度お試しください。' : error.message;
    } finally {
      saving = false;
      for (const field of form.elements) field.disabled = false;
      kind.disabled = !!editing;
      updateFields();
    }
  }
  form.onsubmit = event => {
    event.preventDefault();
    if (!title.value.trim()) {
      title.setCustomValidity('タイトルを入力してください。');
      title.reportValidity();
      return;
    }
    submit({
      action: editing ? 'edit' : 'add', id: editing?.id, kind: kind.value,
      title: title.value.trim(), day: day.value, at: at.value,
      ...(previewMode && kind.value === 'task' && {
        reward: { xp: xp.valueAsNumber, stat: stat.value, gain: gain.valueAsNumber },
      }),
    });
  };
  el('deleteEntry').onclick = () => {
    if (editing && confirm('この記録を削除しますか？')) submit({ action: 'delete', id: editing.id });
  };
  return (defaultKind, item = null) => {
    editing = item;
    form.reset();
    kind.value = item?.kind ?? defaultKind;
    kind.disabled = !!item;
    title.setCustomValidity('');
    title.value = item?.title ?? '';
    day.value = item?.day ?? (kind.value === 'event' ? plannerDate() : '');
    at.value = item?.at ?? '';
    const reward = item?.reward ?? growthRules.defaultReward;
    xp.value = reward.xp;
    stat.value = reward.stat;
    gain.value = reward.gain;
    el('editError').textContent = '';
    el('editTitle').textContent = item ? '記録を編集' : '新しく追加';
    el('saveEntry').textContent = item ? '保存する' : '追加する';
    el('deleteEntry').hidden = !item;
    updateFields();
    dialog.showModal();
    title.focus();
  };
}

;/** @file 하단 탭과 공통 목록 행, 홈과 개인 기록을 관리합니다. */
/** 교시나 과목 번호에 맞춰 왼쪽 색 띠가 있는 행을 만듭니다. */
function createRow(id) {
  const item = make('div', '');
  item.className = 'row';
  item.style.setProperty('--color', ['#61b6a6', '#ff9f8c', '#a397ec'][id % 3]);
  return item;
}
/** 홈에서는 요약만, 정보 탭에서는 원형 캐릭터와 목록을 표시한다. */
function setupTabs(data) {
  const labels = ['ホーム', '時間割', 'クエスト', '予定', 'お知らせ'];
  const list = el('list');
  const nav = document.querySelector('nav');
  const schedule = createSchedule(data.week);
  let active = 0;
  let entries = null;
  let busy = false;
  let growth = null;

  /** 저장 결과에 맞춰 안내 문구와 오류 색을 함께 갱신합니다. */
  function showFeedback(message, failed = false) {
    const feedback = el('feedback');
    feedback.classList.toggle('error', failed);
    feedback.classList.remove('levelUp');
    feedback.textContent = message;
  }

  /** 홈 요약 또는 편집 가능한 기록 행을 만듭니다. */
  function row(item, editable) {
    const task = item.kind === 'task';
    const line = createRow(task ? (item.done ? 2 : 0) : 1);
    line.classList.add('entry');
    if (item.done) line.classList.add('cleared');
    if (task && editable) {
      const box = make('input');
      box.type = 'checkbox';
      box.checked = !!item.done;
      box.setAttribute('aria-label', item.title + 'の完了');
      box.onchange = async () => {
        const next = box.checked;
        box.checked = !!item.done;
        if (busy) return;
        try {
          await save({ action: 'check', id: item.id, done: next });
          if (active === 2) el('check-' + item.id)?.focus({ preventScroll: true });
        } catch {
          showFeedback('更新できませんでした。ページを再読み込みしてください。', true);
        }
      };
      box.id = 'check-' + item.id;
      line.append(box);
    }
    const body = make(editable ? 'button' : 'div');
    const late = task && !item.done && item.day && item.day < plannerDate();
    const date = make('small', (item.done ? 'クリア済み · ' : late ? '期限切れ · ' : '') + entryDate(item));
    if (late) date.className = 'late';
    body.append(date, make('b', item.title));
    let rewardLabel = '';
    if (previewMode && task && item.reward) {
      const { xp, stat, gain } = item.reward;
      rewardLabel = xp + ' XP　' + stat + ' +' + gain;
      const bonus = make('small', rewardLabel);
      bonus.className = 'reward';
      body.append(bonus);
    }
    if (editable) {
      body.setAttribute('aria-label', item.title + 'を編集　' + date.textContent +
        (rewardLabel ? '　' + rewardLabel : ''));
      body.onclick = () => { if (!busy) edit(item.kind, item); };
    }
    line.append(body);
    return line;
  }

  /** 관련 탭으로 가는 버튼과 최대 두 건의 기록을 표시합니다. */
  function summary(label, target, items, empty) {
    const heading = make('h3');
    const link = make('button', label + '　›');
    link.onclick = () => { tab(target); nav.children[target].focus(); };
    heading.append(link);
    list.append(heading);
    if (!items.length) list.append(make('p', empty));
    for (const item of items.slice(0, 2)) list.append(row(item, false));
  }

  /** 선택한 탭의 제목과 목록을 다시 그립니다. */
  function render() {
    list.replaceChildren();
    el('panelTitle').textContent = active === 0 ? '今日のまとめ' : labels[active];
    if (active === 1) return schedule();
    if (active === 4) {
      if (previewMode) {
        const notice = make('details');
        notice.open = true;
        notice.append(make('summary', '【サンプル】作品発表会のお知らせ'),
          make('p', '本日15時から第2実習室で作品発表会を行います。発表用のデータを持参してください。'));
        list.append(notice);
        return;
      }
      list.append(make('p', '担任からのお知らせはまだありません。'));
      return;
    }
    if (!entries) {
      if (el('loadError').hidden) list.textContent = '読み込み中…';
      return;
    }
    const tasks = entries.filter(item => item.kind === 'task');
    const events = entries.filter(item => item.kind === 'event');
    const open = tasks.filter(item => !item.done);
    const today = plannerDate();
    const upcoming = events.filter(item => item.day >= today);
    if (active === 0) {
      summary('クエスト　残り' + open.length + '件', 2, open, '未完了のクエストはありません。');
      summary('今日からの予定', 3, upcoming, 'これからの予定はありません。');
      return;
    }
    const quest = active === 2;
    const current = quest ? open : upcoming;
    const past = quest ? tasks.filter(item => item.done) : events.filter(item => item.day < today).reverse();
    if (!current.length) list.append(make('p', quest
      ? '鉛筆ボタンから次のクエストを登録しましょう。'
      : '鉛筆ボタンから予定を登録できます。'));
    for (const item of current) list.append(row(item, true));
    if (past.length) {
      list.append(make('h3', (quest ? 'クリア済み' : '過去の予定') + '　' + past.length + '件'));
      for (const item of past) list.append(row(item, true));
    }
  }

  /** 탭에 맞춰 초상, 추가 버튼과 시간표 선택 영역을 전환합니다. */
  function tab(index) {
    active = index;
    el('addEntry').hidden = index === 1 || index === 4;
    if (index && !el('closeRoom').hidden) el('closeRoom').click();
    el('homeCard').hidden = index !== 0;
    el('compact').hidden = index === 0;
    el('today').textContent = new Intl.DateTimeFormat('ja-JP', {
      month: 'numeric', day: 'numeric', weekday: 'short',
    }).format(new Date());
    el('miniLevel').textContent = el('level').textContent;
    showFeedback('');
    buttons(nav, labels, active, tab);
    el('days').replaceChildren();
    el('term').hidden = active !== 1;
    el('growth').hidden = !previewMode || (active !== 0 && active !== 2);
    render();
  }

  /** 기록을 변경하고 목록과 저장 결과를 갱신합니다. */
  async function save(change) {
    if (busy) throw Error('更新が終わるまでお待ちください。');
    busy = true;
    el('addEntry').disabled = true;
    try {
      entries = await plannerRequest(change);
      render();
      const type = change.kind === 'event' ? '予定' : 'クエスト';
      const message = change.action === 'add' ? type + 'を追加しました。'
        : change.action === 'delete' ? '削除しました。'
        : change.action === 'check' && change.done ? 'クエストクリア！' : '更新しました。';
      const previous = growth;
      if (previewMode) growth = calculateGrowth(entries, data);
      const bonus = growth ? displayGrowth(growth, previous) : '';
      showFeedback(bonus ? message + '\n' + bonus : message);
      if (previous && growth.level > previous.level) el('feedback').classList.add('levelUp');
    } finally {
      busy = false;
      el('addEntry').disabled = false;
    }
  }
  const edit = bindEditor(save, data.stats);
  el('addEntry').onclick = () => edit(active === 3 ? 'event' : 'task');
  el('portrait').onclick = () => { tab(0); nav.children[0].focus(); };
  /** 기록을 처음 불러오거나 실패한 조회를 재시도합니다. */
  async function load() {
    el('loadError').hidden = true;
    try {
      entries = await plannerRequest();
      if (previewMode) {
        growth = calculateGrowth(entries, data);
        displayGrowth(growth);
      }
      el('addEntry').disabled = false;
    } catch {
      el('loadError').hidden = false;
    }
    render();
  }
  el('retry').onclick = load;
  tab(0);
  load();
}

;/** @file 상점 준비 중 대화상자의 열기와 바깥 클릭을 처리합니다. */
/** 상점 버튼 위치에서 창을 확대합니다. 동작 줄이기 설정에서는 즉시 엽니다. */
function setupShop() {
  const shop = el('shop');
  el('openShop').onclick = () => {
    const icon = el('openShop').getBoundingClientRect();
    shop.showModal();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = shop.getBoundingClientRect();
    const dx = icon.left + icon.width / 2 - box.left - box.width / 2;
    const dy = icon.top + icon.height / 2 - box.top - box.height / 2;
    shop.animate(
      [
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.12)', opacity: 0.4 },
        { transform: 'scale(1)', opacity: 1 },
      ],
      { duration: 320, easing: 'cubic-bezier(.22,.85,.32,1.1)' },
    );
  };
  shop.onclick = (e) => {
    if (e.target !== shop) return;
    const r = shop.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      shop.close();
  };
}

;/** @file 모든 스크립트가 준비된 뒤 실행하는 앱 시작점입니다. */
/** 상점을 연결하고 데이터를 읽어 프로필과 하단 탭을 초기화합니다. */
async function start() {
  setupShop();
  const data = await loadDashboard();
  const profile = {
      name: 'プレイヤー', classNumber: 'DEMO01', track: '体験コースA',
      department: 'ゲームプログラミング学科', specialization: 'ゲーム制作コース',
    };
  el('track').value = profile.track;
  renderProfile(data, profile);
  setupTabs(data);
}
window.addEventListener('pageshow', event => {
  if (event.persisted) location.reload();
});
start().catch(() => {
  el('list').textContent = '読み込みに失敗しました。ページを再読み込みしてください。';
});

