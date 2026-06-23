const pages = [
  { id: "home", label: "情绪罐首页", icon: "🏠", hint: "入口", image: "01-emotion-jar-home.png" },
  { id: "editor", label: "存入心情", icon: "✍️", hint: "写入", image: "02-store-mood-editor.png" },
  { id: "success", label: "存入成功", icon: "✨", hint: "隐私", image: "03-store-success-privacy.png" },
  { id: "fishing", label: "捕捞心情", icon: "🎣", hint: "匹配", image: "04-fishing-mood-cards.png" },
  { id: "response", label: "发起回应", icon: "💌", hint: "破冰", image: "05-response-icebreaker.png" },
  { id: "detail", label: "心情详情", icon: "📖", hint: "沉淀", image: "06-diary-detail-memory.png" },
];

const jars = [
  { id: "night", name: "深夜罐", emoji: "🌙" },
  { id: "tired", name: "疲惫罐", emoji: "😮‍💨" },
  { id: "crash", name: "崩溃罐", emoji: "😭" },
  { id: "heal", name: "治愈罐", emoji: "🌿" },
  { id: "hug", name: "抱抱罐", emoji: "🫂" },
  { id: "happy", name: "开心罐", emoji: "😊" },
];

const replies = [
  { type: "共鸣型", text: "我懂那种回家路上突然安静下来的感觉，好像整天的力气才开始掉下来。" },
  { type: "提问型", text: "如果今晚只能做一件让自己舒服一点的事，你会想选什么？" },
  { type: "陪伴型", text: "你不用马上变好，我可以先陪你把这阵情绪放一放。" },
];

const state = {
  page: "home",
  selectedJar: jars[0],
  visibility: "开放捕捞",
  isOpen: true,
  responseType: replies[0].type,
  responseText: replies[0].text,
  hasResponse: false,
  events: [],
};

const imageBase = "./assets/";
const screen = document.querySelector("#screen");
const flowNav = document.querySelector("#flowNav");
const stateGrid = document.querySelector("#stateGrid");
const eventList = document.querySelector("#eventList");

function currentPage() {
  return pages.find((page) => page.id === state.page);
}

function track(name, detail) {
  state.events.unshift({
    name,
    detail,
    time: new Date().toLocaleTimeString("zh-CN", { hour12: false }),
  });
  state.events = state.events.slice(0, 8);
  renderInspector();
}

function go(page) {
  state.page = page;
  track("pv_" + page, pages.find((item) => item.id === page)?.label || page);
  render();
}

function renderNav() {
  flowNav.innerHTML = pages
    .map(
      (page) => `
        <button class="nav-item ${state.page === page.id ? "active" : ""}" data-page="${page.id}">
          <span>${page.icon}</span>
          <span><strong>${page.label}</strong><small>${page.hint}</small></span>
        </button>
      `
    )
    .join("");

  flowNav.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => go(button.dataset.page));
  });
}

function renderInspector() {
  const items = [
    ["当前页面", currentPage().label],
    ["情绪罐", `${state.selectedJar.emoji} ${state.selectedJar.name}`],
    ["捕捞状态", state.isOpen ? "已开放" : "仅日记"],
    ["回应状态", state.hasResponse ? "已收到回应" : "等待回应"],
  ];

  stateGrid.innerHTML = items
    .map(([label, value]) => `<div class="state-item"><span>${label}</span><strong>${value}</strong></div>`)
    .join("");

  eventList.innerHTML =
    state.events.length === 0
      ? `<div class="event-item"><strong>等待操作</strong><span>点击页面按钮后会生成事件</span></div>`
      : state.events
          .map((event) => `<div class="event-item"><strong>${event.name}</strong><span>${event.time} · ${event.detail}</span></div>`)
          .join("");
}

