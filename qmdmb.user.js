// ==UserScript==
// @name         B站直播间亲密度面板
// @name:en      Bilibili Live Fan Medal Panel
// @namespace    https://github.com/bingwaa/qmdmb
// @version      2.1.0
// @author       bingwaa
// @description     在B站直播间顶栏嵌入按钮，展示该粉丝牌亲密度、任务、榜单、红包
// @description:en  Enhancing the experience of watching Bilibili live streaming
// @description:zh-CN  在B站直播间顶栏嵌入按钮，展示该粉丝牌亲密度、任务、榜单、红包
// @license      MIT
// @copyright    2026, bingwaa (https://github.com/bingwaa/qmdmb)
// @homepageURL  https://github.com/bingwaa/qmdmb
// @supportURL   https://github.com/bingwaa/qmdmb/issues
// @updateURL    https://raw.githubusercontent.com/bingwaa/qmdmb/main/qmdmb.user.js
// @downloadURL  https://raw.githubusercontent.com/bingwaa/qmdmb/main/qmdmb.user.js
// @match        https://live.bilibili.com/*
// @icon         https://www.bilibili.com/favicon.ico
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function () {
  'use strict';

  const BTN_ID = 'qmdmb-fanpanel-btn';
  const BACKDROP_ID = 'qmdmb-fanpanel-bg';
  const PANEL_ID = 'qmdmb-fanpanel';
  const LIVE_PANEL_ID = 'qmdmb-fanpanel-live';
  const STYLE_ID = 'qmdmb-fanpanel-style';
  const WATCH_ID = 'qmdmb-fanpanel-watch';
  const BAR_ID = 'qmdmb-fanpanel-bar';
  const BEAT_ID = 'qmdmb-fanpanel-beat';
  const RESYNC_TICKS = 30;
  const TOAST_ID = 'qmdmb-fanpanel-toast';
  const TOAST_STYLE_ID = 'qmdmb-fanpanel-toast-style';
  const ENTRY_SEL = '.follow-ctnr[data-curbutton="joinFansClub"], .follow-ctnr[data-curbutton="unJoinFansClub"]';
  const FOLLOW_SEL = '.follow-ctnr[data-curbutton="unFollow"]';
  const OFFLINE_SEL = '.status-tag';

  const API_ROOMINIT = 'https://api.live.bilibili.com/room/v1/Room/room_init';
  const API_ROOM = 'https://api.live.bilibili.com/xlive/web-room/v1/index/getInfoByRoom';
  const API_MYMEDS = 'https://api.live.bilibili.com/xlive/app-ucenter/v1/user/GetMyMedals';
  const API_MEDALWALL = 'https://api.live.bilibili.com/xlive/web-ucenter/user/MedalWall';
  const API_ROOMSTATUS = 'https://api.live.bilibili.com/room/v1/Room/get_status_info_by_uids';
  const API_ONLINERANK = 'https://api.live.bilibili.com/xlive/general-interface/v1/rank/getOnlineGoldRank';
  const API_ACTIVATED = 'https://api.live.bilibili.com/xlive/app-ucenter/v1/fansMedal/GetActivatedMedalInfo';
  const API_COINEXP = 'https://api.bilibili.com/x/web-interface/coin/today/exp';
  const API_RPDRAW = 'https://api.live.bilibili.com/xlive/lottery-interface/v1/popularityRedPocket/RedPocketDraw';
  const API_RPLOTTERY = 'https://api.live.bilibili.com/xlive/lottery-interface/v1/lottery/getLotteryInfoWeb';
  const API_RPWIN = 'https://api.live.bilibili.com/xlive/lottery-interface/v1/popularityRedPocket/RedPocketGetWinners';
  const API_RELATION = 'https://api.bilibili.com/x/relation';
  const API_GUARDACTIVE = 'https://api.live.bilibili.com/xlive/general-interface/v1/guard/GuardActive';
  const API_NAV = 'https://api.bilibili.com/x/web-interface/nav';
  const API_SHARECONF = 'https://api.live.bilibili.com/xlive/app-room/v1/index/shareConf';
  const API_LIKEREPORT = 'https://api.live.bilibili.com/xlive/app-ucenter/v1/like_info_v3/like/likeReportV3';
  const API_SENDMSG = 'https://api.live.bilibili.com/msg/send';
  const API_SEARCH = 'https://api.bilibili.com/x/web-interface/wbi/search/type';
  const API_SCLIST = 'https://api.live.bilibili.com/av/v1/SuperChat/getMessageList';
  const API_RANKONLINE = 'https://api.live.bilibili.com/xlive/general-interface/v1/rank/queryContributionRank';
  const API_ONLINERANK2 = 'https://api.live.bilibili.com/xlive/general-interface/v1/rank/getOnlineRank';
  const API_GUARDTAB = 'https://api.live.bilibili.com/xlive/app-room/v2/guardTab/topListNew';
  const API_FANSRANK = 'https://api.live.bilibili.com/xlive/general-interface/v1/rank/getFansMembersRank';
  const API_WEARED = 'https://api.live.bilibili.com/live_user/v1/UserInfo/get_weared_medal';
  const API_MEDALWEAR = 'https://api.live.bilibili.com/xlive/web-room/v1/fansMedal/wear';
  const API_MEDALTAKEOFF = 'https://api.live.bilibili.com/xlive/web-room/v1/fansMedal/take_off';
  const COIN_EXP_PER_COIN = 10;
  const GOLD_PER_BATTERY = 100;
  const GOLD_PER_YUAN = 1000;
  const DAY_MS = 24 * 3600 * 1000;
  const WS_SUB_RE = /\/sub(\?|$)/;
  const LIGHT_GIFT = '粉丝团灯牌';
  const JOURNEY_GIFT = '亲密之旅';
  const SC_GIFT = '超级留言';
  const JOURNEY_EXTRA = 150;
  const GIFT_STORE = 'qmdmb-gifts-';
  const GIFT_REV = 'v2';
  const LIKE_STORE = 'qmdmb-like-v1';
  const LIVE_CHECK_STORE = 'qmdmb-live-check-v1';
  const CUSTOM_STORE = 'qmdmb-custom-v1';
  const ADD_ID = 'qmdmb-custom-add';
  const DANMU_ID = 'qmdmb-danmu-set';
  const LIKE_DAILY_LIMIT = 5000;
  const LIKE_GAP_MIN = 15000;
  const LIKE_GAP_MAX = 20000;
  const SHARE_GAP_MIN = 4000;
  const SHARE_GAP_MAX = 7000;
  const LIGHT_GAP_MIN = 15000;
  const LIGHT_GAP_MAX = 20000;
  const DANMU_GAP_MIN = 6000;
  const DANMU_GAP_MAX = 8000;
  const LIGHT_WAIT_MS = 3000;
  const LIGHT_DANMU = ['打卡', '签到'];
  const RISK_PAUSE_MS = 5 * 60 * 1000;
  const STATUS_RISK_MS = 30 * 1000;
  const FETCH_TIMEOUT_MS = 10000;
  const RISK_CODES = { '-352': 1, '-412': 1, '-403': 1 };
  const SETTINGS_STORE = 'qmdmb-settings-v2';
  const SHARE_STORE = 'qmdmb-share-v1';
  const MEDAL_BACKUP_STORE = 'qmdmb-medal-backup';
  const MEDAL_WEAR_STORE = 'qmdmb-medal-scriptwear';
  const GIFT_FOLD_STORE = 'qmdmb-gift-folded';
  const RP_STORE = 'qmdmb-rp-';
  const RP_SPM = '444.8.red_envelope.extract';
  const RP_POLL_MS = 5000;
  const RP_KEEP_MS = 10 * 60 * 1000;
  const RP_REL_MS = 60 * 1000;
  const RP_AUTO_MIN = 4000;
  const RP_AUTO_MAX = 8000;
  const RP_AUTO_GAP_MIN = 5000;
  const RP_AUTO_GAP_MAX = 10000;
  const RP_RETRY_GAP_MIN = 4000;
  const RP_RETRY_GAP_MAX = 7000;
  const RP_RETRY_TIMES = 3;
  const RP_RETRY_CODE = 1009106;
  const RPWIN_ID = 'qmdmb-fanpanel-rpwin';
  const RP_WIN_TRIES = 6;
  const RP_WIN_AUTO_TRIES = 6;
  const RP_WIN_MAX = 30;
  const MEDAL_PAGE_MAX = 100;

  const RADAR_ID = 'qmdmb-fanpanel-radar';
  const API_AREALIST = 'https://api.live.bilibili.com/room/v1/Area/getList';
  const API_AREAROOMS = 'https://api.live.bilibili.com/room/v1/Area/getRoomList';
  const API_AREAROOMS_ALT = 'https://api.live.bilibili.com/xlive/web-interface/v1/second/getList';
  const RADAR_STORE = 'qmdmb-radar';
  const RADAR_COLD = { 100: 45000, 200: 90000, 300: 120000, 400: 150000, 500: 180000 };
  const RADAR_NUMS = Object.keys(RADAR_COLD).map(Number);
  const RADAR_CONC = 2;
  const RADAR_PAGE_SIZE = 80;
  const RADAR_LIST_MS = 5 * 60 * 1000;
  const RADAR_COOL_MS = 60 * 1000;
  const RADAR_FAILS = 3;
  const RADAR_PAUSE_FAILS = 10;
  const RADAR_BUCKET_MS = 300;
  const RADAR_BUCKET_MAX = 4;
  const RADAR_RISK_CODES = [-352, -412];
  const RADAR_GROUPS = [
    { key: 'vr', name: 'VR', groups: ['VirtuaReal'] },
    { key: 'psp', name: 'PSP', groups: ['P-SP', 'PSP'] }
  ];
  const API_VUP_FAST = 'https://vup-json.vrp.moe/vup-slim.json';
  const API_VUP_ALT = 'https://vup-json.laplace.live/vup-slim.json';
  const API_VDB = 'https://vdb.vtbs.moe/json/list.json';
  const API_VUP = 'https://api.ukamnads.icu/api/v2/vup-list';
  const VUP_STORE = 'qmdmb-vup';
  const VUP_MS = 12 * 60 * 60 * 1000;
  const VUP_CHUNK = 100;
  const RADAR_GROUP_PATCH = { psp: [489146840] };
  const RADAR_AREAS_FALLBACK = [
    { id: 1, name: '娱乐' }, { id: 2, name: '网游' }, { id: 3, name: '手游' },
    { id: 4, name: '绘画' }, { id: 5, name: '电台' }, { id: 6, name: '单机游戏' },
    { id: 7, name: '生活' }, { id: 8, name: '影视' }, { id: 9, name: '虚拟主播' },
    { id: 10, name: '赛事' }, { id: 11, name: '知识' }
  ];

  const OP_HEARTBEAT = 2;
  const OP_AUTH = 7;
  const HEARTBEAT_MS = 30 * 1000;
  const BEAT_TIMEOUT_MS = 45 * 1000;
  const RETRY_MS = 3 * 1000;
  const RETRY_MAX_MS = 60 * 1000;

  const TASKS = {
    feedLight: { text: '投喂粉丝灯牌', reward: '+6亲密度' },
    watchLive: { text: '观看直播满15分钟', reward: '+1亲密度' },
    sendGift: { text: '投喂礼物', reward: '+1亲密度/电池' },
    sendDanmu: { text: '发弹幕', reward: '+1亲密度' },
    like: { text: '点赞30次', reward: '+1亲密度' }
  };
  const TASKS_FALLBACK = [
    '观看直播 5 分钟 / 时长（每日有限额）',
    '首条投喂粉丝团灯牌',
    '点赞 / 弹幕互动',
    '直播间外：给主播投币（每日上限）',
    '直播间外：给主播充电（1 B 币）'
  ];
  const GUARDS = {
    1: { name: '总督', color: '#e0523f' },
    2: { name: '提督', color: '#9660e5' },
    3: { name: '舰长', color: '#22a0f5' }
  };

  function guardLevel(name) {
    for (const k in GUARDS) {
      if (GUARDS[k].name === name) return Number(k) || 0;
    }
    return 0;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function fmt(n) {
    return Number(n).toLocaleString();
  }

  function initialState() {
    try { return window.__INITIAL_STATE__ || {}; } catch (e) { return {}; }
  }

  function getRoomId() {
    const m = /(\d+)/.exec(location.pathname);
    return m ? m[1] : '';
  }

  function dayStamp() {
    const d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  function cookie(name) {
    return (document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)')) || [])[1] || '';
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms | 0)));
  const rand = (min, max) => {
    const a = Math.min(min, max);
    const b = Math.max(min, max);
    return Math.floor(Math.random() * (b - a + 1)) + a;
  };

  const DEFAULT_SETTINGS = {
    version: 4,
    theme: 'dark',
    tab: 'home',
    backdrop: 50,
    panelAlpha: 100,
    giftFold: false,
    rpBackground: true,
    rpAuto: false,
    lightDanmu: LIGHT_DANMU.join('\n'),
    rankOnLimit: 50,
    rankGuardLimit: 50,
    autoMedal: { enable: false, restore: false, fallback: 0 }
  };
  let SETTINGS = settingsLoad();

  function settingsLoad() {
    const d = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(SETTINGS_STORE) || 'null'); } catch (e) {}
    if (raw && typeof raw === 'object') {
      ['version', 'theme', 'tab', 'backdrop', 'panelAlpha', 'giftFold', 'rpBackground',
        'rpAuto', 'lightDanmu', 'rankOnLimit', 'rankGuardLimit'].forEach((k) => {
        if (raw[k] !== undefined) d[k] = raw[k];
      });
      if (raw.autoMedal && typeof raw.autoMedal === 'object') {
        ['enable', 'restore', 'fallback'].forEach((k) => {
          if (raw.autoMedal[k] !== undefined) d.autoMedal[k] = raw.autoMedal[k];
        });
      }
    }
    if (Number(d.version) < 3) {
      d.rpAuto = false;
      d.version = 3;
    }
    if (Number(d.version) < 4) {
      d.autoMedal.enable = false;
      d.autoMedal.restore = false;
      d.version = 4;
    }
    if (d.theme !== 'light') d.theme = 'dark';
    if (['home', 'sc', 'rank', 'rp', 'live', 'custom', 'radar', 'settings'].indexOf(d.tab) < 0) d.tab = 'home';
    const bd = Number(d.backdrop);
    d.backdrop = Number.isFinite(bd) ? Math.max(0, Math.min(100, bd)) : 50;
    const pa = Number(d.panelAlpha);
    d.panelAlpha = Number.isFinite(pa) ? Math.max(0, Math.min(100, pa)) : 100;
    d.giftFold = !!d.giftFold;
    d.rpBackground = d.rpBackground !== false;
    d.rpAuto = !!d.rpAuto;
    if (typeof d.lightDanmu !== 'string') d.lightDanmu = LIGHT_DANMU.join('\n');
    const onL = Math.round(Number(d.rankOnLimit));
    d.rankOnLimit = onL >= 1 && onL <= 250 ? onL : 50;
    const gdL = Math.round(Number(d.rankGuardLimit));
    d.rankGuardLimit = gdL >= 1 && gdL <= 9999 ? gdL : 50;
    d.autoMedal.enable = !!d.autoMedal.enable;
    d.autoMedal.restore = !!d.autoMedal.restore;
    d.autoMedal.fallback = Number(d.autoMedal.fallback) || 0;
    return d;
  }

  function settingsSave() {
    try { localStorage.setItem(SETTINGS_STORE, JSON.stringify(SETTINGS)); } catch (e) {}
  }

  function lightDanmuList() {
    const raw = String(SETTINGS.lightDanmu == null ? '' : SETTINGS.lightDanmu);
    const out = [];
    raw.split(/[\n\r,，、;；]+/).forEach((s) => {
      const t = s.trim().slice(0, 20);
      if (t && out.indexOf(t) < 0) out.push(t);
    });
    return out.length ? out : LIGHT_DANMU.slice();
  }

  function applyTheme() {
    const root = document.documentElement;
    if (root) root.setAttribute('data-qmdmb-theme', SETTINGS.theme === 'light' ? 'light' : 'dark');
  }

  function applyBackdrop() {
    const root = document.documentElement;
    if (!root) return;
    const n = Number(SETTINGS.backdrop);
    const v = Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : 50;
    root.style.setProperty('--qm-backdrop', (v / 100).toFixed(2));
    const label = document.querySelector('#' + PANEL_ID + ' .set-val[data-set-val="backdrop"]');
    if (label) label.textContent = v + '%';
  }

  function applyPanelAlpha() {
    const root = document.documentElement;
    if (!root) return;
    const n = Number(SETTINGS.panelAlpha);
    const v = Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : 100;
    root.style.setProperty('--qm-panel-a', (v / 100).toFixed(2));
    const label = document.querySelector('#' + PANEL_ID + ' .set-val[data-set-val="panelAlpha"]');
    if (label) label.textContent = v + '%';
  }

  let shareRooms = shareLoad();

  function shareLoad() {
    try {
      const o = JSON.parse(localStorage.getItem(SHARE_STORE) || 'null');
      if (o && o.date === dayStamp() && o.rooms && typeof o.rooms === 'object') return o.rooms;
    } catch (e) {}
    return {};
  }

  function shareSave() {
    try { localStorage.setItem(SHARE_STORE, JSON.stringify({ date: dayStamp(), rooms: shareRooms })); } catch (e) {}
  }

  let shareDay = dayStamp();

  function shareEnsureDay() {
    const today = dayStamp();
    if (shareDay === today) return;
    shareDay = today;
    shareRooms = {};
    shareSave();
  }

  function shareSnap(medal, free) {
    const m = medal || {};
    return {
      hasToday: m.today_feed != null,
      today: Number(m.today_feed) || 0,
      intimacy: Number(m.intimacy) || 0,
      level: Number(m.level) || 0,
      free: Number(free) || 0
    };
  }

  async function shareConf(roomId) {
    const uid = myUid();
    const csrf = cookie('bili_jct');
    const q = [
      'room_id=' + encodeURIComponent(roomId),
      'scene=fans_medal_share',
      'platform=android',
      'mobi_app=android',
      'build=9210000',
      uid ? 'mid=' + encodeURIComponent(uid) : '',
      csrf ? 'csrf=' + encodeURIComponent(csrf) : ''
    ].filter(Boolean).join('&');
    return fetchJson(API_SHARECONF + '?' + q, true);
  }

  let shareQueue = [];
  let shareRunning = false;
  let shareActiveRoom = '';
  let shareNextAt = 0;
  let shareWaitTimer = null;
  let shareRiskUntil = 0;

  function medalRowByUid(uid) {
    const u = String(Number(uid) || 0);
    if (!u || u === '0') return null;
    return (liveRows || []).filter((r) => String(r.uid) === u)[0] ||
      customExtraRows.get(u) || null;
  }

  function shareLightOk(uid) {
    const row = medalRowByUid(uid);
    if (!row) return true;
    return Number(row.light) === 1;
  }

  function shareRoom(roomId, uid) {
    if (!document.getElementById(PANEL_ID)) return;
    const id = String(roomId || '');
    if (!id || id === '0') {
      toast('未识别到房间号', false);
      return;
    }
    shareEnsureDay();
    if (Date.now() < shareRiskUntil) {
      toast('分享风控冷却中，请稍后重试', false);
      return;
    }
    if (!shareLightOk(uid)) {
      toast('粉丝牌未点亮，分享无效', false);
      return;
    }
    const rec = shareRooms[id];
    if (rec && rec.tried) {
      toast('今日已分享', false);
      return;
    }
    const wasRunning = shareRunning;
    shareQueue.push({ roomId: id, uid: Number(uid) || 0 });
    if (wasRunning && (activeTab === 'live' || activeTab === 'custom') && document.getElementById(PANEL_ID)) renderTabBody();
    pumpShareQueue();
  }

  function pumpShareQueue() {
    if (shareRunning || !shareQueue.length) return;
    const now = Date.now();
    if (now < shareRiskUntil) {
      shareQueue = [];
      toast('分享风控冷却中，已停止队列', false);
      return;
    }
    const wait = shareNextAt - now;
    if (wait > 0) {
      if (!shareWaitTimer) {
        shareWaitTimer = setTimeout(() => {
          shareWaitTimer = null;
          pumpShareQueue();
        }, wait);
      }
      return;
    }
    shareRunning = true;
    const job = shareQueue.shift();
    shareActiveRoom = job.roomId;
    if ((activeTab === 'live' || activeTab === 'custom') && document.getElementById(PANEL_ID)) renderTabBody();
    runShare(job.roomId, job.uid).catch((e) => {
      toast('分享失败：' + (e.message || e), false);
    }).finally(() => {
      shareRunning = false;
      shareActiveRoom = '';
      if (shareQueue.length) {
        shareNextAt = Date.now() + rand(SHARE_GAP_MIN, SHARE_GAP_MAX);
        pumpShareQueue();
      } else {
        shareNextAt = 0;
        if ((activeTab === 'live' || activeTab === 'custom') && document.getElementById(PANEL_ID)) renderTabBody();
      }
    });
  }

  async function runShare(roomId, uid) {
    shareEnsureDay();
    const id = String(roomId || '');
    const rec = shareRooms[id];
    if (rec && rec.tried) return;
    const targetUid = Number(uid) || (rpRoom && String(rpRoom.roomId) === id ? rpRoom.uid : 0);
    const medal0 = targetUid ? await getMyMedal(targetUid, true) : null;
    if (!medal0) {
      toast('该直播间不在你的粉丝牌里，分享不产生亲密度', false);
      return;
    }
    if (!(medal0.is_lighted === 1 || medal0.is_lighted === true)) {
      toast('粉丝牌未点亮，分享无效', false);
      return;
    }
    const beforeTasks = await fetchTasks(targetUid, true);
    if (beforeTasks.ok && beforeTasks.free != null) {
      noteLiveSavings(targetUid, beforeTasks.free, beforeTasks.reach, Date.now());
    }
    if (beforeTasks.ok) noteLiveLike(targetUid, beforeTasks);
    const before = shareSnap(medal0, beforeTasks.ok ? beforeTasks.free : 0);
    let j = null;
    try {
      j = await shareConf(id);
    } catch (e) {
      toast('分享接口异常：' + (e.message || '网络错误'), false);
      return;
    }
    const code = Number(j && j.code);
    if (!j || code !== 0) {
      if (RISK_CODES[String(code)]) {
        shareQueue = [];
        shareRiskUntil = Date.now() + RISK_PAUSE_MS;
        toast('分享触发风控，已停止队列并暂停 5 分钟', false);
      } else {
        toast('分享失败 ' + (code || '') + ' ' + ((j && j.message) || ''), false);
      }
      return;
    }
    shareRooms[id] = { tried: true, at: Date.now(), gain: 0, how: '' };
    shareSave();
    let gain = 0;
    let how = '';
    let afterMedal = null;
    for (let i = 0; i < 2 && !gain; i++) {
      await new Promise((r) => setTimeout(r, i === 0 ? 2200 : 3000));
      afterMedal = await getMyMedal(targetUid, true);
      const after = shareSnap(afterMedal, 0);
      if (before.hasToday && after.hasToday && after.today > before.today) {
        gain = after.today - before.today;
        how = '今日亲密度';
      } else if (after.intimacy > before.intimacy) {
        gain = after.intimacy - before.intimacy;
        how = '总亲密度';
      } else if (after.intimacy < before.intimacy && after.level > before.level) {
        gain = 2;
        how = '等级提升';
      }
      if (!gain && beforeTasks.ok) {
        const t2 = await fetchTasks(targetUid, true);
        if (t2.ok) {
          if (t2.free != null) noteLiveSavings(targetUid, t2.free, t2.reach, Date.now());
          noteLiveLike(targetUid, t2);
          const d = (Number(t2.free) || 0) - before.free;
          if (d > 0) { gain = d; how = '储蓄亲密度'; }
          if (gain && rpRoom && String(rpRoom.roomId) === id && renderArgs) {
            renderArgs.store = { free: t2.free, reach: t2.reach };
            renderArgs.journey = t2.journey;
            renderArgs.guard = t2.guard;
          }
        }
      }
    }
    const r = shareRooms[id];
    r.gain = gain;
    r.how = how;
    shareSave();
    if (afterMedal) updateLiveRowMedal(targetUid, afterMedal);
    if (afterMedal && rpRoom && String(rpRoom.roomId) === id && renderArgs) {
      renderArgs.medal = afterMedal;
    }
    if (gain > 0) toast('分享完成，' + how + ' +' + gain, true);
    else {
      const savings = beforeTasks.ok && (Number(before.free) > 0 || beforeTasks.reach);
      toast(savings ? '分享已提交，收益可能已进入储蓄' : '分享已提交', true);
    }
  }

  let noCache = false;

  async function fetchJson(url, forceFresh) {
    const init = { credentials: 'include' };
    if (noCache || forceFresh) {
      init.cache = 'no-store';
      url += (url.indexOf('?') >= 0 ? '&' : '?') + '_t=' + Date.now();
    }
    const ctl = new AbortController();
    init.signal = ctl.signal;
    const timer = setTimeout(() => ctl.abort(), FETCH_TIMEOUT_MS);
    try {
      const r = await fetch(url, init);
      if (!r.ok) {
        const e = new Error('HTTP ' + r.status);
        e.status = r.status;
        throw e;
      }
      return await r.json();
    } finally {
      clearTimeout(timer);
    }
  }

  async function fetchJsonOmit(url) {
    const r = await fetch(url, { credentials: 'omit' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }

  const MD5_S = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21
  ];
  const MD5_K = new Uint32Array(64);
  for (let i = 0; i < 64; i++) MD5_K[i] = (Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0;
  const MD5_ENC = new TextEncoder();

  function md5Hex(input) {
    const bytes = MD5_ENC.encode(typeof input === 'string' ? input : String(input));
    const n = bytes.length;
    const blocks = ((n + 8) >>> 6) + 1;
    const words = new Uint32Array(blocks * 16);
    for (let i = 0; i < n; i++) words[i >>> 2] |= bytes[i] << ((i % 4) * 8);
    words[n >>> 2] |= 0x80 << ((n % 4) * 8);
    const bits = n * 8;
    words[blocks * 16 - 2] = bits >>> 0;
    words[blocks * 16 - 1] = Math.floor(bits / 4294967296) >>> 0;
    let a0 = 0x67452301;
    let b0 = 0xefcdab89;
    let c0 = 0x98badcfe;
    let d0 = 0x10325476;
    for (let blk = 0; blk < blocks; blk++) {
      const off = blk * 16;
      let A = a0;
      let B = b0;
      let C = c0;
      let D = d0;
      for (let i = 0; i < 64; i++) {
        let F;
        let g;
        if (i < 16) { F = (B & C) | (~B & D); g = i; }
        else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
        else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
        else { F = C ^ (B | ~D); g = (7 * i) % 16; }
        F = (F + A + MD5_K[i] + words[off + g]) >>> 0;
        A = D;
        D = C;
        C = B;
        const rot = MD5_S[i];
        B = (B + (((F << rot) | (F >>> (32 - rot))) >>> 0)) >>> 0;
      }
      a0 = (a0 + A) >>> 0;
      b0 = (b0 + B) >>> 0;
      c0 = (c0 + C) >>> 0;
      d0 = (d0 + D) >>> 0;
    }
    const out = new Uint8Array(16);
    const dv = new DataView(out.buffer);
    dv.setUint32(0, a0, true);
    dv.setUint32(4, b0, true);
    dv.setUint32(8, c0, true);
    dv.setUint32(12, d0, true);
    let hex = '';
    for (let i = 0; i < 16; i++) hex += (out[i] < 16 ? '0' : '') + out[i].toString(16);
    return hex;
  }

  const WBI_TABLE = [
    46, 47, 18, 2, 53, 8, 23, 32, 15, 50, 10, 31, 58, 3, 45, 35,
    27, 43, 5, 49, 33, 9, 42, 19, 29, 28, 14, 39, 12, 38, 41, 13,
    37, 48, 7, 16, 24, 55, 40, 61, 26, 17, 0, 1, 60, 51, 30, 4,
    22, 25, 54, 21, 56, 59, 6, 63, 57, 62, 11, 36, 20, 34, 44, 52
  ];
  let wbiMixin = '';
  let wbiAt = 0;

  async function wbiEnsure(force) {
    if (!force && wbiMixin && Date.now() - wbiAt < 50 * 60 * 1000) return wbiMixin;
    try {
      const j = await fetchJson(API_NAV, true);
      const d = (j && j.data) || {};
      const img = String((d.wbi_img && d.wbi_img.img_url) || '');
      const sub = String((d.wbi_img && d.wbi_img.sub_url) || '');
      const ik = img.split('/').pop().split('.')[0];
      const sk = sub.split('/').pop().split('.')[0];
      if (!ik || !sk) return '';
      const raw = ik + sk;
      wbiMixin = WBI_TABLE.map((i) => raw[i] || '').join('').slice(0, 32);
      wbiAt = Date.now();
      return wbiMixin;
    } catch (e) {
      return '';
    }
  }

  function wbiSign(params) {
    const all = Object.assign({}, params || {}, { wts: Math.floor(Date.now() / 1000) });
    const keys = Object.keys(all).sort();
    const parts = [];
    keys.forEach((k) => {
      const v = all[k];
      if (v === undefined || v === null) return;
      const sv = String(v).replace(/[!'()*]/g, '');
      parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(sv));
    });
    const query = parts.join('&');
    return wbiMixin ? query + '&w_rid=' + md5Hex(query + wbiMixin) : query;
  }

  async function fetchJsonPost(url) {
    const r = await fetch(url, { method: 'POST', credentials: 'include', cache: 'no-store' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }

  async function likeReport(roomId, anchorId, clickTime) {
    const uid = myUid();
    const csrf = cookie('bili_jct');
    if (!uid) throw new Error('未登录');
    if (!csrf) throw new Error('缺少 bili_jct');
    const mixin = await wbiEnsure(false);
    if (!mixin) throw new Error('WBI 签名不可用');
    const q = wbiSign({
      click_time: clickTime,
      room_id: roomId,
      uid: uid,
      anchor_id: anchorId,
      web_location: '444.8',
      csrf: csrf
    });
    return fetchJsonPost(API_LIKEREPORT + '?' + q);
  }

  async function postFormJson(url, data) {
    const body = Object.keys(data || {})
      .filter((k) => data[k] !== undefined && data[k] !== null)
      .map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(String(data[k])))
      .join('&');
    const r = await fetch(url, {
      method: 'POST',
      credentials: 'include',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body
    });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }

  async function sendDanmu(roomId, msg) {
    const uid = myUid();
    const csrf = cookie('bili_jct');
    if (!uid) throw new Error('未登录');
    if (!csrf) throw new Error('缺少 bili_jct');
    const mixin = await wbiEnsure(false);
    if (!mixin) throw new Error('WBI 签名不可用');
    const q = wbiSign({ web_location: '444.8' });
    return postFormJson(API_SENDMSG + '?' + q, {
      bubble: 0,
      msg: msg,
      color: 16777215,
      mode: 1,
      room_type: 0,
      jumpfrom: 0,
      reply_mid: 0,
      reply_attr: 0,
      replay_dmid: '',
      statistics: '{"appId":100,"platform":5}',
      reply_type: 0,
      reply_uname: '',
      data_extend: '{"trackid":"-99998"}',
      fontsize: 25,
      rnd: Math.floor(Date.now() / 1000),
      roomid: roomId,
      csrf: csrf,
      csrf_token: csrf
    });
  }

  function htmlText(s) {
    return String(s || '')
      .replace(/<[^>]*>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .trim();
  }

  async function searchBiliUsers(keyword) {
    const mixin = await wbiEnsure(false);
    if (!mixin) return { items: [], error: 'wbi' };
    const q = wbiSign({
      search_type: 'bili_user',
      keyword: keyword,
      page: 1,
      page_size: 10
    });
    let j = null;
    try {
      const r = await fetch(API_SEARCH + '?' + q + '&_t=' + Date.now(), {
        credentials: 'include',
        cache: 'no-store'
      });
      if (r.status === 412 || r.status === 429 || r.status === 403) {
        searchRiskUntil = Date.now() + SEARCH_RISK_MS;
        return { items: [], error: 'risk' };
      }
      if (!r.ok) return { items: [], error: 'http' };
      j = await r.json();
    } catch (e) {
      return { items: [], error: 'net' };
    }
    if (searchRisked(j)) {
      searchRiskUntil = Date.now() + SEARCH_RISK_MS;
      return { items: [], error: 'risk' };
    }
    if (!j || Number(j.code) !== 0) return { items: [], error: 'api' };
    const arr = j.data && Array.isArray(j.data.result) ? j.data.result : [];
    const out = [];
    const seen = new Set();
    arr.forEach((it) => {
      if (!it || typeof it !== 'object') return;
      const uid = Number(it.mid || it.uid) || 0;
      if (!uid || seen.has(String(uid))) return;
      seen.add(String(uid));
      out.push({
        uid: uid,
        roomid: Number(it.room_id || it.roomid) || 0,
        uname: htmlText(it.uname || ''),
        medal: '',
        live: it.live_status != null ? Number(it.live_status) : null
      });
    });
    return { items: out, error: '' };
  }

  async function roomInfoByRoomId(roomId) {
    if (!roomId) return null;
    try {
      const j = await fetchJson(API_ROOM + '?room_id=' + encodeURIComponent(roomId), true);
      if (!j || Number(j.code) !== 0 || !j.data) return null;
      const d = j.data;
      const ri = d.room_info || {};
      const ai = d.anchor_info || {};
      const bi = ai.base_info || {};
      const mi = ai.medal_info || {};
      return {
        uid: Number(ri.uid) || 0,
        roomid: Number(ri.room_id) || Number(roomId) || 0,
        uname: String(bi.uname || ''),
        medalName: String(mi.medal_name || ''),
        medalId: Number(mi.medal_id) || 0,
        live: ri.live_status != null ? Number(ri.live_status) : null
      };
    } catch (e) {
      return null;
    }
  }

  async function resolveUidByRoomId(roomId) {
    const info = await roomInfoByRoomId(roomId);
    return info ? info.uid : 0;
  }

  async function resolveRoom(forceUrl) {
    const ini = initialState();
    const ri = ini.roomInfo || ini.roomInitRes || {};
    if (!forceUrl && (ri.room_id || ri.uid)) return { roomId: ri.room_id, uid: ri.uid };
    const urlId = getRoomId();
    if (!urlId) throw new Error('未识别到房间号');
    const j = await fetchJson(API_ROOMINIT + '?id=' + urlId);
    if (j.code !== 0) throw new Error('解析房间失败(' + j.code + ')：' + (j.message || ''));
    const d = j.data || {};
    return { roomId: d.room_id || urlId, uid: d.uid };
  }

  async function getRoomMeta(roomId) {
    const ri = initialState().roomInfo || initialState().roomInitRes || {};
    let liveStatus = ri.live_status != null ? ri.live_status : null;
    let uname = ((ri.anchor_info || {}).base_info || {}).uname || '';
    let medalName = ((ri.anchor_info || {}).medal_info || {}).medal_name || '';
    if (liveStatus == null) {
      const t = (document.body && document.body.innerText) || '';
      if (/暂未开播|未开播|主播还没来|主播偷偷溜走/.test(t)) liveStatus = 0;
      else if (/正在直播|直播中/.test(t)) liveStatus = 1;
    }
    try {
      const j = await fetchJson(API_ROOM + '?room_id=' + roomId);
      const d = j.code === 0 ? j.data : null;
      if (d && d.room_info && d.room_info.live_status != null) liveStatus = d.room_info.live_status;
      if (d && d.anchor_info && d.anchor_info.base_info && d.anchor_info.base_info.uname) uname = d.anchor_info.base_info.uname;
      if (d && d.anchor_info && d.anchor_info.medal_info && d.anchor_info.medal_info.medal_name) {
        medalName = d.anchor_info.medal_info.medal_name;
      }
    } catch (e) {}
    return { liveStatus, uname, medalName };
  }

  async function getMyMedal(uid, fresh) {
    let totalPage = 1;
    for (let page = 1; page <= MEDAL_PAGE_MAX; page++) {
      const j = await fetchJson(API_MYMEDS + '?page=' + page + '&page_size=10', fresh);
      if (j.code !== 0) return null;
      const d = j.data || {};
      const items = d.items || d.list || [];
      const m = items.find((x) => String(x.target_id) === String(uid));
      if (m) return m;
      if (d.page_info && d.page_info.total_page) totalPage = d.page_info.total_page;
      if (page >= totalPage || items.length === 0) break;
    }
    return null;
  }

  async function fetchAllMedals() {
    const out = [];
    const seen = new Set();
    let totalPage = 1;
    for (let page = 1; page <= MEDAL_PAGE_MAX; page++) {
      const j = await fetchJson(API_MYMEDS + '?page=' + page + '&page_size=10');
      if (!j || Number(j.code) !== 0) {
        if (page === 1) return null;
        break;
      }
      const d = j.data || {};
      const items = d.items || d.list || [];
      items.forEach((x) => {
        const k = String(x.target_id);
        if (seen.has(k)) return;
        seen.add(k);
        out.push(x);
      });
      if (d.page_info && d.page_info.total_page) totalPage = d.page_info.total_page;
      if (page >= totalPage || items.length === 0) break;
    }
    return out;
  }

  let medalV2Map = null;
  let medalV2Loading = null;

  function uinfoMedalOf(v) {
    if (!v) return null;
    if (typeof v === 'string') {
      try { return JSON.parse(v); } catch (e) { return null; }
    }
    return typeof v === 'object' ? v : null;
  }

  async function loadMedalV2() {
    if (medalV2Map) return medalV2Map;
    if (medalV2Loading) return medalV2Loading;
    medalV2Loading = (async () => {
      await loadUid();
      const uid = myUid();
      if (!uid) return null;
      try {
        const j = await fetchJson(API_MEDALWALL + '?target_id=' + encodeURIComponent(uid));
        if (!j || Number(j.code) !== 0) return null;
        const list = j.data && Array.isArray(j.data.list) ? j.data.list : [];
        const map = new Map();
        list.forEach((it) => {
          const um = uinfoMedalOf(it && it.uinfo_medal);
          if (!um || !um.v2_medal_color_start) return;
          const ruid = Number(um.ruid || (it.medal_info && it.medal_info.target_id)) || 0;
          if (!ruid) return;
          map.set(String(ruid), {
            c1: scColor(um.v2_medal_color_start || um.color_start),
            c2: scColor(um.v2_medal_color_end || um.color_end),
            c3: scColor(um.v2_medal_color_border || um.color_border)
          });
        });
        medalV2Map = map;
        return map;
      } catch (e) {
        return null;
      } finally {
        medalV2Loading = null;
      }
    })();
    return medalV2Loading;
  }

  let statusRiskUntil = 0;

  function statusRiskJson(j) {
    return !!(j && RISK_CODES[String(j.code)]);
  }

  function statusRiskHttp(e) {
    return !!e && (e.status === 412 || e.status === 429 || e.status === 403);
  }

  async function fetchRoomStatus(uids) {
    const map = {};
    if (!uids || !uids.length) return { map, ok: true, risk: false };
    if (Date.now() < statusRiskUntil) return { map, ok: false, risk: true };
    let ok = true;
    for (let i = 0; i < uids.length; i += 50) {
      const part = uids.slice(i, i + 50);
      const q = part.map((u) => 'uids[]=' + encodeURIComponent(u)).join('&');
      try {
        const j = await fetchJson(API_ROOMSTATUS + '?' + q);
        if (j && Number(j.code) === 0 && j.data) {
          Object.assign(map, j.data);
        } else {
          ok = false;
          if (statusRiskJson(j)) {
            statusRiskUntil = Date.now() + STATUS_RISK_MS;
            return { map, ok: false, risk: true };
          }
        }
      } catch (e) {
        ok = false;
        if (statusRiskHttp(e)) {
          statusRiskUntil = Date.now() + STATUS_RISK_MS;
          return { map, ok: false, risk: true };
        }
      }
      if (i + 50 < uids.length) await sleep(150);
    }
    return { map, ok, risk: false };
  }

  async function fetchOnlineNum(roomid, uid) {
    if (!roomid || !uid) return null;
    try {
      const j = await fetchJson(API_ONLINERANK + '?ruid=' + encodeURIComponent(uid) +
        '&roomId=' + encodeURIComponent(roomid) + '&page=1&pageSize=1');
      if (j.code === 0 && j.data && typeof j.data.onlineNum === 'number') return j.data.onlineNum;
    } catch (e) {}
    return null;
  }

  async function fetchTasks(uid, fresh) {
    const csrf = cookie('bili_jct');
    const base = 'target_id=' + encodeURIComponent(uid) + '&web_location=444.260';
    const tail = csrf ? '&csrf=' + csrf : '';
    const urls = [
      API_ACTIVATED + '?' + base + '&platform=pc&scene=club' + tail,
      API_ACTIVATED + '?' + base + tail
    ];
    let reason = '网络错误';
    for (let i = 0; i < urls.length; i++) {
      let j;
      try { j = await fetchJson(urls[i], fresh); } catch (e) { continue; }
      if (j.code === 0 && j.data) {
        return {
          ok: true,
          tasks: j.data.task_info || [],
          free: j.data.free_intimacy,
          reach: j.data.reach_free_intimacy_limit,
          journey: j.data.intimacy_journey_info || null,
          guard: Number(j.data.guard_level) || 0
        };
      }
      reason = (j.message || '') + (j.code != null ? '(' + j.code + ')' : '') ||
        ('任务进度接口 code ' + (j.code != null ? j.code : '?'));
    }
    return { ok: false, reason };
  }

  async function fetchGuardActive(uid) {
    if (!uid) return null;
    try {
      const j = await fetchJson(API_GUARDACTIVE + '?ruid=' + encodeURIComponent(uid) + '&platform=pc');
      if (j.code !== 0 || !j.data) return null;
      const sec = Number(j.data.watch_time);
      const bar = Number(j.data.send_bar);
      return {
        sec: Number.isFinite(sec) && sec > 0 ? sec : null,
        bar: Number.isFinite(bar) && bar > 0 ? bar : null
      };
    } catch (e) {
      return null;
    }
  }

  async function fetchCoins() {
    let j;
    try { j = await fetchJson(API_COINEXP); } catch (e) { return null; }
    if (!j || j.code !== 0) return null;
    return Math.floor((Number(j.data) || 0) / COIN_EXP_PER_COIN);
  }

  let myUidCache = 0;

  function myUid() {
    if (myUidCache) return myUidCache;
    const m = cookie('DedeUserID').match(/^(\d+)$/);
    if (m) myUidCache = Number(m[1]);
    else if (initialState().uid) myUidCache = Number(initialState().uid);
    return myUidCache;
  }

  async function loadUid() {
    if (myUid()) return;
    try {
      const j = await fetchJson(API_NAV);
      const mid = j && j.data && j.data.mid;
      if (mid) myUidCache = Number(mid);
    } catch (e) {}
  }

  function viewOf(d) {
    if (ArrayBuffer.isView(d)) return new Uint8Array(d.buffer, d.byteOffset, d.byteLength);
    if (Object.prototype.toString.call(d) === '[object ArrayBuffer]') return new Uint8Array(d);
    return null;
  }

  function textOf(d) {
    const u8 = viewOf(d);
    return u8 ? new TextDecoder().decode(u8) : (typeof d === 'string' ? d : null);
  }

  async function toU8(d) {
    if (d == null || typeof d === 'string') return null;
    const u8 = viewOf(d);
    if (u8) return u8;
    if (typeof d.arrayBuffer === 'function') {
      try { return new Uint8Array(await d.arrayBuffer()); } catch (e) { return null; }
    }
    return null;
  }

  function b64ToU8(s) {
    const bin = atob(s);
    const u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return u8;
  }

  function pbScan(b, start, end) {
    const out = [];
    let i = start;
    while (i < end) {
      let key = 0, sh = 0, x;
      do { x = b[i++]; key += (x & 0x7f) * 2 ** sh; sh += 7; } while (x & 0x80);
      const f = Math.floor(key / 8), w = key % 8;
      if (w === 0) {
        let v = 0; sh = 0;
        do { x = b[i++]; v += (x & 0x7f) * 2 ** sh; sh += 7; } while (x & 0x80);
        out.push({ f: f, n: v });
      } else if (w === 2) {
        let n = 0; sh = 0;
        do { x = b[i++]; n += (x & 0x7f) * 2 ** sh; sh += 7; } while (x & 0x80);
        out.push({ f: f, s: i, e: i + n });
        i += n;
      } else if (w === 5) i += 4;
      else if (w === 1) i += 8;
      else break;
    }
    return out;
  }

  function pbAll(list, f) {
    return list.filter((x) => x.f === f);
  }

  function pbOne(list, f) {
    return pbAll(list, f)[0] || null;
  }

  function pbText(b, f) {
    return new TextDecoder().decode(b.subarray(f.s, f.e));
  }

  function pbGifts(b64) {
    let buf;
    try { buf = b64ToU8(b64); } catch (e) { return []; }
    const top = pbScan(buf, 0, buf.length);
    const uid = pbOne(top, 1);
    if (!uid || !uid.n) return [];
    const blindF = pbOne(top, 9);
    const boxF = blindF ? pbOne(pbScan(buf, blindF.s, blindF.e), 3) : null;
    const box = boxF ? pbText(buf, boxF) : '';
    return pbAll(top, 10).map((item) => {
      const g = pbScan(buf, item.s, item.e);
      const nameF = pbOne(g, 2);
      const numF = pbOne(g, 3);
      const priceF = pbOne(g, 5);
      const coinF = pbOne(g, 8);
      const num = numF && numF.n ? numF.n : 1;
      const price = priceF && priceF.n ? priceF.n : 0;
      const coin = coinF ? pbText(buf, coinF) : '';
      const name = nameF ? pbText(buf, nameF) : '礼物';
      return {
        uid: uid.n,
        name: box ? box + '(' + name + ')' : name,
        num: num,
        battery: coin === 'gold' ? Math.floor((price * num) / GOLD_PER_BATTERY) : 0
      };
    });
  }

  function giftCoin(d, num) {
    const price = Number(d.price) || 0;
    const coin = price > 0 ? price * num : Number(d.total_coin) || 0;
    return Math.floor(coin / GOLD_PER_BATTERY);
  }

  function giftsOf(d) {
    if (d.pb) return pbGifts(d.pb);
    if (d.giftName || d.uid) {
      const num = Number(d.num) || 1;
      const battery = String(d.coin_type) === 'gold' ? giftCoin(d, num) : 0;
      const gift = String(d.giftName || '礼物');
      const box = d.blind_gift ? String(d.blind_gift.original_gift_name || '') : '';
      return [{ uid: d.uid, name: box ? box + '(' + gift + ')' : gift, num: num, battery: battery }];
    }
    return [];
  }

  const SC_SEEN_MAX = 50;
  const scSeen = [];

  function scOf(d) {
    const id = Number(d.id) || 0;
    if (!id || scSeen.indexOf(id) >= 0) return null;
    scSeen.push(id);
    if (scSeen.length > SC_SEEN_MAX) scSeen.shift();
    const price = Number(d.price) || 0;
    const rate = Number(d.rate) || 1000;
    return {
      uid: d.uid,
      name: price > 0 ? SC_GIFT + ' ' + price + '元' : SC_GIFT,
      num: 1,
      battery: Math.floor((price * rate) / GOLD_PER_BATTERY)
    };
  }

  const GUARD_DEDUP_MS = 15000;
  const guardSeen = [];

  function guardDup(key) {
    const now = Date.now();
    for (let i = guardSeen.length - 1; i >= 0; i--) {
      if (now - guardSeen[i].t > GUARD_DEDUP_MS) guardSeen.splice(i, 1);
    }
    if (guardSeen.some((x) => x.k === key)) return true;
    guardSeen.push({ k: key, t: now });
    return false;
  }

  function guardGold(d) {
    const price = Number(d.price) || 0;
    if (!price) return 0;
    return price >= 1000 ? price : price * (Number(d.rate) || 1000);
  }

  function guardRow(uid, level, gold) {
    const unit = gold / GOLD_PER_BATTERY;
    return {
      uid: uid,
      name: GUARDS[level].name + ' ' + Math.round(gold / GOLD_PER_YUAN) + '元',
      num: 1,
      battery: Math.floor(unit)
    };
  }

  function guardOf(d) {
    const level = Number(d.guard_level) || 0;
    if (!GUARDS[level]) return null;
    const gold = guardGold(d) * (Number(d.num) || 1);
    if (!gold) return null;
    if (guardDup([d.uid, level, gold].join('|'))) return null;
    return guardRow(d.uid, level, gold);
  }

  function guardGiftOf(g) {
    const level = guardLevel(g.name);
    if (!level) return g;
    if (!g.battery) return null;
    const gold = g.battery * GOLD_PER_BATTERY;
    if (guardDup([g.uid, level, gold].join('|'))) return null;
    return guardRow(g.uid, level, gold);
  }

  function giftsByCmd(cmd, data) {
    if (cmd.indexOf('SEND_GIFT') === 0) return giftsOf(data).map(guardGiftOf).filter(Boolean);
    if (cmd.indexOf('SUPER_CHAT_MESSAGE') === 0) {
      const sc = scOf(data);
      return sc ? [sc] : [];
    }
    if (cmd.indexOf('GUARD_BUY') === 0 || cmd.indexOf('USER_TOAST_MSG') === 0) {
      const guard = guardOf(data);
      return guard ? [guard] : [];
    }
    return [];
  }

  const giftRows = [];
  let feedLightSeen = false;

  function giftKey() {
    return GIFT_STORE + GIFT_REV + '-' + getRoomId() + '-' + dayStamp();
  }

  function loadGifts() {
    const room = getRoomId();
    const key = giftKey();
    const today = dayStamp();
    feedLightSeen = false;
    try {
      if (room) {
        const prefix = GIFT_STORE + GIFT_REV + '-' + room + '-';
        for (let i = localStorage.length - 1; i >= 0; i--) {
          const k = localStorage.key(i);
          if (k && k.indexOf(prefix) === 0 && k !== key) localStorage.removeItem(k);
        }
      }
      const arr = JSON.parse(localStorage.getItem(key) || 'null');
      if (!Array.isArray(arr)) return;
      giftRows.length = 0;
      arr.forEach((g) => {
        if (g && g.name && g.day === today) {
          giftRows.push({
            name: String(g.name),
            num: Number(g.num) || 0,
            battery: Number(g.battery) || 0,
            extra: Number(g.extra) || 0,
            day: today
          });
        }
      });
    } catch (e) {}
  }

  function dropStaleGifts() {
    const today = dayStamp();
    for (let i = giftRows.length - 1; i >= 0; i--) {
      if (giftRows[i].day !== today) {
        giftRows.splice(i, 1);
        feedLightSeen = false;
      }
    }
  }

  function saveGifts() {
    try { localStorage.setItem(giftKey(), JSON.stringify(giftRows)); } catch (e) {}
  }

  function resetDaily() {
    loadGifts();
    rpDone = new Set();
    loadRp();
  }

  function feedTaskDone() {
    const t = renderArgs && renderArgs.tasks
      ? renderArgs.tasks.find((x) => x.jump_type === 'feedLight')
      : null;
    return !!(t && (t.is_done === 1 || t.is_done === true));
  }

  function mergeGift(g) {
    if (g.name === LIGHT_GIFT) {
      if (!feedLightSeen && !feedTaskDone()) {
        feedLightSeen = true;
        g.num -= 1;
        if (g.num <= 0) return;
      }
      g.battery = g.num;
    }
    const extra = g.name === JOURNEY_GIFT ? JOURNEY_EXTRA * g.num : 0;
    const found = giftRows.find((x) => x.name === g.name);
    if (found) {
      found.num += g.num;
      found.battery += g.battery;
      found.extra = (found.extra || 0) + extra;
    } else {
      giftRows.push({ name: g.name, num: g.num, battery: g.battery, extra: extra, day: dayStamp() });
    }
  }

  function pushGifts(list) {
    dropStaleGifts();
    list.forEach(mergeGift);
    saveGifts();
    rerender();
  }

  const RP_CMDS = {
    POPULARITY_RED_POCKET_V2_START: 1,
    POPULARITY_RED_POCKET_START: 1,
    POPULARITY_RED_POCKET_V2_NEW: 1,
    POPULARITY_RED_POCKET_NEW: 1,
    RED_POCKET_START: 1
  };
  const RPTYPE = { 1: '人气红包', 3: '电池红包', 4: '亲密红包', 5: '电池红包' };
  const RP_NO_TOTAL = { 3: 1, 4: 1, 5: 1 };

  const rpMap = new Map();
  const rpDropped = new Set();
  let rpDone = new Set();
  let rpRoom = null;
  let rpPollTimer = null;
  let rpPolling = false;
  let rpNotifyRoom = 0;
  let rpFollow = null;
  let rpFollowAt = 0;
  let rpFollowLoad = null;
  let rpWinLot = 0;
  let rpAuto = !!SETTINGS.rpAuto;
  let rpAutoChain = Promise.resolve();

  function nowSec() {
    return Math.floor(Date.now() / 1000);
  }

  function rpNum(v) {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  }

  function rpTypeName(row) {
    if (row.guard) return '大航海红包';
    return RPTYPE[rpNum(row.rpType)] || '红包';
  }

  function rpStoreKey() {
    return RP_STORE + dayStamp();
  }

  function loadRp() {
    try {
      const arr = JSON.parse(localStorage.getItem(rpStoreKey()) || 'null');
      if (Array.isArray(arr)) rpDone = new Set(arr.map(Number).filter(Boolean));
    } catch (e) {}
  }

  function saveRp() {
    try { localStorage.setItem(rpStoreKey(), JSON.stringify(Array.from(rpDone))); } catch (e) {}
  }

  function rpAward(a) {
    if (!a || typeof a !== 'object') return null;
    const name = String(a.gift_name || a.award_name || '');
    if (!name) return null;
    return { name: name, num: rpNum(a.num || a.gift_num) || 1 };
  }

  function rpParse(d) {
    if (!d || typeof d !== 'object') return null;
    const lotId = rpNum(d.lot_id || d.id);
    if (!lotId) return null;
    const su = d.sender_uinfo || {};
    const base = su.base || {};
    const lot = d.lot_info || {};
    const awards = (Array.isArray(d.awards) ? d.awards : []).map(rpAward).filter(Boolean);
    return {
      lotId: lotId,
      rpType: rpNum(d.rp_type || d.rpType),
      sender: String(d.sender_name || base.name || ''),
      senderUid: rpNum(d.sender_uid || su.uid || base.uid),
      awards: awards,
      endTime: rpNum(d.end_time || d.endTime),
      total: rpNum(d.total_price || d.totalPrice),
      guard: !!d.rp_guard_info,
      need: rpNum(d.join_requirement || d.joinRequirement || lot.join_requirement),
      needFollow: !!(d.need_follow || d.needFollow || lot.need_follow),
      shared: rpNum(d.receive_type || d.receiveType || lot.receive_type) === 1,
      disabled: String(d.disabled_text || d.status_text || '')
    };
  }

  function rpAdd(info) {
    if (!info || rpDropped.has(info.lotId)) return 0;
    const old = rpMap.get(info.lotId);
    if (old) {
      const upd = (info.awards.length && rpAwardKey(info.awards) !== rpAwardKey(old.awards)) ||
        (info.total && info.total !== old.total);
      if (info.endTime) old.endTime = info.endTime;
      if (info.awards.length) old.awards = info.awards;
      if (info.total) old.total = info.total;
      if (info.sender) old.sender = info.sender;
      if (info.senderUid) old.senderUid = info.senderUid;
      if (info.rpType) old.rpType = info.rpType;
      if (info.guard) old.guard = true;
      if (info.need) old.need = info.need;
      if (info.needFollow) old.needFollow = true;
      if (info.shared) old.shared = true;
      if (info.disabled) old.disabled = info.disabled;
      return upd ? 2 : 0;
    }
    const done = rpDone.has(info.lotId);
    rpMap.set(info.lotId, {
      lotId: info.lotId,
      roomId: rpRoom ? Number(rpRoom.roomId) || 0 : 0,
      rpType: info.rpType,
      guard: !!info.guard,
      sender: info.sender,
      senderUid: info.senderUid,
      awards: info.awards,
      endTime: info.endTime,
      total: info.total,
      need: info.need,
      needFollow: !!info.needFollow,
      shared: !!info.shared,
      disabled: info.disabled,
      ended: false,
      listed: false,
      synced: false,
      status: done ? 'done' : 'idle',
      result: '',
      win: null,
      winLoading: false,
      winTried: false,
      won: null
    });
    return 1;
  }

  async function rpLoadFollow(force) {
    const uid = rpRoom && rpRoom.uid;
    if (!uid) return false;
    if (!force && rpFollow !== null && Date.now() - rpFollowAt < RP_REL_MS) return false;
    if (rpFollowLoad) return rpFollowLoad;
    rpFollowLoad = rpFetchFollow(uid);
    const changed = await rpFollowLoad;
    rpFollowLoad = null;
    return changed;
  }

  async function rpFetchFollow(uid) {
    let attr = null;
    try {
      const j = await fetchJson(API_RELATION + '?fid=' + encodeURIComponent(uid));
      if (j && rpNum(j.code) === 0 && j.data) attr = rpNum(j.data.attribute);
    } catch (e) {}
    if (!Number.isFinite(attr)) return false;
    rpFollowAt = Date.now();
    const follow = attr === 2 || attr === 6;
    if (follow === rpFollow) return false;
    rpFollow = follow;
    return true;
  }

  function rpFollowed() {
    if (rpFollow !== null) return rpFollow;
    if (rpRoom && rpRoom.uid) rpLoadFollow(false).then((c) => { if (c) rerender(); });
    return null;
  }

  function rpCond(row) {
    const known = !!renderArgs;
    const args = renderArgs || {};
    if (row.need === 2) {
      return { text: '需先加入粉丝团', met: known ? !!args.medal : null,
        tip: '需先加入粉丝团，请手动加入后再抢' };
    }
    if (row.need === 3) {
      return { text: '需先开通大航海', met: known ? (args.guard || 0) > 0 : null,
        tip: '需先开通大航海，无法参与' };
    }
    if (row.need === 1 || row.needFollow) {
      return { text: '需先关注主播', met: rpFollowed(), tip: '需先关注主播，请手动关注后再抢' };
    }
    if (row.shared) return { text: '需分享后参与', met: null };
    return null;
  }

  function rpCondBlock(row) {
    const c = rpCond(row);
    return c && c.met === false ? c.tip : null;
  }

  async function rpSyncRow(row) {
    if (!row || !rpRoom || !rpRoom.roomId) return false;
    let arr = null;
    try {
      const j = await fetchJson(API_RPLOTTERY + '?roomid=' + encodeURIComponent(rpRoom.roomId));
      arr = j && j.code === 0 && j.data ? j.data.popularity_red_pocket : null;
    } catch (e) {
      return false;
    }
    if (!Array.isArray(arr)) return false;
    let hit = false;
    arr.forEach((it) => {
      const info = rpParse(it);
      if (!info || info.lotId !== row.lotId) return;
      rpAdd(info);
      const cur = rpMap.get(row.lotId);
      if (!cur) return;
      cur.synced = true;
      cur.roomId = Number(rpRoom.roomId) || 0;
      hit = true;
    });
    return hit;
  }

  async function rpReqBlock(row) {
    if (row.need === 3) {
      const t = rpRoom && rpRoom.uid ? await fetchTasks(rpRoom.uid, true) : null;
      return t && t.ok && t.guard > 0 ? null : '需先开通大航海，无法参与';
    }
    if (row.need === 2) {
      const uid = rpRoom && rpRoom.uid;
      const m = uid ? await getMyMedal(uid, true) : null;
      return m ? null : '需先加入粉丝团，请手动加入后再抢';
    }
    if (row.need === 1 || row.needFollow) {
      await rpLoadFollow(true);
      if (rpFollow === true) return null;
      return rpFollow === false ? '需先关注主播，请手动关注后再抢' : '无法确认关注状态，请稍后重试';
    }
    return null;
  }

  function rpCondTag(c) {
    if (!c) return '';
    return '<span class="rp-cond' + (c.met === false ? ' rp-cond-warn' : '') + '">' + esc(c.text) + '</span>';
  }

  function rpLeftText(row) {
    if (!row.endTime) return '';
    const left = row.endTime - nowSec();
    if (left <= 0) return '已结束';
    return Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
  }

  function rpAwardKey(list) {
    return list.map((a) => a.name + '×' + a.num).join('、');
  }

  function rpAwardText(list, total) {
    const battery = total ? Math.round(total / GOLD_PER_BATTERY) : 0;
    return list.map((a) => {
      if (a.name.indexOf('电池') < 0) return a.name + '×' + a.num;
      return '电池' + (battery ? ' ×' + battery : '') + '  共' + a.num + '份';
    }).join('、');
  }

  function rpWinSelf(list) {
    const me = myUid();
    if (!me) return null;
    return list.find((w) => String(w.uid) === String(me)) || null;
  }

  function rpWinRowHtml(w) {
    const me = myUid();
    const self = me && String(w.uid) === String(me);
    const uid = String(w.uid);
    return '<a class="wn' + (self ? ' self' : '') + '" href="https://space.bilibili.com/' +
      encodeURIComponent(uid) + '" target="_blank" rel="noopener" title="UID：' + esc(uid) + '">' +
      esc(w.name || ('uid ' + w.uid)) + '</a>' +
      '<span class="wp">' + esc(w.award || '') + '</span>' +
      '<span class="wc">' + (w.num > 1 || (w.num > 0 && String(w.award || '').indexOf('电池') >= 0) ? '×' + w.num : '') + '</span>';
  }

  function rpWinBody(row) {
    if (!row) return '<div class="dim">红包不存在</div>';
    if (row.winLoading) return '<div class="dim">名单生成中…</div>';
    if (!row.win) return '<div class="dim">点击「名单」查询</div>';
    if (row.win.err) return '<div class="dim">名单查询失败：' + esc(row.win.err) + '</div>';
    const list = row.win.list;
    if (!list.length) return '<div class="dim">名单尚未生成</div>';
    return '<div class="dim">中奖 ' + list.length + ' 人</div>' + list.map(rpWinRowHtml).join('');
  }

  function scrollTopOf(el, sel) {
    const q = el && el.querySelector(sel);
    return q ? q.scrollTop : 0;
  }

  function restoreScroll(el, sel, top) {
    const q = el && el.querySelector(sel);
    if (q && top) q.scrollTop = top;
  }

  function capRows(list, n) {
    if (!list) return;
    const kids = Array.prototype.filter.call(list.children, (el) => !el.classList.contains('dim'));
    const tops = [];
    for (let i = 0; i < kids.length; i++) {
      const t = kids[i].offsetTop;
      if (!tops.length || t > tops[tops.length - 1] + 1) tops.push(t);
    }
    const v = tops.length > n ? (tops[n] - tops[0]) + 'px' : '';
    if (list.style.maxHeight !== v) list.style.maxHeight = v;
  }

  function closeWinPanel() {
    rpWinLot = 0;
    const q = document.getElementById(RPWIN_ID);
    if (q) q.remove();
    syncRadarBox();
    if (document.getElementById(LIVE_PANEL_ID)) syncLiveBox();
  }

  function syncWinBox() {}

  function rpRowAny(lotId) {
    return rpMap.get(lotId) || radarMap.get(lotId) || null;
  }

  function paintWinPanel() {
    const q = document.getElementById(RPWIN_ID);
    if (!q) return;
    const row = rpRowAny(rpWinLot);
    const scroll = scrollTopOf(q, '.wl');
    q.innerHTML = '<div class="box"><div class="hd">中奖名单' +
      (row ? '<span class="dim"> ' + esc(rpTypeName(row)) + '</span>' : '') +
      '<span class="x" title="关闭">×</span></div>' +
      '<div class="wl">' + rpWinBody(row) + '</div></div>';
    capRows(q.querySelector('.wl'), RP_WIN_MAX);
    restoreScroll(q, '.wl', scroll);
  }

  function openWinPanel(lotId) {
    rpWinLot = lotId;
    let q = document.getElementById(RPWIN_ID);
    if (!q) {
      q = document.createElement('div');
      q.id = RPWIN_ID;
      q.addEventListener('click', (e) => {
        if (e.target === q) closeWinPanel();
        else if (e.target && e.target.classList && e.target.classList.contains('x')) closeWinPanel();
      });
      document.documentElement.appendChild(q);
    }
    paintWinPanel();
  }

  function rpSenderHtml(row) {
    if (!row.senderUid) return esc(row.sender);
    return '<a class="rp-sender" href="https://space.bilibili.com/' +
      encodeURIComponent(row.senderUid) + '" target="_blank" rel="noopener" title="UID：' +
      esc(row.senderUid) + '">' + esc(row.sender) + '</a>';
  }

  function rpWonHtml(row) {
    const w = row.won;
    if (w) {
      const text = w.award ? w.award + (w.num > 0 ? '×' + w.num : '') : '';
      return '<span class="rp-won">中了' + (text ? '：' + esc(text) : '') + '</span>';
    }
    if (row.win && row.win.list && row.win.list.length) return '<span class="rp-won miss">手气暂存</span>';
    return '';
  }

  function rpRowHtml(row) {
    const title = esc(rpTypeName(row)) + (row.sender ? ' · ' + rpSenderHtml(row) : '');
    const awards = rpAwardText(row.awards, row.total);
    const total = !row.guard && !RP_NO_TOTAL[row.rpType] && row.total
      ? Math.round(row.total / GOLD_PER_BATTERY) : 0;
    const ended = !!row.endTime && row.endTime <= nowSec();
    let tail;
    if (ended) {
      tail = '<span class="rp-win" data-lot="' + row.lotId + '">' +
        (row.winLoading ? '查询中' : '名单') + '</span>' +
        '<span class="rp-x" data-lot="' + row.lotId + '" title="已结束，点击移除">×</span>';
      if (row.status === 'fail') {
        tail += '<span class="rp-tag bad" title="' + esc(row.result) + '">失败</span>';
      }
    } else if (row.status === 'done') {
      tail = '<span class="rp-tag ok">已参与</span>';
    } else if (row.status === 'joining') {
      tail = '<span class="rp-tag wait">请求中</span>';
    } else if (row.status === 'fail') {
      tail = '<span class="rp-tag bad" title="' + esc(row.result) + '">失败</span>' +
        '<span class="rp-go" data-lot="' + row.lotId + '">重试</span>';
    } else {
      tail = '<span class="rp-go" data-lot="' + row.lotId + '">抢</span>';
    }
    const c = row.status === 'done' || ended ? null : rpCond(row);
    const note = !ended && row.disabled && (!c || c.met === false || row.status === 'fail') ? row.disabled : '';
    return '<div class="rp-item"><div class="rp-row"><div class="rp-meta">' +
      '<span class="rp-title">' + rpWonHtml(row) + title + '</span>' +
      (total > 0 ? '<span class="rp-total">总价值：' + total + '电池</span>' : '') +
      (awards ? '<span class="rp-award">' + esc(awards) + '</span>' : '') +
      (note ? '<span class="rp-err">' + esc(note) + '</span>' : '') +
      (row.status === 'fail' && row.result ? '<span class="rp-err">' + esc(row.result) + '</span>' : '') +
      '</div>' + rpCondTag(c) +
      '<span class="rp-left" data-lot="' + row.lotId + '">' + rpLeftText(row) + '</span>' + tail +
      '</div></div>';
  }

  function rpHtml() {
    const rows = Array.from(rpMap.values()).sort((a, b) => a.endTime - b.endTime);
    const body = rows.length ? rows.map(rpRowHtml).join('') : '<div class="dim">未检测到红包</div>';
    return '<div class="rp"><div class="tt" data-sec="rp">' + secToggle('rp') +
      '红包' + clearBtnHtml() + autoBtnHtml() + '</div>' + secWrap('rp', body) + '</div>';
  }

  function paintRedPackets() {
    const p = document.getElementById(PANEL_ID);
    if (!p) return;
    const list = p.querySelectorAll('.rp-left');
    for (let i = 0; i < list.length; i++) {
      const row = rpMap.get(Number(list[i].getAttribute('data-lot')));
      if (!row) continue;
      const t = rpLeftText(row);
      if (list[i].textContent !== t) list[i].textContent = t;
    }
    let flip = false;
    rpMap.forEach((row) => {
      const e = !!row.endTime && row.endTime <= nowSec();
      if (e !== row.ended) {
        row.ended = e;
        flip = true;
      }
      if (e && !row.won) rpWinAuto(row);
    });
    if (flip) rerender();
  }

  function rpDrop(lotId) {
    if (!lotId) return;
    rpDropped.add(lotId);
    if (!rpMap.delete(lotId)) return;
    if (rpWinLot === lotId) closeWinPanel();
    rerender();
  }

  function rpClearEnded() {
    const now = nowSec();
    let n = 0;
    rpMap.forEach((row, lotId) => {
      if (!row.endTime || row.endTime > now) return;
      rpDropped.add(lotId);
      rpMap.delete(lotId);
      n++;
    });
    if (!n) return;
    if (rpWinLot && !rpMap.has(rpWinLot)) closeWinPanel();
    rerender();
  }

  function pruneRp() {
    const now = Date.now();
    rpMap.forEach((row, lotId) => {
      if (row.status === 'done' || !row.endTime) return;
      if (now - row.endTime * 1000 > RP_KEEP_MS) rpMap.delete(lotId);
    });
  }

  async function rpPoll() {
    if (rpPolling || !rpRoom || !rpRoom.roomId) return;
    const firstForRoom = rpNotifyRoom !== rpRoom.roomId;
    rpNotifyRoom = rpRoom.roomId;
    rpPolling = true;
    let changed = false;
    const fresh = [];
    try {
      const j = await fetchJson(API_RPLOTTERY + '?roomid=' + encodeURIComponent(rpRoom.roomId));
      const arr = j && j.code === 0 && j.data ? j.data.popularity_red_pocket : null;
      if (Array.isArray(arr)) {
        arr.forEach((it) => {
          const info = rpParse(it);
          if (!info) return;
          const st = rpAdd(info);
          if (st) changed = true;
          const row = rpMap.get(info.lotId);
          if (!row) return;
          row.synced = true;
          row.roomId = Number(rpRoom.roomId) || 0;
          if (!row.listed) {
            row.listed = true;
            changed = true;
            if (!firstForRoom && st === 1) fresh.push(row);
          }
          rpAutoArm(row);
          if (row && rpNum(it.user_status) === 1 && row.status !== 'done') {
            row.status = 'done';
            rpDone.add(info.lotId);
            saveRp();
            changed = true;
          }
        });
      }
    } catch (e) {}
    pruneRp();
    rpPolling = false;
    fresh.forEach((row) => {
      const auto = rpAuto && !rpCondBlock(row);
      toast('检测到' + rpTypeName(row) +
        (auto ? '，信息刷新后自动参与' : '，可在面板参与'), true);
    });
    if (changed) rerender();
  }

  function startRpPoll() {
    stopRpPoll();
    rpPoll();
    rpPollTimer = setInterval(rpPoll, RP_POLL_MS);
  }

  function stopRpPoll() {
    clearInterval(rpPollTimer);
    rpPollTimer = null;
  }

  async function rpPost(data) {
    const body = Object.keys(data)
      .map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(data[k]))
      .join('&');
    try {
      const r = await fetch(API_RPDRAW, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body
      });
      if (!r.ok) return { code: -r.status, message: 'HTTP ' + r.status };
      return r.json();
    } catch (e) {
      return { code: -1, message: e.message || '网络错误' };
    }
  }

  function rpBody(roomid, uid, lotId, full) {
    const b = {
      room_id: roomid,
      ruid: uid,
      lot_id: lotId,
      spm_id: RP_SPM,
      jump_from: '',
      session_id: '',
      csrf: cookie('bili_jct')
    };
    if (full) {
      b.uid = myUid() || '';
      b.statistics = JSON.stringify({ appId: 100, platform: 3, version: '', abtest: '' });
    }
    return b;
  }

  async function rpDraw(roomid, uid, lotId) {
    let j = await rpPost(rpBody(roomid, uid, lotId, true));
    if (!j || rpNum(j.code) !== 0) {
      const j2 = await rpPost(rpBody(roomid, uid, lotId, false));
      if (j2 && (rpNum(j2.code) === 0 || !j.message)) j = j2;
    }
    return j;
  }

  async function rpWinFetch(lotId) {
    try {
      return await fetchJson(API_RPWIN + '?lot_id=' + encodeURIComponent(lotId) + '&write_off_only=false');
    } catch (e) {
      return { code: -1, message: e.message || '网络错误' };
    }
  }

  function rpFirstPos(...vals) {
    for (const v of vals) {
      if (v === undefined || v === null || v === '') continue;
      const n = rpNum(v);
      if (n > 0) return n;
    }
    return 0;
  }

  function rpWinAward(w) {
    const name = String(w.award_name || w.awardName || '');
    if (name.indexOf('电池') >= 0) {
      const n = rpFirstPos(w.battery_amount, w.batteryAmount, w.gift_num, w.giftNum, w.award_price, w.awardPrice);
      return { award: name, num: n >= GOLD_PER_BATTERY ? Math.round(n / GOLD_PER_BATTERY) : n };
    }
    return { award: name, num: rpNum(w.gift_num || w.giftNum) || 1 };
  }

  function rpWinParse(j) {
    const d = j.data;
    const raw = Array.isArray(d.winner_info) ? d.winner_info : Array.isArray(d.list) ? d.list : [];
    return raw.map((w) => {
      const a = rpWinAward(w);
      return {
        uid: w.uid,
        name: String(w.name || w.uname || w.nickname || ''),
        award: a.award,
        num: a.num
      };
    }).filter((w) => w.uid);
  }

  async function rpWinners(lotId) {
    const row = rpRowAny(lotId);
    if (!row) return;
    if (row.winLoading || (row.win && row.win.list && row.win.list.length)) {
      openWinPanel(lotId);
      refreshWinSources();
      return;
    }
    row.win = null;
    row.winLoading = true;
    openWinPanel(lotId);
    refreshWinSources();
    for (let i = 0; i < RP_WIN_TRIES; i++) {
      const j = await rpWinFetch(lotId);
      if (rpNum(j && j.code) === 0 && j.data) {
        row.win = { list: rpWinParse(j) };
        row.won = rpWinSelf(row.win.list);
        if (row.win.list.length) break;
      } else {
        row.win = { err: (j && (j.code + (j.message ? '：' + j.message : ''))) || '未知错误' };
        break;
      }
      await new Promise((r) => setTimeout(r, 2000));
      if (rpWinLot !== lotId) {
        row.winLoading = false;
        return;
      }
    }
    row.winLoading = false;
    paintWinPanel();
    refreshWinSources();
  }

  async function rpWinAuto(row) {
    if (!row || row.winTried || row.win || row.winLoading) return;
    row.winTried = true;
    row.winLoading = true;
    rerender();
    let list = null;
    for (let i = 0; i < RP_WIN_AUTO_TRIES; i++) {
      if (rpMap.get(row.lotId) !== row) {
        row.winLoading = false;
        return;
      }
      const j = await rpWinFetch(row.lotId);
      if (rpNum(j && j.code) === 0 && j.data) {
        list = rpWinParse(j);
        if (list.length) break;
      }
      if (i + 1 < RP_WIN_AUTO_TRIES) await new Promise((r) => setTimeout(r, 2000));
    }
    if (rpMap.get(row.lotId) !== row) {
      row.winLoading = false;
      return;
    }
    if (list && list.length) row.win = { list: list };
    row.won = list ? rpWinSelf(list) : null;
    row.winLoading = false;
    if (rpWinLot === row.lotId) paintWinPanel();
    rerender();
  }

  async function rpJoin(lotId, manual) {
    let row = rpMap.get(lotId);
    if (!row || row.status === 'joining' || row.status === 'done') return;
    if (!rpRoom || !rpRoom.roomId || !rpRoom.uid) {
      toast('缺少房间或主播信息，无法参与', false);
      return;
    }
    if (manual) row.reqBlock = '';
    if (!row.synced && !(await rpSyncRow(row))) {
      row.reqBlock = '无法确认红包条件，暂不参与';
      toast(row.reqBlock, false);
      rerender();
      return;
    }
    row = rpMap.get(lotId) || row;
    if (row.status === 'joining' || row.status === 'done') return;
    if (!row.roomId || String(row.roomId) !== String(rpRoom.roomId)) {
      row.reqBlock = '红包不属于当前直播间，无法参与';
      toast(row.reqBlock, false);
      rerender();
      return;
    }
    const block = await rpReqBlock(row);
    if (block) {
      row.reqBlock = block;
      toast(block, false);
      rerender();
      return;
    }
    row.reqBlock = '';
    row.status = 'joining';
    rerender();
    const j = await rpDraw(rpRoom.roomId, rpRoom.uid, lotId);
    const code = j ? rpNum(j.code) : -1;
    if (code === 0) {
      row.status = 'done';
      row.result = '';
      rpDone.add(lotId);
      saveRp();
    } else {
      row.status = 'fail';
      const cond = rpCond(row);
      row.result = (cond && cond.met === false ? cond.text + '；' : '') +
        code + (j && j.message ? '：' + j.message : '');
      toast('红包参与失败：' + row.result, false);
    }
    rerender();
    return code;
  }

  function rpAutoReady(row) {
    if (!rpAuto || !row || row.status !== 'idle') return false;
    if (!row.listed || !row.synced || row.reqBlock) return false;
    if (row.endTime && row.endTime <= nowSec()) return false;
    return !rpCondBlock(row);
  }

  function rpAutoPush(lotId) {
    rpAutoChain = rpAutoChain.then(async () => {
      if (!rpAuto) return;
      const row = rpMap.get(lotId);
      if (rpAutoReady(row)) {
        let code = await rpJoin(lotId);
        for (let i = 0; i < RP_RETRY_TIMES && code === RP_RETRY_CODE; i++) {
          await new Promise((r) => setTimeout(r, rand(RP_RETRY_GAP_MIN, RP_RETRY_GAP_MAX)));
          if (!rpAuto) break;
          const cur = rpMap.get(lotId);
          if (!cur || cur.status === 'done' || (cur.endTime && cur.endTime <= nowSec())) break;
          code = await rpJoin(lotId);
        }
      }
      await new Promise((r) => setTimeout(r, rand(RP_AUTO_GAP_MIN, RP_AUTO_GAP_MAX)));
    }).catch(() => {});
  }

  function rpAutoArm(row) {
    if (!rpAutoReady(row) || row.autoTimer) return;
    row.autoTimer = setTimeout(() => {
      row.autoTimer = null;
      rpAutoPush(row.lotId);
    }, rand(RP_AUTO_MIN, RP_AUTO_MAX));
  }

  function rpAutoCancel() {
    rpMap.forEach((row) => {
      clearTimeout(row.autoTimer);
      row.autoTimer = null;
    });
  }

  function rpAutoAll() {
    Array.from(rpMap.values())
      .filter((r) => rpAutoReady(r))
      .sort((a, b) => a.endTime - b.endTime)
      .forEach((r) => rpAutoArm(r));
  }

  function toggleAutoBtn() {
    const p = document.getElementById(PANEL_ID);
    const btn = p && p.querySelector('.rp-auto');
    if (!btn) return;
    btn.classList.toggle('on', rpAuto);
    btn.innerHTML = autoBtnInner();
  }

  function setAuto(on) {
    if (on === rpAuto) return;
    rpAuto = on;
    if (on) rpAutoAll();
    else rpAutoCancel();
    toggleAutoBtn();
  }

  function autoStop() {
    rpAuto = false;
    rpAutoCancel();
    stopRpPoll();
  }

  function onMessages(text) {
    let arr;
    try { arr = JSON.parse(typeof text === 'string' ? text : String(text)); } catch (e) { return; }
    if (!Array.isArray(arr)) arr = [arr];
    const me = myUid();
    for (let i = 0; i < arr.length; i++) {
      const m = arr[i];
      if (!m || typeof m.cmd !== 'string') continue;
      const mine = giftsByCmd(m.cmd, m.data || {}).filter((g) => me && String(g.uid) === String(me));
      if (mine.length) pushGifts(mine);
      if (m.cmd === 'SUPER_CHAT_MESSAGE') addScMessage(m.data || {});
      else if (m.cmd === 'SUPER_CHAT_MESSAGE_DELETE' ||
        m.cmd === 'LIVE_OPEN_PLATFORM_SUPER_CHAT_DEL') {
        const d = m.data || {};
        const ids = d.message_ids || d.messageIds || d.ids || [];
        removeScMessages(Array.isArray(ids) ? ids : [ids]);
      }
      if (RP_CMDS[m.cmd]) {
        const rp = rpParse(m.data || {});
        const st = rpAdd(rp);
        if (st) {
          const fresh = rpMap.get(rp.lotId);
          if (fresh && !fresh.listed) fresh.listed = true;
          if (st === 1) {
            const auto = rpAuto && fresh && !rpCondBlock(fresh);
            toast('检测到' + rpTypeName(rp) +
              (auto ? '，信息刷新后自动参与' : '，可在面板参与'), true);
          }
          rpAutoArm(fresh);
          rerender();
        }
      }
    }
  }

  function isZlib(b) {
    return b.length > 2 && (b[0] & 0x0f) === 8 && ((b[0] << 8) + b[1]) % 31 === 0;
  }

  function looksFrames(b) {
    if (b.length < 16) return false;
    const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    const len = dv.getUint32(0);
    const hl = dv.getUint16(4);
    const op = dv.getUint32(8);
    return len >= 16 && hl >= 16 && len <= b.length && op > 0 && op < 100;
  }

  async function inflate(bytes, fmt) {
    if (!window.DecompressionStream) return null;
    try {
      const s = new Blob([bytes]).stream().pipeThrough(new DecompressionStream(fmt));
      return new Uint8Array(await new Response(s).arrayBuffer());
    } catch (e) {
      return null;
    }
  }

  function decodeBody(out) {
    if (looksFrames(out)) readFrames(out);
    else onMessages(new TextDecoder().decode(out));
  }

  function onInflated(p, ver) {
    p.then((out) => {
      if (out && out.length) decodeBody(out);
      else if (++decodeFails === 1) {
        console.warn('[qmdmb] 数据包解压失败 ver=' + ver + '，礼物与弹幕统计可能不完整');
      }
    });
  }

  function readFrames(u8) {
    const buf = u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength);
    const dv = new DataView(buf);
    let off = 0;
    while (off + 16 <= buf.byteLength) {
      const len = dv.getUint32(off);
      const hlen = dv.getUint16(off + 4);
      const ver = dv.getUint16(off + 6);
      const op = dv.getUint32(off + 8);
      if (len < 16 || off + len > buf.byteLength) break;
      if (op === 5 && hlen >= 16) {
        const body = new Uint8Array(buf, off + hlen, len - hlen);
        if (ver === 3) onInflated(inflate(body, 'brotli'), 3);
        else if (ver === 2 || isZlib(body)) onInflated(inflate(body, 'deflate'), 2);
        else if (ver === 0 || ver === 1) onMessages(new TextDecoder().decode(body));
      }
      off += len;
    }
  }

  const PROTOVER = new TextEncoder().encode('"protover"');
  const SPACE = 0x20, COLON = 0x3a, TWO = 0x32, THREE = 0x33;

  function findProtover(u8) {
    const n = u8.length - PROTOVER.length;
    for (let i = 0; i <= n; i++) {
      if (u8[i] !== PROTOVER[0]) continue;
      let j = 1;
      while (j < PROTOVER.length && u8[i + j] === PROTOVER[j]) j++;
      if (j === PROTOVER.length) return i;
    }
    return -1;
  }

  function patchProtover(u8) {
    let from = 0;
    for (;;) {
      const at = findProtover(u8.subarray(from));
      if (at < 0) return false;
      let k = from + at + PROTOVER.length;
      while (k < u8.length && (u8[k] === SPACE || u8[k] === COLON)) k++;
      if (u8[k] === THREE) { u8[k] = TWO; return true; }
      from += at + PROTOVER.length;
    }
  }

  async function onFrame(data) {
    if (typeof data === 'string') { onMessages(data); return; }
    let u8 = null;
    try { u8 = await toU8(data); } catch (e) {}
    if (!u8 || u8.length < 16) return;
    try { readFrames(u8); } catch (e) {}
  }

  function packetOp(u8) {
    return new DataView(u8.buffer, u8.byteOffset, u8.byteLength).getUint32(8);
  }

  function makeBeat() {
    const body = new TextEncoder().encode('[object Object]');
    const buf = new Uint8Array(16 + body.length);
    const dv = new DataView(buf.buffer);
    dv.setUint32(0, buf.length);
    dv.setUint16(4, 16);
    dv.setUint16(6, 1);
    dv.setUint32(8, OP_HEARTBEAT);
    dv.setUint32(12, 1);
    buf.set(body, 16);
    return buf;
  }

  let ownWs = null;
  let ownUrl = '';
  let ownAuth = null;
  let ownBeat = null;
  let ownBeatTimer = null;
  let ownRetryTimer = null;
  let ownRetryWait = RETRY_MS;

  function onPageSend(url, data) {
    if (!url || !WS_SUB_RE.test(url)) return;
    const u8 = viewOf(data);
    if (!u8) {
      if (typeof data === 'string' && data.indexOf('"protover"') >= 0) acceptAuth(url, data);
      return;
    }
    if (u8.length < 16) return;
    const op = packetOp(u8);
    if (op === OP_AUTH) acceptAuth(url, u8);
    else if (op === OP_HEARTBEAT) { if (!ownBeat) ownBeat = u8.slice(); notePageBeat(url); }
  }

  function acceptAuth(url, auth) {
    const text = typeof auth === 'string' ? auth : textOf(auth);
    const mu = /"uid"\s*:\s*(\d+)/.exec(text || '');
    if (mu) myUidCache = Number(mu[1]);
    if (ownWs && ownUrl === url && ownWs.readyState <= 1) return;
    ownUrl = url;
    if (typeof auth === 'string') {
      ownAuth = auth.replace(/"protover"\s*:\s*3/g, '"protover":2');
    } else {
      const copy = auth.slice();
      patchProtover(copy);
      ownAuth = copy;
    }
    connectOwn();
  }

  function connectOwn() {
    closeOwn();
    if (!ownAuth) return;
    let ws;
    try { ws = new WebSocket(ownUrl); } catch (e) { scheduleRetry(); return; }
    ws.binaryType = 'arraybuffer';
    ownWs = ws;
    ws.onopen = () => {
      ownRetryWait = RETRY_MS;
      try { ws.send(ownAuth); } catch (e) {}
      ownBeatTimer = setInterval(() => {
        if (ws.readyState !== 1) return;
        try { ws.send(ownBeat || makeBeat()); } catch (e) {}
      }, HEARTBEAT_MS);
    };
    ws.onmessage = (e) => { onFrame(e.data); };
    ws.onclose = () => {
      if (ownWs !== ws) return;
      ownWs = null;
      stopBeat();
      scheduleRetry();
    };
  }

  function stopBeat() {
    clearInterval(ownBeatTimer);
    ownBeatTimer = null;
  }

  function closeOwn() {
    stopBeat();
    clearTimeout(ownRetryTimer);
    ownRetryTimer = null;
    const ws = ownWs;
    ownWs = null;
    if (!ws) return;
    ws.onopen = ws.onmessage = ws.onclose = ws.onerror = null;
    try { ws.close(); } catch (e) {}
  }

  function scheduleRetry() {
    if (!ownAuth || ownRetryTimer) return;
    const wait = ownRetryWait;
    ownRetryWait = Math.min(wait * 2, RETRY_MAX_MS);
    ownRetryTimer = setTimeout(() => {
      ownRetryTimer = null;
      connectOwn();
    }, wait);
  }

  function installWsHook() {
    const proto = window.WebSocket && window.WebSocket.prototype;
    if (!proto || proto.__qmdmb) return;
    const origSend = proto.send;
    proto.send = function (data) {
      try {
        if (this !== ownWs) onPageSend(this.url, data);
      } catch (e) {}
      return origSend.call(this, data);
    };
    proto.__qmdmb = true;
  }

  let renderArgs = null;
  let rerenderTimer = null;

  function rerender() {
    if (!renderArgs) return;
    clearTimeout(rerenderTimer);
    rerenderTimer = setTimeout(() => {
      if (panelResizing || Date.now() - panelDragMovedAt < 300) return;
      if (document.getElementById(PANEL_ID)) renderPanel(renderArgs);
      paintWinPanel();
    }, 300);
  }

  function refreshWinSources() {
    rerender();
    if (activeTab === 'radar' && document.getElementById(PANEL_ID)) renderTabBody();
  }

  function liveInfo(status) {
    if (status === 1) return { cls: 'on', text: '直播中' };
    if (status === 0 || status === 2) return { cls: 'off', text: '未开播' };
    return { cls: 'unk', text: '状态未知' };
  }

  function ensureToastHost() {
    let host = document.getElementById(TOAST_ID);
    if (!host) {
      host = document.createElement('div');
      host.id = TOAST_ID;
      document.documentElement.appendChild(host);
    }
    if (!document.getElementById(TOAST_STYLE_ID)) {
      const st = document.createElement('style');
      st.id = TOAST_STYLE_ID;
      st.textContent =
        '#' + TOAST_ID + '{position:fixed;left:16px;bottom:16px;z-index:2147483000;' +
        'display:flex;flex-direction:column;gap:6px;align-items:flex-start;pointer-events:none;' +
        'max-width:min(360px,calc(100vw - 32px));}' +
        '#' + TOAST_ID + ' .qmdmb-toast{max-width:100%;padding:8px 14px;font-size:13px;line-height:1.5;' +
        'font-family:-apple-system,"Microsoft YaHei",sans-serif;border-radius:6px;' +
        'background:var(--qm-bg,rgba(0,0,0,.85));color:var(--qm-text,#fff);' +
        'border:1px solid var(--qm-accent,#fb7299);box-shadow:0 2px 10px var(--qm-shadow,rgba(0,0,0,.5));' +
        'opacity:0;transform:translateY(6px);transition:opacity .25s,transform .25s;word-break:break-word;}' +
        '#' + TOAST_ID + ' .qmdmb-toast.err{border-color:var(--qm-danger,#ff4d4f);}' +
        '#' + TOAST_ID + ' .qmdmb-toast.show{opacity:1;transform:none;}' +
        '#' + TOAST_ID + ' .qmdmb-toast.hide{opacity:0;transform:translateY(6px);}';
      (document.head || document.documentElement).appendChild(st);
    }
    return host;
  }

  function toast(msg, ok) {
    const host = ensureToastHost();
    const el = document.createElement('div');
    el.className = 'qmdmb-toast' + (ok ? '' : ' err');
    el.textContent = String(msg);
    host.insertBefore(el, host.firstChild);
    while (host.children.length > 6) host.removeChild(host.lastChild);
    const raf = window.requestAnimationFrame || ((fn) => setTimeout(fn, 0));
    raf(() => el.classList.add('show'));
    setTimeout(() => {
      el.classList.remove('show');
      el.classList.add('hide');
    }, 2800);
    setTimeout(() => {
      el.remove();
      if (!host.children.length) host.remove();
    }, 3200);
  }

  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const st = document.createElement('style');
    st.id = STYLE_ID;
    const IDS = '#' + PANEL_ID + ',#' + LIVE_PANEL_ID + ',#' + RADAR_ID;
    const P = (sel) =>
      '#' + PANEL_ID + ' ' + sel + ',#' + LIVE_PANEL_ID + ' ' + sel + ',#' + RADAR_ID + ' ' + sel;
    st.textContent = `
      :root{
        --qm-bg:rgba(20,20,22,.95);--qm-text:#e6e6e6;--qm-title:#fff;--qm-dim:#9a9a9a;
        --qm-line:rgba(255,255,255,.16);--qm-line2:rgba(255,255,255,.12);
        --qm-hover:rgba(255,255,255,.14);--qm-input:rgba(255,255,255,.06);
        --qm-accent:#fb7299;--qm-accent2:#ffb0c6;--qm-accent-bg:rgba(251,114,153,.18);
        --qm-gold:#e6c07b;--qm-gold2:#ffd97a;--qm-green:#7bd88f;
        --qm-warn:#f0a13c;--qm-danger:#ff4d4f;--qm-unknown:#8a8a8a;--qm-shadow:rgba(0,0,0,.5);
        --qm-backdrop:.5;--qm-panel-a:1;--qm-dd-bg:#17171a;
        --qm-panel-bg:rgba(20,20,22,var(--qm-panel-a));
      }
      html[data-qmdmb-theme=light]{
        --qm-bg:rgba(255,255,255,.98);--qm-text:#2b2f36;--qm-title:#111;--qm-dim:#6b7280;
        --qm-line:rgba(0,0,0,.12);--qm-line2:rgba(0,0,0,.08);
        --qm-hover:rgba(0,0,0,.06);--qm-input:rgba(0,0,0,.04);
        --qm-accent:#e84a7d;--qm-accent2:#fb7299;--qm-accent-bg:rgba(232,74,125,.12);
        --qm-gold:#946312;--qm-gold2:#a86d0e;--qm-green:#1f8f45;
        --qm-warn:#b26a00;--qm-danger:#d93025;--qm-unknown:#6b7280;--qm-shadow:rgba(0,0,0,.18);
        --qm-dd-bg:#ffffff;
        --qm-panel-bg:rgba(255,255,255,var(--qm-panel-a));
      }
      ${IDS}{position:fixed;left:10px;bottom:10px;z-index:2147483000;width:300px;
        background:var(--qm-bg);border:1px solid var(--qm-accent);border-radius:10px;
        color:var(--qm-text);font:13px/1.6 -apple-system,"Microsoft YaHei",sans-serif;
        padding:12px 14px;box-shadow:0 4px 20px var(--qm-shadow);}
      #${PANEL_ID} .rs,#${LIVE_PANEL_ID} .rs,#${RADAR_ID} .rs,#${RPWIN_ID} .rs{
        position:absolute;right:0;top:0;width:14px;height:14px;cursor:nesw-resize;z-index:6;}
      #${PANEL_ID} .rs::after,#${LIVE_PANEL_ID} .rs::after,#${RADAR_ID} .rs::after,#${RPWIN_ID} .rs::after{
        content:'';position:absolute;right:2px;top:2px;width:8px;height:8px;
        border-top:2px solid #fb7299;border-right:2px solid #fb7299;border-top-right-radius:8px;}
      #${PANEL_ID} .rs:hover::after,#${LIVE_PANEL_ID} .rs:hover::after,
      #${RADAR_ID} .rs:hover::after,#${RPWIN_ID} .rs:hover::after{border-color:#ffb0c6;}
      #${PANEL_ID} .rs{right:0;bottom:0;top:auto;cursor:nwse-resize;}
      #${PANEL_ID} .rs::after{right:3px;bottom:3px;top:auto;
        border-top:0;border-right:2px solid var(--qm-accent);
        border-bottom:2px solid var(--qm-accent);border-radius:0 0 8px 0;}
      #${BACKDROP_ID}{position:fixed;inset:0;z-index:2147482999;
        background:rgba(0,0,0,var(--qm-backdrop,.22));}
      #${ADD_ID},#${DANMU_ID}{position:fixed;inset:0;z-index:2147483200;display:flex;align-items:center;
        justify-content:center;background:rgba(0,0,0,.35);}
      #${ADD_ID} .box,#${DANMU_ID} .box{box-sizing:border-box;width:min(420px,calc(100vw - 40px));
        background:var(--qm-bg);border:1px solid var(--qm-accent);border-radius:10px;
        color:var(--qm-text);font:13px/1.6 -apple-system,"Microsoft YaHei",sans-serif;
        padding:14px;box-shadow:0 4px 20px var(--qm-shadow);}
      #${ADD_ID} .tt,#${DANMU_ID} .tt{font-size:15px;font-weight:600;color:var(--qm-title);margin-bottom:8px;}
      #${ADD_ID} input{width:100%;box-sizing:border-box;background:var(--qm-input);
        color:var(--qm-text);border:1px solid var(--qm-line);border-radius:4px;
        padding:5px 8px;font-size:13px;}
      #${DANMU_ID} textarea{width:100%;box-sizing:border-box;background:var(--qm-input);
        color:var(--qm-text);border:1px solid var(--qm-line);border-radius:4px;
        padding:6px 8px;font:13px/1.6 -apple-system,"Microsoft YaHei",sans-serif;
        resize:vertical;min-height:120px;}
      #${DANMU_ID} .hint{color:var(--qm-dim);font-size:12px;margin-top:6px;}
      #${ADD_ID} .results{max-height:180px;overflow-y:auto;margin-top:6px;}
      #${ADD_ID} .results:empty{display:none;}
      #${ADD_ID} .results .item{display:flex;align-items:center;justify-content:space-between;
        gap:8px;padding:4px 6px;border-radius:4px;cursor:pointer;font-size:12px;}
      #${ADD_ID} .results .item:hover{background:var(--qm-hover);}
      #${ADD_ID} .results .name{color:var(--qm-title);min-width:0;overflow:hidden;
        text-overflow:ellipsis;white-space:nowrap;}
      #${ADD_ID} .results .sub{color:var(--qm-dim);font-size:12px;white-space:nowrap;
        flex:0 0 auto;}
      #${ADD_ID} .results .dim{padding:4px 6px;}
      #${ADD_ID} .acts,#${DANMU_ID} .acts{display:flex;justify-content:flex-end;gap:8px;margin-top:10px;}
      #${ADD_ID} .btn,#${DANMU_ID} .btn{font-size:12px;color:var(--qm-accent);border:1px solid var(--qm-accent);
        border-radius:4px;padding:1px 10px;cursor:pointer;user-select:none;}
      #${ADD_ID} .btn.primary,#${DANMU_ID} .btn.primary{background:var(--qm-accent);color:#fff;}
      #${ADD_ID} .btn.busy{opacity:.5;pointer-events:none;}
      #${PANEL_ID}{display:flex;flex-direction:column;box-sizing:border-box;
        left:auto;bottom:auto;width:560px;min-width:330px;max-width:calc(100vw - 20px);
        max-height:calc(100vh - 20px);overflow:hidden;background:var(--qm-panel-bg);}
      #${PANEL_ID} .body{flex:1 1 auto;overflow:auto;min-height:0;}
      #${LIVE_PANEL_ID}{display:flex;flex-direction:column;box-sizing:border-box;
        width:max-content;min-width:220px;}
      #${LIVE_PANEL_ID} .list{flex:1 1 auto;overflow:auto;min-height:0;display:grid;
        grid-template-columns:max-content max-content max-content max-content max-content max-content max-content max-content minmax(max-content,1fr);
        column-gap:10px;row-gap:6px;align-items:center;align-content:start;justify-content:start;white-space:nowrap;}
      #${LIVE_PANEL_ID} .list .dim{grid-column:1 / -1;}
      #${LIVE_PANEL_ID} .lv-n{color:var(--qm-title);overflow:hidden;text-overflow:ellipsis;}
      #${LIVE_PANEL_ID} .sc-medal{justify-self:end;}
      #${LIVE_PANEL_ID} .lv-on{font-size:12px;color:var(--qm-dim);}
      #${LIVE_PANEL_ID} .lv-exp{font-size:12px;color:var(--qm-dim);white-space:nowrap;}
      #${LIVE_PANEL_ID} .lv-exp b{font-weight:400;color:var(--qm-title);}
      #${LIVE_PANEL_ID} .lv-save{font-size:12px;color:var(--qm-dim);white-space:nowrap;}
      #${LIVE_PANEL_ID} .lv-h{font-size:12px;color:var(--qm-dim);white-space:nowrap;
        border-bottom:1px dashed var(--qm-line);padding-bottom:3px;}
      #${LIVE_PANEL_ID} .lv-h.sort{cursor:pointer;user-select:none;}
      #${LIVE_PANEL_ID} .lv-h.sort:hover{color:var(--qm-title);}
      #${LIVE_PANEL_ID} .lv-h.sort.on{color:var(--qm-accent);}
      #${LIVE_PANEL_ID} .lv-s{font-size:12px;}
      #${LIVE_PANEL_ID} .lv-go{font-size:12px;color:#fb7299;border:1px solid #fb7299;
        border-radius:4px;padding:1px 6px;text-decoration:none;}
      #${LIVE_PANEL_ID} .lv-go:hover{background:#fb7299;color:#fff;}
      #${PANEL_ID} .lv-head{display:flex;align-items:center;justify-content:space-between;
        gap:8px;margin:0 0 8px;}
      #${PANEL_ID} .lv-head-left{display:flex;align-items:center;gap:8px;min-width:0;}
      #${PANEL_ID} .lv-check-head{display:inline-flex;align-items:center;justify-content:center;}
      #${PANEL_ID} .lv-check-all{width:14px;height:14px;accent-color:var(--qm-accent);
        margin:0;cursor:pointer;}
      #${PANEL_ID} .lv-check{display:inline-flex;align-items:center;justify-content:center;}
      #${PANEL_ID} .lv-check input{width:14px;height:14px;accent-color:var(--qm-accent);
        margin:0;cursor:pointer;}
      #${PANEL_ID} .lv-head .tab-note{margin:0;}
      #${PANEL_ID} .lv-tools{display:flex;gap:6px;margin:0;}
      #${PANEL_ID} .lv-all{font-size:12px;color:var(--qm-accent);border:1px solid var(--qm-accent);
        border-radius:4px;padding:1px 6px;height:22px;line-height:18px;cursor:pointer;
        user-select:none;white-space:nowrap;box-sizing:border-box;display:inline-flex;
        align-items:center;justify-content:center;}
      #${PANEL_ID} .lv-all:hover{background:var(--qm-accent);color:#fff;}
      #${PANEL_ID} .lv-all.busy{color:var(--qm-dim);border-color:var(--qm-line);pointer-events:none;}
      #${LIVE_PANEL_ID} .lv-actions{display:inline-flex;gap:4px;align-items:center;justify-self:end;}
      #${LIVE_PANEL_ID} .lv-remove{font-size:14px;line-height:18px;color:var(--qm-dim);
        border:1px solid var(--qm-line);border-radius:4px;width:18px;height:22px;
        display:inline-flex;align-items:center;justify-content:center;cursor:pointer;box-sizing:border-box;}
      #${LIVE_PANEL_ID} .lv-remove:hover{color:var(--qm-danger);border-color:var(--qm-danger);}
      #${LIVE_PANEL_ID} .lv-like{font-size:12px;color:#fb7299;border:1px solid #fb7299;
        border-radius:4px;padding:0;cursor:pointer;white-space:nowrap;box-sizing:border-box;
        width:38px;height:22px;line-height:18px;display:inline-flex;align-items:center;
        justify-content:center;}
      #${LIVE_PANEL_ID} .lv-like:hover{background:#fb7299;color:#fff;}
      #${LIVE_PANEL_ID} .lv-like.done{color:var(--qm-dim);border-color:var(--qm-line);
        cursor:default;pointer-events:none;}
      #${LIVE_PANEL_ID} .lv-like.busy{color:var(--qm-dim);border-color:var(--qm-line);
        cursor:default;pointer-events:none;position:relative;overflow:hidden;}
      #${LIVE_PANEL_ID} .lv-like-fill{position:absolute;left:0;top:0;bottom:0;width:0;
        background:var(--qm-accent);opacity:.3;pointer-events:none;transition:width .4s ease;}
      #${LIVE_PANEL_ID} .lv-light{font-size:12px;color:#fb7299;border:1px solid #fb7299;
        border-radius:4px;padding:0;cursor:pointer;white-space:nowrap;box-sizing:border-box;
        width:38px;height:22px;line-height:18px;display:inline-flex;align-items:center;
        justify-content:center;}
      #${LIVE_PANEL_ID} .lv-light:hover{background:#fb7299;color:#fff;}
      #${LIVE_PANEL_ID} .lv-light.done{color:var(--qm-dim);border-color:var(--qm-line);
        cursor:default;pointer-events:none;}
      #${LIVE_PANEL_ID} .lv-light.busy{color:var(--qm-dim);border-color:var(--qm-line);
        cursor:default;pointer-events:none;}
      #${LIVE_PANEL_ID} .lv-share{font-size:12px;color:#fb7299;border:1px solid #fb7299;
        border-radius:4px;padding:0;cursor:pointer;white-space:nowrap;box-sizing:border-box;
        width:38px;height:22px;line-height:18px;display:inline-flex;align-items:center;
        justify-content:center;}
      #${LIVE_PANEL_ID} .lv-share:hover{background:#fb7299;color:#fff;}
      #${LIVE_PANEL_ID} .lv-share.done{color:var(--qm-dim);border-color:var(--qm-line);
        cursor:default;pointer-events:none;}
      #${LIVE_PANEL_ID} .lv-share.busy{color:var(--qm-dim);border-color:var(--qm-line);
        cursor:default;pointer-events:none;}
      #${LIVE_PANEL_ID} .lv-spin{width:9px;height:9px;border:2px solid currentColor;
        border-top-color:transparent;border-radius:50%;animation:qmdmb-rp-spin .7s linear infinite;
        pointer-events:none;display:inline-block;}
      ${P('.hd')}{position:relative;padding-right:56px;font-size:15px;font-weight:600;color:var(--qm-title);margin-bottom:10px;}
      ${P('.x')}{position:absolute;right:0;top:1px;width:16px;height:16px;line-height:16px;text-align:center;
        color:var(--qm-dim);cursor:pointer;font-size:15px;font-weight:400;border-radius:4px;}
      ${P('.x:hover')}{color:var(--qm-title);background:var(--qm-hover);}
      ${P('.lb')}{position:absolute;right:48px;top:1px;box-sizing:border-box;height:16px;line-height:14px;
        padding:0 5px;color:#fb7299;border:1px solid #fb7299;border-radius:4px;
        cursor:pointer;font-size:12px;font-weight:400;}
      ${P('.lb.on')}{background:rgba(251,114,153,.18);}
      ${P('.lb:hover')}{background:#fb7299;color:#fff;}
      ${P('.pb')}{position:absolute;right:48px;top:1px;box-sizing:border-box;height:16px;line-height:14px;
        padding:0 5px;color:#fb7299;border:1px solid #fb7299;border-radius:4px;
        cursor:pointer;font-size:12px;font-weight:400;}
      ${P('.pb:hover')}{background:#fb7299;color:#fff;}
      ${P('.rf')}{position:absolute;right:24px;top:1px;box-sizing:border-box;width:20px;height:16px;
        line-height:14px;text-align:center;color:#fb7299;border:1px solid #fb7299;border-radius:4px;
        cursor:pointer;font-size:12px;font-weight:400;}
      ${P('.rf:hover')}{background:#fb7299;color:#fff;}
      ${P('.rf.on')}{opacity:.45;cursor:default;}
      #${PANEL_ID} .hd{padding-right:56px;cursor:move;user-select:none;}
      #${PANEL_ID} .hd.has-pb{padding-right:84px;}
      #${PANEL_ID} .hd .x,#${PANEL_ID} .hd .rf,
      #${PANEL_ID} .hd .pb{cursor:pointer;}
      ${P('.tag')}{font-size:12px;color:#fb7299;border:1px solid #fb7299;border-radius:4px;
        padding:1px 6px;margin-left:8px;vertical-align:middle;}
      ${P('.dim')}{color:var(--qm-dim);font-size:12px;}
      #${BEAT_ID}{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
      ${P('.save')}{margin:8px 0 0;color:var(--qm-gold);font-size:13px;}
      ${P('.save b')}{color:var(--qm-gold2);font-size:15px;}
      ${P('.save-off')}{color:var(--qm-dim);font-size:12px;}
      ${P('.bar')}{height:8px;background:var(--qm-line2);border-radius:5px;overflow:hidden;margin:8px 0;}
      ${P('.bar i')}{display:block;height:100%;background:linear-gradient(90deg,#fb7299,#ffb0c6);border-radius:5px;}
      ${P('.row')}{margin:4px 0;}
      ${P('.tasks')}{margin-top:10px;border-top:1px dashed var(--qm-line);padding-top:8px;}
      ${P('.tasks .tt')}{color:#fb7299;font-weight:600;margin-bottom:6px;}
      ${P('.tasks .task')}{margin:8px 0;}
      ${P('.t-row')}{display:grid;grid-template-columns:122px minmax(0,1fr);
        align-items:baseline;column-gap:10px;min-width:0;}
      ${P('.t-row .n')}{min-width:0;color:var(--qm-title);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
      ${P('.t-meta')}{min-width:0;color:var(--qm-dim);font-size:12px;overflow:hidden;
        text-overflow:ellipsis;white-space:nowrap;text-align:right;}
      ${P('.t-meta b')}{color:var(--qm-accent);font-weight:600;}
      ${P('.journey')}{margin-top:10px;border-top:1px dashed var(--qm-line);padding-top:8px;}
      ${P('.journey .tt')}{color:#fb7299;font-weight:600;margin-bottom:6px;}
      ${P('.journey .tt .dim')}{font-weight:400;margin-left:6px;}
      ${P('.jseg')}{display:flex;gap:4px;margin:8px 0 0;}
      ${P('.jseg i')}{flex:1 1 0;height:8px;border-radius:3px;background:var(--qm-line2);}
      ${P('.jseg i.on')}{background:linear-gradient(90deg,#fb7299,#ffb0c6);}
      ${P('.gain')}{margin-top:10px;border-top:1px dashed var(--qm-line);padding-top:8px;}
      ${P('.gain .tt')}{color:#fb7299;font-weight:600;margin-bottom:6px;}
      ${P('.g-row')}{display:flex;align-items:center;gap:8px;margin:5px 0;}
      ${P('.gname')}{flex:1 1 auto;min-width:0;color:var(--qm-title);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
      ${P('.gcnt')}{flex:0 0 auto;font-size:12px;color:var(--qm-dim);}
      ${P('.gplus')}{flex:0 0 auto;color:var(--qm-green);font-weight:600;}
      ${P('.g-sum')}{margin-top:7px;font-size:12px;color:var(--qm-dim);}
      ${P('.g-sum b')}{color:var(--qm-gold2);font-size:14px;}
      ${P('.rp')}{margin-top:10px;border-top:1px dashed var(--qm-line);padding-top:8px;}
      ${P('.rp .tt')}{position:relative;padding-right:84px;color:#fb7299;font-weight:600;margin-bottom:6px;}
      ${P('.rp-item')}{margin:5px 0;}
      #${RADAR_ID} .rd-list .rp-item{border-top:1px dashed var(--qm-line);
        padding-top:8px;margin-top:8px;}
      ${P('.rp-row')}{display:flex;align-items:center;gap:8px;}
      ${P('.rp-meta')}{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;}
      ${P('.rp-title')}{color:var(--qm-title);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
      ${P('.rp-won')}{display:inline-block;margin-right:4px;padding:0 5px;line-height:16px;
        color:#fb7299;border:1px solid #fb7299;border-radius:4px;cursor:default;user-select:none;}
      ${P('.rp-won.miss')}{color:var(--qm-dim);border-color:var(--qm-dim);}
      ${P('.rp-sender')}{color:#fb7299;text-decoration:none;}
      ${P('.rp-sender:hover')}{text-decoration:underline;}
      ${P('.rp-top')}{display:flex;align-items:center;gap:6px;min-width:0;}
      ${P('.rp-anchor')}{flex:0 1 auto;min-width:0;color:#fb7299;font-weight:600;
        overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
      ${P('.rp-on')}{flex:0 0 auto;color:var(--qm-dim);font-size:12px;
        overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
      ${P('.rp-award')}{color:var(--qm-dim);font-size:12px;white-space:normal;word-break:break-word;}
      ${P('.rp-total')}{color:var(--qm-gold2);font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
      ${P('.rp-err')}{color:var(--qm-danger);font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
      ${P('.rp-left')}{flex:0 0 auto;font-size:12px;color:var(--qm-dim);min-width:34px;text-align:right;}
      ${P('.rp-go')},${P('.rp-win')}{flex:0 0 auto;font-size:12px;color:#fb7299;border:1px solid #fb7299;
        border-radius:4px;padding:1px 8px;cursor:pointer;white-space:nowrap;text-decoration:none;}
      ${P('.rp-go:hover')},${P('.rp-win:hover')}{background:#fb7299;color:#fff;}
      ${P('.rp-x')}{flex:0 0 auto;font-size:12px;color:#fb7299;border:1px solid #fb7299;
        border-radius:4px;padding:1px 8px;cursor:pointer;white-space:nowrap;}
      ${P('.rp-x:hover')}{background:#fb7299;color:#fff;}
      ${P('.rp-tag')}{flex:0 0 auto;font-size:12px;border-radius:4px;padding:1px 6px;}
      ${P('.rp-tag.ok')}{color:#fb7299;border:1px solid #fb7299;}
      ${P('.rp-tag.wait')}{color:var(--qm-warn);border:1px solid var(--qm-warn);}
      ${P('.rp-tag.bad')}{color:var(--qm-danger);border:1px solid var(--qm-danger);}
      ${P('.rp-cond')}{flex:0 0 auto;font-size:12px;color:var(--qm-dim);border:1px dashed var(--qm-line);
        border-radius:4px;padding:0 5px;}
      ${P('.rp-cond-warn')}{color:var(--qm-warn);border-color:var(--qm-warn);}
      #${RPWIN_ID}{position:fixed;inset:0;z-index:2147483100;display:flex;align-items:center;
        justify-content:center;background:rgba(0,0,0,.35);}
      #${RPWIN_ID} .box{box-sizing:border-box;width:max-content;min-width:220px;
        max-width:calc(100vw - 40px);max-height:70vh;
        display:flex;flex-direction:column;background:var(--qm-panel-bg);border:1px solid var(--qm-accent);
        border-radius:10px;color:var(--qm-text);padding:12px 14px;
        font:13px/1.6 -apple-system,"Microsoft YaHei",sans-serif;box-shadow:0 4px 20px var(--qm-shadow);}
      #${RPWIN_ID} .hd{position:relative;padding-right:56px;font-size:15px;font-weight:600;color:var(--qm-title);margin-bottom:10px;}
      #${RPWIN_ID} .x{position:absolute;right:0;top:1px;width:16px;height:16px;line-height:16px;text-align:center;
        color:var(--qm-dim);cursor:pointer;font-size:15px;font-weight:400;border-radius:4px;}
      #${RPWIN_ID} .x:hover{color:var(--qm-title);background:var(--qm-hover);}
      #${RPWIN_ID} .wl{flex:1 1 auto;overflow-y:auto;min-height:0;display:grid;
        grid-template-columns:max-content max-content max-content;column-gap:10px;row-gap:6px;
        align-items:center;align-content:start;justify-content:start;}
      #${RPWIN_ID} .wl .dim{grid-column:1 / -1;}
      #${RPWIN_ID} .wn{color:var(--qm-text);overflow:hidden;text-overflow:ellipsis;max-width:150px;
        text-decoration:none;cursor:pointer;}
      #${RPWIN_ID} .wn:hover{text-decoration:underline;}
      #${RPWIN_ID} .wn.self{color:var(--qm-gold2);font-weight:600;}
      #${RPWIN_ID} .wp{color:var(--qm-dim);}
      #${RPWIN_ID} .wc{color:var(--qm-dim);justify-self:end;}
      ${P('.off')}{color:var(--qm-warn);} ${P('.on')}{color:var(--qm-green);} ${P('.unk')}{color:var(--qm-unknown);}
      ${P('.rp-auto')},${P('.rp-clear')}{position:absolute;top:0;box-sizing:border-box;width:36px;height:16px;
        display:flex;align-items:center;justify-content:center;
        color:#fb7299;border:1px solid #fb7299;border-radius:4px;
        cursor:pointer;font-size:12px;font-weight:400;}
      ${P('.rp-auto')}{right:0;}
      ${P('.rp-clear')}{right:40px;}
      ${P('.rp-auto.on')}{background:rgba(251,114,153,.18);}
      ${P('.rp-auto:hover')},${P('.rp-clear:hover')}{background:#fb7299;color:#fff;}
      ${P('.rp-spin')}{width:9px;height:9px;border:2px solid currentColor;border-top-color:transparent;
        border-radius:50%;animation:qmdmb-rp-spin .7s linear infinite;pointer-events:none;}
      @keyframes qmdmb-rp-spin{to{transform:rotate(360deg)}}
      #${RADAR_ID}{display:flex;flex-direction:column;box-sizing:border-box;width:330px;}
      #${RADAR_ID} .rd-areas{display:flex;flex-wrap:wrap;gap:4px 6px;margin-bottom:6px;}
      #${RADAR_ID} .rd-nums{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px;}
      #${RADAR_ID} .rd-btn{font-size:12px;color:var(--qm-dim);border:1px solid var(--qm-line);
        border-radius:4px;padding:0 6px;cursor:pointer;user-select:none;}
      #${RADAR_ID} .rd-btn:hover{color:var(--qm-title);border-color:var(--qm-accent2);}
      #${RADAR_ID} .rd-btn.on{color:#fb7299;border-color:#fb7299;}
      #${RADAR_ID} .rd-run{margin-left:auto;color:#fb7299;border-color:#fb7299;}
      #${RADAR_ID} .rd-run.on{color:var(--qm-dim);border-color:var(--qm-line);}
      #${RADAR_ID} .rd-stat{font-size:12px;color:var(--qm-dim);margin-bottom:6px;
        overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
      #${RADAR_ID} .rd-list{flex:1 1 auto;overflow-y:auto;min-height:0;}
      #${PANEL_ID} .tabs{display:flex;gap:2px;margin:0 0 8px;border-bottom:1px solid var(--qm-line);}
      #${PANEL_ID} .tab{padding:3px 10px;font-size:13px;color:var(--qm-dim);cursor:pointer;
        border-radius:6px 6px 0 0;user-select:none;white-space:nowrap;}
      #${PANEL_ID} .tab:hover{color:var(--qm-title);background:var(--qm-hover);}
      #${PANEL_ID} .tab.on{color:var(--qm-accent);background:var(--qm-accent-bg);font-weight:600;}
      #${PANEL_ID} #${LIVE_PANEL_ID},#${PANEL_ID} #${RADAR_ID}{position:static;left:auto;bottom:auto;z-index:auto;
        width:auto;max-width:none;max-height:none;background:none;border:0;border-radius:0;padding:0;box-shadow:none;}
      #${PANEL_ID} #${LIVE_PANEL_ID} .list{max-width:100%;overflow-x:auto;}
      #${PANEL_ID} #${RADAR_ID} .rd-list{max-height:340px;}
      #${PANEL_ID} .settings .set-sec{margin:0 0 12px;border-top:1px dashed var(--qm-line);padding-top:8px;}
      #${PANEL_ID} .settings .set-sec:first-child{border-top:0;padding-top:0;}
      #${PANEL_ID} .settings .set-tt{color:var(--qm-accent);font-weight:600;margin-bottom:4px;}
      #${PANEL_ID} .settings .set-row{display:flex;align-items:center;gap:8px;margin:7px 0;}
      #${PANEL_ID} .settings .set-name{flex:1 1 auto;min-width:0;color:var(--qm-title);}
      #${PANEL_ID} .settings .set-desc{color:var(--qm-dim);font-size:12px;margin-top:2px;}
      #${PANEL_ID} .settings input[type=checkbox]{accent-color:var(--qm-accent);}
      #${PANEL_ID} .settings select{background:var(--qm-input);color:var(--qm-text);
        border:1px solid var(--qm-line);border-radius:4px;padding:2px 6px;max-width:190px;font-size:12px;}
      #${PANEL_ID} .set-dd{position:relative;flex:0 0 auto;min-width:150px;max-width:210px;}
      #${PANEL_ID} .set-dd-cur{position:relative;display:block;padding:2px 18px 2px 6px;font-size:12px;
        line-height:16px;color:var(--qm-text);background:var(--qm-dd-bg);border:1px solid var(--qm-line);
        border-radius:4px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
      #${PANEL_ID} .set-dd-cur::after{content:'▾';position:absolute;right:5px;top:50%;
        transform:translateY(-50%);font-size:10px;color:var(--qm-dim);}
      #${PANEL_ID} .set-dd-list{display:none;position:absolute;left:0;right:0;top:100%;z-index:20;
        margin-top:4px;max-height:148px;overflow-y:auto;box-shadow:0 4px 16px var(--qm-shadow);
        background:var(--qm-dd-bg);border:1px solid var(--qm-line);border-radius:4px;padding:2px 0;}
      #${PANEL_ID} .set-dd.open .set-dd-list{display:block;}
      #${PANEL_ID} .set-dd-item{display:block;padding:1px 8px;font-size:12px;line-height:18px;
        color:var(--qm-text);cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
      #${PANEL_ID} .set-dd-item:hover{background:var(--qm-hover);}
      #${PANEL_ID} .set-dd-item.on{color:var(--qm-accent);}
      #${PANEL_ID} .settings .set-num{width:72px;box-sizing:border-box;
        background:var(--qm-dd-bg);color:var(--qm-text);border:1px solid var(--qm-line);
        border-radius:4px;padding:2px 6px;font-size:12px;}
      #${PANEL_ID} .settings .seg{display:inline-flex;border:1px solid var(--qm-accent);border-radius:4px;overflow:hidden;}
      #${PANEL_ID} .settings .seg span{padding:1px 8px;font-size:12px;color:var(--qm-accent);cursor:pointer;}
      #${PANEL_ID} .settings .seg span.on{background:var(--qm-accent);color:#fff;}
      #${PANEL_ID} .settings .set-range{width:120px;accent-color:var(--qm-accent);}
      #${PANEL_ID} .settings .set-val{color:var(--qm-dim);font-size:12px;
        min-width:34px;text-align:right;}
      #${PANEL_ID} .settings .set-btn{display:inline-block;padding:1px 8px;font-size:12px;
        color:var(--qm-accent);border:1px solid var(--qm-accent);border-radius:4px;cursor:pointer;user-select:none;}
      #${PANEL_ID} .settings .set-btn:hover{background:var(--qm-accent);color:#fff;}
      #${PANEL_ID} .tab-note{color:var(--qm-dim);font-size:12px;margin:0 0 8px;}
      #${PANEL_ID} .sc-note{display:flex;align-items:center;gap:8px;}
      #${PANEL_ID} .sc-refresh,#${PANEL_ID} .rk-refresh{margin-left:auto;font-size:12px;
        color:var(--qm-accent);border:1px solid var(--qm-accent);border-radius:4px;
        padding:0 8px;cursor:pointer;user-select:none;white-space:nowrap;}
      #${PANEL_ID} .sc-refresh:hover,#${PANEL_ID} .rk-refresh:hover{background:var(--qm-accent);color:#fff;}
      #${PANEL_ID} .rk-search{margin-left:auto;width:130px;box-sizing:border-box;height:20px;
        background:var(--qm-dd-bg);color:var(--qm-text);border:1px solid var(--qm-line);
        border-radius:4px;padding:0 6px;font-size:12px;}
      #${PANEL_ID} .sc-note .rk-refresh{margin-left:0;}
      #${PANEL_ID} .rk-note{position:sticky;top:0;z-index:3;background:var(--qm-dd-bg);
        padding:2px 0 5px;margin-bottom:3px;}
      #${PANEL_ID} .rk-hit-count{font-size:12px;color:#fb7299;border:1px solid #fb7299;
        border-radius:4px;padding:0 6px;line-height:16px;cursor:pointer;user-select:none;
        white-space:nowrap;}
      #${PANEL_ID} .rk-hit-count.none{color:var(--qm-dim);border-color:var(--qm-line);
        cursor:default;}
      #${PANEL_ID} .rk-row.rk-hit{background:rgba(251,114,153,.14);border-radius:4px;
        box-shadow:0 0 0 1px rgba(251,114,153,.45) inset;}
      #${PANEL_ID} .rk-row.rk-hit-cur{background:rgba(251,114,153,.3);border-radius:4px;
        box-shadow:0 0 0 1px #fb7299 inset;}
      #${PANEL_ID} .rk-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);}
      #${PANEL_ID} .rk-col{min-width:0;padding-right:10px;}
      #${PANEL_ID} .rk-col + .rk-col{border-left:1px solid #fb7299;padding-left:10px;padding-right:0;}
      #${PANEL_ID} .rk-tt{font-size:13px;font-weight:600;color:#fb7299;margin:0 0 6px;}
      #${PANEL_ID} .rk-list{display:flex;flex-direction:column;gap:6px;}
      #${PANEL_ID} .rk-row{display:flex;align-items:center;gap:5px;min-width:0;}
      #${PANEL_ID} .rk-no{flex:0 0 auto;width:16px;text-align:center;font-size:12px;
        color:var(--qm-dim);}
      #${PANEL_ID} .rk-no.top{color:var(--qm-accent);font-weight:600;}
      #${PANEL_ID} .rk-av{flex:0 0 auto;width:24px;height:24px;border-radius:50%;
        object-fit:cover;background:rgba(0,0,0,.12);}
      #${PANEL_ID} .rk-info{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:4px;}
      #${PANEL_ID} .rk-name{font-size:12px;color:var(--qm-title);overflow:hidden;
        text-overflow:ellipsis;white-space:nowrap;text-decoration:none;}
      #${PANEL_ID} a.rk-name:hover{text-decoration:underline;}
      #${PANEL_ID} .rk-val{flex:0 0 auto;font-size:12px;color:var(--qm-dim);}
      #${PANEL_ID} .rk-tt-row{display:flex;align-items:center;justify-content:space-between;
        gap:6px;margin:0 0 6px;min-height:18px;}
      #${PANEL_ID} .rk-tt-row .rk-tt{margin:0;}
      #${PANEL_ID} .rk-dsort{font-size:11px;color:var(--qm-accent);border:1px solid var(--qm-accent);
        border-radius:4px;padding:0 6px;line-height:16px;cursor:pointer;user-select:none;
        white-space:nowrap;}
      #${PANEL_ID} .rk-dsort.off{color:var(--qm-dim);border-color:var(--qm-line);}
      #${PANEL_ID} .rk-act{display:flex;align-items:center;gap:4px;flex:0 1 auto;
        min-width:0;overflow:hidden;}
      #${PANEL_ID} .rk-sort{font-size:11px;color:var(--qm-accent);
        border:1px solid var(--qm-accent);border-radius:4px;padding:0 6px;
        line-height:16px;cursor:pointer;user-select:none;white-space:nowrap;}
      #${PANEL_ID} .rk-sort:hover{background:var(--qm-accent);color:#fff;}
      #${PANEL_ID} .rk-sort.on{background:var(--qm-accent);color:#fff;}
      #${PANEL_ID} .rk-row-gd{display:grid;grid-template-columns:16px 24px minmax(0,1fr) 62px 42px;
        column-gap:5px;align-items:center;}
      #${PANEL_ID} .rk-score-col{text-align:right;font-size:11px;color:var(--qm-gold2);
        overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
      #${PANEL_ID} .rk-days-col{text-align:right;font-size:11px;color:var(--qm-dim);
        white-space:nowrap;}
      #${PANEL_ID} .rk-empty{padding:12px 0;text-align:center;}
      #${PANEL_ID} .sc-list{display:flex;flex-direction:column;gap:8px;}
      #${PANEL_ID} .sc-item{border-radius:8px;cursor:pointer;user-select:none;
        overflow:hidden;transition:opacity .15s;}
      #${PANEL_ID} .sc-item.off{opacity:.35;filter:grayscale(1);}
      #${PANEL_ID} .sc-top{border:1px solid;border-bottom:0;border-radius:8px 8px 0 0;
        padding:8px;background-position:top right;background-size:cover;background-repeat:no-repeat;}
      #${PANEL_ID} .sc-hd{display:flex;align-items:center;gap:8px;min-width:0;}
      #${PANEL_ID} .sc-av{position:relative;width:36px;height:36px;flex:0 0 auto;}
      #${PANEL_ID} .sc-face{position:absolute;left:0;top:0;width:36px;height:36px;
        border-radius:50%;object-fit:cover;background:rgba(0,0,0,.12);}
      #${PANEL_ID} .sc-frame{position:absolute;left:50%;top:50%;width:46px;height:46px;
        transform:translate(-50%,-50%);pointer-events:none;}
      #${PANEL_ID} .sc-ud{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px;}
      #${PANEL_ID} .sc-row{display:flex;align-items:center;gap:5px;min-width:0;}
      #${PANEL_ID} .sc-medal{display:inline-flex;align-items:center;gap:3px;flex:0 0 auto;
        height:16px;padding:0 5px;border:1px solid;border-radius:8px;
        color:#fff;font-size:11px;line-height:14px;overflow:hidden;}
      #${PANEL_ID} .sc-medal.has-icon{padding:0 5px 0 2px;}
      #${PANEL_ID} .sc-medal.none{background:transparent;border-color:var(--qm-line);color:var(--qm-dim);}
      #${PANEL_ID} .sc-medal b{font-weight:400;}
      #${PANEL_ID} .sc-guard{display:inline-flex;align-items:center;justify-content:center;
        width:12px;height:12px;border-radius:50%;color:#fff;font-style:normal;flex:0 0 auto;}
      #${PANEL_ID} .sc-name{font-size:13px;font-weight:600;overflow:hidden;
        text-overflow:ellipsis;white-space:nowrap;text-decoration:none;}
      #${PANEL_ID} a.sc-name:hover{text-decoration:underline;}
      #${PANEL_ID} .sc-price{font-size:12px;font-weight:600;}
      #${PANEL_ID} .sc-time{font-size:12px;color:var(--qm-dim);flex:0 0 auto;}
      #${PANEL_ID} .sc-msg{border-radius:0 0 8px 8px;padding:8px;font-size:13px;
        line-height:1.6;word-break:break-word;white-space:pre-wrap;
        user-select:text;cursor:text;}
      #${PANEL_ID} .sc-empty{padding:12px 0;text-align:center;}
      [data-qmdmb-gift-folded]{display:none!important;}
      .qmdmb-gift-switch{cursor:pointer;}
      #${PANEL_ID} .body,#${RPWIN_ID} .wl{
        margin:0 -14px;padding:0 14px;overscroll-behavior:contain;}
      #${BTN_ID}{display:inline-flex;align-items:center;justify-content:center;
        font-size:13px;line-height:1;cursor:pointer;user-select:none;}
      #${BTN_ID}.qmdmb-entry-seg{flex:0 0 auto;height:22px;padding:0;border:0;box-sizing:border-box;}
      #${BTN_ID}.qmdmb-entry-seg ~ .left-part{box-sizing:border-box!important;min-width:0!important;
        flex:0 0 auto!important;margin-left:-3px!important;
        border-image-slice:0 15% 0 21% fill!important;
        border-image-width:0 7px 0 0!important;
        -webkit-clip-path:polygon(5px 0,100% 0,100% 100%,0 100%);
        clip-path:polygon(5px 0,100% 0,100% 100%,0 100%);}
      #${BTN_ID}.qmdmb-entry-seg ~ .right-part{box-sizing:border-box!important;flex:0 0 auto!important;}
      #${BTN_ID}.qmdmb-entry-seg ~ .left-part .fans-follow-text,
      #${BTN_ID}.qmdmb-entry-seg ~ .left-part .fans-expired-text,
      #${BTN_ID}.qmdmb-entry-seg ~ .right-part .guard-on-text,
      #${BTN_ID}.qmdmb-entry-seg ~ .right-part .guard-expired-text{display:none!important;}
      #${BTN_ID}.qmdmb-entry-solo{height:22px;padding:0 9px;border-radius:11px;
        background:#f69;color:#fff;margin-right:8px;}
      html[lab-style*=dark] #${BTN_ID}.qmdmb-entry-solo.qmdmb-entry-off{
        background:var(--bg3,#0a0b0c);color:var(--text2,#a2a7ae);}
    `;
    document.head.appendChild(st);
  }

  const SIZE_STORE = 'qmdmb-panel-size';
  const RESIZE_HTML = '<span class="rs" title="拖动调整面板大小"></span>';
  const PANEL_MIN_W = 220;
  const PANEL_MIN_H = 140;
  const PANEL_H = 750;
  let panelSizes = {};

  function sizeLoad() {
    try {
      const o = JSON.parse(localStorage.getItem(SIZE_STORE) || 'null');
      if (!o || typeof o !== 'object') return;
      Object.keys(o).forEach((k) => {
        const v = o[k] || {};
        const w = rpNum(v.w);
        const h = rpNum(v.h);
        const out = {};
        if (w >= PANEL_MIN_W && h >= PANEL_MIN_H) {
          out.w = w;
          out.h = h;
        }
        if (k === PANEL_ID && v.x != null && v.y != null) {
          const x = Number(v.x);
          const y = Number(v.y);
          if (Number.isFinite(x) && Number.isFinite(y)) {
            out.x = x;
            out.y = y;
          }
        }
        if (Object.keys(out).length) panelSizes[k] = out;
      });
    } catch (e) {}
  }

  function sizeSave() {
    try {
      localStorage.setItem(SIZE_STORE, JSON.stringify(panelSizes));
    } catch (e) {}
  }

  let panelPlaced = false;
  let panelDragMovedAt = 0;
  let panelResizing = false;

  function panelDefaultWidth() {
    return Math.max(PANEL_MIN_W, Math.min(560, window.innerWidth - 40));
  }

  function panelMaxHeight() {
    return Math.max(PANEL_MIN_H, Math.min(PANEL_H, window.innerHeight - 40));
  }

  function clampPanel(p) {
    if (!p) return;
    const r = p.getBoundingClientRect();
    const maxL = Math.max(10, window.innerWidth - r.width - 10);
    const maxT = Math.max(10, window.innerHeight - r.height - 10);
    let l = parseFloat(p.style.left);
    let t = parseFloat(p.style.top);
    if (!Number.isFinite(l)) l = r.left;
    if (!Number.isFinite(t)) t = r.top;
    l = Math.min(Math.max(10, l), maxL);
    t = Math.min(Math.max(10, t), maxT);
    p.style.left = Math.round(l) + 'px';
    p.style.top = Math.round(t) + 'px';
  }

  function centerPanel(p) {
    const r = p.getBoundingClientRect();
    p.style.left = Math.max(10, Math.round((window.innerWidth - r.width) / 2)) + 'px';
    p.style.top = Math.max(10, Math.round((window.innerHeight - r.height) / 2)) + 'px';
  }

  function placePanel(p) {
    const sz = panelSizes[PANEL_ID];
    if (!panelPlaced && sz && Number.isFinite(sz.x) && Number.isFinite(sz.y)) {
      p.style.left = Math.round(sz.x) + 'px';
      p.style.top = Math.round(sz.y) + 'px';
      panelPlaced = true;
    } else if (!panelPlaced) {
      centerPanel(p);
      panelPlaced = true;
    }
    clampPanel(p);
  }

  function savePanelPos(p) {
    if (!p) return;
    const r = p.getBoundingClientRect();
    const sz = panelSizes[PANEL_ID] || {};
    sz.x = Math.round(r.left);
    sz.y = Math.round(r.top);
    panelSizes[PANEL_ID] = sz;
    sizeSave();
  }

  function onPanelDragStart(e) {
    if (e.button !== 0) return;
    const p = e.currentTarget;
    const t = e.target;
    if (!p || !t || !t.closest) return;
    if (!t.closest('.hd')) return;
    if (t.closest('.x,.rf,.sh,.pb,.lb,.rs')) return;
    e.preventDefault();
    const r = p.getBoundingClientRect();
    const x0 = e.clientX;
    const y0 = e.clientY;
    const l0 = r.left;
    const t0 = r.top;
    const move = (ev) => {
      const maxL = Math.max(10, window.innerWidth - p.offsetWidth - 10);
      const maxT = Math.max(10, window.innerHeight - p.offsetHeight - 10);
      p.style.left = Math.min(Math.max(10, l0 + ev.clientX - x0), maxL) + 'px';
      p.style.top = Math.min(Math.max(10, t0 + ev.clientY - y0), maxT) + 'px';
      panelDragMovedAt = Date.now();
    };
    const up = () => {
      document.removeEventListener('mousemove', move, true);
      document.removeEventListener('mouseup', up, true);
      panelDragMovedAt = Date.now();
      savePanelPos(p);
    };
    document.addEventListener('mousemove', move, true);
    document.addEventListener('mouseup', up, true);
  }

  function ensurePanelBackdrop() {
    if (document.getElementById(BACKDROP_ID)) return;
    const bg = document.createElement('div');
    bg.id = BACKDROP_ID;
    bg.addEventListener('click', () => {
      if (Date.now() - panelDragMovedAt < 250) return;
      closePanel();
    });
    document.documentElement.appendChild(bg);
  }

  function removePanelBackdrop() {
    const bg = document.getElementById(BACKDROP_ID);
    if (bg) bg.remove();
  }

  function closePanel() {
    const p = document.getElementById(PANEL_ID);
    if (!p) {
      removePanelBackdrop();
      return;
    }
    const keepRp = !!(rpAuto && SETTINGS.rpBackground);
    stopCounters(keepRp);
    if (!keepRp) autoStop();
    stopLiveTimer();
    stopRadarTimer();
    closeWinPanel();
    p.remove();
    removePanelBackdrop();
    panelPlaced = false;
  }

  function onResizeDown(e) {
    const t = e.target;
    if (!t || !t.classList || !t.classList.contains('rs')) return;
    const el = t.parentElement;
    if (!el || !el.id) return;
    e.preventDefault();
    panelResizing = true;
    const r = el.getBoundingClientRect();
    const x0 = e.clientX;
    const y0 = e.clientY;
    const w0 = r.width;
    const h0 = r.height;
    const isMain = el.id === PANEL_ID;
    const move = (ev) => {
      const avail = Math.max(PANEL_MIN_W, Math.round(window.innerWidth - r.left - 10));
      const availH = Math.max(PANEL_MIN_H, Math.round(isMain
        ? window.innerHeight - r.top - 10
        : window.innerHeight - 20));
      const w = Math.max(PANEL_MIN_W, Math.min(Math.round(w0 + ev.clientX - x0), avail));
      const h = Math.max(PANEL_MIN_H, Math.min(Math.round(isMain
        ? h0 + (ev.clientY - y0)
        : h0 - (ev.clientY - y0)), availH));
      const cur = panelSizes[el.id] || {};
      const next = { w: w, h: h };
      if (cur.x != null) { next.x = cur.x; next.y = cur.y; }
      panelSizes[el.id] = next;
      el.style.width = w + 'px';
      if (isMain) {
        el.style.height = h + 'px';
        el.style.maxHeight = h + 'px';
        const rect = el.getBoundingClientRect();
        panelSizes[el.id].x = Math.round(rect.left);
        panelSizes[el.id].y = Math.round(rect.top);
      } else {
        el.style.maxHeight = h + 'px';
      }
      if (document.getElementById(RADAR_ID)) syncRadarBox();
      if (document.getElementById(RPWIN_ID)) syncWinBox();
      if (document.getElementById(LIVE_PANEL_ID)) syncLiveBox();
    };
    const up = () => {
      document.removeEventListener('mousemove', move, true);
      document.removeEventListener('mouseup', up, true);
      panelResizing = false;
      sizeSave();
    };
    document.addEventListener('mousemove', move, true);
    document.addEventListener('mouseup', up, true);
  }

  function secToggle() {
    return '';
  }

  function secWrap(key, html) {
    return '<div class="sec-body" data-sec="' + key + '">' + html + '</div>';
  }

  function taskMetaHtml(reward, n, m) {
    const parts = [];
    if (reward) parts.push(esc(reward));
    if (n != null && m != null) {
      parts.push('每日上限 <b>' + esc(String(n)) + '/' + esc(String(m)) + '</b>');
    }
    return parts.join(' · ');
  }

  function shareTaskHtml(done) {
    return '<div class="task"><div class="t-row"><span class="n">分享</span>' +
      '<span class="t-meta">' + taskMetaHtml('+2亲密度', done ? 1 : 0, 1) + '</span></div></div>';
  }

  function tasksHtml(tasks, shareDone) {
    const rows = tasks.map((t) => {
      const type = t.jump_type;
      const task = TASKS[type] || {};
      const name = task.text || t.title || '任务';
      const mm = /(\d+)\s*\/\s*(\d+)/.exec(String(t.sub_title || ''));
      const meta = taskMetaHtml(task.reward || '', mm ? mm[1] : undefined, mm ? mm[2] : undefined);
      return '<div class="task"><div class="t-row"><span class="n">' + esc(name) + '</span>' +
        (meta ? '<span class="t-meta">' + meta + '</span>' : '') + '</div></div>';
    }).join('');
    return (rows || '<div class="dim">今日暂无可用任务</div>') +
      (shareDone == null ? '' : shareTaskHtml(!!shareDone));
  }

  function journeyHtml(info) {
    if (!info || !info.enable) return '';
    const total = Number(info.total_days) || 0;
    if (total <= 0) return '';
    const done = Math.min(Number(info.completed_days) || 0, total);

    let seg = '';
    for (let i = 0; i < total; i++) seg += '<i class="' + (i < done ? 'on' : '') + '"></i>';

    let stateRow = '';
    const left = (Number(info.task_intimacy_journey_gift_expire_ts) || 0) * 1000 - Date.now();
    if (info.has_task_intimacy_journey_gift && left > 0) {
      const days = Math.floor(left / DAY_MS);
      const hh = String(Math.floor((left % DAY_MS) / 3600000)).padStart(2, '0');
      const mm = String(Math.floor((left % 3600000) / 60000)).padStart(2, '0');
      stateRow = '<div class="save">旅程礼物已解锁 · 剩余 ' + (days >= 1 ? days + ' 天' : hh + ':' + mm) + ' 领取时限</div>';
    }

    return '<div class="journey"><div class="tt" data-sec="journey">' + secToggle('journey') +
      '亲密之旅<span class="dim">已完成 ' + done + ' / ' + total + ' 天</span></div>' +
      secWrap('journey', '<div class="jseg">' + seg + '</div>' + stateRow) + '</div>';
  }

  let beatUrl = '';
  let decodeFails = 0;
  let beatAt = 0;
  let beatPrev = 0;
  let beatGap = 0;
  let beatCount = 0;

  function notePageBeat(url) {
    const now = Date.now();
    if (beatUrl === url && beatPrev) beatGap = now - beatPrev;
    else { beatGap = 0; beatUrl = url; }
    beatPrev = now;
    beatAt = now;
    beatCount++;
  }

  function beatText() {
    const parts = [];
    if (!beatAt) {
      parts.push('WS心跳：等待页面心跳包');
    } else {
      const idle = Math.round((Date.now() - beatAt) / 1000);
      parts.push('WS心跳：' + (idle * 1000 <= BEAT_TIMEOUT_MS ? '正常' : '中断'), '最近 ' + idle + 's');
      if (beatGap > 0) parts.push('间隔 ' + Math.round(beatGap / 1000) + 's');
      parts.push('累计 ' + beatCount);
    }
    if (decodeFails) parts.push('解压失败 ' + decodeFails);
    return parts.join(' · ');
  }

  let watchServerSec = null;
  let watchLiveMs = 0;
  let watchLastAt = 0;
  let barCount = null;
  let countUid = 0;
  let countTimer = null;
  let countTick = 0;

  function roomLive() {
    return !!(renderArgs && renderArgs.room && renderArgs.room.liveStatus === 1);
  }

  function watchSec() {
    if (watchServerSec == null) return null;
    return watchServerSec + Math.floor(watchLiveMs / 1000);
  }

  function syncWatchSec(sec, cur) {
    if (sec == null) return;
    watchServerSec = cur != null && cur > sec ? cur : sec;
    watchLiveMs = 0;
  }

  function watchText(sec) {
    return '总观时：' + (sec / 3600).toFixed(2) + '小时(' + sec + '秒)';
  }

  function barText(n) {
    return '总发送弹幕数：' + n + '条';
  }

  function paintCounters() {
    const w = document.getElementById(WATCH_ID);
    const b = document.getElementById(BAR_ID);
    const t = document.getElementById(BEAT_ID);
    const sec = watchSec();
    if (w && sec != null) w.textContent = watchText(sec);
    if (b && barCount != null) b.textContent = barText(barCount);
    if (t) t.textContent = beatText();
    paintRedPackets();
  }

  function stopCounters(keepRp) {
    if (!keepRp) stopRpPoll();
    clearInterval(countTimer);
    countTimer = null;
    watchServerSec = null;
    watchLiveMs = 0;
    watchLastAt = 0;
    barCount = null;
    countTick = 0;
  }

  function startCounters(info, uid) {
    const prev = uid && uid === countUid ? watchSec() : null;
    stopCounters();
    if (info) {
      if (info.sec != null) {
        syncWatchSec(info.sec, prev);
        watchLastAt = Date.now();
      }
      barCount = info.bar;
    }
    countUid = uid;
    countTimer = setInterval(() => {
      const now = Date.now();
      if (watchLastAt && roomLive()) watchLiveMs += now - watchLastAt;
      watchLastAt = now;
      paintCounters();
      if (++countTick % RESYNC_TICKS === 0) resyncCounters();
    }, 1000);
  }

  async function resyncCounters() {
    if (!countUid || !document.getElementById(PANEL_ID)) return;
    const info = await fetchGuardActive(countUid);
    if (!info) return;
    syncWatchSec(info.sec, watchSec());
    if (info.bar != null) barCount = info.bar;
    paintCounters();
  }

  function watchHtml() {
    const sec = watchSec();
    if (sec == null) return '';
    return '<div class="row" id="' + WATCH_ID + '">' + watchText(sec) + '</div>';
  }

  function barHtml() {
    if (barCount == null) return '';
    return '<div class="row" id="' + BAR_ID + '">' + barText(barCount) + '</div>';
  }

  function beatHtml() {
    return '<div class="row dim" id="' + BEAT_ID + '">' + beatText() + '</div>';
  }

  function gainRowHtml(r) {
    return '<div class="g-row"><span class="gname">' + esc(r.name) + '</span>' +
      '<span class="gcnt">' + esc(r.mid) + '</span>' +
      (r.gained == null ? '' : '<span class="gplus">+' + r.gained + '</span>') + '</div>';
  }

  function gainHtml(tasks, medal, guard, coins, shareGain) {
    if (!tasks || !tasks.length) return '';
    const rows = [];
    tasks.forEach((t) => {
      const mm = /(\d+)\s*\/\s*(\d+)/.exec(String(t.sub_title || ''));
      if (!mm || !Number(mm[1])) return;
      const unit = (/亲密度\s*\+\s*(\d+)/.exec(String(t.add_text || '')) || [0, 0])[1];
      rows.push({
        name: (TASKS[t.jump_type] || {}).text || t.title || '任务',
        mid: mm[1] + '/' + mm[2],
        gained: Number(mm[1]) * Number(unit)
      });
    });
    giftRows.forEach((g) => rows.push({
      name: g.name,
      mid: '×' + g.num + (g.extra ? ' · 额外 +' + g.extra : ''),
      gained: g.battery + (g.extra || 0)
    }));
    if (Number(shareGain) > 0) {
      rows.push({ name: '分享', mid: '1/1', gained: Math.round(Number(shareGain) / (guard > 0 ? 1.5 : 1)) });
    }

    const sum = rows.reduce((a, r) => a + r.gained, 0);
    let body = rows.length ? rows.map(gainRowHtml).join('') : '<div class="dim">今日暂无亲密度增长</div>';
    if (coins > 0) body += gainRowHtml({ name: '投币', mid: '全站 ' + coins + ' 币', gained: null });

    let total = sum;
    let foot = '<div class="g-sum">明细合计 <b>+' + sum + '</b>';
    if (guard > 0) {
      const boosted = sum * 15 / 10;
      total = Math.floor(boosted);
      const kept = Math.round((boosted - total) * 10) / 10;
      foot += ' ×1.5 = ' + (kept > 0
        ? boosted + '（<b>' + total + '</b>，余 ' + kept + ' 保留）'
        : '<b>' + total + '</b>');
    }
    foot += '</div>';
    const tFeed = medal && medal.today_feed != null ? Number(medal.today_feed) : null;
    if (tFeed != null && tFeed - total > 0) {
      const otherCredited = tFeed - total;
      let other = '<div class="g-sum dim">其他（充电/投币/）+';
      if (guard > 0) {
        const otherBase = Math.round(otherCredited / 1.5 * 10) / 10;
        const otherShown = Math.floor(otherBase * 1.5);
        other += '<b>' + otherBase + '</b> ×1.5 = ' +
          (otherShown === otherCredited ? '<b>' + otherCredited + '</b>'
            : otherShown + '（<b>' + otherCredited + '</b>）');
      } else {
        other += '<b>' + otherCredited + '</b>';
      }
      foot += other + '</div>';
    }
    return '<div class="gain"><div class="tt" data-sec="gain">' + secToggle('gain') +
      '今日亲密度增长明细</div>' + secWrap('gain', body + foot) + '</div>';
  }

  let activeTab = SETTINGS.tab || 'home';

  function tabBtnHtml(key, label) {
    return '<span class="tab' + (activeTab === key ? ' on' : '') + '" data-tab="' + key + '">' + label + '</span>';
  }

  function tabsHtml() {
    return '<div class="tabs">' + tabBtnHtml('home', '主要') +
      tabBtnHtml('sc', 'SC') + tabBtnHtml('rank', '榜单') +
      tabBtnHtml('live', '牌子') + tabBtnHtml('custom', '自选') +
      tabBtnHtml('rp', '红包') + tabBtnHtml('radar', '雷达') +
      tabBtnHtml('settings', '设置') + '</div>';
  }

  function panelHeaderHtml(s) {
    const room = s.room || {};
    const medal = s.medal;
    const live = liveInfo(room.liveStatus);
    const uname = (medal && medal.target_name) || room.uname || '主播';
    const name = medal ? (medal.medal_name || uname) : uname;
    const guard = (GUARDS[s.guard] || {}).name;
    let h = '<div class="hd' + (hasActivityPage() ? ' has-pb' : '') + '">' + esc(name);
    if (medal) h += ' <span class="tag">Lv.' + (medal.level != null ? medal.level : '?') + '</span>';
    else h += '<span class="dim"> ' + esc(room.medalName || '粉丝团') + '</span>';
    if (guard) h += '<span class="tag">' + guard + '</span>';
    h += ' <span class="' + live.cls + '">' + live.text + '</span>' +
      pureBtnHtml() + refreshBtnHtml() + '<span class="x" title="关闭">×</span></div>';
    return h;
  }

  function homeBodyHtml(s) {
    const room = s.room || {}, medal = s.medal, tasks = s.tasks;
    if (!medal && !tasks) {
      return '<div class="dim">你尚未加入该主播的粉丝团。</div>' +
        (s.reason ? '<div class="row dim">' + esc(s.reason) + '</div>' : '');
    }
    const uname = (medal && medal.target_name) || room.uname || '主播';
    const roomId = String((s.room && s.room.roomId) || '');
    const shareRec = (roomId && shareRooms[roomId]) || null;
    const shareDone = !!(shareRec && shareRec.tried);
    const shareGain = shareRec ? Number(shareRec.gain) || 0 : 0;
    const shareTaskDone = medal ? shareDone : null;
    const tasksBody = tasks
      ? tasksHtml(tasks, shareTaskDone)
      : TASKS_FALLBACK.map((t) =>
          '<div class="task"><div class="t-row"><span class="n">' + esc(t) + '</span></div></div>'
        ).join('') + (shareTaskDone == null ? '' : shareTaskHtml(shareTaskDone));
    const tasksSection = '<div class="tasks"><div class="tt" data-sec="tasks">' + secToggle('tasks') + '每日任务</div>' +
      secWrap('tasks', tasksBody) + '</div>';

    let medalRows = '';
    if (medal) {
      const intimacy = medal.intimacy != null ? medal.intimacy : 0;
      const next = medal.next_intimacy != null ? medal.next_intimacy : 0;
      const pct = next > 0 ? Math.min(100, Math.round((intimacy / next) * 100)) : 0;
      medalRows = '<div class="row dim">目标主播：' + esc(uname) + '</div>' +
        '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="row">亲密度 <b>' + fmt(intimacy) + '</b> / ' + fmt(next) + '</div>' +
        '<div class="row">今日亲密度 <b>' + fmt(medal.today_feed != null ? medal.today_feed : 0) + '</b> / ' +
          fmt(medal.day_limit != null ? medal.day_limit : 0) + '</div>';
    }

    let storeRow = '';
    if (s.store && s.store.free != null) {
      const n = Number(s.store.free);
      storeRow = n > 0
        ? '<div class="save">已储蓄 <b>' + fmt(n) + '</b> 亲密度' + (s.store.reach ? ' · 已达上限' : '') + ' · 投喂领取</div>'
        : '<div class="save save-off">暂无储蓄亲密度</div>';
    }

    return medalRows +
      storeRow +
      watchHtml() +
      barHtml() +
      beatHtml() +
      journeyHtml(s.journey) +
      gainHtml(tasks, medal, s.guard, s.coins, medal ? shareGain : 0) +
      tasksSection;
  }

  function settingGet(path) {
    const parts = String(path).split('.');
    let v = SETTINGS;
    for (let i = 0; i < parts.length; i++) {
      if (v == null) return undefined;
      v = v[parts[i]];
    }
    return v;
  }

  function settingSet(path, value) {
    const parts = String(path).split('.');
    let v = SETTINGS;
    for (let i = 0; i < parts.length - 1; i++) {
      if (v[parts[i]] == null || typeof v[parts[i]] !== 'object') v[parts[i]] = {};
      v = v[parts[i]];
    }
    v[parts[parts.length - 1]] = value;
    settingsSave();
  }

  function settingsSwitchHtml(path, name, desc) {
    return '<div class="set-row"><div class="set-name">' + name +
      (desc ? '<div class="set-desc">' + desc + '</div>' : '') + '</div>' +
      '<input type="checkbox" data-set="' + path + '"' + (settingGet(path) ? ' checked' : '') + '></div>';
  }

  function settingsSegHtml(path, value, label) {
    return '<span class="seg-opt' + (settingGet(path) === value ? ' on' : '') +
      '" data-set-path="' + path + '" data-set-value="' + value + '">' + label + '</span>';
  }

  let medalOpts = null;
  let settingsLoading = false;

  function ensureSettingsRuntime() {
    if (medalOpts || settingsLoading) return;
    settingsLoading = true;
    fetchAllMedals().then((list) => {
      medalOpts = (list || []).map((m) => ({
        id: Number(m.medal_id) || 0,
        name: m.medal_name || '',
        anchor: m.target_name || m.uname || ''
      })).filter((m) => m.id);
      if (activeTab === 'settings' && document.getElementById(PANEL_ID)) renderTabBody();
    }).catch(() => {}).finally(() => {
      settingsLoading = false;
    });
  }

  function settingsBodyHtml() {
    const fallback = Number(SETTINGS.autoMedal.fallback) || 0;
    let curLabel = '不佩戴';
    let ddItems = '<span class="set-dd-item' + (fallback ? '' : ' on') +
      '" data-dd-val="0">不佩戴</span>';
    (medalOpts || []).forEach((m) => {
      const label = (m.anchor ? m.anchor + ' / ' : '') + m.name;
      if (fallback === m.id) curLabel = label;
      ddItems += '<span class="set-dd-item' + (fallback === m.id ? ' on' : '') +
        '" data-dd-val="' + m.id + '">' + esc(label) + '</span>';
    });
    return '<div class="settings">' +
      '<div class="set-sec"><div class="set-tt">界面</div>' +
        '<div class="set-row"><div class="set-name">主题</div>' +
          '<div class="seg">' + settingsSegHtml('theme', 'dark', '深色') + settingsSegHtml('theme', 'light', '浅色') + '</div></div>' +
        '<div class="set-row"><div class="set-name">面板尺寸</div>' +
          '<span class="set-btn" data-set-btn="resetSize">重置</span></div>' +
        '<div class="set-row"><div class="set-name">背景不透明度</div>' +
          '<input type="range" class="set-range" min="0" max="100" step="1" data-set="backdrop" value="' +
            SETTINGS.backdrop + '">' +
          '<span class="set-val" data-set-val="backdrop">' + SETTINGS.backdrop + '%</span></div>' +
        '<div class="set-row"><div class="set-name">面板不透明度</div>' +
          '<input type="range" class="set-range" min="0" max="100" step="1" data-set="panelAlpha" value="' +
            SETTINGS.panelAlpha + '">' +
          '<span class="set-val" data-set-val="panelAlpha">' + SETTINGS.panelAlpha + '%</span></div>' +
      '</div>' +
      '<div class="set-sec"><div class="set-tt">直播互动</div>' +
        settingsSwitchHtml('autoMedal.enable', '自动切换牌子', '输入框激活/礼物栏激活时切到本房牌子') +
        settingsSwitchHtml('autoMedal.restore', '自动还原牌子', '输入框失焦/礼物栏关闭/退出直播间时切回原牌子') +
        '<div class="set-row"><div class="set-name">未持牌时佩戴</div>' +
          '<div class="set-dd" data-set-dd="autoMedal.fallback">' +
            '<span class="set-dd-cur">' + esc(curLabel) + '</span>' +
            '<div class="set-dd-list">' + ddItems + '</div></div></div>' +
      '</div>' +
      '<div class="set-sec"><div class="set-tt">体验优化</div>' +
        settingsSwitchHtml('giftFold', '收起底部礼物栏', '激活收起底部礼物功能') +
      '</div>' +
      '<div class="set-sec"><div class="set-tt">榜单</div>' +
        '<div class="set-row"><div class="set-name">在线榜数量' +
          '<div class="set-desc">建议为50或100，获取过多会触发风控</div></div>' +
          '<input type="number" class="set-num" min="1" max="250" data-set="rankOnLimit" value="' +
            SETTINGS.rankOnLimit + '"></div>' +
        '<div class="set-row"><div class="set-name">陪伴榜数量</div>' +
          '<input type="number" class="set-num" min="1" max="9999" data-set="rankGuardLimit" value="' +
            SETTINGS.rankGuardLimit + '"></div>' +
      '</div>' +
      '<div class="set-sec"><div class="set-tt">红包</div>' +
        settingsSwitchHtml('rpAuto', '自动抢本房红包') +
        settingsSwitchHtml('rpBackground', '关闭本面板后在后台继续自动抢红包') +
      '</div>' +
      '</div>';
  }

  function settingsApply(path) {
    if (path === 'theme') applyTheme();
    else if (path === 'backdrop') {
      applyBackdrop();
      return;
    } else if (path === 'panelAlpha') {
      applyPanelAlpha();
      return;
    } else if (path === 'giftFold') applyGiftFold();
    else if (path.indexOf('autoMedal') === 0) applyAutoMedal();
    else if (path === 'rpAuto') setAuto(!!SETTINGS.rpAuto);
    else if (path === 'rpBackground') {
      if (!SETTINGS.rpBackground && rpAuto && !document.getElementById(PANEL_ID)) autoStop();
    }
    if (document.getElementById(PANEL_ID)) renderPanel(renderArgs || {});
  }

  function settingsChange(el) {
    if (!el || !el.getAttribute) return;
    const path = el.getAttribute('data-set');
    if (!path) return;
    if (path === 'rankOnLimit' || path === 'rankGuardLimit') {
      const max = path === 'rankOnLimit' ? 250 : 9999;
      const n = Math.round(Number(el.value));
      const v = n >= 1 && n <= max ? n : 50;
      el.value = String(v);
      settingSet(path, v);
      return;
    }
    let val;
    if (el.type === 'checkbox') val = !!el.checked;
    else if (el.type === 'range') val = Number(el.value) || 0;
    else if (path === 'autoMedal.fallback') val = Number(el.value) || 0;
    else val = el.value;
    settingSet(path, val);
    settingsApply(path);
  }

  function settingsInput(el) {
    if (!el || !el.getAttribute) return;
    const path = el.getAttribute('data-set');
    if (path !== 'backdrop' && path !== 'panelAlpha') return;
    const max = 100;
    const v = Math.max(0, Math.min(max, Number(el.value) || 0));
    const name = path === 'backdrop' ? '--qm-backdrop' : '--qm-panel-a';
    document.documentElement.style.setProperty(name, (v / 100).toFixed(2));
    const label = document.querySelector('#' + PANEL_ID + ' .set-val[data-set-val="' + path + '"]');
    if (label) label.textContent = v + '%';
  }

  function settingsClick(el) {
    if (!el || !el.getAttribute) return;
    if (el.classList.contains('seg-opt')) {
      const path = el.getAttribute('data-set-path');
      const val = el.getAttribute('data-set-value');
      if (!path) return;
      settingSet(path, val);
      settingsApply(path);
      return;
    }
    if (el.getAttribute('data-set-btn') === 'resetSize') {
      delete panelSizes[PANEL_ID];
      panelPlaced = false;
      sizeSave();
      if (document.getElementById(PANEL_ID)) renderPanel(renderArgs || {});
    }
  }

  function renderTabBody(skipSavings) {
    const p = document.getElementById(PANEL_ID);
    if (!p) return;
    const body = p.querySelector('.body');
    if (!body) return;
    const radarScroll = activeTab === 'radar' ? scrollTopOf(body, '.rd-list') : 0;
    if (activeTab === 'live' || activeTab === 'custom') body.innerHTML = liveTabHtml(currentView());
    else if (activeTab === 'sc') body.innerHTML = scTabHtml();
    else if (activeTab === 'rank') body.innerHTML = rankTabHtml();
    else if (activeTab === 'rp') body.innerHTML = rpHtml();
    else if (activeTab === 'radar') body.innerHTML = radarTabHtml();
    else if (activeTab === 'settings') body.innerHTML = settingsBodyHtml();
    else body.innerHTML = homeBodyHtml(renderArgs || {});
    if (activeTab === 'radar') restoreScroll(body, '.rd-list', radarScroll);
    if (activeTab === 'sc') {
      ensureScRuntime();
      setTimeout(fitScWidth, 0);
    }
    if (activeTab === 'rank') {
      ensureRankRuntime();
      setTimeout(fitRankWidth, 0);
      setTimeout(() => rankMarkHits(true), 0);
    }
    if (activeTab === 'live' || activeTab === 'custom') {
      if (activeTab === 'custom') ensureCustomRuntime(!!skipSavings);
      else ensureLiveRuntime(!!skipSavings);
      paintLiveSelectAll();
      setTimeout(fitLiveWidth, 0);
    }
    if (activeTab === 'home') setTimeout(fitHomeWidth, 0);
    if (activeTab === 'rp') setTimeout(fitRpWidth, 0);
    if (activeTab === 'radar') {
      ensureRadarRuntime();
      setTimeout(fitRadarWidth, 0);
    }
    if (activeTab === 'settings') {
      ensureSettingsRuntime();
      setTimeout(fitSettingsWidth, 0);
    }
  }

  function setTab(name) {
    if (['home', 'sc', 'rank', 'rp', 'live', 'custom', 'radar', 'settings'].indexOf(name) < 0) return;
    let changed = false;
    if (activeTab !== name) {
      changed = true;
      const prev = document.getElementById(PANEL_ID);
      if (activeTab === 'custom' && prev) {
        customFixedWidth = Math.round(prev.getBoundingClientRect().width) || 0;
      }
      if (activeTab === 'live' || activeTab === 'custom') stopLiveTimer();
      if (activeTab === 'radar') stopRadarTimer();
      activeTab = name;
      SETTINGS.tab = name;
      settingsSave();
    }
    if (document.getElementById(PANEL_ID)) renderPanel(renderArgs || {});
    if (changed && name === 'sc') setTimeout(applyScWidth, 0);
    if (changed && name === 'custom') setTimeout(applyCustomWidth, 0);
  }

  function renderPanel(s) {
    renderArgs = s;
    shareEnsureDay();
    ensureStyle();
    let p = document.getElementById(PANEL_ID);
    if (!p) {
      rpAuto = !!SETTINGS.rpAuto;
      if (rpAuto) rpAutoAll();
      p = document.createElement('div');
      p.id = PANEL_ID;
      p.addEventListener('click', (e) => {
        const t = e.target;
        if (!t || !t.classList) return;
        const openDd = p.querySelector('.set-dd.open');
        if (openDd && !t.closest('.set-dd')) openDd.classList.remove('open');
        if (t.classList.contains('x')) {
          closePanel();
        } else if (t.classList.contains('tab')) {
          setTab(t.getAttribute('data-tab'));
        } else if (t.classList.contains('lv-h') && t.getAttribute('data-sort')) {
          toggleLiveSort(t.getAttribute('data-sort'));
        } else if (t.classList.contains('lv-all-add-current')) {
          addCurrentRoom();
        } else if (t.classList.contains('lv-all-add')) {
          openCustomAdd();
        } else if (t.classList.contains('lv-remove')) {
          removeCustomUid(Number(t.getAttribute('data-remove-uid')));
        } else if (t.classList.contains('lv-all-danmu')) {
          openDanmuSet();
        } else if (t.classList.contains('lv-all-light')) {
          lightAll();
        } else if (t.classList.contains('lv-all-like')) {
          likeAll();
        } else if (t.classList.contains('lv-all-share')) {
          shareAll();
        } else if (t.classList.contains('lv-light') && t.getAttribute('data-light-uid')) {
          lightRoom(Number(t.getAttribute('data-light-room')), Number(t.getAttribute('data-light-uid')));
        } else if (t.classList.contains('lv-like') && t.getAttribute('data-like-uid')) {
          likeRoom(Number(t.getAttribute('data-like-room')), Number(t.getAttribute('data-like-uid')));
        } else if (t.classList.contains('lv-share')) {
          shareRoom(Number(t.getAttribute('data-share-room')), Number(t.getAttribute('data-share-uid')));
        } else if (t.classList.contains('pb')) {
          const id = (rpRoom && rpRoom.roomId) || getRoomId();
          if (id) {
            const u = 'https://live.bilibili.com/blanc/' + id;
            try { window.top.location.href = u; } catch (e) { location.href = u; }
          }
        } else if (t.classList.contains('sc-refresh')) {
          loadSc(true);
        } else if (t.classList.contains('rk-refresh')) {
          loadRanks(true);
        } else if (t.classList.contains('rk-dsort')) {
          rankSetSort('');
        } else if (t.classList.contains('rk-sort')) {
          const key = t.getAttribute('data-sort') || '';
          if (key) rankSetSort(key + '-desc');
        } else if (t.classList.contains('rk-hit-count')) {
          rankHitNext();
        } else if (t.closest('.sc-item')) {
          if (!t.closest('a')) toggleScOff(t.closest('.sc-item'));
        } else if (t.classList.contains('rf')) {
          refreshPanel();
        } else if (t.classList.contains('rp-auto')) {
          setAuto(!rpAuto);
          SETTINGS.rpAuto = rpAuto;
          settingsSave();
        } else if (t.classList.contains('rp-go')) {
          rpJoin(Number(t.getAttribute('data-lot')), true);
        } else if (t.classList.contains('rp-win')) {
          rpWinners(Number(t.getAttribute('data-lot')));
        } else if (t.classList.contains('rp-x')) {
          const lot = Number(t.getAttribute('data-lot'));
          if (activeTab === 'radar') radarDrop(lot);
          else rpDrop(lot);
        } else if (t.classList.contains('rp-clear')) {
          rpClearEnded();
        } else if (t.classList.contains('rd-area')) {
          toggleRadarSel(Number(t.getAttribute('data-area')));
        } else if (t.classList.contains('rd-grp')) {
          toggleRadarSel(t.getAttribute('data-grp'));
        } else if (t.classList.contains('rd-num')) {
          selectRadarNum(Number(t.getAttribute('data-num')));
        } else if (t.classList.contains('rd-run')) {
          radarToggleRun();
        } else if (t.classList.contains('set-dd-cur')) {
          const dd = t.parentElement;
          if (dd) {
            if (dd.classList.contains('open')) {
              dd.classList.remove('open');
            } else {
              p.querySelectorAll('.set-dd.open').forEach((el) => {
                if (el !== dd) el.classList.remove('open');
              });
              dd.classList.add('open');
            }
          }
        } else if (t.classList.contains('set-dd-item')) {
          const dd = t.closest('.set-dd');
          const path = dd && dd.getAttribute('data-set-dd');
          if (path) {
            settingSet(path, Number(t.getAttribute('data-dd-val')) || 0);
            settingsApply(path);
          }
        } else if (t.classList.contains('seg-opt')) {
          settingsClick(t);
        } else if (t.classList.contains('set-btn')) {
          settingsClick(t);
        }
      });
      p.addEventListener('change', (e) => {
        const el = e.target;
        if (el && el.hasAttribute) {
          if (el.hasAttribute('data-live-check')) {
            liveToggleCheck(el);
            return;
          }
          if (el.hasAttribute('data-live-all')) {
            liveToggleAll(el);
            return;
          }
        }
        settingsChange(el);
      });
      p.addEventListener('input', (e) => {
        const el = e.target;
        if (el && el.classList && el.classList.contains('rk-search')) {
          rankQuery = String(el.value || '');
          rankSearchSoon();
          return;
        }
        settingsInput(el);
      });
      p.addEventListener('keydown', (e) => {
        const el = e.target;
        if (!el || !el.classList || !el.classList.contains('rk-search')) return;
        if (e.key !== 'Enter') return;
        e.preventDefault();
        rankSearchEnter();
      });
      p.addEventListener('mousedown', onPanelDragStart);
      document.documentElement.appendChild(p);
    }
    ensurePanelBackdrop();

    const scroll = scrollTopOf(p, '.body');
    const sz = panelSizes[PANEL_ID];
    const maxW = Math.max(PANEL_MIN_W, window.innerWidth - 20);
    const maxH = Math.max(PANEL_MIN_H, window.innerHeight - 20);
    const w = sz && sz.w >= PANEL_MIN_W ? Math.min(sz.w, maxW) : panelDefaultWidth();
    p.style.width = w + 'px';
    if (sz && sz.h >= PANEL_MIN_H) {
      const h = Math.min(sz.h, maxH);
      p.style.height = h + 'px';
      p.style.maxHeight = h + 'px';
    } else {
      p.style.height = 'auto';
      p.style.maxHeight = panelMaxHeight() + 'px';
    }
    p.innerHTML = panelHeaderHtml(s) + tabsHtml() + '<div class="body"></div>' + RESIZE_HTML;
    renderTabBody();
    placePanel(p);
    restoreScroll(p, '.body', scroll);
  }

  let liveRows = null;
  let liveSort = { key: '', dir: -1 };
  const liveSavings = new Map();
  const liveLike = new Map();
  const liveChecked = new Set();
  let liveAllChecked = true;
  const customUids = new Set();
  const customExtraRows = new Map();
  let customRows = [];
  let customSort = { key: '', dir: -1 };
  const customChecked = new Set();
  let customAllChecked = true;
  let liveSavingsLoading = false;
  let likeQueue = [];
  let likeRunning = false;
  let likeActiveUid = 0;
  let likeNextAt = 0;
  let likeWaitTimer = null;
  let likeRiskUntil = 0;
  const likeProgress = new Map();
  let lightQueue = [];
  let lightRunning = false;
  let lightActiveUid = 0;
  let lightNextAt = 0;
  let lightWaitTimer = null;
  let lightRiskUntil = 0;
  let likeCount = 0;
  let likeDay = dayStamp();
  let likeLimitHit = false;
  let liveLoading = false;
  let liveLoadPromise = null;

  function likeCountEnsureDay() {
    const today = dayStamp();
    if (likeDay === today) return;
    likeDay = today;
    likeCount = 0;
    likeCountSave();
  }

  function likeCountLoad() {
    try {
      const o = JSON.parse(localStorage.getItem(LIKE_STORE) || 'null');
      if (o && o.date === dayStamp()) {
        likeDay = dayStamp();
        likeCount = Math.max(0, Number(o.count) || 0);
      }
    } catch (e) {}
  }

  function likeCountSave() {
    try {
      localStorage.setItem(LIKE_STORE, JSON.stringify({ date: likeDay, count: likeCount }));
    } catch (e) {}
  }

  function likeCountAdd(n) {
    likeCountEnsureDay();
    likeCount += Math.max(0, Number(n) || 0);
    likeCountSave();
  }
  let liveTimer = null;
  let liveOnlineTimer = null;
  let liveRefreshing = false;
  let liveOnlineRefreshing = false;
  const LIVE_REFRESH_MS = 10000;
  const LIVE_ONLINE_MS = 15000;

  function liveStatusInfo(st) {
    if (st === 1) return { cls: 'on', text: '直播中' };
    if (st === 2) return { cls: 'unk', text: '轮播中' };
    if (st === 0) return { cls: 'off', text: '未开播' };
    return { cls: 'unk', text: '未知' };
  }

  function fmtOnline(n) {
    return String(Number(n) || 0);
  }

  function medalColor(n) {
    const v = Number(n) || 0;
    return v > 0 ? '#' + v.toString(16).padStart(6, '0').slice(-6) : '#c9c9c9';
  }

  const MEDAL_UNLIT_COLOR = '#919298CC';

  const ANCHOR_SVG =
    '<svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.6">' +
    '<circle cx="8" cy="3.2" r="1.9"/><path d="M8 5.1V14"/><path d="M4.4 6.6h7.2"/>' +
    '<path d="M2.2 10.2c0 2.9 2.6 4.6 5.8 4.6s5.8-1.7 5.8-4.6"/></svg>';

  function medalBadgeHtml(r) {
    if (r.noMedal) {
      if (!r.medal) return '<span></span>';
      return scMedalHtml(null, r.medal);
    }
    const lit = (Number(r.light) || 0) > 0;
    return scMedalHtml({
      name: r.medal || '',
      level: r.level,
      guard: r.guard,
      c1: lit ? r.c1 : MEDAL_UNLIT_COLOR,
      c2: lit ? r.c2 : MEDAL_UNLIT_COLOR,
      c3: lit ? r.c3 : MEDAL_UNLIT_COLOR
    }) || '<span></span>';
  }

  function updateLiveRowMedal(uid, medal) {
    if (!medal) return;
    const u = String(uid);
    const row = (liveRows || []).filter((r) => String(r.uid) === u)[0] ||
      customExtraRows.get(u);
    if (!row) return;
    row.level = Number(medal.level) || row.level;
    row.intimacy = Number(medal.intimacy) || 0;
    row.next = Number(medal.next_intimacy) || 0;
    row.today = Number(medal.today_feed) || 0;
    row.limit = Number(medal.day_limit) || 0;
    sortLiveRows();
    sortCustomRows();
  }

  function liveShareBtnHtml(r) {
    if (r.noMedal) return '<span class="lv-share done" title="未持有粉丝牌">分享</span>';
    const id = String(r.roomid || '');
    if (!id) return '';
    const rec = shareRooms[id];
    if (rec && rec.tried) {
      return '<span class="lv-share done" title="今日已分享">分享</span>';
    }
    const busy = shareActiveRoom === id ||
      shareQueue.some((job) => String(job.roomId) === id);
    if (busy) {
      return '<span class="lv-share busy" title="分享处理中"><i class="lv-spin"></i></span>';
    }
    return '<span class="lv-share" data-share-room="' + id +
      '" data-share-uid="' + (Number(r.uid) || 0) + '" title="分享该直播间">分享</span>';
  }

  function liveSortValue(r, key) {
    if (key === 'level') return Number(r.level) || 0;
    if (key === 'today') return Number(r.today) || 0;
    if (key === 'online') return Number(r.online) || 0;
    if (key === 'savings') {
      const hit = liveSavings.get(String(r.uid));
      return hit && !hit.err ? Number(hit.free) || 0 : 0;
    }
    return 0;
  }

  function sortRowsBy(rows, sort) {
    if (!rows) return;
    if (!sort.key) {
      rows.sort((a, b) =>
        (b.light ? 1 : 0) - (a.light ? 1 : 0) ||
        (b.live === 1 ? 1 : 0) - (a.live === 1 ? 1 : 0) ||
        b.level - a.level);
      return;
    }
    rows.sort((a, b) => {
      const d = (liveSortValue(a, sort.key) - liveSortValue(b, sort.key)) * sort.dir;
      if (d) return d;
      return (Number(b.level) || 0) - (Number(a.level) || 0) ||
        String(a.uname).localeCompare(String(b.uname));
    });
  }

  function sortLiveRows() {
    sortRowsBy(liveRows, liveSort);
  }

  function sortCustomRows() {
    sortRowsBy(customRows, customSort);
  }

  function liveHeadHtml(key, label, title, sort) {
    const s = sort || liveSort;
    const on = !!key && s.key === key;
    const arrow = on ? (s.dir < 0 ? ' ⋁' : ' ⋀') : '';
    return '<span class="lv-h' + (key ? ' sort' + (on ? ' on' : '') : '') + '"' +
      (key ? ' data-sort="' + key + '"' + (title ? ' title="' + title + '"' : '') : '') +
      '>' + label + arrow + '</span>';
  }

  function toggleLiveSort(key) {
    if (['level', 'today', 'online', 'savings'].indexOf(key) < 0) return;
    const sort = currentSort();
    const rows = activeTab === 'custom' ? customRows : liveRows;
    if (sort.key === key) sort.dir = -sort.dir;
    else {
      sort.key = key;
      sort.dir = -1;
    }
    sortRowsBy(rows, sort);
    if ((activeTab === 'live' || activeTab === 'custom') && document.getElementById(PANEL_ID)) {
      renderTabBody();
    }
  }

  function findLikeTask(tasks) {
    return (tasks || []).filter((t) => t && t.jump_type === 'like')[0] || null;
  }

  function parseTaskCount(text) {
    const m = /(\d+)/.exec(String(text || ''));
    return m ? Number(m[1]) || 0 : 0;
  }

  function parseTaskLimit(text) {
    const m = /(\d+)\s*\/\s*(\d+)/.exec(String(text || ''));
    return m ? { current: Number(m[1]) || 0, limit: Number(m[2]) || 0 } : null;
  }

  function likeInfoFromTasks(t) {
    if (!t || !t.ok) return null;
    const item = findLikeTask(t.tasks);
    if (!item) return { missing: true, reach: false, at: Date.now() };
    const lim = parseTaskLimit(item.sub_title);
    const limit = lim ? Math.max(1, lim.limit) : 0;
    return {
      per: parseTaskCount(item.title) || 30,
      limit: limit,
      current: lim ? Math.min(Math.max(0, lim.current), limit || 1) : 0,
      done: item.is_done === 1 || item.is_done === true,
      missing: false,
      reach: !!t.reach,
      at: Date.now()
    };
  }

  function liveLikeLabel() {
    return '点赞';
  }

  function noteLiveLike(uid, t) {
    const key = String(uid || '');
    if (!key) return;
    const info = likeInfoFromTasks(t);
    if (!info) return;
    const prev = liveLike.get(key);
    if (prev && prev.at > info.at) return;
    liveLike.set(key, info);
    paintLiveLike(key);
  }

  function paintLiveLike(uid) {
    const key = String(uid);
    const el = document.querySelector('#' + PANEL_ID + ' .lv-like[data-uid="' + key + '"]');
    if (!el) return;
    const info = liveLike.get(key);
    if (!info) return;
    if (likeActiveUid === Number(key)) return;
    if (likeQueue.some((j) => String(j.uid) === key)) return;
    el.textContent = liveLikeLabel(info);
    const off = !!(info.done || info.missing || info.reach);
    el.classList.toggle('done', off);
    el.title = info.done ? '今日点赞任务已完成'
      : (info.reach ? '储蓄亲密度已满' : (info.missing ? '任务列表里没有点赞任务' : '按任务上限点赞'));
  }

  function liveLikeBtnHtml(r) {
    const uid = Number(r.uid) || 0;
    if (!uid) return '';
    if (r.noMedal) return '<span class="lv-like done" title="未持有粉丝牌">点赞</span>';
    if (!r.roomid) return '';
    const key = String(uid);
    const info = liveLike.get(key);
    const busy = likeActiveUid === uid || likeQueue.some((j) => String(j.uid) === key);
    const attrs = ' data-uid="' + uid + '" data-like-room="' + String(r.roomid) +
      '" data-like-uid="' + uid + '"';
    if (busy) {
      const prog = likeProgress.get(key);
      const pct = prog && prog.total > 0
        ? Math.min(100, Math.round((prog.done / prog.total) * 100))
        : 0;
      const title = prog ? '点赞处理中 ' + prog.done + '/' + prog.total : '点赞处理中';
      return '<span class="lv-like busy"' + attrs + ' title="' + title + '">' +
        '<i class="lv-like-fill" style="width:' + pct + '%"></i></span>';
    }
    if (info && (info.missing || info.reach || info.done)) {
      return '<span class="lv-like done"' + attrs + ' title="' +
        (info.missing ? '任务列表里没有点赞任务' : (info.reach ? '储蓄亲密度已满' : '今日点赞任务已完成')) +
        '">' + liveLikeLabel(info) + '</span>';
    }
    return '<span class="lv-like"' + attrs + ' title="按任务上限点赞">' +
      liveLikeLabel(info) + '</span>';
  }

  function paintLikeProgress(uid) {
    const key = String(uid);
    const el = document.querySelector('#' + PANEL_ID + ' .lv-like.busy[data-uid="' + key + '"]');
    if (!el) return;
    const prog = likeProgress.get(key);
    const pct = prog && prog.total > 0
      ? Math.min(100, Math.round((prog.done / prog.total) * 100))
      : 0;
    const fill = el.querySelector('.lv-like-fill');
    if (fill) fill.style.width = pct + '%';
    if (prog) el.title = '点赞处理中 ' + prog.done + '/' + prog.total;
  }

  function findDanmuTask(tasks) {
    return (tasks || []).filter((t) => t && t.jump_type === 'sendDanmu')[0] || null;
  }

  function liveLightBtnHtml(r) {
    const uid = Number(r.uid) || 0;
    if (!uid) return '';
    if (r.noMedal) return '<span class="lv-light done" title="未持有粉丝牌">点亮</span>';
    if (!r.roomid) return '';
    const busy = lightActiveUid === uid || lightQueue.some((j) => j.uid === uid);
    if (busy) {
      return '<span class="lv-light busy" title="点亮处理中"><i class="lv-spin"></i></span>';
    }
    if (Number(r.light) > 0) {
      return '<span class="lv-light done" title="已点亮">点亮</span>';
    }
    return '<span class="lv-light" data-light-room="' + String(r.roomid) +
      '" data-light-uid="' + uid + '" title="点亮粉丝牌">点亮</span>';
  }

  function markLiveLight(uid, lit) {
    (liveRows || []).forEach((r) => {
      if (String(r.uid) === String(uid)) r.light = lit ? 1 : 0;
    });
    const extra = customExtraRows.get(String(uid));
    if (extra) extra.light = lit ? 1 : 0;
    sortLiveRows();
    sortCustomRows();
  }

  function lightRoom(roomId, uid) {
    const id = String(roomId || '');
    const u = Number(uid) || 0;
    if (!id || !u) return;
    if (Date.now() < lightRiskUntil) {
      toast('点亮风控冷却中，请稍后重试', false);
      return;
    }
    if (lightActiveUid === u || lightQueue.some((j) => j.uid === u)) return;
    const row = (liveRows || []).filter((r) => String(r.uid) === String(u))[0] ||
      customExtraRows.get(String(u));
    if (row && Number(row.light) > 0) {
      toast('已点亮', true);
      return;
    }
    lightQueue.push({ roomId: id, uid: u });
    if ((activeTab === 'live' || activeTab === 'custom') && document.getElementById(PANEL_ID)) renderTabBody();
    pumpLightQueue();
  }

  function pumpLightQueue() {
    if (lightRunning || !lightQueue.length) return;
    const now = Date.now();
    if (now < lightRiskUntil) {
      lightQueue = [];
      toast('点亮风控冷却中，已停止队列', false);
      return;
    }
    const wait = lightNextAt - now;
    if (wait > 0) {
      if (!lightWaitTimer) {
        lightWaitTimer = setTimeout(() => {
          lightWaitTimer = null;
          pumpLightQueue();
        }, wait);
      }
      return;
    }
    lightRunning = true;
    const job = lightQueue.shift();
    lightActiveUid = job.uid;
    if ((activeTab === 'live' || activeTab === 'custom') && document.getElementById(PANEL_ID)) renderTabBody();
    runLight(job.roomId, job.uid).catch((e) => {
      toast('点亮失败：' + (e.message || e), false);
    }).finally(() => {
      lightRunning = false;
      lightActiveUid = 0;
      if (lightQueue.length) {
        lightNextAt = Date.now() + rand(LIGHT_GAP_MIN, LIGHT_GAP_MAX);
        pumpLightQueue();
      } else {
        lightNextAt = 0;
        if ((activeTab === 'live' || activeTab === 'custom') && document.getElementById(PANEL_ID)) renderTabBody();
      }
    });
  }

  async function runLight(roomId, uid) {
    const id = String(roomId || '');
    const u = Number(uid) || 0;
    if (!id || !u) return;
    const med = await getMyMedal(u, true);
    if (!med) {
      toast('该直播间不在你的粉丝牌里', false);
      return;
    }
    if (med.is_lighted === 1 || med.is_lighted === true) {
      markLiveLight(u, true);
      toast('已点亮', true);
      return;
    }
    const meta = await getRoomMeta(id);
    if (!meta || meta.liveStatus == null) {
      toast('无法确认直播状态，跳过点亮', false);
      return;
    }
    const t = await fetchTasks(u, true);
    if (!t.ok) {
      toast('点亮任务读取失败：' + (t.reason || '未知'), false);
      return;
    }
    noteLiveLike(u, t);
    if (meta.liveStatus === 1) {
      const item = findLikeTask(t.tasks);
      if (!item) {
        toast('任务列表里没有点赞任务，跳过点亮', false);
        return;
      }
      const times = parseTaskCount(item.title) || 30;
      likeCountEnsureDay();
      if (likeCount + times > LIKE_DAILY_LIMIT) {
        toast('今日点赞已达上限，跳过点亮', false);
        return;
      }
      let j = null;
      try {
        j = await likeReport(id, u, times);
      } catch (e) {
        j = { code: -1, message: e.message || '网络错误' };
      }
      if (!j || Number(j.code) !== 0) {
        if (RISK_CODES[String(j && j.code)]) {
          lightQueue = [];
          lightRiskUntil = Date.now() + RISK_PAUSE_MS;
          likeRiskUntil = Date.now() + RISK_PAUSE_MS;
          toast('点亮触发风控，已停止队列并暂停 5 分钟', false);
        } else {
          toast('点亮失败：' + ((j && j.message) || '未知'), false);
        }
        return;
      }
      likeCountAdd(times);
    } else {
      const item = findDanmuTask(t.tasks);
      if (!item) {
        toast('任务列表里没有发弹幕任务，跳过点亮', false);
        return;
      }
      const need = Math.max(1, parseTaskCount(item.title) || 10);
      const msgs = lightDanmuList();
      let sent = 0;
      let fails = 0;
      let attempts = 0;
      while (sent < need && attempts < need * 2) {
        attempts++;
        const msg = msgs[(attempts - 1) % msgs.length];
        let j = null;
        try {
          j = await sendDanmu(id, msg);
        } catch (e) {
          j = { code: -1, message: e.message || '网络错误' };
        }
        if (!j || Number(j.code) !== 0) {
          if (RISK_CODES[String(j && j.code)]) {
            lightQueue = [];
            lightRiskUntil = Date.now() + RISK_PAUSE_MS;
            toast('点亮触发风控，已停止队列并暂停 5 分钟', false);
            return;
          }
          fails++;
          if (fails >= 3) break;
        } else {
          sent++;
          fails = 0;
        }
        if (sent >= need) break;
        if (attempts < need * 2) await sleep(rand(DANMU_GAP_MIN, DANMU_GAP_MAX));
      }
      if (!sent) {
        toast('发弹幕点亮失败', false);
        return;
      }
    }
    await sleep(LIGHT_WAIT_MS);
    const fresh = await getMyMedal(u, true);
    if (fresh) {
      updateLiveRowMedal(u, fresh);
      if (rpRoom && String(rpRoom.roomId) === id && renderArgs) renderArgs.medal = fresh;
    }
    const lit = !!(fresh && (fresh.is_lighted === 1 || fresh.is_lighted === true));
    if (lit) {
      markLiveLight(u, true);
      toast('点亮完成', true);
    } else {
      toast('点亮已执行，未确认点亮状态', false);
    }
  }

  function lightAll() {
    if (activeTab === 'custom' && !customUids.size) {
      toast('请先添加直播间', false);
      return;
    }
    if (!liveRows) {
      toast('直播间数据未加载', false);
      return;
    }
    if (Date.now() < lightRiskUntil) {
      toast('点亮风控冷却中，请稍后重试', false);
      return;
    }
    const all = currentRows();
    if (!all.length) {
      toast('没有可点亮的房间', false);
      return;
    }
    const set = currentCheckedSet();
    const checked = all.filter((r) => set.has(String(Number(r.uid) || 0)));
    if (!checked.length) {
      toast('请先勾选直播间', false);
      return;
    }
    const list = checked.filter((r) => Number(r.uid) && !r.noMedal && Number(r.light) !== 1);
    if (!list.length) {
      toast('没有可点亮的房间', false);
      return;
    }
    let added = 0;
    list.forEach((r) => {
      const id = String(r.roomid || '');
      const u = Number(r.uid) || 0;
      if (!id || !u) return;
      if (lightActiveUid === u || lightQueue.some((j) => j.uid === u)) return;
      lightQueue.push({ roomId: id, uid: u });
      added++;
    });
    if (added && (activeTab === 'live' || activeTab === 'custom') && document.getElementById(PANEL_ID)) renderTabBody();
    if (!added && !lightRunning && !lightQueue.length) {
      toast('没有可点亮的房间', false);
      return;
    }
    pumpLightQueue();
  }

  function likeRoom(roomId, uid) {
    const id = String(roomId || '');
    const u = Number(uid) || 0;
    if (!id || !u) return;
    if (Date.now() < likeRiskUntil) {
      toast('点赞风控冷却中，请稍后重试', false);
      return;
    }
    if (likeActiveUid === u || likeQueue.some((j) => j.uid === u)) return;
    likeCountEnsureDay();
    if (likeCount >= LIKE_DAILY_LIMIT) {
      toast('今日点赞已达上限', false);
      return;
    }
    const info = liveLike.get(String(u));
    if (info && (info.missing || info.reach || info.done)) {
      toast(info.reach ? '储蓄亲密度已满，跳过点赞'
        : (info.missing ? '任务列表里没有点赞任务' : '点赞任务已完成'), !info.missing);
      return;
    }
    if (info && info.limit && info.current >= info.limit) {
      toast('点赞任务已完成', true);
      return;
    }
    likeQueue.push({ roomId: id, uid: u });
    if ((activeTab === 'live' || activeTab === 'custom') && document.getElementById(PANEL_ID)) renderTabBody();
    pumpLikeQueue();
  }

  function pumpLikeQueue() {
    if (likeRunning || !likeQueue.length) return;
    const now = Date.now();
    if (now < likeRiskUntil) {
      likeQueue = [];
      toast('点赞风控冷却中，已停止队列', false);
      return;
    }
    if (lightRunning || lightQueue.length) {
      if (!likeWaitTimer) {
        likeWaitTimer = setTimeout(() => {
          likeWaitTimer = null;
          pumpLikeQueue();
        }, 1000);
      }
      return;
    }
    const wait = likeNextAt - now;
    if (wait > 0) {
      if (!likeWaitTimer) {
        likeWaitTimer = setTimeout(() => {
          likeWaitTimer = null;
          pumpLikeQueue();
        }, wait);
      }
      return;
    }
    likeRunning = true;
    const job = likeQueue.shift();
    likeActiveUid = job.uid;
    if ((activeTab === 'live' || activeTab === 'custom') && document.getElementById(PANEL_ID)) renderTabBody();
    runLike(job.roomId, job.uid).catch((e) => {
      toast('点赞失败：' + (e.message || e), false);
    }).finally(() => {
      likeProgress.delete(String(likeActiveUid));
      likeRunning = false;
      likeActiveUid = 0;
      if (likeLimitHit) {
        likeQueue = [];
        likeLimitHit = false;
      }
      if (likeQueue.length) {
        likeNextAt = Date.now() + rand(LIKE_GAP_MIN, LIKE_GAP_MAX);
        pumpLikeQueue();
      } else {
        likeNextAt = 0;
        if ((activeTab === 'live' || activeTab === 'custom') && document.getElementById(PANEL_ID)) renderTabBody();
      }
    });
  }

  async function runLike(roomId, uid) {
    const id = String(roomId || '');
    const u = Number(uid) || 0;
    if (!id || !u) return;
    likeCountEnsureDay();
    if (likeCount >= LIKE_DAILY_LIMIT) {
      likeLimitHit = true;
      toast('今日点赞已达上限', false);
      return;
    }
    const meta = await getRoomMeta(id);
    if (!meta || meta.liveStatus !== 1) {
      toast('主播未开播，跳过点赞', false);
      return;
    }
    const t = await fetchTasks(u, true);
    if (!t.ok) {
      toast('点赞任务读取失败：' + (t.reason || '未知'), false);
      return;
    }
    noteLiveLike(u, t);
    if (t.reach) {
      toast('储蓄亲密度已满，跳过点赞', false);
      return;
    }
    const item = findLikeTask(t.tasks);
    if (!item) {
      toast('任务列表里没有点赞任务', false);
      return;
    }
    if (item.is_done === 1 || item.is_done === true) {
      toast('点赞任务已完成', true);
      return;
    }
    const per = parseTaskCount(item.title) || 30;
    const lim = parseTaskLimit(item.sub_title);
    if (!lim) {
      toast('无法解析点赞任务上限', false);
      return;
    }
    const limit = Math.max(1, lim.limit);
    const current = Math.min(Math.max(0, lim.current), limit);
    let rounds = limit - current;
    if (rounds <= 0) {
      toast('点赞任务已完成', true);
      return;
    }
    if (likeCount + per * rounds > LIKE_DAILY_LIMIT) {
      rounds = Math.max(0, Math.floor((LIKE_DAILY_LIMIT - likeCount) / per));
      if (!rounds) {
        likeLimitHit = true;
        toast('今日点赞已达上限', false);
        return;
      }
    }
    let sent = 0;
    let doneRounds = 0;
    likeProgress.set(String(u), { done: 0, total: rounds });
    paintLikeProgress(u);
    for (let i = 0; i < rounds; i++) {
      if (Date.now() < likeRiskUntil) break;
      if (likeCount + per > LIKE_DAILY_LIMIT) {
        likeLimitHit = true;
        break;
      }
      let j = null;
      try {
        j = await likeReport(id, u, per);
      } catch (e) {
        j = { code: -1, message: e.message || '网络错误' };
      }
      const code = Number(j && j.code);
      if (!j || code !== 0) {
        if (RISK_CODES[String(code)]) {
          likeQueue = [];
          likeRiskUntil = Date.now() + RISK_PAUSE_MS;
          lightRiskUntil = Date.now() + RISK_PAUSE_MS;
          toast('点赞触发风控，已停止队列并暂停 5 分钟', false);
        } else {
          toast('点赞失败：' + ((j && j.message) || '未知'), false);
        }
        break;
      }
      sent += per;
      doneRounds++;
      likeCountAdd(per);
      paintLikeCount();
      likeProgress.set(String(u), { done: doneRounds, total: rounds });
      paintLikeProgress(u);
      if (i < rounds - 1) await sleep(rand(LIKE_GAP_MIN, LIKE_GAP_MAX));
    }
    if (sent > 0) {
      await sleep(3000);
      const t2 = await fetchTasks(u, true);
      if (t2.ok) noteLiveLike(u, t2);
      const fresh = await getMyMedal(u, true);
      if (fresh) {
        updateLiveRowMedal(u, fresh);
        if (rpRoom && String(rpRoom.roomId) === id && renderArgs) renderArgs.medal = fresh;
      }
      if (t2.ok && rpRoom && String(rpRoom.roomId) === id && renderArgs) {
        renderArgs.store = { free: t2.free, reach: t2.reach };
        renderArgs.journey = t2.journey;
        renderArgs.guard = t2.guard;
        renderArgs.tasks = t2.tasks;
      }
      const item2 = t2.ok ? findLikeTask(t2.tasks) : null;
      const done2 = !!(item2 && (item2.is_done === 1 || item2.is_done === true));
      toast(done2
        ? '点赞任务已完成，' + doneRounds + ' 轮共 ' + sent + ' 次'
        : '已点赞 ' + doneRounds + ' 轮共 ' + sent + ' 次，任务未完成', done2);
    }
  }

  function likeAll() {
    if (activeTab === 'custom' && !customUids.size) {
      toast('请先添加直播间', false);
      return;
    }
    if (!liveRows) {
      toast('直播间数据未加载', false);
      return;
    }
    if (Date.now() < likeRiskUntil) {
      toast('点赞风控冷却中，请稍后重试', false);
      return;
    }
    likeCountEnsureDay();
    if (likeCount >= LIKE_DAILY_LIMIT) {
      toast('今日点赞已达上限', false);
      return;
    }
    const all = currentRows();
    if (!all.length) {
      toast('没有可点赞的房间', false);
      return;
    }
    const set = currentCheckedSet();
    const selected = all.filter((r) => set.has(String(Number(r.uid) || 0)));
    if (!selected.length) {
      toast('请先勾选直播间', false);
      return;
    }
    const list = selected;
    let added = 0;
    for (let i = 0; i < list.length; i++) {
      const r = list[i];
      const id = String(r.roomid || '');
      const u = Number(r.uid) || 0;
      if (!id || !u || r.noMedal) continue;
      if (Number(r.live) !== 1) continue;
      if (likeActiveUid === u || likeQueue.some((j) => j.uid === u)) continue;
      const info = liveLike.get(String(u));
      if (info && (info.missing || info.reach || info.done)) continue;
      if (info && info.limit && info.current >= info.limit) continue;
      likeQueue.push({ roomId: id, uid: u });
      added++;
    }
    if (added && (activeTab === 'live' || activeTab === 'custom') && document.getElementById(PANEL_ID)) renderTabBody();
    if (!added && !likeRunning && !likeQueue.length) {
      toast('没有可点赞的房间', false);
      return;
    }
    pumpLikeQueue();
  }

  function shareAll() {
    if (activeTab === 'custom' && !customUids.size) {
      toast('请先添加直播间', false);
      return;
    }
    if (!liveRows) {
      toast('直播间数据未加载', false);
      return;
    }
    if (Date.now() < shareRiskUntil) {
      toast('分享风控冷却中，请稍后重试', false);
      return;
    }
    shareEnsureDay();
    const all = currentRows();
    if (!all.length) {
      toast('没有可分享的房间', false);
      return;
    }
    const set = currentCheckedSet();
    const selected = all.filter((r) => set.has(String(Number(r.uid) || 0)));
    if (!selected.length) {
      toast('请先勾选直播间', false);
      return;
    }
    const list = selected;
    let added = 0;
    let unlit = 0;
    for (let i = 0; i < list.length; i++) {
      const r = list[i];
      const id = String(r.roomid || '');
      if (!id || r.noMedal) continue;
      if (Number(r.light) !== 1) {
        unlit++;
        continue;
      }
      const rec = shareRooms[id];
      if (rec && rec.tried) continue;
      if (shareActiveRoom === id || shareQueue.some((j) => j.roomId === id)) continue;
      shareQueue.push({ roomId: id, uid: Number(r.uid) || 0 });
      added++;
    }
    if (added && (activeTab === 'live' || activeTab === 'custom') && document.getElementById(PANEL_ID)) renderTabBody();
    if (!added && !shareRunning && !shareQueue.length) {
      toast(unlit ? '勾选的直播间粉丝牌未点亮' : '没有可分享的房间', false);
      return;
    }
    pumpShareQueue();
  }

  function liveToolsHtml(view) {
    const lightBusy = lightRunning || lightQueue.length > 0;
    const likeBusy = likeRunning || likeQueue.length > 0;
    const shareBusy = shareRunning || shareQueue.length > 0;
    return '<div class="lv-tools">' +
      (view && view.custom
        ? '<span class="lv-all lv-all-add-current">添加当前直播间</span>' +
          '<span class="lv-all lv-all-add">添加直播间</span>'
        : '') +
      '<span class="lv-all lv-all-danmu">设置点亮弹幕</span>' +
      '<span class="lv-all lv-all-light' + (lightBusy ? ' busy' : '') + '">' +
        (lightBusy ? '一键点亮中' : '一键点亮') + '</span>' +
      '<span class="lv-all lv-all-like' + (likeBusy ? ' busy' : '') + '">' +
        (likeBusy ? '一键点赞中' : '一键点赞') + '</span>' +
      '<span class="lv-all lv-all-share' + (shareBusy ? ' busy' : '') + '">' +
        (shareBusy ? '一键分享中' : '一键分享') + '</span>' +
      '</div>';
  }

  function currentRows() {
    return activeTab === 'custom' ? customRows : (liveRows || []);
  }

  function currentCheckedSet() {
    return activeTab === 'custom' ? customChecked : liveChecked;
  }

  function currentSort() {
    return activeTab === 'custom' ? customSort : liveSort;
  }

  function setCurrentAllFlag(v) {
    if (activeTab === 'custom') customAllChecked = !!v;
    else liveAllChecked = !!v;
  }

  function saveCurrentCheck() {
    if (activeTab === 'custom') saveCustom();
    else saveLiveCheck();
  }

  function rowsAllSelected(rows, set) {
    const list = (rows || []).filter((r) => Number(r.uid));
    return list.length > 0 && list.every((r) => set.has(String(r.uid)));
  }

  function liveSelectableRows() {
    return (liveRows || []).filter((r) => Number(r.uid));
  }

  function loadLiveCheck() {
    liveChecked.clear();
    liveAllChecked = true;
    try {
      const o = JSON.parse(localStorage.getItem(LIVE_CHECK_STORE) || 'null');
      if (o && typeof o === 'object') {
        liveAllChecked = o.all !== false;
        if (!liveAllChecked && Array.isArray(o.uids)) {
          o.uids.forEach((u) => {
            const n = Number(u) || 0;
            if (n) liveChecked.add(String(n));
          });
        }
      }
    } catch (e) {}
  }

  function saveLiveCheck() {
    try {
      const uids = liveAllChecked
        ? liveSelectableRows().map((r) => Number(r.uid)).filter(Boolean)
        : Array.from(liveChecked).map(Number).filter(Boolean);
      localStorage.setItem(LIVE_CHECK_STORE, JSON.stringify({
        all: !!liveAllChecked,
        uids: uids
      }));
    } catch (e) {}
  }

  function loadCustom() {
    customUids.clear();
    customChecked.clear();
    customExtraRows.clear();
    customAllChecked = true;
    try {
      const o = JSON.parse(localStorage.getItem(CUSTOM_STORE) || 'null');
      if (o && typeof o === 'object') {
        (o.uids || []).forEach((u) => {
          const n = Number(u) || 0;
          if (n) customUids.add(String(n));
        });
        customAllChecked = o.all !== false;
        if (!customAllChecked && Array.isArray(o.checked)) {
          o.checked.forEach((u) => {
            const n = Number(u) || 0;
            if (n) customChecked.add(String(n));
          });
        }
        (o.extra || []).forEach((e) => {
          const n = Number(e && e.uid) || 0;
          if (!n || !customUids.has(String(n)) || e.noMedal) return;
          customExtraRows.set(String(n), Object.assign({}, e, {
            uid: n,
            online: 0,
            noMedal: false
          }));
        });
      }
    } catch (e) {}
  }

  function saveCustom() {
    try {
      const uids = Array.from(customUids).map(Number).filter(Boolean);
      const checked = customAllChecked
        ? uids
        : Array.from(customChecked).map(Number).filter(Boolean);
      const extra = Array.from(customExtraRows.values())
        .filter((r) => r && r.uid && !r.noMedal)
        .map((r) => ({
          uid: r.uid,
          uname: r.uname,
          medal: r.medal,
          level: r.level,
          guard: r.guard,
          c1: r.c1,
          c2: r.c2,
          c3: r.c3,
          light: r.light,
          intimacy: r.intimacy,
          next: r.next,
          today: r.today,
          limit: r.limit,
          live: r.live,
          roomid: r.roomid
        }));
      localStorage.setItem(CUSTOM_STORE, JSON.stringify({
        uids: uids,
        all: !!customAllChecked,
        checked: checked,
        extra: extra
      }));
    } catch (e) {}
  }

  function rebuildCustomRows() {
    if (!liveRows) {
      customRows = [];
      return;
    }
    Array.from(customExtraRows.keys()).forEach((uid) => {
      if (!customUids.has(uid)) customExtraRows.delete(uid);
    });
    customRows = Array.from(customUids).map((uid) => {
      const live = (liveRows || []).filter((r) => String(r.uid) === uid)[0];
      if (live) {
        customExtraRows.delete(uid);
        return live;
      }
      if (!customExtraRows.has(uid)) customExtraRows.set(uid, makeExtraRow(uid, null, null));
      return customExtraRows.get(uid);
    }).filter(Boolean);
    const keep = new Set(customRows.map((r) => String(r.uid)));
    Array.from(customChecked).forEach((uid) => {
      if (!keep.has(uid)) customChecked.delete(uid);
    });
    if (customAllChecked) {
      customRows.forEach((r) => customChecked.add(String(r.uid)));
    }
    if (!customAllChecked && rowsAllSelected(customRows, customChecked)) customAllChecked = true;
    sortCustomRows();
    saveCustom();
    if (activeTab === 'custom') paintLiveSelectAll();
  }

  let customAddBusy = false;
  let customHydrating = false;
  let customAddResults = [];
  let customSearchSeq = 0;
  let customSearchTimer = null;
  let searchRiskUntil = 0;
  let customSearchNote = '';
  let searchLastAt = 0;
  const SEARCH_RISK_MS = 30000;
  const SEARCH_LIMIT_TEXT = '你搜的太快了，休息一下吧';
  const SEARCH_RISK_CODES = [-412, -799, -352, -403, -509];

  function searchRisked(j) {
    return SEARCH_RISK_CODES.indexOf(Number(j && j.code)) >= 0;
  }

  async function hydrateCustomExtras() {
    if (customHydrating || !liveRows) return;
    const missing = Array.from(customUids).filter((uid) =>
      !(liveRows || []).some((r) => String(r.uid) === uid)
    );
    if (!missing.length) {
      rebuildCustomRows();
      return;
    }
    customHydrating = true;
    try {
      const st = (await fetchRoomStatus(missing)).map;
      const needInfo = [];
      missing.forEach((uid) => {
        const prev = customExtraRows.get(uid);
        const s = st[String(uid)] || null;
        if (prev && !prev.noMedal) {
          prev.uname = (s && s.uname) || prev.uname;
          if (s && s.room_id) prev.roomid = Number(s.room_id) || prev.roomid;
          prev.live = s && s.live_status != null ? Number(s.live_status) : prev.live;
          prev.online = 0;
          customExtraRows.set(uid, prev);
          return;
        }
        const row = prev || makeExtraRow(uid, s, null);
        row.noMedal = true;
        row.online = 0;
        if (s) {
          if (s.uname) row.uname = s.uname;
          if (s.room_id) row.roomid = Number(s.room_id) || row.roomid;
          if (s.live_status != null) row.live = Number(s.live_status);
        }
        customExtraRows.set(uid, row);
        if (!row.medal && row.roomid) needInfo.push({ row: row, roomid: row.roomid });
      });
      if (needInfo.length) {
        let idx = 0;
        const worker = async () => {
          while (idx < needInfo.length) {
            const it = needInfo[idx++];
            const info = await roomInfoByRoomId(it.roomid);
            if (!info) continue;
            if (info.medalName) it.row.medal = info.medalName;
            if (info.uname) it.row.uname = info.uname;
            if (info.live != null) it.row.live = info.live;
            if (!it.row.roomid) it.row.roomid = info.roomid;
          }
        };
        await Promise.all([worker(), worker(), worker()]);
      }
    } catch (e) {}
    customHydrating = false;
    rebuildCustomRows();
    if (activeTab === 'custom' && document.getElementById(PANEL_ID)) renderTabBody();
    if (activeTab === 'custom') {
      startLiveTimer();
      refreshOnline();
    }
  }

  function closeDanmuSet() {
    const bg = document.getElementById(DANMU_ID);
    if (bg) bg.remove();
  }

  function saveDanmuSet(value) {
    SETTINGS.lightDanmu = String(value || '');
    settingsSave();
    toast('点亮弹幕已保存', true);
  }

  function openDanmuSet() {
    closeDanmuSet();
    const bg = document.createElement('div');
    bg.id = DANMU_ID;
    bg.innerHTML = '<div class="box"><div class="tt">点亮弹幕</div>' +
      '<textarea rows="6" placeholder="打卡">' + esc(SETTINGS.lightDanmu) + '</textarea>' +
      '<div class="hint">每行一条，最多 20 字，离线房间点亮时按顺序发送。Ctrl+Enter 保存</div>' +
      '<div class="acts"><span class="btn" data-danmu-cancel>取消</span>' +
      '<span class="btn primary" data-danmu-ok>保存</span></div></div>';
    document.documentElement.appendChild(bg);
    const ta = bg.querySelector('textarea');
    bg.addEventListener('click', (e) => {
      const t = e.target;
      if (!t) return;
      if (t === bg || t.getAttribute('data-danmu-cancel') !== null) {
        closeDanmuSet();
        return;
      }
      if (t.getAttribute('data-danmu-ok') !== null) {
        saveDanmuSet(ta.value);
        closeDanmuSet();
      }
    });
    ta.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDanmuSet();
      } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        saveDanmuSet(ta.value);
        closeDanmuSet();
      }
    });
    setTimeout(() => {
      try { ta.focus(); } catch (e) {}
    }, 0);
  }

  function closeCustomAdd() {
    customSearchSeq++;
    clearTimeout(customSearchTimer);
    customSearchTimer = null;
    customAddResults = [];
    const bg = document.getElementById(ADD_ID);
    if (bg) bg.remove();
  }

  function openCustomAdd() {
    closeCustomAdd();
    customAddResults = [];
    const bg = document.createElement('div');
    bg.id = ADD_ID;
    bg.innerHTML = '<div class="box"><div class="tt">添加直播间</div>' +
      '<input type="text" placeholder="输入 UID 或主播名字">' +
      '<div class="results"></div>' +
      '<div class="acts"><span class="btn" data-add-cancel>取消</span>' +
      '<span class="btn primary" data-add-ok>添加</span></div></div>';
    document.documentElement.appendChild(bg);
    const input = bg.querySelector('input');
    bg.addEventListener('click', (e) => {
      const t = e.target;
      if (!t) return;
      const item = t.closest && t.closest('.item');
      if (item) {
        addSearchResult(item);
        return;
      }
      if (t === bg || t.getAttribute('data-add-cancel') !== null) {
        closeCustomAdd();
        return;
      }
      if (t.getAttribute('data-add-ok') !== null) submitCustomAdd(input.value);
    });
    input.addEventListener('input', () => {
      clearTimeout(customSearchTimer);
      customSearchTimer = setTimeout(() => searchCustomCandidates(input.value), 800);
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        submitCustomAdd(input.value);
      } else if (e.key === 'Escape') {
        closeCustomAdd();
      }
    });
    setTimeout(() => {
      try { input.focus(); } catch (e) {}
    }, 0);
  }

  function renderCustomSearchResults() {
    const box = document.querySelector('#' + ADD_ID + ' .results');
    if (!box) return;
    if (!customAddResults.length) {
      box.innerHTML = Date.now() < searchRiskUntil
        ? '<div class="dim">' + SEARCH_LIMIT_TEXT + '</div>'
        : (customSearchNote ? '<div class="dim">' + customSearchNote + '</div>' : '');
      return;
    }
    box.innerHTML = customAddResults.map((it) => {
      const uid = Number(it.uid) || 0;
      const sub = (it.medal ? it.medal + '/' : '') + 'UID:' + (uid || '未知');
      return '<div class="item" data-uid="' + uid +
        '" data-room="' + (Number(it.roomid) || 0) + '"><span class="name">' +
        esc(it.uname || ('UID ' + (it.uid || it.roomid))) + '</span>' +
        '<span class="sub">' + esc(sub) + '</span></div>';
    }).join('');
  }

  async function searchCustomCandidates(query) {
    const q = String(query || '').trim();
    const seq = ++customSearchSeq;
    clearTimeout(customSearchTimer);
    customSearchTimer = null;
    if (!q || /^\d+$/.test(q)) {
      customAddResults = [];
      customSearchNote = '';
      renderCustomSearchResults();
      return [];
    }
    if (Date.now() < searchRiskUntil) {
      customAddResults = [];
      customSearchNote = '';
      renderCustomSearchResults();
      return [];
    }
    customSearchNote = '';
    const local = [];
    const seen = new Set();
    const push = (it) => {
      const key = String(Number(it.uid) || Number(it.roomid) || '');
      if (!key || key === '0' || seen.has(key)) return;
      seen.add(key);
      local.push(it);
    };
    const ql = q.toLowerCase();
    (liveRows || []).forEach((r) => {
      const text = ((r.uname || '') + ' ' + (r.medal || '')).toLowerCase();
      if (text.indexOf(ql) >= 0) {
        push({ uid: r.uid, roomid: r.roomid, uname: r.uname, medal: r.medal, online: r.online, live: r.live });
      }
    });
    customExtraRows.forEach((r, uid) => {
      if (!customUids.has(uid)) return;
      const text = ((r.uname || '') + ' ' + (r.medal || '')).toLowerCase();
      if (text.indexOf(ql) >= 0) {
        push({ uid: r.uid, roomid: r.roomid, uname: r.uname, medal: r.medal, online: r.online, live: r.live });
      }
    });
    customAddResults = local;
    renderCustomSearchResults();
    if (!local.length) {
      const box = document.querySelector('#' + ADD_ID + ' .results');
      if (box) box.innerHTML = '<div class="dim">搜索中…</div>';
    }
    try {
      const gap = 1200 - (Date.now() - searchLastAt);
      if (gap > 0) await sleep(gap);
      searchLastAt = Date.now();
      if (seq !== customSearchSeq) return customAddResults;
      const res = await searchBiliUsers(q).catch(() => ({ items: [], error: 'net' }));
      if (seq !== customSearchSeq) return customAddResults;
      if (Date.now() < searchRiskUntil || res.error === 'risk') {
        customAddResults = [];
        customSearchNote = '';
        renderCustomSearchResults();
        return customAddResults;
      }
      const all = (res.items || []).filter((it) => !seen.has(String(it.uid)));
      all.forEach((it) => {
        if (it.medal || !it.uid) return;
        const row = (liveRows || []).filter((r) => String(r.uid) === String(it.uid))[0];
        if (row && row.medal) it.medal = row.medal;
      });
      const lack = all.filter((it) => !it.medal && it.uid);
      if (lack.length) {
        const noRoom = lack.filter((it) => !it.roomid);
        let st = {};
        if (noRoom.length) {
          st = (await fetchRoomStatus(noRoom.map((it) => it.uid))).map;
          if (seq !== customSearchSeq) return customAddResults;
        }
        let idx = 0;
        const worker = async () => {
          while (idx < lack.length) {
            const it = lack[idx++];
            const s = st[String(it.uid)] || null;
            const roomId = Number(it.roomid) || Number(s && s.room_id) || 0;
            if (!roomId) continue;
            const info = await roomInfoByRoomId(roomId);
            if (info && info.medalName) it.medal = info.medalName;
          }
        };
        await Promise.all([worker(), worker(), worker()]);
        if (seq !== customSearchSeq) return customAddResults;
      }
      all.forEach(push);
      customAddResults = local;
      customSearchNote = local.length ? ''
        : (res.error ? '搜索失败，请稍后重试' : '未找到结果');
      renderCustomSearchResults();
    } catch (e) {
      customSearchNote = '搜索失败，请稍后重试';
      if (seq === customSearchSeq) renderCustomSearchResults();
    }
    return customAddResults;
  }

  async function addSearchCandidate(candidate) {
    if (!candidate) return false;
    let uid = Number(candidate.uid) || 0;
    const roomid = Number(candidate.roomid) || 0;
    if (!uid && roomid) uid = await resolveUidByRoomId(roomid);
    if (!uid) {
      toast('未找到该主播 UID', false);
      return false;
    }
    return addCustomUid(uid);
  }

  async function addSearchResult(el) {
    if (!el || customAddBusy) return;
    const ok = await addSearchCandidate({
      uid: Number(el.getAttribute('data-uid')) || 0,
      roomid: Number(el.getAttribute('data-room')) || 0
    });
    if (ok) closeCustomAdd();
  }

  async function ensureRowsLoaded() {
    if (liveRows !== null) return true;
    if (!liveLoading) {
      try { await loadLiveTab(); } catch (e) {}
    }
    for (let i = 0; i < 80 && !liveRows && liveLoading; i++) await sleep(250);
    return liveRows !== null;
  }

  async function addCustomUid(uid) {
    const u = String(uid || '').trim();
    if (!/^\d{1,20}$/.test(u)) {
      toast('请输入正确的 UID', false);
      return false;
    }
    if (customAddBusy) return false;
    if (customUids.has(u)) {
      toast('该 UID 已在自选列表', false);
      return false;
    }
    customAddBusy = true;
    try {
      await ensureRowsLoaded();
      let row = (liveRows || []).filter((r) => String(r.uid) === u)[0];
      if (!row) {
        let st = null;
        let medal = null;
        try {
          const statusMap = (await fetchRoomStatus([u])).map;
          st = statusMap[u] || null;
        } catch (e) {}
        try {
          medal = await getMyMedal(u, true);
        } catch (e) {}
        row = makeExtraRow(u, st, medal);
        if (row.noMedal && st && st.room_id) {
          const info = await roomInfoByRoomId(st.room_id);
          if (info) {
            if (info.medalName) row.medal = info.medalName;
            if (info.uname) row.uname = info.uname;
            if (info.live != null) row.live = info.live;
            if (!row.roomid) row.roomid = info.roomid;
          }
        }
        customExtraRows.set(u, row);
      }
      customUids.add(u);
      customChecked.add(u);
      rebuildCustomRows();
      customAllChecked = rowsAllSelected(customRows, customChecked);
      saveCustom();
      if (activeTab === 'custom') renderTabBody();
      else setTab('custom');
      loadLiveSavings();
      toast(row.noMedal ? '已添加 UID，未持有粉丝牌' : '已添加直播间', true);
      return true;
    } finally {
      customAddBusy = false;
    }
  }

  async function submitCustomAdd(value) {
    if (customAddBusy) return;
    const raw = String(value || '').trim();
    if (!raw) {
      toast('请输入 UID 或主播名字', false);
      return;
    }
    const btn = document.querySelector('#' + ADD_ID + ' [data-add-ok]');
    if (/^\d{1,20}$/.test(raw)) {
      if (customUids.has(raw)) {
        toast('该 UID 已在自选列表', false);
        return;
      }
      if (btn) {
        btn.classList.add('busy');
        btn.textContent = '添加中…';
      }
      try {
        if (await addCustomUid(raw)) closeCustomAdd();
      } finally {
        if (btn && btn.isConnected) {
          btn.classList.remove('busy');
          btn.textContent = '添加';
        }
      }
      return;
    }
    if (btn) {
      btn.classList.add('busy');
      btn.textContent = '搜索中…';
    }
    try {
      const list = await searchCustomCandidates(raw);
      if (list.length === 1) {
        if (await addSearchCandidate(list[0])) closeCustomAdd();
      } else if (!list.length) {
        toast('未找到匹配的直播间', false);
      } else {
        toast('请选择搜索结果', false);
      }
    } finally {
      if (btn && btn.isConnected) {
        btn.classList.remove('busy');
        btn.textContent = '添加';
      }
    }
  }

  async function addCurrentRoom() {
    if (customAddBusy) return;
    let uid = 0;
    try {
      const room = await resolveRoom(true);
      uid = Number(room && room.uid) || 0;
    } catch (e) {}
    if (!uid && rpRoom) uid = Number(rpRoom.uid) || 0;
    if (!uid) {
      toast('未识别到当前直播间', false);
      return;
    }
    await addCustomUid(uid);
  }

  function removeCustomUid(uid) {
    const u = String(uid || '');
    if (!u) return;
    customUids.delete(u);
    customChecked.delete(u);
    rebuildCustomRows();
    customAllChecked = rowsAllSelected(customRows, customChecked);
    saveCustom();
    if (activeTab === 'custom') renderTabBody();
    toast('已移除', true);
  }

  function liveSelectAllState() {
    const rows = (currentRows() || []).filter((r) => Number(r.uid));
    const set = currentCheckedSet();
    let selected = 0;
    rows.forEach((r) => {
      if (set.has(String(r.uid))) selected++;
    });
    return {
      total: rows.length,
      selected: selected,
      all: rows.length > 0 && selected === rows.length,
      some: selected > 0 && selected < rows.length
    };
  }

  function paintLiveSelectAll() {
    const el = document.querySelector('#' + PANEL_ID + ' .lv-check-all');
    if (!el) return;
    const st = liveSelectAllState();
    el.checked = st.all;
    el.indeterminate = st.some;
  }

  function syncCheckedSet(rows, set, allFlag) {
    const list = (rows || []).filter((r) => Number(r.uid));
    if (allFlag) {
      list.forEach((r) => set.add(String(r.uid)));
    } else {
      const keep = new Set(list.map((r) => String(r.uid)));
      Array.from(set).forEach((uid) => {
        if (!keep.has(uid)) set.delete(uid);
      });
    }
    if (!allFlag && rowsAllSelected(list, set)) allFlag = true;
    return allFlag;
  }

  function syncLiveChecked() {
    liveAllChecked = syncCheckedSet(liveRows || [], liveChecked, liveAllChecked);
    if (activeTab !== 'custom') paintLiveSelectAll();
    saveLiveCheck();
  }

  function syncCustomChecked() {
    customAllChecked = syncCheckedSet(customRows || [], customChecked, customAllChecked);
    if (activeTab === 'custom') paintLiveSelectAll();
    saveCustom();
  }

  function liveToggleCheck(el) {
    const uid = String(el.getAttribute('data-live-check') || '');
    if (!uid) return;
    const set = currentCheckedSet();
    if (el.checked) set.add(uid);
    else set.delete(uid);
    setCurrentAllFlag(rowsAllSelected(currentRows(), set));
    paintLiveSelectAll();
    saveCurrentCheck();
  }

  function liveToggleAll(el) {
    const checked = !!el.checked;
    setCurrentAllFlag(checked);
    const set = currentCheckedSet();
    if (checked) {
      (currentRows() || []).filter((r) => Number(r.uid)).forEach((r) => set.add(String(r.uid)));
    } else {
      set.clear();
    }
    document.querySelectorAll('#' + PANEL_ID + ' [data-live-check]').forEach((cb) => {
      cb.checked = checked;
    });
    paintLiveSelectAll();
    saveCurrentCheck();
  }

  function fitLiveWidth() {
    if (activeTab !== 'live' && activeTab !== 'custom') return;
    const p = document.getElementById(PANEL_ID);
    if (!p) return;
    const list = p.querySelector('#' + LIVE_PANEL_ID + ' .list');
    if (!list) return;
    const head = p.querySelector('.lv-head');
    const listOverflow = Math.max(0, (list.scrollWidth || 0) - (list.clientWidth || 0));
    const headOverflow = head
      ? Math.max(0, (head.scrollWidth || 0) - (head.clientWidth || 0))
      : 0;
    const overflow = Math.max(listOverflow, headOverflow);
    if (overflow <= 1) return;
    const cur = p.getBoundingClientRect().width;
    const maxW = Math.max(PANEL_MIN_W, window.innerWidth - 20);
    const target = Math.min(Math.ceil(cur + overflow + 2), maxW);
    if (target <= cur + 1) return;
    p.style.width = target + 'px';
    clampPanel(p);
    const r = p.getBoundingClientRect();
    const sz = panelSizes[PANEL_ID] || {};
    sz.w = target;
    sz.x = Math.round(r.left);
    sz.y = Math.round(r.top);
    panelSizes[PANEL_ID] = sz;
    sizeSave();
  }

  function tabBarNeedWidth() {
    const p = document.getElementById(PANEL_ID);
    if (!p) return 0;
    const tabs = p.querySelector('.tabs');
    if (!tabs || !tabs.lastElementChild) return 0;
    const pr = p.getBoundingClientRect();
    const lr = tabs.lastElementChild.getBoundingClientRect();
    if (!pr.width || !lr.right) return 0;
    return Math.ceil(lr.right - pr.left) + 16;
  }

  function panelSetWidth(target) {
    const p = document.getElementById(PANEL_ID);
    if (!p) return;
    const maxW = Math.max(PANEL_MIN_W, window.innerWidth - 20);
    const w = Math.max(PANEL_MIN_W, Math.min(Math.round(target), maxW));
    const cur = p.getBoundingClientRect().width;
    if (Math.abs(w - cur) < 2) return;
    p.style.width = w + 'px';
    clampPanel(p);
    const r = p.getBoundingClientRect();
    const sz = panelSizes[PANEL_ID] || {};
    sz.w = w;
    sz.x = Math.round(r.left);
    sz.y = Math.round(r.top);
    panelSizes[PANEL_ID] = sz;
    sizeSave();
  }

  function tabBaseWidth() {
    return tabBarNeedWidth() || panelDefaultWidth();
  }

  function applyScWidth() {
    if (activeTab !== 'sc') return;
    panelSetWidth(tabBaseWidth());
  }

  function maxContentWidth(sel) {
    const p = document.getElementById(PANEL_ID);
    if (!p) return 0;
    const el = p.querySelector(sel);
    if (!el || !el.parentNode) return 0;
    const probe = el.cloneNode(true);
    probe.style.cssText = 'position:absolute;left:-9999px;top:0;width:max-content;' +
      'max-height:none;overflow:visible;';
    el.parentNode.appendChild(probe);
    const w = Math.ceil(probe.getBoundingClientRect().width || probe.scrollWidth || 0);
    probe.remove();
    return w;
  }

  function fitContentTabWidth(sel) {
    const p = document.getElementById(PANEL_ID);
    if (!p) return;
    const body = p.querySelector('.body');
    const content = maxContentWidth(sel);
    const sb = body
      ? Math.max(0, body.offsetWidth - body.clientWidth) ||
        (body.scrollHeight > body.clientHeight ? 8 : 0)
      : 8;
    let target = tabBaseWidth();
    if (content) target = Math.max(target, content + 32 + sb);
    panelSetWidth(target);
  }

  function fitRpWidth() {
    if (activeTab !== 'rp') return;
    fitContentTabWidth('.body > .rp .sec-body');
  }

  function fitRadarWidth() {
    if (activeTab !== 'radar') return;
    fitContentTabWidth('#' + RADAR_ID + ' .rd-list');
  }

  function fitSettingsWidth() {
    if (activeTab !== 'settings') return;
    panelSetWidth(tabBaseWidth());
  }

  let customFixedWidth = 0;

  function applyCustomWidth() {
    if (activeTab !== 'custom') return;
    const p = document.getElementById(PANEL_ID);
    if (!p) return;
    const list = p.querySelector('#' + LIVE_PANEL_ID + ' .list');
    const body = p.querySelector('.body');
    let content = 0;
    if (list && list.parentNode) {
      const probe = list.cloneNode(true);
      probe.style.cssText = 'position:absolute;left:-9999px;top:0;width:max-content;' +
        'max-height:none;overflow:visible;';
      list.parentNode.appendChild(probe);
      content = Math.ceil(probe.getBoundingClientRect().width || probe.scrollWidth || 0);
      probe.remove();
    }
    const sb = body
      ? Math.max(0, body.offsetWidth - body.clientWidth) ||
        (body.scrollHeight > body.clientHeight ? 8 : 0)
      : 8;
    const need = tabBarNeedWidth();
    const maxW = Math.max(PANEL_MIN_W, window.innerWidth - 20);
    let target = customFixedWidth || (content ? content + 32 + sb : panelDefaultWidth());
    if (need) target = Math.max(target, need);
    target = Math.max(PANEL_MIN_W, Math.min(target, maxW));
    const cur = p.getBoundingClientRect().width;
    if (Math.abs(target - cur) < 2) return;
    p.style.width = target + 'px';
    clampPanel(p);
    const r = p.getBoundingClientRect();
    const sz = panelSizes[PANEL_ID] || {};
    sz.w = target;
    sz.x = Math.round(r.left);
    sz.y = Math.round(r.top);
    panelSizes[PANEL_ID] = sz;
    sizeSave();
  }

  function fitScWidth() {
    if (activeTab !== 'sc') return;
    const p = document.getElementById(PANEL_ID);
    if (!p) return;
    const need = tabBarNeedWidth();
    if (!need) return;
    const cur = p.getBoundingClientRect().width;
    const maxW = Math.max(PANEL_MIN_W, window.innerWidth - 20);
    const target = Math.min(Math.max(cur, need), maxW);
    if (target <= cur + 1) return;
    p.style.width = target + 'px';
    clampPanel(p);
    const r = p.getBoundingClientRect();
    const sz = panelSizes[PANEL_ID] || {};
    sz.w = target;
    sz.x = Math.round(r.left);
    sz.y = Math.round(r.top);
    panelSizes[PANEL_ID] = sz;
    sizeSave();
  }

  function fitHomeWidth() {
    if (activeTab !== 'home') return;
    const p = document.getElementById(PANEL_ID);
    if (!p) return;
    const body = p.querySelector('.body');
    if (!body) return;
    const probe = document.createElement('div');
    probe.className = 'body';
    probe.style.cssText = 'position:absolute;left:-9999px;top:0;' +
      'width:max-content;max-height:none;overflow:visible;';
    probe.innerHTML = body.innerHTML;
    p.appendChild(probe);
    const natural = Math.ceil(probe.getBoundingClientRect().width || probe.scrollWidth || 0);
    probe.remove();
    if (!natural) return;
    const sb = Math.max(0, body.offsetWidth - body.clientWidth) ||
      (body.scrollHeight > body.clientHeight ? 8 : 0);
    const maxW = Math.max(PANEL_MIN_W, window.innerWidth - 20);
    const tb = tabBarNeedWidth();
    const target = Math.max(PANEL_MIN_W,
      Math.min(natural + 2 + sb, maxW),
      Math.min(tb, maxW));
    const cur = p.getBoundingClientRect().width;
    if (Math.abs(target - cur) < 2) return;
    p.style.width = target + 'px';
    clampPanel(p);
    const r = p.getBoundingClientRect();
    const sz = panelSizes[PANEL_ID] || {};
    sz.w = target;
    sz.x = Math.round(r.left);
    sz.y = Math.round(r.top);
    panelSizes[PANEL_ID] = sz;
    sizeSave();
  }

  function fitRankWidth() {
    if (activeTab !== 'rank') return;
    const p = document.getElementById(PANEL_ID);
    if (!p) return;
    const grid = p.querySelector('.rk-grid');
    if (!grid || !grid.parentNode) return;
    const cols = Array.prototype.slice.call(grid.querySelectorAll('.rk-col'));
    if (!cols.length) return;
    const widths = cols.map((col) => {
      const probe = col.cloneNode(true);
      probe.style.cssText = 'position:absolute;left:-9999px;top:0;width:max-content;';
      col.parentNode.appendChild(probe);
      const w = probe.getBoundingClientRect().width || probe.scrollWidth || 0;
      probe.remove();
      return Math.max(140, Math.ceil(w));
    });
    const need = widths.reduce((a, b) => a + b, 0);
    if (!need) return;
    grid.style.gridTemplateColumns = widths.map((w) => w + 'px').join(' ');
    grid.style.justifyContent = 'start';
    const body = p.querySelector('.body');
    const note = body ? body.querySelector('.sc-note') : null;
    if (note && body) note.style.width = Math.min(need, body.clientWidth || need) + 'px';
    const sb = body
      ? Math.max(0, body.offsetWidth - body.clientWidth) ||
        (body.scrollHeight > body.clientHeight ? 8 : 0)
      : 8;
    const cur = p.getBoundingClientRect().width;
    const maxW = Math.max(PANEL_MIN_W, window.innerWidth - 20);
    const target = Math.max(PANEL_MIN_W, Math.min(need + 32 + sb, maxW));
    if (Math.abs(target - cur) < 2) return;
    p.style.width = target + 'px';
    if (note && body) note.style.width = Math.min(need, body.clientWidth) + 'px';
    clampPanel(p);
    const r = p.getBoundingClientRect();
    const sz = panelSizes[PANEL_ID] || {};
    sz.w = target;
    sz.x = Math.round(r.left);
    sz.y = Math.round(r.top);
    panelSizes[PANEL_ID] = sz;
    sizeSave();
  }

  function liveSavingsText(uid) {
    const hit = liveSavings.get(String(uid));
    if (!hit) return '…';
    if (hit.err) return '—';
    const n = Number(hit.free) || 0;
    return n > 0 ? fmt(n) : '无';
  }

  function paintLiveSavings(uid) {
    const key = String(uid);
    const el = document.querySelector('#' + PANEL_ID + ' .lv-save[data-uid="' + key + '"]');
    if (el) el.textContent = liveSavingsText(key);
  }

  function noteLiveSavings(uid, free, reach, at, err) {
    const key = String(uid || '');
    if (!key) return;
    const prev = liveSavings.get(key);
    if (prev && prev.at > (at || 0)) return;
    liveSavings.set(key, {
      free: free,
      reach: !!reach,
      at: at || Date.now(),
      err: !!err
    });
    paintLiveSavings(key);
    if (liveSort.key === 'savings') sortLiveRows();
    if (customSort.key === 'savings') sortCustomRows();
  }

  function loadLiveSavings() {
    if (liveSavingsLoading || !liveRows) return;
    const list = allLiveRows().filter((r) => !r.noMedal);
    if (!list.length) return;
    liveSavingsLoading = true;
    let updated = false;
    let idx = 0;
    const worker = async () => {
      while (idx < list.length) {
        const r = list[idx++];
        const key = String(r.uid || '');
        if (!key) continue;
        const prev = liveSavings.get(key);
        const ttl = prev && prev.err ? 60 * 1000 : 5 * 60 * 1000;
        if (prev && Date.now() - prev.at < ttl) continue;
        const at = Date.now();
        let t = null;
        try { t = await fetchTasks(key, true); } catch (e) {}
        if (t && t.ok && t.free != null) noteLiveSavings(key, t.free, t.reach, at);
        else noteLiveSavings(key, null, false, at, true);
        updated = true;
        if (t && t.ok) noteLiveLike(key, t);
      }
    };
    Promise.all([worker(), worker(), worker()]).finally(() => {
      liveSavingsLoading = false;
      const sort = currentSort();
      if (updated && sort.key === 'savings' &&
        (activeTab === 'live' || activeTab === 'custom') && document.getElementById(PANEL_ID)) {
        renderTabBody(true);
      } else {
        setTimeout(fitLiveWidth, 0);
      }
    });
  }

  function currentView() {
    if (activeTab === 'custom') {
      return {
        rows: customRows || [],
        checked: customChecked,
        sort: customSort,
        allChecked: customAllChecked,
        custom: true
      };
    }
    return {
      rows: liveRows || [],
      checked: liveChecked,
      sort: liveSort,
      allChecked: liveAllChecked,
      custom: false
    };
  }

  function liveRemoveBtnHtml(r) {
    const uid = Number(r.uid) || 0;
    if (!uid) return '';
    return '<span class="lv-remove" data-remove-uid="' + uid + '" title="从自选移除">×</span>';
  }

  function liveListHtml(view) {
    const rows = view.rows || [];
    if (!rows.length) return '';
    const sort = view.sort;
    const head = '<span class="lv-h lv-check-head"><input type="checkbox" class="lv-check-all" data-live-all' +
      (view.allChecked ? ' checked' : '') + '></span>' +
      liveHeadHtml('', '主播', '', sort) +
      liveHeadHtml('level', '粉丝牌', '按粉丝牌等级排序', sort) +
      liveHeadHtml('', '亲密度', '', sort) +
      liveHeadHtml('today', '今日亲密度', '按今日亲密度排序', sort) +
      liveHeadHtml('savings', '储蓄', '按储蓄亲密度排序', sort) +
      liveHeadHtml('online', '同接', '按同接人数排序', sort) +
      liveHeadHtml('', '状态', '', sort) + liveHeadHtml('', '操作', '', sort);
    return head + rows.map((r) => {
      const s = liveStatusInfo(r.live);
      const go = r.roomid
        ? '<a class="lv-go" href="https://live.bilibili.com/' + r.roomid +
          '" target="_blank" rel="noopener">进入</a>'
        : '';
      const uid = Number(r.uid) || 0;
      const box = uid
        ? '<span class="lv-check"><input type="checkbox" data-live-check="' + uid + '"' +
          (view.checked.has(String(uid)) ? ' checked' : '') + '></span>'
        : '<span class="lv-check"></span>';
      const remove = view.custom ? liveRemoveBtnHtml(r) : '';
      return box + '<span class="lv-n">' + esc(r.uname) + '</span>' +
        medalBadgeHtml(r) +
        '<span class="lv-exp"><b>' + fmt(r.intimacy) + '</b>/<b>' + fmt(r.next) + '</b></span>' +
        '<span class="lv-exp"><b>' + fmt(r.today) + '</b>/<b>' + fmt(r.limit) + '</b></span>' +
        '<span class="lv-save" data-uid="' + uid + '">' +
          (!r.noMedal && uid ? liveSavingsText(uid) : '无') + '</span>' +
        '<span class="lv-on" data-uid="' + uid + '">' + fmtOnline(r.online) + '</span>' +
        '<span class="lv-s ' + s.cls + '" data-uid="' + uid + '">' + s.text + '</span>' +
        '<span class="lv-actions">' + go + liveLightBtnHtml(r) +
          liveLikeBtnHtml(r) + liveShareBtnHtml(r) + remove + '</span>';
    }).join('');
  }

  function hasActivityPage() {
    try {
      const p = window.top.__BILIACT_PAGEINFO__;
      if (p && p.page_name) return true;
    } catch (e) {}
    return window.self !== window.top && location.pathname.indexOf('/blanc/') === 0;
  }

  function pureBtnHtml() {
    return hasActivityPage() ? '<span class="pb" title="无活动页版本">纯</span>' : '';
  }

  function refreshBtnHtml() {
    return '<span class="rf" title="重新拉取数据">↻</span>';
  }

  function likeCountText() {
    likeCountEnsureDay();
    return '今日有效点赞次数: ' + likeCount + '/' + LIKE_DAILY_LIMIT;
  }

  function paintLikeCount() {
    const el = document.querySelector('#' + PANEL_ID + ' .lv-likecount');
    if (el) el.textContent = likeCountText();
  }

  function liveTabHtml(view) {
    const rows = view.rows || [];
    const note = '<div class="tab-note">' +
      (view.custom ? '自选直播间' : '持有粉丝牌的直播间') +
      (rows.length ? ' · ' + rows.length + ' 个' : '') +
      ' · <span class="lv-likecount">' + likeCountText() + '</span></div>';
    let body;
    if (view.custom) {
      if (!liveRows && customUids.size) body = '<div class="dim">加载中…</div>';
      else if (!customUids.size) body = '<div class="dim">未添加直播间</div>';
      else if (!rows.length) body = '<div class="dim">未找到对应粉丝牌</div>';
      else body = '<div class="list">' + liveListHtml(view) + '</div>';
    } else {
      if (!liveRows) body = '<div class="dim">加载中…</div>';
      else if (!rows.length) body = '<div class="dim">未持有粉丝牌</div>';
      else body = '<div class="list">' + liveListHtml(view) + '</div>';
    }
    const head = '<div class="lv-head"><div class="lv-head-left">' + note + '</div>' +
      liveToolsHtml(view) + '</div>';
    return head + '<div id="' + LIVE_PANEL_ID + '">' + body + '</div>';
  }

  function syncLiveBox() {}

  function stopLiveTimer() {
    clearInterval(liveTimer);
    liveTimer = null;
    clearInterval(liveOnlineTimer);
    liveOnlineTimer = null;
  }

  function startLiveTimer() {
    if (liveTimer) return;
    if ((activeTab !== 'live' && activeTab !== 'custom') || !document.getElementById(LIVE_PANEL_ID)) return;
    liveTimer = setInterval(refreshLive, LIVE_REFRESH_MS);
    liveOnlineTimer = setInterval(refreshOnline, LIVE_ONLINE_MS);
  }

  function paintLiveRows() {
    const q = document.getElementById(LIVE_PANEL_ID);
    if (!q) return;
    const rows = new Map();
    (currentRows() || []).forEach((r) => rows.set(String(r.uid), r));
    q.querySelectorAll('.lv-on,.lv-s').forEach((el) => {
      const r = rows.get(String(el.getAttribute('data-uid')));
      if (!r) return;
      if (el.classList.contains('lv-on')) {
        el.textContent = fmtOnline(r.online);
        return;
      }
      const s = liveStatusInfo(r.live);
      el.textContent = s.text;
      el.className = 'lv-s ' + s.cls;
    });
  }

  async function refreshLive() {
    const rows = allLiveRows();
    if (liveRefreshing || !rows.length) return;
    if (!document.getElementById(LIVE_PANEL_ID)) {
      stopLiveTimer();
      return;
    }
    liveRefreshing = true;
    try {
      const uids = rows.map((r) => r.uid).filter(Boolean);
      const res = await fetchRoomStatus(uids);
      const cur = new Map(allLiveRows().map((r) => [String(r.uid), r]));
      let wentLive = false;
      uids.forEach((uid) => {
        const r = cur.get(String(uid));
        const s = res.map[String(uid)];
        if (!r || !s) return;
        if (s.uname) r.uname = s.uname;
        if (s.room_id && !r.roomid) r.roomid = Number(s.room_id) || 0;
        const wasLive = r.live === 1 || r.live === 2;
        if (s.live_status != null) r.live = Number(s.live_status);
        if (r.live === 1 || r.live === 2) {
          if (!wasLive) wentLive = true;
        } else {
          r.online = 0;
        }
      });
      paintLiveRows();
      if (wentLive) refreshOnline();
    } catch (e) {
    } finally {
      liveRefreshing = false;
    }
  }

  function paintLiveOnline(uid) {
    const q = document.getElementById(LIVE_PANEL_ID);
    const el = q && q.querySelector('.lv-on[data-uid="' + String(uid) + '"]');
    if (!el) return;
    const row = (currentRows() || []).filter((r) => String(r.uid) === String(uid))[0];
    if (row) el.textContent = fmtOnline(row.online);
  }

  let liveOnlinePending = false;

  function liveRowByUid(uid) {
    return allLiveRows().filter((r) => String(r.uid) === String(uid))[0] || null;
  }

  async function refreshOnline(force) {
    if (liveOnlineRefreshing) {
      if (force) liveOnlinePending = true;
      return;
    }
    const initial = allLiveRows();
    if (!initial.length) return;
    if (!document.getElementById(LIVE_PANEL_ID)) {
      stopLiveTimer();
      return;
    }
    liveOnlineRefreshing = true;
    try {
      const seen = new Set();
      const uids = [];
      initial.forEach((r) => {
        const k = String(r.uid || '');
        if (!k || seen.has(k)) return;
        seen.add(k);
        uids.push(r.uid);
      });
      for (let i = 0; i < uids.length; i++) {
        const r = liveRowByUid(uids[i]);
        if (!r || (r.live !== 1 && r.live !== 2)) continue;
        const n = await fetchOnlineNum(r.roomid, r.uid);
        const row = liveRowByUid(uids[i]);
        if (!row || n == null) continue;
        row.online = n;
        paintLiveOnline(row.uid);
      }
      const sort = currentSort();
      if (sort.key === 'online') {
        sortRowsBy(activeTab === 'custom' ? customRows : liveRows, sort);
        if ((activeTab === 'live' || activeTab === 'custom') && document.getElementById(PANEL_ID)) {
          renderTabBody();
        }
      }
    } catch (e) {
    } finally {
      liveOnlineRefreshing = false;
      if (liveOnlinePending) {
        liveOnlinePending = false;
        setTimeout(() => refreshOnline(true), 0);
      }
    }
  }

  function onVisibilityChange() {
    if (document.hidden) {
      stopLiveTimer();
      stopRadarTimer();
      return;
    }
    if ((activeTab === 'live' || activeTab === 'custom') && document.getElementById(LIVE_PANEL_ID)) {
      refreshLive();
      refreshOnline();
      startLiveTimer();
    }
    if (activeTab === 'radar' && document.getElementById(RADAR_ID)) startRadarTimer();
  }

  function ensureLiveRuntime(skipSavings) {
    if (activeTab !== 'live') return;
    if (!liveRows && !liveLoading) {
      loadLiveTab();
      return;
    }
    if (liveRows) {
      startLiveTimer();
      if (!skipSavings) loadLiveSavings();
    }
  }

  function rowFromMedal(m, s) {
    const st = s || {};
    const uidNum = Number(m.target_id) || 0;
    const v2 = medalV2Map && medalV2Map.get(String(uidNum));
    return {
      uid: uidNum,
      uname: m.target_name || st.uname || m.uname || '主播',
      medal: m.medal_name || '',
      level: Number(m.level) || 0,
      guard: Number(m.guard_level) || 0,
      c1: v2 ? v2.c1 : medalColor(m.medal_color_start),
      c2: v2 ? v2.c2 : medalColor(m.medal_color_end),
      c3: v2 ? v2.c3 : medalColor(m.medal_color_border),
      light: Number(m.is_lighted) || 0,
      intimacy: Number(m.intimacy) || 0,
      next: Number(m.next_intimacy) || 0,
      today: Number(m.today_feed) || 0,
      limit: Number(m.day_limit) || 0,
      live: st.live_status != null ? Number(st.live_status) : null,
      online: 0,
      roomid: st.room_id || m.roomid || 0,
      noMedal: false
    };
  }

  function makeExtraRow(uid, s, medal) {
    const u = Number(uid) || 0;
    const st = s || {};
    if (medal) {
      const row = rowFromMedal(medal, st);
      if (!row.uid) row.uid = u;
      if (!row.uname) row.uname = 'UID ' + u;
      return row;
    }
    return {
      uid: u,
      uname: st.uname || ('UID ' + u),
      medal: '',
      level: 0,
      guard: 0,
      c1: '#c9c9c9',
      c2: '#c9c9c9',
      c3: '#c9c9c9',
      light: 0,
      intimacy: 0,
      next: 0,
      today: 0,
      limit: 0,
      live: st.live_status != null ? Number(st.live_status) : null,
      online: 0,
      roomid: st.room_id || 0,
      noMedal: true
    };
  }

  function allLiveRows() {
    const map = new Map();
    (liveRows || []).forEach((r) => map.set(String(r.uid), r));
    customExtraRows.forEach((r, uid) => {
      if (customUids.has(uid)) map.set(uid, r);
    });
    return Array.from(map.values());
  }

  function ensureCustomRuntime(skipSavings) {
    if (activeTab !== 'custom') return;
    if (customUids.size && !liveRows && !liveLoading) {
      loadLiveTab();
      return;
    }
    if (liveRows) {
      startLiveTimer();
      if (!skipSavings) loadLiveSavings();
    }
  }

  async function loadLiveTab(skipSavings) {
    if (liveLoadPromise) return liveLoadPromise;
    const skip = !!skipSavings;
    liveLoading = true;
    liveLoadPromise = (async () => {
      if ((activeTab === 'live' || activeTab === 'custom') && document.getElementById(PANEL_ID)) {
        renderTabBody(skip);
      }
      const prev = liveRows || [];
      const medals = await fetchAllMedals();
      if (!medals) {
        if (liveRows === null) liveRows = [];
        toast('粉丝牌列表加载失败，已保留上次数据', false);
        return { ok: false, risk: false };
      }
      await loadMedalV2();
      const uids = medals.map((m) => m.target_id).filter(Boolean);
      const res = await fetchRoomStatus(uids);
      const old = new Map(prev.map((r) => [String(r.uid), r]));
      liveRows = medals.map((m) => {
        const key = String(m.target_id);
        const s = res.map[key] || null;
        const p = old.get(key);
        const row = rowFromMedal(m, s || {});
        if (!s && p) {
          row.live = p.live;
          row.online = p.online;
          if (!row.roomid && p.roomid) row.roomid = p.roomid;
          if (!row.uname) row.uname = p.uname;
        }
        return row;
      });
      sortLiveRows();
      syncLiveChecked();
      rebuildCustomRows();
      syncCustomChecked();
      hydrateCustomExtras();
      return { ok: res.ok, risk: res.risk };
    })()
      .catch((e) => {
        if (liveRows === null) liveRows = [];
        toast('粉丝牌列表加载失败：' + e.message, false);
        return { ok: false, risk: false };
      })
      .finally(() => {
        liveLoadPromise = null;
        liveLoading = false;
      });
    const result = await liveLoadPromise;
    if ((activeTab === 'live' || activeTab === 'custom') && document.getElementById(PANEL_ID)) {
      renderTabBody(skip);
      startLiveTimer();
      if (!skip) refreshOnline();
    }
    return result;
  }

  let radarAreas = null;
  let radarSels = [];
  let radarNum = 100;
  let radarRooms = [];
  const radarMap = new Map();
  let radarTimer = null;
  let radarOn = false;
  let radarLoading = false;
  let radarFetchAt = 0;
  let radarPoolAt = 0;
  let radarEpoch = 0;
  let radarFailMsg = '';
  let radarDiag = '';
  let radarFails = 0;
  let radarErrFails = 0;
  let radarTokenAt = 0;
  let radarTokens = RADAR_BUCKET_MAX;
  let radarStatCache = null;
  let radarEndedMark = -1;
  let radarOnlineBusy = false;
  let radarOnlineAt = 0;

  function radarPrefLoad() {
    try {
      const o = JSON.parse(localStorage.getItem(RADAR_STORE) || 'null');
      if (!o || typeof o !== 'object') return;
      const arr = Array.isArray(o.area) ? o.area : [o.area];
      radarSels = arr
        .map((x) => (typeof x === 'string' && radarGroupOf(x) ? x : rpNum(x)))
        .filter((x) => !!x);
      const n = rpNum(o.num);
      if (RADAR_NUMS.indexOf(n) >= 0) radarNum = n;
    } catch (e) {}
  }

  function radarPrefSave() {
    try {
      localStorage.setItem(RADAR_STORE, JSON.stringify({ area: radarSels, num: radarNum }));
    } catch (e) {}
  }

  function radarCold() {
    const n = radarRooms.length;
    for (let i = 0; i < RADAR_NUMS.length; i++) {
      if (n <= RADAR_NUMS[i]) return RADAR_COLD[RADAR_NUMS[i]];
    }
    return RADAR_COLD[RADAR_NUMS[RADAR_NUMS.length - 1]];
  }

  function radarJitter(ms) {
    return Math.round(ms * (0.85 + Math.random() * 0.3));
  }

  function radarCoolJitter(ms) {
    return Math.round(ms * (0.7 + Math.random() * 0.6));
  }

  function radarTokenTake() {
    const now = Date.now();
    if (!radarTokenAt) radarTokenAt = now;
    radarTokens = Math.min(RADAR_BUCKET_MAX, radarTokens + (now - radarTokenAt) / RADAR_BUCKET_MS);
    radarTokenAt = now;
    if (radarTokens < 1) return false;
    radarTokens -= 1;
    return true;
  }

  function radarTime(ts) {
    const d = new Date(ts);
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  async function fetchAreaList() {
    try {
      const j = await fetchJson(API_AREALIST);
      const arr = j && rpNum(j.code) === 0 && Array.isArray(j.data) ? j.data : null;
      if (!arr) return null;
      const out = arr
        .map((a) => ({ id: rpNum(a.id), name: String(a.name || '') }))
        .filter((a) => a.id && a.name);
      return out.length ? out : null;
    } catch (e) {
      return null;
    }
  }

  function radarRoom(it) {
    const roomid = rpNum(it.roomid || it.room_id);
    if (!roomid) return null;
    return {
      roomid: roomid,
      uid: rpNum(it.uid || it.mid),
      uname: String(it.uname || it.name || ''),
      title: String(it.title || ''),
      online: rpNum(it.online || it.online_num),
      live: it.live_status != null ? rpNum(it.live_status) : null
    };
  }

  function radarKeep(r) {
    if (!r) return false;
    if (rpRoom && r.roomid === rpRoom.roomId) return false;
    return r.live !== 0 && r.live !== 2;
  }

  async function fetchAreaRoomsPage(url, areaId, page) {
    const q = url === API_AREAROOMS_ALT
      ? '?platform=web&parent_area_id=' + areaId + '&area_id=0&sort_type=online&page=' + page
      : '?platform=web&parent_area_id=' + areaId + '&cate_id=0&area_id=0&sort_type=online&page=' +
        page + '&page_size=' + RADAR_PAGE_SIZE;
    try {
      const j = await fetchJson(url + q);
      if (!j || rpNum(j.code) !== 0) return null;
      const d = j.data;
      if (Array.isArray(d)) return d;
      return d && Array.isArray(d.list) ? d.list : null;
    } catch (e) {
      return null;
    }
  }

  async function fetchAreaRooms(areaId, num) {
    const pages = Math.ceil(num / RADAR_PAGE_SIZE) + 1;
    let url = API_AREAROOMS;
    let fallback = false;
    let got = false;
    let list = [];
    for (let p = 1; p <= pages; p++) {
      const page = await fetchAreaRoomsPage(url, areaId, p);
      if (url === API_AREAROOMS && !fallback && (!page || !page.length) && p === 1) {
        url = API_AREAROOMS_ALT;
        fallback = true;
        p = 0;
        continue;
      }
      if (!page || !page.length) break;
      got = true;
      list = list.concat(page);
      if (list.length >= num) break;
      await new Promise((r) => setTimeout(r, 120));
    }
    if (!got) return null;
    const seen = new Set();
    const out = [];
    list.forEach((it) => {
      const r = radarRoom(it);
      if (!r || seen.has(r.roomid)) return;
      seen.add(r.roomid);
      out.push(r);
    });
    out.sort((a, b) => b.online - a.online);
    if (fallback) radarDiag = '已回退备用分区接口';
    return out.filter(radarKeep).slice(0, num);
  }

  function radarGroupOf(sel) {
    return RADAR_GROUPS.filter((g) => g.key === sel)[0] || null;
  }

  function vupCache() {
    try {
      const o = JSON.parse(localStorage.getItem(VUP_STORE) || 'null');
      if (!o || !o.at || Date.now() - o.at > VUP_MS) return null;
      return o.groups || null;
    } catch (e) {
      return null;
    }
  }

  function radarGroupByName(name) {
    const key = String(name || '').trim().toLowerCase();
    if (!key) return null;
    return RADAR_GROUPS.filter((g) => g.groups.some((n) => n.toLowerCase() === key))[0] || null;
  }

  function radarGroupBuckets() {
    const groups = {};
    RADAR_GROUPS.forEach((g) => { groups[g.key] = []; });
    return groups;
  }

  function vupGrouped(j) {
    const d = j && j.data && typeof j.data === 'object' ? j.data : j;
    const groups = radarGroupBuckets();
    Object.keys(d || {}).forEach((uid) => {
      const it = d[uid];
      if (!it || !rpNum(uid)) return;
      const g = radarGroupByName(it.group_name);
      if (g) groups[g.key].push(rpNum(uid));
    });
    return groups;
  }

  function vdbGrouped(j) {
    const list = j && Array.isArray(j.vtbs) ? j.vtbs : null;
    if (!list) return null;
    const keyed = {};
    list.forEach((it) => {
      if (!it || it.type !== 'group' || !it.uuid) return;
      const n = it.name || {};
      const cands = [n.cn, n.en, n.jp];
      for (let i = 0; i < cands.length; i++) {
        const g = radarGroupByName(cands[i]);
        if (g) { keyed[it.uuid] = g.key; break; }
      }
    });
    const groups = radarGroupBuckets();
    list.forEach((it) => {
      if (!it || !it.group || it.group === it.uuid) return;
      const k = keyed[it.group];
      if (!k) return;
      const acc = Array.isArray(it.accounts) ? it.accounts : [];
      acc.forEach((a) => {
        if (!a || a.platform !== 'bilibili' || a.type !== 'official') return;
        const uid = rpNum(a.id);
        if (uid) groups[k].push(uid);
      });
    });
    return groups;
  }

  function vupStore(groups, src) {
    try {
      localStorage.setItem(VUP_STORE, JSON.stringify({ at: Date.now(), groups: groups }));
    } catch (e) {}
    if (src > 0) radarDiag = '已回退备用分组接口';
    return groups;
  }

  function radarPatch(groups) {
    Object.keys(RADAR_GROUP_PATCH).forEach((k) => {
      if (!groups[k]) return;
      RADAR_GROUP_PATCH[k].forEach((u) => {
        if (groups[k].indexOf(u) < 0) groups[k].push(u);
      });
    });
    return groups;
  }

  async function fetchGroupUids() {
    const hit = vupCache();
    if (hit) return radarPatch(hit);
    const urls = [API_VUP_FAST, API_VUP_ALT, API_VDB, API_VUP];
    const parse = [vupGrouped, vupGrouped, vdbGrouped, vupGrouped];
    let part = null;
    for (let i = 0; i < urls.length; i++) {
      let groups = null;
      try {
        groups = parse[i](await fetchJsonOmit(urls[i]));
      } catch (e) {}
      if (!groups) continue;
      const counts = RADAR_GROUPS.map((g) => groups[g.key].length);
      if (!counts.some((n) => n > 0)) continue;
      if (!counts.every((n) => n > 0)) {
        if (!part) part = { groups: groups, src: i };
        continue;
      }
      vupStore(groups, i);
      return radarPatch(groups);
    }
    if (part) {
      vupStore(part.groups, part.src);
      return radarPatch(part.groups);
    }
    return null;
  }

  async function fetchGroupRooms(key) {
    const groups = await fetchGroupUids();
    if (!groups) return null;
    const uids = groups[key] || [];
    let out = [];
    for (let i = 0; i < uids.length; i += VUP_CHUNK) {
      const q = uids.slice(i, i + VUP_CHUNK).map((u) => 'uids%5B%5D=' + u).join('&');
      const j = await fetchJson(API_ROOMSTATUS + '?' + q);
      if (!j || rpNum(j.code) !== 0) return null;
      Object.keys(j.data || {}).forEach((k) => {
        const r = radarRoom(j.data[k]);
        if (r && !r.uid) r.uid = rpNum(k);
        if (r) out.push(r);
      });
      if (i + VUP_CHUNK < uids.length) await new Promise((r) => setTimeout(r, 120));
    }
    out.sort((a, b) => b.online - a.online);
    return out.filter(radarKeep);
  }

  function radarApplyRooms(list) {
    const now = Date.now();
    const old = new Map(radarRooms.map((r) => [r.roomid, r]));
    radarRooms = list.map((r, i) => {
      const p = old.get(r.roomid);
      if (!p) {
        return {
          roomid: r.roomid, uid: r.uid, uname: r.uname, title: r.title,
          online: r.online, live: r.live,
          nextAt: now + Math.min(i * 500, 15000) + Math.floor(Math.random() * 300),
          flight: false,
          fail: 0
        };
      }
      p.uname = r.uname || p.uname;
      p.title = r.title || p.title;
      p.online = r.online;
      p.live = r.live;
      return p;
    });
    radarFetchAt = now;
  }

  function radarPoolStale() {
    return Date.now() - radarPoolAt > RADAR_LIST_MS;
  }

  async function loadRadarRooms(epoch) {
    radarLoading = true;
    radarPoolAt = Date.now();
    radarDiag = '';
    radarStatCache = null;
    renderRadarPanel();
    const lists = [];
    let bad = 0;
    for (let i = 0; i < radarSels.length; i++) {
      const sel = radarSels[i];
      const one = radarGroupOf(sel) ? await fetchGroupRooms(sel) : await fetchAreaRooms(sel, radarNum);
      if (one) lists.push(one);
      else bad++;
    }
    const cur = epoch === radarEpoch;
    radarLoading = false;
    if (!cur) return;
    if (!lists.length) {
      if (bad) radarDiag = '房间列表获取失败';
      radarApplyRooms([]);
      renderRadarPanel();
      return;
    }
    if (bad) radarDiag = (radarDiag ? radarDiag + ' · ' : '') + bad + ' 个来源获取失败';
    const seen = new Set();
    const out = [];
    lists.forEach((l) => l.forEach((r) => {
      if (seen.has(r.roomid)) return;
      seen.add(r.roomid);
      out.push(r);
    }));
    out.sort((a, b) => b.online - a.online);
    radarApplyRooms(out);
    renderRadarPanel();
  }

  function radarPoolDrop() {
    radarRooms = [];
    radarPoolAt = 0;
    radarFetchAt = 0;
    radarEpoch++;
    radarStatCache = null;
  }

  function toggleRadarSel(id) {
    if (!id) return;
    const i = radarSels.indexOf(id);
    if (i >= 0) radarSels.splice(i, 1);
    else radarSels.push(id);
    radarMap.clear();
    radarPrefSave();
    radarPoolDrop();
    renderRadarPanel();
    if (radarOn) loadRadarRooms(radarEpoch);
  }

  function selectRadarNum(n) {
    if (RADAR_NUMS.indexOf(n) < 0 || n === radarNum) return;
    radarNum = n;
    radarPrefSave();
    radarPoolDrop();
    renderRadarPanel();
    if (radarOn) loadRadarRooms(radarEpoch);
  }

  function radarAdd(info, room) {
    const old = radarMap.get(info.lotId);
    if (old) {
      let upd = false;
      if (info.endTime && info.endTime !== old.endTime) { old.endTime = info.endTime; upd = true; }
      if (info.awards.length && rpAwardKey(info.awards) !== rpAwardKey(old.awards)) {
        old.awards = info.awards;
        upd = true;
      }
      if (info.total && info.total !== old.total) { old.total = info.total; upd = true; }
      if (info.need && info.need !== old.need) { old.need = info.need; upd = true; }
      if (info.needFollow && !old.needFollow) { old.needFollow = true; upd = true; }
      if (info.shared && !old.shared) { old.shared = true; upd = true; }
      return upd ? 2 : 0;
    }
    radarMap.set(info.lotId, {
      lotId: info.lotId,
      rpType: info.rpType,
      guard: !!info.guard,
      sender: info.sender,
      awards: info.awards,
      endTime: info.endTime,
      total: info.total,
      need: info.need,
      needFollow: !!info.needFollow,
      shared: !!info.shared,
      roomid: room.roomid,
      uid: room.uid,
      uname: room.uname,
      rtitle: room.title,
      online: 0,
      at: Date.now()
    });
    return 1;
  }

  function radarPrune() {
    const now = Date.now();
    let removed = false;
    radarMap.forEach((row, lotId) => {
      if (now - (row.endTime ? row.endTime * 1000 : row.at) <= RP_KEEP_MS) return;
      radarMap.delete(lotId);
      removed = true;
    });
    return removed;
  }

  function radarEndedCount() {
    const now = nowSec();
    let n = 0;
    radarMap.forEach((r) => { if (r.endTime && r.endTime <= now) n++; });
    return n;
  }

  async function radarScan(room) {
    const epoch = radarEpoch;
    room.flight = true;
    let ok = false;
    let bad = '';
    let list = null;
    try {
      const j = await fetchJson(API_RPLOTTERY + '?roomid=' + encodeURIComponent(room.roomid));
      if (j && rpNum(j.code) === 0) {
        ok = true;
        list = j.data && Array.isArray(j.data.popularity_red_pocket) ? j.data.popularity_red_pocket : [];
      } else {
        bad = j ? String(rpNum(j.code)) : '响应异常';
      }
    } catch (e) {
      bad = e.message || '网络错误';
    }
    room.flight = false;
    if (epoch !== radarEpoch) return;
    const now = Date.now();
    if (!ok) {
      room.fail++;
      room.nextAt = now + radarCoolJitter(room.fail >= RADAR_FAILS ? RADAR_COOL_MS : radarCold());
      const risk = RADAR_RISK_CODES.indexOf(rpNum(bad)) >= 0;
      const fails = risk ? ++radarFails : ++radarErrFails;
      if (fails >= RADAR_PAUSE_FAILS) {
        if (risk) radarFails = 0;
        else radarErrFails = 0;
        radarFailMsg = risk ? '请刷新网页过验证' : '扫描异常';
        if (window.console) console.warn('[qmdmb] 雷达连续失败：' + bad);
      }
      return;
    }
    room.fail = 0;
    radarFails = 0;
    radarErrFails = 0;
    radarFailMsg = '';
    let hot = false;
    let changed = false;
    let fresh = 0;
    list.forEach((it) => {
      const info = rpParse(it);
      if (!info) return;
      if (info.endTime && info.endTime <= nowSec()) return;
      hot = true;
      const st = radarAdd(info, room);
      if (st) changed = true;
      if (st === 1) fresh++;
    });
    room.nextAt = now + radarJitter(hot ? RP_POLL_MS : radarCold());
    if (changed) renderRadarPanel();
    else paintRadarLefts();
    if (fresh) radarRefreshOnline();
  }

  function startRadarTimer() {
    if (radarTimer) return;
    if (activeTab !== 'radar' || !document.getElementById(RADAR_ID)) return;
    radarTimer = setInterval(radarTick, 1000);
  }

  function radarStart() {
    if (radarOn) return;
    radarOn = true;
    radarFailMsg = '';
    radarFails = 0;
    radarErrFails = 0;
    radarTokenAt = 0;
    radarTokens = RADAR_BUCKET_MAX;
    radarStatCache = null;
    renderRadarPanel();
    startRadarTimer();
    if (!radarAreas) {
      loadRadarAreas().then(() => {
        if (radarOn && (!radarRooms.length || radarPoolStale())) loadRadarRooms(radarEpoch);
      });
    } else if (!radarRooms.length || radarPoolStale()) {
      loadRadarRooms(radarEpoch);
    }
  }

  function radarStop() {
    if (!radarOn) return;
    radarOn = false;
    radarFailMsg = '';
    radarFails = 0;
    radarErrFails = 0;
    radarStatCache = null;
    renderRadarPanel();
  }

  function radarToggleRun() {
    if (radarOn) radarStop();
    else radarStart();
  }

  function stopRadarTimer() {
    clearInterval(radarTimer);
    radarTimer = null;
  }

  function radarTick() {
    if (!document.getElementById(RADAR_ID) || !document.getElementById(PANEL_ID) || document.hidden) {
      stopRadarTimer();
      return;
    }
    if (radarPrune() || radarEndedCount() !== radarEndedMark) renderRadarPanel();
    else paintRadarLefts();
    paintRadarStat();
    if (!radarOn) return;
    const now = Date.now();
    if (!radarLoading && radarPoolStale()) loadRadarRooms(radarEpoch);
    let n = 0;
    radarRooms.forEach((r) => { if (r.flight) n++; });
    if (n < RADAR_CONC) {
      const self = rpRoom ? rpRoom.roomId : 0;
      const due = radarRooms
        .filter((r) => !r.flight && r.nextAt <= now && r.roomid !== self)
        .sort((a, b) => a.nextAt - b.nextAt);
      for (let i = 0; i < due.length && n < RADAR_CONC; i++) {
        if (!radarTokenTake()) break;
        radarScan(due[i]);
        n++;
      }
    }
    if (now - radarOnlineAt > LIVE_ONLINE_MS) radarRefreshOnline();
    paintRadarStat();
  }

  function radarSelName(sel) {
    const g = radarGroupOf(sel);
    if (g) return g.name;
    const a = (radarAreas || RADAR_AREAS_FALLBACK).filter((x) => x.id === sel)[0];
    return a ? a.name : '';
  }

  function radarStatText() {
    const parts = [];
    const names = radarSels.map(radarSelName).filter(Boolean);
    if (names.length) parts.push(names.join('、'));
    if (radarLoading) parts.push('房间列表加载中…');
    else if (radarOn) parts.push('扫描 ' + radarRooms.length + ' 个直播间');
    else if (radarRooms.length) parts.push('已停止');
    else parts.push('未启动');
    if (radarMap.size) parts.push('命中 ' + radarMap.size);
    if (radarOn && radarFetchAt) parts.push(radarTime(radarFetchAt) + ' 更新');
    if (radarOn && radarFailMsg) parts.push(radarFailMsg);
    if (radarOn && radarDiag) parts.push(radarDiag);
    return parts.join(' · ');
  }

  function radarAreasHtml() {
    const area = (radarAreas || RADAR_AREAS_FALLBACK).map((a) =>
      '<span class="rd-btn rd-area' + (radarSels.indexOf(a.id) >= 0 ? ' on' : '') +
      '" data-area="' + a.id + '">' + esc(a.name) + '</span>').join('');
    const grp = RADAR_GROUPS.map((g) =>
      '<span class="rd-btn rd-grp' + (radarSels.indexOf(g.key) >= 0 ? ' on' : '') +
      '" data-grp="' + g.key + '">' + g.name + '</span>').join('');
    return area + grp;
  }

  function radarNumsHtml() {
    const onlyGrp = radarSels.length > 0 && radarSels.every((s) => !!radarGroupOf(s));
    const nums = onlyGrp ? '' : RADAR_NUMS.map((n) =>
      '<span class="rd-btn rd-num' + (n === radarNum ? ' on' : '') +
      '" data-num="' + n + '">前' + n + '</span>').join('');
    return nums + '<span class="rd-btn rd-run' + (radarOn ? ' on' : '') + '">' +
      (radarOn ? '停止' : '启动') + '</span>';
  }

  function radarCondText(row) {
    if (row.need === 2) return '需先加入粉丝团';
    if (row.need === 3) return '需先开通大航海';
    if (row.need === 1 || row.needFollow) return '需先关注主播';
    if (row.shared) return '需分享后参与';
    return '';
  }

  function radarRowHtml(row) {
    const anchor = row.uname || ('房间 ' + row.roomid);
    const title = [rpTypeName(row), row.sender].filter(Boolean).join(' · ');
    const awards = rpAwardText(row.awards, row.total);
    const total = !row.guard && !RP_NO_TOTAL[row.rpType] && row.total
      ? Math.round(row.total / GOLD_PER_BATTERY) : 0;
    const cond = radarCondText(row);
    const condHtml = cond ? '<span class="rp-cond">' + esc(cond) + '</span>' : '';
    let tail;
    if (row.endTime && row.endTime <= nowSec()) {
      tail = '<span class="rp-win" data-lot="' + row.lotId + '">' +
        (row.winLoading ? '查询中' : '名单') + '</span>' +
        '<span class="rp-x" data-lot="' + row.lotId + '" title="已结束，点击移除">×</span>';
    } else {
      tail = '<a class="rp-go" href="https://live.bilibili.com/' + Number(row.roomid) +
        '" target="_blank" rel="noopener"' + (row.rtitle ? ' title="' + esc(row.rtitle) + '"' : '') +
        '>进入</a>';
    }
    return '<div class="rp-item"><div class="rp-row"><div class="rp-meta">' +
      '<span class="rp-top"><span class="rp-anchor">' + esc(anchor) + '</span>' +
      '<span class="rp-on" data-lot="' + row.lotId + '">' + esc(radarOnlineText(row)) + '</span></span>' +
      (title ? '<span class="rp-title">' + esc(title) + '</span>' : '') +
      (total > 0 ? '<span class="rp-total">总价值：' + total + '电池</span>' : '') +
      (awards ? '<span class="rp-award">' + esc(awards) + '</span>' : '') +
      '</div>' + condHtml +
      '<span class="rp-left" data-lot="' + row.lotId + '">' + rpLeftText(row) + '</span>' +
      tail + '</div></div>';
  }

  function radarDrop(lotId) {
    if (!radarMap.delete(lotId)) return;
    if (rpWinLot === lotId) closeWinPanel();
    renderRadarPanel();
  }

  function radarListHtml() {
    const rows = Array.from(radarMap.values()).sort((a, b) => a.endTime - b.endTime);
    if (!rows.length) return '<div class="dim">未检测到红包</div>';
    return rows.map(radarRowHtml).join('');
  }

  function paintRadarLefts() {
    const q = document.getElementById(RADAR_ID);
    if (!q) return;
    q.querySelectorAll('.rp-left').forEach((el) => {
      const row = radarMap.get(Number(el.getAttribute('data-lot')));
      if (!row) return;
      const t = rpLeftText(row);
      if (el.textContent !== t) el.textContent = t;
    });
  }

  function radarOnlineText(row) {
    return '同接 ' + fmtOnline(row.online);
  }

  function paintRadarOnline(lotId) {
    const q = document.getElementById(RADAR_ID);
    const row = radarMap.get(lotId);
    const el = q && q.querySelector('.rp-on[data-lot="' + lotId + '"]');
    if (el && row) el.textContent = radarOnlineText(row);
  }

  async function radarRefreshOnline() {
    if (radarOnlineBusy || !radarMap.size) return;
    radarOnlineBusy = true;
    radarOnlineAt = Date.now();
    try {
      const rows = Array.from(radarMap.values());
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        if (!row.roomid || !row.uid || !radarMap.has(row.lotId)) continue;
        const n = await fetchOnlineNum(row.roomid, row.uid);
        if (n == null) continue;
        row.online = n;
        paintRadarOnline(row.lotId);
      }
    } catch (e) {
    } finally {
      radarOnlineBusy = false;
    }
  }

  function paintRadarStat() {
    const q = document.getElementById(RADAR_ID);
    const el = q && q.querySelector('.rd-stat');
    if (!el) return;
    const t = radarStatText();
    if (t === radarStatCache) return;
    radarStatCache = t;
    el.textContent = t;
  }

  function syncRadarBox() {}

  const SC_RETRY_MS = 15000;
  let scRoute = location.pathname;
  let scLoadedRoute = '';
  let scList = null;
  let scLoading = false;
  let scError = '';
  let scOff = new Set();
  let scSeq = 0;
  let scFailAt = 0;
  let scReal = { route: '', roomId: '' };

  function scRouteRoom() {
    const m = /^\/(?:blanc\/)?(\d+)(?:\/|$)/.exec(location.pathname);
    return m ? m[1] : '';
  }

  function scReset(route) {
    scSeq++;
    scLoading = false;
    scError = '';
    scFailAt = 0;
    scLoadedRoute = '';
    scRoute = route;
    scList = null;
    scOff = new Set();
  }

  async function scResolveRoom() {
    const route = location.pathname;
    if (scReal.route === route && scReal.roomId) return scReal.roomId;
    const urlId = scRouteRoom() || getRoomId();
    if (!urlId) return '';
    let roomId = String(urlId);
    const info = await roomInfoByRoomId(urlId);
    if (info && info.roomid) roomId = String(info.roomid);
    if (location.pathname === route) scReal = { route: route, roomId: roomId };
    return roomId;
  }

  function scUrl(u) {
    const s = String(u || '');
    if (!s) return '';
    return s.indexOf('//') === 0 ? 'https:' + s : s;
  }

  function scColor(v, fallback) {
    if (typeof v === 'number' && v > 0) return medalColor(v);
    const s = String(v == null ? '' : v);
    if (/^#[0-9a-fA-F]{3,8}$/.test(s)) return s;
    return fallback || '#c9c9c9';
  }

  function pickMedal(it) {
    if (!it || typeof it !== 'object') return null;
    const ui = it.uinfo || {};
    const cands = [it.medal_info, it.medal, it.uinfo_medal, ui.medal];
    let hit = null;
    for (let i = 0; i < cands.length; i++) {
      const m = cands[i];
      if (!m || typeof m !== 'object') continue;
      if (!(m.medal_name || m.name)) continue;
      if (m.v2_medal_color_start) return m;
      if (!hit) hit = m;
    }
    return hit;
  }

  function scTimeText(ts) {
    if (!ts) return '';
    const d = new Date(ts * 1000);
    if (isNaN(d.getTime())) return '';
    const p = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '/' + p(d.getMonth() + 1) + '/' + p(d.getDate()) +
      ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }

  function normalizeSc(it) {
    if (!it || typeof it !== 'object') return null;
    const ui = it.user_info || {};
    const uid = Number(it.uid) || 0;
    const rawTs = Number(it.start_time) || Number(it.ts) || 0;
    return {
      id: String(it.id != null ? it.id : rawTs + '_' + uid),
      uid: uid,
      price: Number(it.price) || 0,
      message: String(it.message || ''),
      ts: rawTs > 1e12 ? Math.floor(rawTs / 1000) : rawTs,
      uname: String(ui.uname || ''),
      face: scUrl(ui.face),
      frame: scUrl(ui.face_frame),
      nameColor: String(ui.name_color || '#666666'),
      medal: rankMedal(pickMedal(it)),
      bgTop: String(it.background_color || '#EDF5FF'),
      bgBottom: String(it.background_bottom_color || '#2A60B2'),
      fontColor: String(it.message_font_color || '#FFFFFF'),
      bgImage: String(it.background_image || '')
    };
  }

  async function loadSc(force) {
    const route = location.pathname;
    if (!force) {
      if (scLoadedRoute === route && !scError) return;
      if (Date.now() - scFailAt < SC_RETRY_MS) return;
    }
    if (scLoading) return;
    const seq = ++scSeq;
    scLoading = true;
    scError = '';
    if (activeTab === 'sc' && document.getElementById(PANEL_ID)) renderTabBody();
    const roomId = await scResolveRoom();
    if (seq !== scSeq || location.pathname !== route) return;
    if (!roomId) {
      scLoading = false;
      scFailAt = Date.now();
      if (scList === null) scList = [];
      scError = '未识别到房间号';
      if (activeTab === 'sc' && document.getElementById(PANEL_ID)) renderTabBody();
      return;
    }
    let list = [];
    let err = '';
    try {
      const j = await fetchJson(API_SCLIST + '?room_id=' + encodeURIComponent(roomId), true);
      if (seq === scSeq) {
        if (j && Number(j.code) === 0) {
          const arr = j.data && Array.isArray(j.data.list) ? j.data.list : [];
          list = arr.map(normalizeSc).filter(Boolean);
        } else {
          err = '获取失败' + (j && j.code ? '：' + j.code : '');
        }
      }
    } catch (e) {
      err = '获取失败：' + (e.message || '网络错误');
    }
    if (seq !== scSeq || location.pathname !== route) return;
    scLoading = false;
    const map = new Map();
    (scList || []).forEach((it) => map.set(String(it.id), it));
    list.forEach((it) => map.set(String(it.id), it));
    scList = Array.from(map.values()).sort((a, b) => a.ts - b.ts);
    scError = err;
    if (err) {
      scFailAt = Date.now();
    } else {
      scFailAt = 0;
      scLoadedRoute = route;
    }
    if (activeTab === 'sc' && document.getElementById(PANEL_ID)) renderTabBody();
  }

  function addScMessage(d) {
    const n = normalizeSc(d);
    if (!n) return;
    if (scRoute !== location.pathname) scReset(location.pathname);
    if (!scList) scList = [];
    const id = String(n.id);
    for (let i = 0; i < scList.length; i++) {
      if (String(scList[i].id) === id) {
        scList[i] = n;
        return;
      }
    }
    scList.push(n);
    scList.sort((a, b) => a.ts - b.ts);
    if (activeTab === 'sc' && document.getElementById(PANEL_ID)) renderTabBody();
  }

  function removeScMessages(ids) {
    if (!scList || !ids || !ids.length) return;
    const set = new Set(ids.map(String));
    const before = scList.length;
    scList = scList.filter((x) => !set.has(String(x.id)));
    if (scList.length !== before && activeTab === 'sc' && document.getElementById(PANEL_ID)) renderTabBody();
  }

  function ensureScRuntime() {
    if (activeTab !== 'sc') return;
    if (scRoute !== location.pathname) scReset(location.pathname);
    loadSc();
  }

  function ensureScBackground() {
    const route = location.pathname;
    if (!scRouteRoom()) return;
    if (scRoute !== route) scReset(route);
    loadSc();
  }

  function scMedalHtml(m, fallbackName) {
    if (!m || !m.name) {
      if (!fallbackName) return '';
      return '<span class="sc-medal none" title="未持有粉丝牌"><b>' +
        esc(fallbackName) + '</b></span>';
    }
    const text = m.name + (m.level ? String(m.level) : '');
    const guard = GUARDS[m.guard] || {};
    const gc = guard.color;
    const ic = gc
      ? '<i class="sc-guard" style="background:' + gc + '" title="' +
        esc(guard.name || '') + '">' + ANCHOR_SVG + '</i>'
      : '';
    return '<span class="sc-medal' + (ic ? ' has-icon' : '') +
      '" style="background:linear-gradient(90deg,' +
      esc(m.c1) + ',' + esc(m.c2) + ');border-color:' + esc(m.c3) + '">' +
      ic + '<b>' + esc(text) + '</b></span>';
  }

  function scItemHtml(it) {
    const off = scOff.has(String(it.id));
    const topStyle = 'background-color:' + esc(it.bgTop) +
      ';border-color:' + esc(it.bgBottom) +
      (it.bgImage ? ';background-image:url("' + esc(it.bgImage) + '")' : '');
    const face = it.face
      ? '<img class="sc-face" src="' + esc(it.face) + '" alt="" loading="lazy">'
      : '<span class="sc-face"></span>';
    const frame = it.frame
      ? '<img class="sc-frame" src="' + esc(it.frame) + '" alt="" loading="lazy">'
      : '';
    const time = scTimeText(it.ts);
    const nameStyle = 'color:' + esc(it.nameColor);
    const name = it.uid
      ? '<a class="sc-name" href="https://space.bilibili.com/' + it.uid +
        '" target="_blank" rel="noopener" style="' + nameStyle + '">' +
        esc(it.uname || '用户') + '</a>'
      : '<span class="sc-name" style="' + nameStyle + '">' +
        esc(it.uname || '用户') + '</span>';
    return '<div class="sc-item' + (off ? ' off' : '') + '" data-sc-id="' + esc(it.id) + '">' +
      '<div class="sc-top" style="' + topStyle + '">' +
        '<div class="sc-hd"><span class="sc-av">' + face + frame + '</span>' +
          '<div class="sc-ud"><div class="sc-row">' + scMedalHtml(it.medal) + name + '</div>' +
            '<span class="sc-price" style="color:' + esc(it.bgBottom) + '">￥' + it.price + '</span></div>' +
          '<span class="sc-time">' + time + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="sc-msg" style="background-color:' + esc(it.bgBottom) +
        ';color:' + esc(it.fontColor) + '">' + esc(it.message) + '</div>' +
      '</div>';
  }

  function scTabHtml() {
    const rows = (scList || []).slice().sort((a, b) => a.ts - b.ts);
    let body;
    if (scLoading && scList === null) body = '<div class="dim">加载中…</div>';
    else if (scError) body = '<div class="dim sc-empty">' + esc(scError) + '</div>';
    else if (!rows.length) body = '<div class="dim sc-empty">本场暂无 SC</div>';
    else body = '<div class="sc-list">' + rows.map(scItemHtml).join('') + '</div>';
    return '<div class="tab-note sc-note"><span>本场 SC' +
      (rows.length ? ' · ' + rows.length + ' 条' : '') + '</span>' +
      '<span class="sc-refresh" title="重新获取本场 SC">刷新</span></div>' + body;
  }

  function toggleScOff(el) {
    if (!el) return;
    try {
      const sel = window.getSelection && window.getSelection();
      if (sel && String(sel).length) return;
    } catch (e) {}
    const id = el.getAttribute('data-sc-id');
    if (!id) return;
    if (scOff.has(id)) scOff.delete(id);
    else scOff.add(id);
    el.classList.toggle('off', scOff.has(id));
  }

  let rankRoom = '';
  let rankOn = null;
  let rankGuard = null;
  let rankLoading = false;
  let rankError = '';
  let rankSeq = 0;

  function rankRoomNow() {
    return String((rpRoom && rpRoom.roomId) || getRoomId() || '');
  }

  function rankMedal(m) {
    if (!m) return null;
    const name = String(m.medal_name || m.name || '');
    if (!name) return null;
    return {
      name: name,
      level: Number(m.medal_level || m.level) || 0,
      guard: Number(m.guard_level) || 0,
      c1: scColor(m.v2_medal_color_start || m.medal_color_start || m.color_start),
      c2: scColor(m.v2_medal_color_end || m.medal_color_end || m.color_end),
      c3: scColor(m.v2_medal_color_border || m.medal_color_border || m.color_border)
    };
  }

  function normalizeRankOn(it) {
    if (!it || typeof it !== 'object') return null;
    const uid = Number(it.uid) || 0;
    if (!uid) return null;
    return {
      uid: uid,
      name: String(it.uname || it.name || ''),
      face: scUrl(it.face),
      rank: Number(it.userRank || it.user_rank || it.rank) || 0,
      score: Number(it.continue_watch || it.continueWatch || it.score) || 0,
      medal: rankMedal(pickMedal(it))
    };
  }

  function normalizeRankGuard(it) {
    if (!it || typeof it !== 'object') return null;
    const ui = it.uinfo || {};
    const base = ui.base || {};
    const uid = Number(ui.uid) || Number(it.uid) || 0;
    if (!uid) return null;
    return {
      uid: uid,
      name: String(base.name || ''),
      face: scUrl(base.face),
      rank: Number(it.rank) || 0,
      accompany: Number(it.accompany) || 0,
      medal: rankMedal(pickMedal(it))
    };
  }

  async function loadRanks(force) {
    const roomId = rankRoomNow();
    if (!roomId) {
      rankOn = [];
      rankGuard = [];
      rankError = '未识别到房间号';
      if (activeTab === 'rank' && document.getElementById(PANEL_ID)) renderTabBody();
      return;
    }
    if (rankLoading) return;
    if (!force && rankRoom === roomId && rankOn !== null && rankGuard !== null) return;
    let uid = (rpRoom && String(rpRoom.roomId) === roomId) ? Number(rpRoom.uid) || 0 : 0;
    if (!uid) {
      try {
        const room = await resolveRoom(true);
        uid = Number(room && room.uid) || 0;
      } catch (e) {}
    }
    const seq = ++rankSeq;
    rankLoading = true;
    rankError = '';
    if (activeTab === 'rank' && document.getElementById(PANEL_ID)) renderTabBody();
    let on = [];
    let gd = [];
    let err = '';
    const onLimit = Math.max(1, Math.min(250, Number(SETTINGS.rankOnLimit) || 50));
    const gdLimit = Math.max(1, Math.min(9999, Number(SETTINGS.rankGuardLimit) || 50));
    const collectOnline = async (base, size, maxPages) => {
      const out = [];
      const seen = new Set();
      const pages = Math.min(maxPages, Math.ceil(onLimit / size) + 1);
      for (let page = 1; page <= pages && out.length < onLimit; page++) {
        let j = null;
        try {
          j = await fetchJson(base + '&page=' + page, true);
        } catch (e) {
          break;
        }
        if (!j || Number(j.code) !== 0) return out;
        const d = j.data || {};
        const arr = Array.isArray(d.OnlineRankItem) ? d.OnlineRankItem
          : Array.isArray(d.onlineRankItem) ? d.onlineRankItem
          : Array.isArray(d.online_rank_item) ? d.online_rank_item
          : Array.isArray(d.item) ? d.item
          : Array.isArray(d.list) ? d.list : null;
        if (!arr || !arr.length) break;
        arr.forEach((it) => {
          const r = normalizeRankOn(it);
          if (!r || seen.has(String(r.uid))) return;
          seen.add(String(r.uid));
          out.push(r);
        });
      }
      return out;
    };
    const mergeOnline = (out, more) => {
      if (!more || !more.length) return;
      const seen = new Set(out.map((r) => String(r.uid)));
      more.forEach((r) => {
        if (!r || seen.has(String(r.uid))) return;
        seen.add(String(r.uid));
        out.push(r);
      });
    };
    const loadOnline = async () => {
      const baseGold = API_ONLINERANK + '?ruid=' + encodeURIComponent(uid) +
        '&roomId=' + encodeURIComponent(roomId) + '&pageSize=50';
      const out = await collectOnline(baseGold, 50, 8);
      if (out.length < onLimit) {
        const qBase = API_RANKONLINE + '?ruid=' + encodeURIComponent(uid) +
          '&room_id=' + encodeURIComponent(roomId) + '&page_size=100&type=online_rank';
        mergeOnline(out, await collectOnline(qBase, 100, 1));
      }
      if (out.length < onLimit) {
        const base2 = API_ONLINERANK2 + '?ruid=' + encodeURIComponent(uid) +
          '&room_id=' + encodeURIComponent(roomId) + '&page_size=50&platform=web';
        mergeOnline(out, await collectOnline(base2, 50, 8));
      }
      if (!out.length) err = err || '观众排行获取失败';
      on = out.slice(0, onLimit);
    };
    const gdBase = API_GUARDTAB + '?ruid=' + encodeURIComponent(uid) +
      '&roomid=' + encodeURIComponent(roomId) + '&page_size=30&typ=5';
    const loadGuard = async () => {
      const guardMap = new Map();
      const guardOrder = [];
      const takeGuard = (it) => {
        const r = normalizeRankGuard(it);
        if (!r) return;
        const key = String(r.uid);
        if (guardMap.has(key)) return;
        guardMap.set(key, r);
        guardOrder.push(r);
      };
      let page = 1;
      let totalPages = 1;
      const gdPages = Math.min(20, Math.ceil(gdLimit / 30) + 1);
      for (let i = 0; i < gdPages && page <= totalPages; i++) {
        const j = await fetchJson(gdBase + '&page=' + page, true);
        if (!j || Number(j.code) !== 0) {
          if (page === 1) err = err || ('陪伴榜获取失败' + (j && j.code ? '：' + j.code : ''));
          break;
        }
        const info = (j.data && j.data.info) || {};
        totalPages = Number(info.page) || 1;
        if (page === 1 && Array.isArray(j.data.top3)) j.data.top3.forEach(takeGuard);
        const items = j.data && Array.isArray(j.data.list) ? j.data.list : [];
        items.forEach(takeGuard);
        if (!items.length) break;
        page++;
      }
      const fanBase = API_FANSRANK + '?ruid=' + encodeURIComponent(uid) +
        '&room_id=' + encodeURIComponent(roomId) + '&page_size=30';
      const out = [];
      const seen = new Set();
      let fpage = 1;
      let fTotal = 1;
      for (let i = 0; i < 20 && fpage <= fTotal && out.length < guardMap.size; i++) {
        let j = null;
        try {
          j = await fetchJson(fanBase + '&page=' + fpage, true);
        } catch (e) {
          break;
        }
        if (!j || Number(j.code) !== 0) break;
        if (i === 0) fTotal = Math.min(20, Math.ceil((Number((j.data || {}).num) || 0) / 30) || 1);
        const items = j.data && Array.isArray(j.data.item) ? j.data.item : [];
        if (!items.length) break;
        items.forEach((it) => {
          const g = guardMap.get(String(Number(it.uid) || 0));
          if (!g || seen.has(String(g.uid))) return;
          const medal = rankMedal(pickMedal(it)) || rankMedal({
            medal_name: it.medal_name, level: it.level, guard_level: it.guard_level,
            medal_color_start: it.medal_color_start,
            medal_color_end: it.medal_color_end,
            medal_color_border: it.medal_color_border
          });
          seen.add(String(g.uid));
          const gm = medal || g.medal;
          out.push({
            uid: g.uid,
            name: it.name || g.name,
            face: scUrl(it.face) || g.face,
            rank: 0,
            accompany: g.accompany,
            score: Number(it.score) || 0,
            guard: Number(it.guard_level) || Number(gm && gm.guard) || 0,
            medal: gm
          });
        });
        fpage++;
      }
      guardOrder.forEach((g) => {
        if (seen.has(String(g.uid))) return;
        seen.add(String(g.uid));
        out.push(Object.assign({}, g, {
          rank: 0,
          guard: Number(g.medal && g.medal.guard) || 0
        }));
      });
      out.sort((a, b) => {
        const ga = Number(a.guard) || 9;
        const gb = Number(b.guard) || 9;
        if (ga !== gb) return ga - gb;
        return 0;
      });
      gd = out.slice(0, gdLimit);
    };
    await Promise.all([
      loadOnline().catch(() => { err = err || '观众排行获取失败'; }),
      loadGuard().catch(() => { err = err || '陪伴榜获取失败'; })
    ]);
    if (seq !== rankSeq) return;
    rankLoading = false;
    rankOn = on;
    rankGuard = gd;
    rankError = err;
    rankRoom = roomId;
    if (activeTab === 'rank' && document.getElementById(PANEL_ID)) renderTabBody();
  }

  function ensureRankRuntime() {
    if (activeTab !== 'rank') return;
    const roomId = rankRoomNow();
    if (!roomId) {
      if (rankOn === null) {
        rankOn = [];
        rankGuard = [];
        rankError = '未识别到房间号';
      }
      return;
    }
    if (rankRoom !== roomId || rankOn === null || rankGuard === null) loadRanks();
  }

  let rankGuardSort = '';
  let rankQuery = '';
  let rankHits = [];
  let rankHitIdx = 0;
  let rankHitQuery = '';
  let rankSearchTimer = 0;

  function rankScrollTo(row) {
    const p = document.getElementById(PANEL_ID);
    const body = p ? p.querySelector('.body') : null;
    if (!body || !row) return;
    const bt = body.getBoundingClientRect();
    const rt = row.getBoundingClientRect();
    const target = body.scrollTop + (rt.top - bt.top) -
      Math.max(0, (body.clientHeight - rt.height) / 2);
    body.scrollTop = Math.max(0, target);
  }

  function rankHitLabel() {
    const el = document.querySelector('#' + PANEL_ID + ' .rk-hit-count');
    if (!el) return;
    if (!rankQuery.trim()) {
      el.style.display = 'none';
      el.textContent = '';
      el.classList.remove('none');
      el.title = '';
      return;
    }
    el.style.display = '';
    if (!rankHits.length) {
      el.textContent = '未找到';
      el.classList.add('none');
      el.title = '';
      return;
    }
    el.classList.remove('none');
    el.textContent = (rankHitIdx + 1) + '/' + rankHits.length;
    el.title = rankHits.length > 1 ? '点击切换到下一处' : '';
  }

  function rankMarkHits(keepIdx) {
    if (activeTab !== 'rank') return;
    const p = document.getElementById(PANEL_ID);
    if (!p) return;
    const q = rankQuery.trim().toLowerCase();
    const hits = [];
    p.querySelectorAll('.rk-col').forEach((col) => {
      const titleEl = col.querySelector('.rk-tt');
      const title = titleEl ? titleEl.textContent : '';
      col.querySelectorAll('.rk-row').forEach((row) => {
        row.classList.remove('rk-hit', 'rk-hit-cur');
        if (!q) return;
        const nameEl = row.querySelector('.rk-name');
        const name = nameEl ? nameEl.textContent.toLowerCase() : '';
        const href = nameEl ? (nameEl.getAttribute('href') || '') : '';
        const uid = href.split('/').pop() || '';
        if (name.indexOf(q) < 0 && uid.indexOf(q) < 0) return;
        const exact = name === q || uid === q;
        hits.push({ row, title, s: exact ? 0 : (name.indexOf(q) === 0 ? 1 : 2) });
      });
    });
    hits.sort((a, b) => a.s - b.s);
    rankHits = hits;
    if (!keepIdx) rankHitIdx = 0;
    if (rankHitIdx >= rankHits.length) rankHitIdx = 0;
    rankHits.forEach((h, i) => {
      h.row.classList.add(i === rankHitIdx ? 'rk-hit-cur' : 'rk-hit');
    });
    const cur = rankHits[rankHitIdx];
    if (cur) rankScrollTo(cur.row);
    rankHitQuery = rankQuery;
    rankHitLabel();
  }

  function rankSearchSoon() {
    clearTimeout(rankSearchTimer);
    rankSearchTimer = setTimeout(() => rankMarkHits(false), 300);
  }

  function rankSearchEnter() {
    clearTimeout(rankSearchTimer);
    const same = !!rankQuery.trim() && rankQuery === rankHitQuery;
    rankMarkHits(true);
    if (same) rankHitNext();
  }

  function rankHitNext() {
    if (rankHits.length < 2) return;
    rankHitIdx = (rankHitIdx + 1) % rankHits.length;
    rankHits.forEach((h, i) => {
      h.row.classList.toggle('rk-hit-cur', i === rankHitIdx);
    });
    rankScrollTo(rankHits[rankHitIdx].row);
    rankHitLabel();
  }

  function rankSortedGuard() {
    const list = (rankGuard || []).slice();
    const s = rankGuardSort;
    if (!s) return list;
    const key = s.indexOf('score') === 0 ? 'score' : 'accompany';
    const dir = /-asc$/.test(s) ? 1 : -1;
    list.sort((a, b) => {
      const va = Number(a[key]) || 0;
      const vb = Number(b[key]) || 0;
      if (va === vb) return 0;
      return (va > vb ? 1 : -1) * dir;
    });
    return list;
  }

  function rankSetSort(next) {
    rankGuardSort = next || '';
    if (activeTab === 'rank' && document.getElementById(PANEL_ID)) renderTabBody();
  }

  function rankRowHtml(r, idx, kind) {
    const no = Number(r.rank) || (idx + 1);
    const face = r.face
      ? '<img class="rk-av" src="' + esc(r.face) + '" alt="" loading="lazy">'
      : '<span class="rk-av"></span>';
    const info = '<span class="rk-info">' + scMedalHtml(r.medal) +
      '<a class="rk-name" href="https://space.bilibili.com/' + r.uid +
      '" target="_blank" rel="noopener">' + esc(r.name || '用户') + '</a></span>';
    const head = '<span class="rk-no' + (no <= 3 ? ' top' : '') + '">' + no + '</span>' + face;
    if (kind === 'on') {
      const val = r.score ? '<span class="rk-val">' + esc(String(r.score)) + '</span>' : '';
      return '<div class="rk-row">' + head + info + val + '</div>';
    }
    return '<div class="rk-row rk-row-gd">' + head + info +
      '<span class="rk-score-col" title="累计亲密度">' +
        (r.score ? esc(fmt(r.score)) : '') + '</span>' +
      '<span class="rk-days-col">' +
        (r.accompany ? r.accompany + ' 天' : '') + '</span>' +
      '</div>';
  }

  function rankColHtml(title, list, kind) {
    if (kind === 'gd') {
      const rows = rankSortedGuard();
      const body = rows.length
        ? rows.map((r, i) => rankRowHtml(r, i, kind)).join('')
        : '<div class="dim">暂无数据</div>';
      return '<div class="rk-col"><div class="rk-tt-row">' +
        '<span class="rk-tt">' + esc(title) + '</span>' +
        '<span class="rk-act">' +
          '<span class="rk-dsort' + (rankGuardSort ? '' : ' off') +
            '" title="恢复默认排序">默认排序</span>' +
          '<span class="rk-sort' + (rankGuardSort.indexOf('score') === 0 ? ' on' : '') +
            '" data-sort="score">亲密度</span>' +
          '<span class="rk-sort' + (rankGuardSort.indexOf('accompany') === 0 ? ' on' : '') +
            '" data-sort="accompany">天数</span>' +
        '</span></div>' + '<div class="rk-list">' + body + '</div></div>';
    }
    const body = list.length
      ? list.map((r, i) => rankRowHtml(r, i, kind)).join('')
      : '<div class="dim">暂无数据</div>';
    return '<div class="rk-col"><div class="rk-tt-row">' +
      '<span class="rk-tt">' + esc(title) + '</span></div>' +
      '<div class="rk-list">' + body + '</div></div>';
  }

  function rankTabHtml() {
    const on = rankOn || [];
    const gd = rankGuard || [];
    let body;
    if (rankLoading && rankOn === null) body = '<div class="dim">加载中…</div>';
    else if (rankError && !on.length && !gd.length) {
      body = '<div class="dim rk-empty">' + esc(rankError) + '</div>';
    } else {
      body = '<div class="rk-grid">' +
        rankColHtml('在线榜', on, 'on') +
        rankColHtml('陪伴榜', gd, 'gd') + '</div>';
    }
    return '<div class="tab-note sc-note rk-note"><span>房间榜单</span>' +
      '<input class="rk-search" type="text" placeholder="搜索昵称/UID" value="' +
        esc(rankQuery) + '">' +
      '<span class="rk-hit-count" style="display:none"></span>' +
      '<span class="rk-refresh" title="重新获取榜单">刷新</span></div>' + body;
  }

  function radarTabHtml() {
    radarStatCache = radarStatText();
    radarEndedMark = radarEndedCount();
    return '<div class="tab-note">红包雷达' +
      (radarMap.size ? ' · ' + radarMap.size + ' 个红包' : '') + '</div>' +
      '<div id="' + RADAR_ID + '">' +
      '<div class="rd-areas">' + radarAreasHtml() + '</div>' +
      '<div class="rd-nums">' + radarNumsHtml() + '</div>' +
      '<div class="rd-stat">' + esc(radarStatCache) + '</div>' +
      '<div class="rd-list">' + radarListHtml() + '</div>' +
      '</div>';
  }

  function renderRadarPanel() {
    if (activeTab === 'radar' && document.getElementById(PANEL_ID)) renderTabBody();
  }

  function clearBtnHtml() {
    return '<span class="rp-clear" title="清空已结束红包">清空</span>';
  }

  function autoBtnInner() {
    return rpAuto ? '<i class="rp-spin"></i>' : '自动';
  }

  function autoBtnHtml() {
    return '<span class="rp-auto' + (rpAuto ? ' on' : '') +
      '" title="自动模式">' + autoBtnInner() + '</span>';
  }

  let radarAreasLoading = false;

  function ensureRadarRuntime() {
    if (activeTab !== 'radar') return;
    if (radarOn) startRadarTimer();
  }

  async function loadRadarAreas() {
    if (radarAreasLoading) return;
    radarAreasLoading = true;
    radarEpoch++;
    const epoch = radarEpoch;
    radarStatCache = null;
    try {
      const list = await fetchAreaList();
      if (epoch !== radarEpoch || activeTab !== 'radar') return;
      radarAreas = list || RADAR_AREAS_FALLBACK;
      radarSels = radarSels.filter((s) => radarGroupOf(s) || radarAreas.some((a) => a.id === s));
      if (!radarSels.length) radarSels = [radarAreas[0].id];
      radarPrefSave();
      if (activeTab === 'radar' && document.getElementById(PANEL_ID)) renderTabBody();
    } finally {
      radarAreasLoading = false;
    }
  }

  let refreshing = false;

  async function refreshPanel() {
    if (refreshing || !document.getElementById(PANEL_ID)) return;
    refreshing = true;
    const btn = document.querySelector('#' + PANEL_ID + ' .rf');
    if (btn) btn.classList.add('on');
    resetDaily();
    noCache = true;
    let ok = false;
    let liveRes = null;
    try {
      if (activeTab === 'live' || activeTab === 'custom') {
        liveRes = await loadLiveTab(true);
        if (liveRes && (activeTab === 'live' || activeTab === 'custom')) {
          refreshOnline(true);
          if (liveRes.ok) {
            liveSavings.forEach((v) => { v.at = 0; });
            loadLiveSavings();
          }
        }
      }
      if (activeTab === 'sc') await loadSc(true);
      if (activeTab === 'rank') await loadRanks(true);
      ok = await open();
    } finally {
      noCache = false;
      refreshing = false;
      const b = document.querySelector('#' + PANEL_ID + ' .rf');
      if (b) b.classList.remove('on');
    }
    if (ok && liveRes && !liveRes.ok) {
      toast(liveRes.risk ? '状态获取受限，已保留上次数据' : '状态刷新未完成，已保留上次数据', false);
    } else if (ok) {
      toast('已刷新', true);
    }
  }

  async function open() {
    try {
      const room = await resolveRoom();
      const meta = await getRoomMeta(room.roomId);
      const medal = await getMyMedal(room.uid);
      const t = await fetchTasks(room.uid);
      const [coins, guardActive] = await Promise.all([fetchCoins(), fetchGuardActive(room.uid)]);
      if (!rpRoom || rpRoom.uid !== room.uid) {
        rpFollow = null;
        rpFollowAt = 0;
      }
      rpRoom = { roomId: room.roomId, uid: room.uid };
      autoMedalRoomCache = {
        route: location.pathname,
        roomId: Number(room.roomId) || 0,
        uid: Number(room.uid) || 0,
        loading: false,
        failAt: 0
      };
      if (SETTINGS.autoMedal.enable) initMedalRestore(true);
      startCounters(guardActive, room.uid);
      startRpPoll();
      renderPanel({
        room: { roomId: room.roomId, uid: room.uid, liveStatus: meta.liveStatus,
          uname: meta.uname, medalName: meta.medalName || '' },
        medal: medal,
        tasks: t.ok ? t.tasks : null,
        reason: t.ok ? null : t.reason,
        store: t.ok ? { free: t.free, reach: t.reach } : null,
        journey: t.ok ? t.journey : null,
        guard: t.ok ? t.guard : 0,
        coins: coins
      });
      return true;
    } catch (e) {
      toast('打开失败：' + e.message, false);
      return false;
    }
  }

  function togglePanel() {
    if (document.getElementById(PANEL_ID)) closePanel();
    else open();
  }

  function pick(sel) {
    const list = document.querySelectorAll(sel);
    for (let i = 0; i < list.length; i++) {
      if (list[i].id !== BTN_ID) return list[i];
    }
    return null;
  }

  function offlineTag() {
    const tags = document.querySelectorAll(OFFLINE_SEL);
    for (let i = 0; i < tags.length; i++) {
      if (tags[i].id !== BTN_ID && tags[i].textContent.indexOf('未开播') >= 0) return tags[i];
    }
    return null;
  }

  function findTarget() {
    const cap = pick(ENTRY_SEL);
    if (cap) return { el: cap, after: false };
    const tag = offlineTag();
    if (tag) return { el: tag, after: true };
    const follow = pick(FOLLOW_SEL);
    return follow ? { el: follow, after: true } : null;
  }

  function makeEntry() {
    const btn = document.createElement('span');
    btn.id = BTN_ID;
    btn.title = '粉丝团任务';
    btn.textContent = '🎯';
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      togglePanel();
    });
    return btn;
  }

  function iput(el, k, v) {
    const s = el.style;
    if (s.getPropertyValue(k) !== v || s.getPropertyPriority(k) !== 'important') {
      s.setProperty(k, v, 'important');
    }
  }

  function applyUnit(btn, part, right, u) {
    const w = u + 'px';
    const cut = 'polygon(5px 0,100% 0,100% 100%,0 100%)';
    iput(btn, 'display', 'inline-flex');
    iput(btn, 'align-items', 'center');
    iput(btn, 'justify-content', 'center');
    iput(btn, 'box-sizing', 'border-box');
    iput(btn, 'height', '22px');
    iput(btn, 'width', w);
    if (part) {
      iput(part, 'box-sizing', 'border-box');
      iput(part, 'width', (u + 3) + 'px');
      iput(part, 'margin-left', '-3px');
      iput(part, 'min-width', '0');
      iput(part, 'flex', '0 0 auto');
      iput(part, 'border-image-slice', '0 15% 0 21% fill');
      iput(part, 'border-image-width', '0 7px 0 0');
      iput(part, '-webkit-clip-path', cut);
      iput(part, 'clip-path', cut);
    }
    if (right) {
      iput(right, 'box-sizing', 'border-box');
      iput(right, 'width', w);
      iput(right, 'flex', '0 0 auto');
    }
  }

  function naturalWidth(el) {
    const s = el.style;
    const keep = s.getPropertyValue('width');
    if (keep) s.removeProperty('width');
    const w = Math.round(el.getBoundingClientRect().width);
    if (keep) s.setProperty('width', keep, 'important');
    return w;
  }

  function fitSegment(target, btn, remeasure) {
    const part = target.el.querySelector('.followed .left-part');
    const right = target.el.querySelector('.followed .right-part');
    if (remeasure) {
      const w = right ? naturalWidth(right) : 0;
      if (w >= 44) btn._u = w;
    }
    applyUnit(btn, part, right, btn._u || 56);
  }

  function segOverflow(target) {
    const right = target.el.querySelector('.followed .right-part');
    return !right || right.scrollWidth > right.clientWidth + 1;
  }

  function copyCap(btn, part) {
    const cs = getComputedStyle(part);
    const src = cs.borderImageSource;
    if (btn._capOk && btn._capSrc === src) return;
    btn._capSrc = src;
    btn.style.removeProperty('background');
    btn.style.removeProperty('border-radius');
    if (!src || src === 'none') {
      const cap = part.closest('.follow-ctnr');
      const dark = !!(cap && cap.classList.contains('enable-dark'));
      btn._capOk = false;
      btn.style.setProperty('background', dark ? 'rgba(193,88,122,.5)' : '#fdeef2');
      btn.style.setProperty('border-radius', '11px 0 0 11px');
      return;
    }
    btn._capOk = true;
    btn.style.setProperty('border-image-source', src);
    btn.style.setProperty('border-image-slice', '0 15% 0 21% fill');
    btn.style.setProperty('border-image-width', '0 7px 0 10px');
    btn.style.setProperty('border-image-repeat', cs.borderImageRepeat || 'stretch');
  }

  function clearCap(btn) {
    btn._capOk = false;
    btn._capSrc = '';
    ['border-image-source', 'border-image-slice', 'border-image-width',
      'border-image-repeat', 'background', 'border-radius'].forEach((k) => {
      btn.style.removeProperty(k);
    });
  }

  function mountEntry(btn, target, part) {
    if (part) {
      btn._cap = target.el;
      btn._mode = 'seg';
      btn._u = 0;
      btn.className = 'qmdmb-entry-seg';
      btn.style.removeProperty('margin-right');
      copyCap(btn, part);
      part.before(btn);
      fitSegment(target, btn, true);
      return;
    }
    btn._cap = target.el;
    btn._mode = 'solo';
    btn._u = 0;
    clearCap(btn);
    btn.className = 'qmdmb-entry-solo';
    if (target.after) target.el.after(btn);
    else target.el.before(btn);
    tighten(btn, target.el);
  }

  function tighten(entry, cap) {
    requestAnimationFrame(() => {
      if (!entry.isConnected || !cap.isConnected) return;
      const gap = cap.getBoundingClientRect().left - entry.getBoundingClientRect().right;
      if (gap < -1 || Math.abs(gap) < 0.5) return;
      const cur = parseFloat(getComputedStyle(entry).marginRight) || 0;
      entry.style.setProperty('margin-right', cur - gap + 'px', 'important');
    });
  }

  function injectButton() {
    const target = findTarget();
    const off = !!offlineTag();
    const old = document.getElementById(BTN_ID);
    if (old) {
      old.classList.toggle('qmdmb-entry-off', off);
      if (!target) {
        if (!old.isConnected) old.remove();
        return;
      }
      const part = target.el.querySelector('.followed .left-part');
      const mode = part ? 'seg' : 'solo';
      if (old._cap === target.el && old.isConnected && old._mode === mode) {
        if (mode === 'seg') {
          if (old.nextElementSibling !== part) mountEntry(old, target, part);
          else {
            copyCap(old, part);
            fitSegment(target, old, !old._u || segOverflow(target));
          }
        }
        return;
      }
      old.remove();
    }
    if (!target) return;
    const part = target.el.querySelector('.followed .left-part');
    const btn = makeEntry();
    btn._cap = target.el;
    mountEntry(btn, target, part);
    btn.classList.toggle('qmdmb-entry-off', off);
  }

  let restingH = null;
  let restingNode = null;
  let sampleAt = 0;
  let lastH = -1;
  let missCount = 0;

  function refreshBtnVisibility() {
    const btn = document.getElementById(BTN_ID);
    if (!btn) return;
    const sv = document.getElementById('sections-vm');
    const lc = sv && sv.querySelector('.left-container');
    let open = false;
    if (lc) {
      if (lc !== restingNode) {
        restingNode = lc;
        restingH = null;
        sampleAt = 0;
        lastH = -1;
      }
      const h = lc.getBoundingClientRect().height;
      if (Date.now() - sampleAt >= 900) {
        sampleAt = Date.now();
        if (h > 0 && h === lastH) {
          restingH = restingH === null ? h : Math.min(restingH, h);
        }
        lastH = h > 0 ? h : -1;
      }
      if (restingH !== null) open = restingH < 250 && h > restingH + 100;
    } else {
      restingNode = null;
      restingH = null;
      sampleAt = 0;
      lastH = -1;
    }
    if (open) {
      missCount = 0;
      btn.style.display = 'none';
    } else if (++missCount >= 2) {
      btn.style.display = '';
    }
  }

  const GIFT_MOUNTS = ['#gift-control-vm', '#fullscreen-gift-control-vm'];
  const GIFT_MOUNT_SELECTOR = GIFT_MOUNTS.join(',');
  const GIFT_SWITCH_SELECTOR = '.gift-panel-switch:not(.qmdmb-gift-switch):not(.bilitools-gift-switch)';
  const GIFT_SWITCH_QUERY = GIFT_MOUNTS.map((m) => m + ' ' + GIFT_SWITCH_SELECTOR).join(',');
  const GIFT_CLONE_CLASS = 'qmdmb-gift-switch';
  const GIFT_MARK_ATTR = 'data-qmdmb-gift-folded';
  const GIFT_KEEP_SELECTOR = '.right-part, .right-section, .left-part-ctnr, .m-guard-ent, .m-recharge-ent, .recharge-ent, .guard-ent, .recharge-guard-ent, .vertical-separator, .z-gift-sender-panel';
  let giftFoldActive = false;
  let giftFoldFolded = false;
  try { giftFoldFolded = localStorage.getItem(GIFT_FOLD_STORE) === '1'; } catch (e) {}
  let giftFoldTimer = null;
  let giftFoldObserver = null;

  function giftColumn(sw) {
    return sw.closest('.more-gift-section') || sw.parentElement;
  }

  function giftSaveStyle(el) {
    if (!el || el.hasAttribute('data-qmdmb-orig-style')) return;
    el.setAttribute('data-qmdmb-orig-style', el.getAttribute('style') || '');
  }

  function giftRestoreStyle(el) {
    if (!el || !el.hasAttribute('data-qmdmb-orig-style')) return;
    const v = el.getAttribute('data-qmdmb-orig-style');
    if (v) el.setAttribute('style', v);
    else el.removeAttribute('style');
    el.removeAttribute('data-qmdmb-orig-style');
  }

  function giftCreateButton(sw, row) {
    const btn = sw.cloneNode(true);
    btn.removeAttribute('id');
    btn.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
    btn.classList.add(GIFT_CLONE_CLASS, 'bilitools-gift-switch');
    const arrow = btn.querySelector('.arrow');
    if (arrow) {
      arrow.classList.remove('arrow-bottom');
      if (arrow.style.transform.indexOf('rotate') !== -1) arrow.style.transform = '';
    }
    const svg = btn.querySelector('svg');
    if (svg) {
      svg.style.transformOrigin = 'center';
      svg.style.transition = 'transform 0.2s';
    }
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      setGiftFolded(!giftFoldFolded);
    }, true);
    row.appendChild(btn);
    return btn;
  }

  function giftWidenColumn(sw, column) {
    const only = Array.prototype.every.call(column.children, (el) => el === sw);
    const width = sw.offsetWidth;
    if (!only || width === 0) return false;
    giftSaveStyle(column);
    giftSaveStyle(sw);
    column.style.width = width * 2 + 4 + 'px';
    sw.style.flex = 'none';
    sw.style.width = width + 'px';
    sw.style.marginLeft = 'auto';
    return true;
  }

  function giftShiftIcons(row, extra) {
    const icons = row.querySelector('.gift-panel.base-panel');
    if (!icons) return;
    if (!icons.hasAttribute('data-qmdmb-orig-margin')) {
      icons.setAttribute('data-qmdmb-orig-margin', String(parseFloat(getComputedStyle(icons).marginRight) || 0));
    }
    icons.style.marginRight = parseFloat(icons.getAttribute('data-qmdmb-orig-margin')) + extra + 'px';
  }

  function giftLayoutButton(sw, column, btn, widened) {
    const width = sw.offsetWidth;
    const height = sw.offsetHeight;
    if (width === 0 || height === 0) return;
    const columnStyle = getComputedStyle(column);
    btn.style.display = 'flex';
    btn.style.alignItems = 'center';
    btn.style.justifyContent = 'center';
    btn.style.width = width + 'px';
    btn.style.height = height + 'px';
    btn.style.zIndex = '10';
    if (columnStyle.position === 'static') {
      btn.style.marginRight = '4px';
      return;
    }
    btn.style.position = 'absolute';
    btn.style.left = (widened ? column.offsetLeft : column.offsetLeft - width - 4) + 'px';
    btn.style.top = column.offsetTop + 'px';
    btn.style.right = 'auto';
    btn.style.bottom = 'auto';
    btn.style.marginRight = '0px';
    btn.style.borderRadius = columnStyle.borderRadius;
  }

  function giftSyncButton(btn) {
    btn.setAttribute('title', giftFoldFolded ? '展开礼物栏' : '收起礼物栏');
    const svg = btn.querySelector('svg');
    if (svg) svg.style.transform = giftFoldFolded ? 'rotate(-90deg)' : 'rotate(90deg)';
  }

  function giftEnsureButton(sw) {
    const column = giftColumn(sw);
    const row = column && column.parentElement;
    if (!row) return;
    let btn = row.querySelector(':scope > .' + GIFT_CLONE_CLASS);
    if (!btn) btn = giftCreateButton(sw, row);
    const widened = giftWidenColumn(sw, column);
    giftShiftIcons(row, sw.offsetWidth + 4);
    giftLayoutButton(sw, column, btn, widened);
    giftSyncButton(btn);
  }

  function giftCollectSiblings(parent, chainChild, sw, away, targets) {
    Array.prototype.forEach.call(parent.children, (el) => {
      if (el === chainChild || el === sw || el.classList.contains(GIFT_CLONE_CLASS)) return;
      if (el.matches(GIFT_KEEP_SELECTOR) || el.contains(sw)) return;
      if (away && el.querySelector(GIFT_KEEP_SELECTOR) !== null) return;
      if (targets.indexOf(el) === -1) targets.push(el);
    });
  }

  function giftFindTargets(sw) {
    const host = sw.closest('.gift-presets') || sw.parentElement;
    if (!host) return [];
    const targets = [];
    let node = sw;
    while (node) {
      const parent = node.parentElement;
      if (!parent) break;
      giftCollectSiblings(parent, node, sw, false, targets);
      if (parent === host) break;
      node = parent;
    }
    let chain = host;
    let above = host.parentElement;
    for (let level = 0; above && level < 2 && targets.length === 0; level++) {
      giftCollectSiblings(above, chain, sw, true, targets);
      chain = above;
      above = above.parentElement;
    }
    return targets;
  }

  function giftApply() {
    const targets = [];
    if (giftFoldFolded) {
      document.querySelectorAll(GIFT_SWITCH_QUERY).forEach((sw) => {
        giftFindTargets(sw).forEach((el) => {
          if (targets.indexOf(el) === -1) targets.push(el);
        });
      });
    }
    document.querySelectorAll('[' + GIFT_MARK_ATTR + ']').forEach((el) => {
      if (targets.indexOf(el) === -1) el.removeAttribute(GIFT_MARK_ATTR);
    });
    targets.forEach((el) => el.setAttribute(GIFT_MARK_ATTR, ''));
    document.querySelectorAll('.' + GIFT_CLONE_CLASS).forEach((btn) => giftSyncButton(btn));
  }

  function giftRun() {
    if (!giftFoldActive) return;
    giftApply();
    document.querySelectorAll(GIFT_SWITCH_QUERY).forEach((sw) => giftEnsureButton(sw));
  }

  function giftRefresh() {
    if (giftFoldTimer) return;
    giftFoldTimer = setTimeout(() => {
      giftFoldTimer = null;
      giftRun();
    }, 200);
  }

  function setGiftFolded(value) {
    giftFoldFolded = !!value;
    try { localStorage.setItem(GIFT_FOLD_STORE, giftFoldFolded ? '1' : '0'); } catch (e) {}
    giftRun();
    giftRefresh();
    document.dispatchEvent(new CustomEvent('qmdmb-gift-fold', { detail: { folded: giftFoldFolded } }));
  }

  function giftOnMutations(records) {
    for (let i = 0; i < records.length; i++) {
      const target = records[i].target;
      if (!target || target.nodeType !== 1) continue;
      if (target.closest(GIFT_MOUNT_SELECTOR) !== null || target.querySelector(GIFT_MOUNT_SELECTOR) !== null) {
        giftRefresh();
        return;
      }
    }
  }

  function giftResize() {
    giftRefresh();
  }

  function initGiftFold() {
    if (giftFoldActive || !document.body) return;
    giftFoldActive = true;
    try { giftFoldFolded = localStorage.getItem(GIFT_FOLD_STORE) === '1'; } catch (e) {}
    giftRun();
    if (window.MutationObserver && !giftFoldObserver) {
      giftFoldObserver = new MutationObserver(giftOnMutations);
      giftFoldObserver.observe(document.documentElement, { childList: true, subtree: true });
    }
    window.addEventListener('resize', giftResize);
  }

  function teardownGiftFold() {
    if (!giftFoldActive) return;
    giftFoldActive = false;
    giftFoldFolded = false;
    if (giftFoldObserver) {
      giftFoldObserver.disconnect();
      giftFoldObserver = null;
    }
    if (giftFoldTimer) {
      clearTimeout(giftFoldTimer);
      giftFoldTimer = null;
    }
    window.removeEventListener('resize', giftResize);
    document.querySelectorAll('[' + GIFT_MARK_ATTR + ']').forEach((el) => el.removeAttribute(GIFT_MARK_ATTR));
    document.querySelectorAll('.' + GIFT_CLONE_CLASS).forEach((el) => el.remove());
    document.querySelectorAll('[data-qmdmb-orig-style]').forEach(giftRestoreStyle);
    document.querySelectorAll('[data-qmdmb-orig-margin]').forEach((el) => {
      el.style.marginRight = el.getAttribute('data-qmdmb-orig-margin') + 'px';
      el.removeAttribute('data-qmdmb-orig-margin');
    });
    try { localStorage.setItem(GIFT_FOLD_STORE, '0'); } catch (e) {}
  }

  function applyGiftFold() {
    if (SETTINGS.giftFold) initGiftFold();
    else teardownGiftFold();
  }

  let autoMedalBound = false;
  let autoMedalRestoreTimer = null;
  let autoMedalSwitched = false;
  let autoMedalAuto = false;
  let autoMedalGiftObserver = null;
  let autoMedalGiftWatched = [];
  let autoMedalGiftState = false;
  let autoMedalGiftTimers = [];
  let autoMedalWearing = false;
  let autoMedalLastRoute = location.pathname;
  let autoMedalRestoreRoom = '';
  let autoMedalWoreFailAt = 0;
  let autoMedalRoomCache = { route: '', roomId: 0, uid: 0, loading: false, failAt: 0 };

  function medalPostForm(url, fields) {
    const csrf = cookie('bili_jct');
    if (!csrf) return Promise.reject(new Error('未登录'));
    const fd = new FormData();
    fd.append('csrf_token', csrf);
    fd.append('csrf', csrf);
    Object.keys(fields || {}).forEach((k) => {
      if (fields[k] !== undefined && fields[k] !== null) fd.append(k, String(fields[k]));
    });
    return fetch(url, { method: 'POST', credentials: 'include', body: fd }).then((r) => {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  async function getWoreMedal(roomId) {
    const csrf = cookie('bili_jct');
    if (!csrf) return { ok: false, data: null, message: '未登录' };
    const fd = new FormData();
    fd.append('csrf_token', csrf);
    fd.append('csrf', csrf);
    fd.append('room_id', String(roomId));
    try {
      const r = await fetch(API_WEARED + '?room_id=' + encodeURIComponent(roomId), {
        method: 'POST', credentials: 'include', body: fd
      });
      if (!r.ok) return { ok: false, data: null, message: 'HTTP ' + r.status };
      const j = await r.json();
      return { ok: Number(j.code) === 0, data: j.data || null, message: j.message || '' };
    } catch (e) {
      return { ok: false, data: null, message: e.message || '网络错误' };
    }
  }

  function readMedalBackup() {
    try { return JSON.parse(localStorage.getItem(MEDAL_BACKUP_STORE) || 'null'); } catch (e) { return null; }
  }

  function writeMedalBackup(v) {
    try { localStorage.setItem(MEDAL_BACKUP_STORE, JSON.stringify(v)); } catch (e) {}
  }

  function readScriptWear() {
    try {
      const v = localStorage.getItem(MEDAL_WEAR_STORE);
      return v == null ? null : Number(v) || 0;
    } catch (e) {
      return null;
    }
  }

  function markScriptWear(medalId, auto) {
    try { localStorage.setItem(MEDAL_WEAR_STORE, String(Number(medalId) || 0)); } catch (e) {}
    autoMedalSwitched = true;
    autoMedalAuto = !!auto;
  }

  function clearScriptWear() {
    try { localStorage.removeItem(MEDAL_WEAR_STORE); } catch (e) {}
  }

  async function wearMedal(medalId, auto) {
    const j = await medalPostForm(API_MEDALWEAR, { medal_id: medalId });
    if (Number(j.code) !== 0) throw new Error(j.message || ('佩戴失败 ' + j.code));
    markScriptWear(medalId, auto);
    return j;
  }

  async function takeOffMedal(auto) {
    const j = await medalPostForm(API_MEDALTAKEOFF, {});
    if (Number(j.code) !== 0) throw new Error(j.message || ('取消佩戴失败 ' + j.code));
    markScriptWear(0, auto);
    return j;
  }

  function roomMedalInfo() {
    try {
      const r = window.__NEPTUNE_IS_MY_WAIFU__ && window.__NEPTUNE_IS_MY_WAIFU__.roomInfoRes;
      const m = r && r.data && r.data.anchor_info && r.data.anchor_info.medal_info;
      if (m && m.medal_id) return { medal_id: Number(m.medal_id), medal_name: m.medal_name || '' };
    } catch (e) {}
    const m = renderArgs && renderArgs.medal;
    if (m && m.medal_id) return { medal_id: Number(m.medal_id), medal_name: m.medal_name || '' };
    return null;
  }

  async function autoMedalRealRoom(force) {
    const route = location.pathname;
    if (autoMedalRoomCache.route === route && autoMedalRoomCache.roomId) return autoMedalRoomCache;
    if (autoMedalRoomCache.loading) return null;
    if (!force && Date.now() - autoMedalRoomCache.failAt < 15000) return null;
    autoMedalRoomCache.loading = true;
    try {
      const r = await resolveRoom(true);
      if (r && r.roomId) {
        autoMedalRoomCache = {
          route: route, roomId: Number(r.roomId) || 0, uid: Number(r.uid) || 0,
          loading: false, failAt: 0
        };
        rpRoom = { roomId: autoMedalRoomCache.roomId, uid: autoMedalRoomCache.uid };
        return autoMedalRoomCache;
      }
    } catch (e) {}
    autoMedalRoomCache.loading = false;
    autoMedalRoomCache.failAt = Date.now();
    return null;
  }

  function autoMedalInChat(el) {
    if (!el || !el.closest) return false;
    if (el.closest('.chat-input-ctnr')) return true;
    if (el.closest('.danmaku-item')) return false;
    return !!(el.closest("[class*='emoji']") || el.closest("[class*='emoticon']"));
  }

  function autoMedalInGift(el) {
    return !!(el && el.closest && el.closest(GIFT_MOUNT_SELECTOR));
  }

  function autoMedalGiftOpen() {
    const list = document.querySelectorAll(GIFT_SWITCH_SELECTOR);
    for (let i = 0; i < list.length; i++) {
      const arrow = list[i].querySelector('.arrow');
      if (arrow && arrow.classList.contains('arrow-bottom')) return true;
    }
    return false;
  }

  function autoMedalSyncGiftPanel() {
    if (!SETTINGS.autoMedal.enable) return;
    const open = autoMedalGiftOpen();
    if (open === autoMedalGiftState) return;
    autoMedalGiftState = open;
    if (open) {
      autoMedalCancelRestore();
      autoWearMedal();
    } else {
      autoMedalScheduleRestore();
    }
  }

  function autoMedalEnsureGiftObserver() {
    if (!SETTINGS.autoMedal.enable) return;
    const switches = Array.prototype.slice.call(document.querySelectorAll(GIFT_SWITCH_SELECTOR));
    const unchanged = switches.length !== 0 &&
      switches.length === autoMedalGiftWatched.length &&
      switches.every((el, i) => el === autoMedalGiftWatched[i] && document.contains(el));
    if (unchanged) {
      autoMedalSyncGiftPanel();
      return;
    }
    if (autoMedalGiftObserver) autoMedalGiftObserver.disconnect();
    else autoMedalGiftObserver = new MutationObserver(() => autoMedalSyncGiftPanel());
    switches.forEach((sw) => {
      autoMedalGiftObserver.observe(sw, { attributes: true, attributeFilter: ['class'], subtree: true });
    });
    autoMedalGiftWatched = switches;
    autoMedalSyncGiftPanel();
  }

  function autoMedalDisconnectGiftObserver() {
    if (autoMedalGiftObserver) {
      autoMedalGiftObserver.disconnect();
      autoMedalGiftObserver = null;
    }
    autoMedalGiftWatched = [];
    autoMedalGiftState = false;
    autoMedalGiftTimers.forEach((t) => clearTimeout(t));
    autoMedalGiftTimers = [];
  }

  function autoMedalCancelRestore() {
    if (autoMedalRestoreTimer) {
      clearTimeout(autoMedalRestoreTimer);
      autoMedalRestoreTimer = null;
    }
  }

  function autoMedalScheduleRestore() {
    if (autoMedalGiftOpen() || autoMedalRestoreTimer || !autoMedalAuto || !SETTINGS.autoMedal.restore) return;
    autoMedalRestoreTimer = setTimeout(() => {
      autoMedalRestoreTimer = null;
      if (autoMedalInChat(document.activeElement)) return;
      restoreMedal(false);
    }, 1200);
  }

  function medalLabelById(id) {
    const n = Number(id) || 0;
    if (!n) return '';
    const hit = (medalOpts || []).filter((m) => m.id === n)[0];
    return hit ? (hit.anchor ? hit.anchor + ' / ' : '') + hit.name : '';
  }

  async function autoWearMedal() {
    if (!SETTINGS.autoMedal.enable || autoMedalWearing) return;
    autoMedalWearing = true;
    try {
      const room = await autoMedalRealRoom(false);
      if (!room) return;
      const roomId = String(room.roomId);
      const info = roomMedalInfo();
      const fallback = Number(SETTINGS.autoMedal.fallback) || 0;
      const wore = await getWoreMedal(roomId);
      const current = wore.ok && wore.data ? Number(wore.data.medal_id) || 0 : null;
      const target = info ? info.medal_id : fallback;
      if (!target) return;
      if (current === target) return;
      const name = (info && info.medal_name) || medalLabelById(target);
      try {
        await wearMedal(target, true);
        toast('你现在是 ' + (name || '粉丝牌'), true);
      } catch (e) {
        if (info && fallback && fallback !== target) {
          setTimeout(() => {
            wearMedal(fallback, true).then(() => {
              const fb = medalLabelById(fallback);
              toast('你现在是 ' + (fb || '粉丝牌'), true);
            }).catch(() => {});
          }, 1500);
        }
      }
    } finally {
      autoMedalWearing = false;
    }
  }

  function recordMedalBackup(data, roomId) {
    let medalId = null;
    if (data && data.medal_id != null) medalId = Number(data.medal_id) || 0;
    if (medalId === null) {
      const name = data && data.medal_name;
      if (!name) medalId = 0;
      else {
        const hit = (medalOpts || []).filter((m) => m.name === name)[0];
        if (!hit) return;
        medalId = hit.id;
      }
    }
    const scriptWear = readScriptWear();
    if (scriptWear !== null && medalId === scriptWear) return;
    writeMedalBackup({ roomId: roomId, medal_id: medalId, medal_name: (data && data.medal_name) || '' });
  }

  async function initMedalRestore(force) {
    if (!SETTINGS.autoMedal.enable) return;
    const room = await autoMedalRealRoom(force);
    if (!room) return;
    const roomId = String(room.roomId);
    if (!force && autoMedalRestoreRoom === roomId) return;
    if (!force && Date.now() - autoMedalWoreFailAt < 30000) return;
    autoMedalRestoreRoom = roomId;
    const wore = await getWoreMedal(roomId);
    if (!wore.ok) {
      autoMedalRestoreRoom = '';
      autoMedalWoreFailAt = Date.now();
      return;
    }
    autoMedalWoreFailAt = 0;
    recordMedalBackup(wore.data || null, roomId);
  }

  function sendMedalRequest(medalId) {
    const csrf = cookie('bili_jct');
    if (!csrf) return;
    const fd = new FormData();
    fd.append('csrf_token', csrf);qmdmb.user.js
    fd.append('csrf', csrf);
    const id = Number(medalId) || 0;
    if (id) fd.append('medal_id', String(id));
    const url = id ? API_MEDALWEAR : API_MEDALTAKEOFF;
    try {
      if (navigator.sendBeacon(url, fd)) return;
    } catch (e) {}
    try {
      fetch(url, { method: 'POST', credentials: 'include', body: fd, keepalive: true }).catch(() => {});
    } catch (e) {}
  }

  async function restoreMedal(leaving) {
    const changed = leaving ? autoMedalSwitched : autoMedalAuto;
    if (!changed || !SETTINGS.autoMedal.restore) return;
    const backup = readMedalBackup();
    autoMedalSwitched = false;
    autoMedalAuto = false;
    if (!backup) return;
    const id = Number(backup.medal_id) || 0;
    if (leaving) {
      sendMedalRequest(id);
      clearScriptWear();
      return;
    }
    try {
      if (id) {
        await wearMedal(id, true);
        const nm = backup.medal_name || medalLabelById(id);
        toast('你现在是 ' + (nm || '粉丝牌'), true);
      } else {
        await takeOffMedal(true);
        toast('未佩戴', true);
      }
    } catch (e) {
      toast('还原牌子失败：' + (e.message || e), false);
    }
    clearScriptWear();
    autoMedalSwitched = false;
    autoMedalAuto = false;
  }

  function autoMedalClick(e) {
    if (!SETTINGS.autoMedal.enable) return;
    const el = e.target;
    if (el && el.closest && (el.closest('#' + PANEL_ID) || el.closest('#' + RPWIN_ID) ||
      el.closest('#' + TOAST_ID) || el.closest('#' + BTN_ID))) return;
    const nativeSwitch = el && el.closest &&
      el.closest('.gift-panel-switch:not(.qmdmb-gift-switch):not(.bilitools-gift-switch)');
    if (nativeSwitch) {
      autoMedalEnsureGiftObserver();
      setTimeout(autoMedalSyncGiftPanel, 50);
    }
    if (autoMedalInChat(el)) {
      autoMedalCancelRestore();
      autoWearMedal();
    } else if (autoMedalInGift(el)) {
      autoMedalCancelRestore();
    } else {
      autoMedalScheduleRestore();
    }
  }

  function autoMedalFocusOut(e) {
    if (!SETTINGS.autoMedal.enable) return;
    if (e.target && e.target.closest && e.target.closest('.chat-input-ctnr')) autoMedalScheduleRestore();
  }

  function autoMedalGiftFold(e) {
    if (!SETTINGS.autoMedal.enable) return;
    if (e && e.detail && e.detail.folded) autoMedalScheduleRestore();
    else {
      autoMedalCancelRestore();
      autoWearMedal();
    }
  }

  function autoMedalPageHide() {
    restoreMedal(true);
  }

  function bindAutoMedal() {
    if (autoMedalBound) return;
    autoMedalBound = true;
    document.addEventListener('click', autoMedalClick, true);
    document.addEventListener('focusout', autoMedalFocusOut, true);
    document.addEventListener('qmdmb-gift-fold', autoMedalGiftFold);
    window.addEventListener('pagehide', autoMedalPageHide);
    window.addEventListener('resize', autoMedalEnsureGiftObserver);
    autoMedalEnsureGiftObserver();
    autoMedalGiftTimers = [0, 300, 1000, 2000, 4000].map((ms) =>
      setTimeout(autoMedalEnsureGiftObserver, ms)
    );
  }

  function unbindAutoMedal() {
    if (!autoMedalBound) return;
    autoMedalBound = false;
    document.removeEventListener('click', autoMedalClick, true);
    document.removeEventListener('focusout', autoMedalFocusOut, true);
    document.removeEventListener('qmdmb-gift-fold', autoMedalGiftFold);
    window.removeEventListener('pagehide', autoMedalPageHide);
    window.removeEventListener('resize', autoMedalEnsureGiftObserver);
    autoMedalDisconnectGiftObserver();
    autoMedalCancelRestore();
    autoMedalSwitched = false;
    autoMedalAuto = false;
    autoMedalRestoreRoom = '';
  }

  function applyAutoMedal() {
    if (!SETTINGS.autoMedal.enable) {
      if (autoMedalAuto) restoreMedal(false);
      unbindAutoMedal();
      return;
    }
    bindAutoMedal();
    initMedalRestore();
  }

  async function ensureRpBackground() {
    if (!(SETTINGS.rpAuto && SETTINGS.rpBackground)) return;
    if (document.getElementById(PANEL_ID) || rpPollTimer) return;
    try {
      const room = await resolveRoom(true);
      if (!room || !room.roomId) return;
      if (!rpRoom || rpRoom.uid !== room.uid) {
        rpFollow = null;
        rpFollowAt = 0;
      }
      rpRoom = { roomId: room.roomId, uid: room.uid };
      startRpPoll();
    } catch (e) {}
  }

  function autoMedalRouteChange() {
    const now = location.pathname;
    if (now === autoMedalLastRoute) return;
    const oldRoute = autoMedalLastRoute;
    autoMedalLastRoute = now;
    if (oldRoute) {
      restoreMedal(true);
      scReset(now);
    }
    if (radarOn) {
      radarStop();
      stopRadarTimer();
    }
    setTimeout(() => {
      if (SETTINGS.autoMedal.enable) {
        initMedalRestore(true);
        autoMedalEnsureGiftObserver();
      }
      ensureRpBackground();
      ensureScBackground();
    }, 800);
  }

  function installRouteWatch() {
    ['pushState', 'replaceState'].forEach((name) => {
      try {
        const orig = history[name];
        if (typeof orig !== 'function' || orig.__qmdmb) return;
        const wrapped = function () {
          const ret = orig.apply(this, arguments);
          autoMedalRouteChange();
          return ret;
        };
        wrapped.__qmdmb = true;
        history[name] = wrapped;
      } catch (e) {}
    });
    window.addEventListener('popstate', autoMedalRouteChange);
  }

  function init() {
    if (!document.body) return;
    ensureStyle();
    injectButton();
    refreshBtnVisibility();
    applyGiftFold();
    applyAutoMedal();
  }

  function start() {
    init();
    setTimeout(init, 500);
    setTimeout(ensureRpBackground, 1000);
    setTimeout(ensureScBackground, 800);
    if (window.MutationObserver) {
      let last = 0;
      let t = null;
      new MutationObserver(() => {
        if (t) return;
        t = setTimeout(() => {
          t = null;
          last = Date.now();
          init();
        }, Math.max(0, 200 - (Date.now() - last)));
      }).observe(document.body, { childList: true, subtree: true, attributes: true });
    }
    setInterval(() => {
      injectButton();
      refreshBtnVisibility();
      syncRadarBox();
      syncLiveBox();
    }, 1000);
  }

  installWsHook();
  loadGifts();
  loadRp();
  radarPrefLoad();
  sizeLoad();
  loadUid();
  likeCountLoad();
  loadLiveCheck();
  loadCustom();
  applyTheme();
  applyBackdrop();
  applyPanelAlpha();
  installRouteWatch();
  document.addEventListener('visibilitychange', onVisibilityChange);
  document.addEventListener('mousedown', onResizeDown, true);
  window.addEventListener('resize', () => {
    const p = document.getElementById(PANEL_ID);
    if (p) clampPanel(p);
  });

  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start, { once: true });
})();