function artScreen({ title, note, actions = [], chips = "", sideHint = "" }) {
  const page = currentPage();
  return `
    <section class="visual-view">
      <div class="visual-topbar">
        <button class="glass-icon" data-action="back">‹</button>
        <div>
          <strong>${title}</strong>
          <span>${note}</span>
        </div>
        <button class="glass-icon" data-action="detail">✦</button>
      </div>
      <div class="prototype-card">
        <img class="prototype-img" src="${imageBase}${page.image}" alt="${page.label}高保真视觉图" />
        ${hotspotsFor(page.id)}
      </div>
      ${sideHint ? `<p class="visual-note">${sideHint}</p>` : ""}
      ${chips}
    </section>
    <div class="floating-actions ${actions.length === 1 ? "single" : ""}">
      ${actions.map((action) => `<button class="${action.style || "primary"}" data-action="${action.id}">${action.label}</button>`).join("")}
    </div>
  `;
}

function hotspotsFor(pageId) {
  if (pageId === "home") {
    return `
      <button class="hotspot home-write" data-action="write" aria-label="存入我的心情"></button>
      <button class="hotspot home-fish" data-action="fish" aria-label="捕捞别人的心情"></button>
    `;
  }
  if (pageId === "fishing") {
    return `<button class="hotspot fishing-response" data-action="respond" aria-label="发起回应"></button>`;
  }
  if (pageId === "response") {
    return `<button class="hotspot response-send" data-action="sendReply" aria-label="发送回应"></button>`;
  }
  if (pageId === "success") {
    return `<button class="hotspot success-detail" data-action="detail" aria-label="查看日记"></button>`;
  }
  if (pageId === "detail") {
    return `<button class="hotspot detail-chat" data-action="chat" aria-label="继续对话"></button>`;
  }
  return "";
}

function homeView() {
  return artScreen({
    title: "情绪储存罐罐",
    note: "使用已生成高保真视觉图",
    actions: [
      { id: "write", label: "存入我的心情", style: "primary" },
      { id: "fish", label: "捕捞别人的心情", style: "secondary" },
    ],
    chips: `
      <div class="mini-jar-row">
        ${jars
          .map(
            (jar) => `
              <button class="mini-jar ${state.selectedJar.id === jar.id ? "active" : ""}" data-jar="${jar.id}">
                <span>${jar.emoji}</span><small>${jar.name}</small>
              </button>
            `
          )
          .join("")}
      </div>
    `,
    sideHint: "点击图片热区或底部按钮可继续主路径。",
  });
}

function editorView() {
  return artScreen({
    title: "存入心情",
    note: `${state.selectedJar.emoji} ${state.selectedJar.name} · ${state.visibility}`,
    actions: [
      { id: "saveOnly", label: "仅存入日记", style: "secondary" },
      { id: "saveOpen", label: "存入并开放捕捞", style: "primary" },
    ],
    chips: `
      <div class="choice-panel">
        <button class="choice ${state.visibility === "仅自己可见" ? "active" : ""}" data-visibility="仅自己可见">仅自己可见</button>
        <button class="choice ${state.visibility === "开放捕捞" ? "active" : ""}" data-visibility="开放捕捞">开放捕捞</button>
        <button class="choice ${state.visibility === "仅罐友可见" ? "active" : ""}" data-visibility="仅罐友可见">仅罐友可见</button>
      </div>
    `,
    sideHint: "保留高保真写入页视觉，同时允许切换隐私状态。",
  });
}

function successView() {
  return artScreen({
    title: "存入成功",
    note: state.isOpen ? "已开放捕捞" : "仅日记保存",
    actions: [
      { id: "detail", label: "查看我的日记", style: "secondary" },
      { id: "fish", label: "去捕捞别人", style: "primary" },
    ],
    chips: `
      <div class="choice-panel">
        <button class="choice active" data-action="toggleOpen">${state.isOpen ? "关闭捕捞" : "开放捕捞"}</button>
      </div>
    `,
    sideHint: "成功态使用原高保真结果页，隐私开关状态同步右侧面板。",
  });
}

function fishingView() {
  return artScreen({
    title: "捕捞心情",
    note: "每批 3 条心情卡",
    actions: [
      { id: "shuffle", label: "换一批", style: "secondary" },
      { id: "respond", label: "发起回应", style: "primary" },
    ],
    sideHint: "点击图片中的回应区域或底部按钮进入破冰页。",
  });
}

function responseView() {
  return artScreen({
    title: "发起回应",
    note: `${state.responseType}回应卡`,
    actions: [
      { id: "fish", label: "返回捕捞", style: "secondary" },
      { id: "sendReply", label: "发送回应", style: "primary" },
    ],
    chips: `
      <div class="choice-panel reply-panel">
        ${replies
          .map(
            (reply) => `<button class="choice ${state.responseType === reply.type ? "active" : ""}" data-reply="${reply.type}">${reply.type}</button>`
          )
          .join("")}
      </div>
    `,
    sideHint: "回应卡切换会更新业务状态，发送后进入心情详情沉淀。",
  });
}

function detailView() {
  return artScreen({
    title: "心情详情",
    note: state.hasResponse ? "已沉淀回应与对话" : "日记与捕捞状态",
    actions: [
      { id: "toggleOpen", label: state.isOpen ? "关闭捕捞" : "开放捕捞", style: "secondary" },
      { id: "chat", label: "继续对话", style: "primary" },
    ],
    sideHint: "详情页沿用高保真关系记忆视觉，承接回应和对话沉淀。",
  });
}

function renderView() {
  const map = {
    home: homeView,
    editor: editorView,
    success: successView,
    fishing: fishingView,
    response: responseView,
    detail: detailView,
  };
  screen.innerHTML = map[state.page]();
  bindActions();
}

function bindActions() {
  screen.querySelectorAll("[data-action]").forEach((element) => {
    element.addEventListener("click", () => handleAction(element.dataset.action));
  });

  screen.querySelectorAll("[data-jar]").forEach((element) => {
    element.addEventListener("click", () => {
      state.selectedJar = jars.find((jar) => jar.id === element.dataset.jar);
      track("click_emotion_jar", state.selectedJar.name);
      go("editor");
    });
  });

  screen.querySelectorAll("[data-visibility]").forEach((element) => {
    element.addEventListener("click", () => {
      state.visibility = element.dataset.visibility;
      state.isOpen = state.visibility === "开放捕捞";
      track("select_visibility", state.visibility);
      render();
    });
  });

  screen.querySelectorAll("[data-reply]").forEach((element) => {
    element.addEventListener("click", () => {
      const reply = replies.find((item) => item.type === element.dataset.reply);
      state.responseType = reply.type;
      state.responseText = reply.text;
      track("select_response_card", reply.type);
      render();
    });
  });
}

function handleAction(action) {
  if (action === "back") return go("home");
  if (action === "write") return go("editor");
  if (action === "fish") return go("fishing");
  if (action === "detail") return go("detail");
  if (action === "respond") return go("response");
  if (action === "shuffle") {
    track("click_change_batch", "刷新 3 条心情卡");
    return render();
  }
  if (action === "toggleOpen") {
    state.isOpen = !state.isOpen;
    state.visibility = state.isOpen ? "开放捕捞" : "仅自己可见";
    track("click_privacy_toggle", state.visibility);
    return render();
  }
  if (action === "saveOnly") {
    state.visibility = "仅自己可见";
    state.isOpen = false;
    track("click_submit_diary_only", `${state.selectedJar.name} · 仅日记`);
    return go("success");
  }
  if (action === "saveOpen") {
    state.visibility = "开放捕捞";
    state.isOpen = true;
    track("click_submit_open_fishing", `${state.selectedJar.name} · 开放捕捞`);
    return go("success");
  }
  if (action === "sendReply") {
    state.hasResponse = true;
    track("click_send_response", `${state.responseType} · ${state.responseText.length} 字`);
    return go("detail");
  }
  if (action === "chat") {
    state.hasResponse = true;
    track("click_continue_chat", "从日记详情进入对话");
    return render();
  }
}

function render() {
  renderNav();
  renderView();
  renderInspector();
}

track("pv_home", "情绪罐首页");
render();
