(() => {
  "use strict";

  const STORAGE_KEY = "christmas-card-studio:v1";
  const CARD_BACKGROUND = "./assets/backgrounds/tree-card.webp";
  const PAGE_BACKGROUND = "./assets/backgrounds/christmas-pattern.webp";
  const BACKGROUND_MUSIC_SRC = "./assets/audio/uplifting-christmas.mp3";
  const VIDEO_WIDTH = 720;
  const VIDEO_HEIGHT = 1280;
  const TEXT_ID = "card-text";

  const THEMES = [
    {
      id: "ivory",
      name: "暖纸晨光",
      description: "奶油纸色，温暖安静",
    },
    {
      id: "sage",
      name: "松林暮色",
      description: "低饱和绿色，清冷温柔",
    },
    {
      id: "berry",
      name: "莓果夜色",
      description: "暗红与深绿，更有圣诞夜感",
    },
  ];

  const ASSETS = [
    {
      id: "gift-flat",
      name: "红盒黄丝带",
      src: "./assets/elements/gift-flat.webp",
      pose: { x: 24, y: 67, size: 19, rotation: -5 },
    },
    {
      id: "gift-cube",
      name: "方形红礼盒",
      src: "./assets/elements/gift-cube.webp",
      pose: { x: 79, y: 58, size: 16, rotation: 6 },
    },
    {
      id: "gift-blue-bow",
      name: "蓝结大礼盒",
      src: "./assets/elements/gift-blue-bow.webp",
      pose: { x: 80, y: 69, size: 18, rotation: 3 },
    },
    {
      id: "gift-frosted",
      name: "冰霜圆礼盒",
      src: "./assets/elements/gift-frosted.webp",
      pose: { x: 21, y: 57, size: 16, rotation: -4 },
    },
    {
      id: "tree-truck",
      name: "运树小卡车",
      src: "./assets/elements/tree-truck.webp",
      pose: { x: 78, y: 51, size: 20, rotation: 2 },
    },
    {
      id: "gift-stack",
      name: "礼物叠叠乐",
      src: "./assets/elements/gift-stack.webp",
      pose: { x: 21, y: 70, size: 18, rotation: -6 },
    },
    {
      id: "santa",
      name: "圣诞老人",
      src: "./assets/elements/santa.webp",
      pose: { x: 17, y: 37, size: 14, rotation: -4 },
    },
    {
      id: "elf",
      name: "圣诞小精灵",
      src: "./assets/elements/elf.webp",
      pose: { x: 82, y: 36, size: 10, rotation: 4 },
    },
    {
      id: "star",
      name: "金色挂星",
      src: "./assets/elements/star.webp",
      pose: { x: 80, y: 25, size: 10, rotation: 8 },
    },
    {
      id: "candy-cane",
      name: "红白糖果棒",
      src: "./assets/elements/candy-cane.webp",
      pose: { x: 14, y: 48, size: 8, rotation: -9 },
    },
    {
      id: "cocoa-mug",
      name: "热可可杯",
      src: "./assets/elements/cocoa-mug.webp",
      pose: { x: 83, y: 46, size: 12, rotation: 5 },
    },
  ];

  const ASSET_BY_ID = new Map(ASSETS.map((asset) => [asset.id, asset]));
  const MAX_DECORATION_INSTANCES = 36;
  const GLINTS = [
    { x: 49, y: 10, delay: -0.4 },
    { x: 38, y: 20, delay: -1.6 },
    { x: 62, y: 24, delay: -0.8 },
    { x: 28, y: 35, delay: -2.1 },
    { x: 70, y: 38, delay: -1.2 },
    { x: 22, y: 53, delay: -0.2 },
    { x: 78, y: 51, delay: -2.5 },
    { x: 34, y: 58, delay: -1.8 },
    { x: 64, y: 66, delay: -0.6 },
    { x: 45, y: 73, delay: -2.2 },
    { x: 23, y: 71, delay: -1.1 },
    { x: 77, y: 73, delay: -1.9 },
  ];

  const elements = {
    editorCardMount: document.querySelector("#editorCardMount"),
    previewCardMount: document.querySelector("#previewCardMount"),
    themeGrid: document.querySelector("#themeGrid"),
    decorGrid: document.querySelector("#decorGrid"),
    textForm: document.querySelector("#textForm"),
    cardTextInput: document.querySelector("#cardTextInput"),
    cardTextCount: document.querySelector("#cardTextCount"),
    textAlignButtons: document.querySelectorAll(".text-align-button"),
    textColorButtons: document.querySelectorAll(".text-color-button"),
    editorDrawer: document.querySelector(".editor-drawer"),
    saveStatus: document.querySelector("#saveStatus"),
    resetButton: document.querySelector("#resetButton"),
    clearDecorButton: document.querySelector("#clearDecorButton"),
    openPreviewButton: document.querySelector("#openPreviewButton"),
    previewScreen: document.querySelector("#previewScreen"),
    previewCardStage: document.querySelector("#previewCardStage"),
    closePreviewButton: document.querySelector("#closePreviewButton"),
    previewCaption: document.querySelector("#previewCaption"),
    previewMusicButton: document.querySelector("#previewMusicButton"),
    snowLayer: document.querySelector("#snowLayer"),
    decorShowcase: document.querySelector("#decorShowcase"),
    decorShowcaseStage: document.querySelector("#decorShowcaseStage"),
    previewActionSheet: document.querySelector("#previewActionSheet"),
    previewActionBackdrop: document.querySelector("#previewActionBackdrop"),
    saveCardButton: document.querySelector("#saveCardButton"),
    saveVideoButton: document.querySelector("#saveVideoButton"),
    shareCardButton: document.querySelector("#shareCardButton"),
    toast: document.querySelector("#toast"),
  };

  const imageCache = new Map();
  const videoSnowflakes = createVideoSnowflakes(54);
  let videoPageBackground = null;
  let videoCardBackground = null;
  let videoFinalAssetImages = [];
  let editorCardElement = null;
  let previewCardElement = null;
  let selectedId = null;
  let toastTimer = 0;
  let saveTimer = 0;
  let openEffectsTimer = 0;
  let revealTimer = 0;
  let decorationTimer = 0;
  let placementTimer = 0;
  let showcaseHideTimer = 0;
  let previewPressTimer = 0;
  let previewPressStart = null;
  let lastPreviewFocus = null;
  let dragState = null;
  let decorationSequence = 0;
  let controlClickSuppression = 0;

  function createDefaultState() {
    return {
      version: 7,
      theme: "ivory",
      elements: [
        {
          instanceId: "starter-santa",
          assetId: "santa",
          x: 17,
          y: 37,
          size: 14,
          rotation: -4,
        },
        {
          instanceId: "starter-gift-blue",
          assetId: "gift-blue-bow",
          x: 82,
          y: 63,
          size: 16,
          rotation: 4,
        },
        {
          instanceId: "starter-gift-stack",
          assetId: "gift-stack",
          x: 20,
          y: 68,
          size: 16,
          rotation: -7,
        },
        {
          instanceId: "starter-star",
          assetId: "star",
          x: 80,
          y: 27,
          size: 9,
          rotation: 8,
        },
      ],
      text: {
        content: "诞诞的\n就会顺顺的",
        x: 42,
        y: 20,
        size: 7,
        rotation: 0,
        align: "left",
        color: "berry",
      },
    };
  }

  function cloneDefaultState() {
    return JSON.parse(JSON.stringify(createDefaultState()));
  }

  function createDecorationInstanceId(assetId) {
    decorationSequence += 1;
    return `${assetId}-${Date.now().toString(36)}-${decorationSequence}`;
  }

  function clamp(value, minimum, maximum) {
    return Math.min(maximum, Math.max(minimum, value));
  }

  function finiteNumber(value, fallback) {
    return Number.isFinite(Number(value)) ? Number(value) : fallback;
  }

  function sanitizeText(value, maxLength) {
    return String(value ?? "")
      .slice(0, maxLength)
      .replace(/\r\n/g, "\n");
  }

  function sanitizeState(raw) {
    const defaults = createDefaultState();
    if (!raw || typeof raw !== "object") {
      return defaults;
    }

    const theme = THEMES.some((item) => item.id === raw.theme)
      ? raw.theme
      : defaults.theme;
    const rawElements = Array.isArray(raw.elements) ? raw.elements : [];
    const seenInstanceIds = new Set();
    const normalizedElements = [];
    rawElements.forEach((item, index) => {
      if (
        normalizedElements.length >= MAX_DECORATION_INSTANCES ||
        !item ||
        typeof item !== "object"
      ) {
        return;
      }
      const assetId = item.assetId ?? item.id;
      const asset = ASSET_BY_ID.get(assetId);
      if (!asset) {
        return;
      }
      let instanceId = String(
        item.instanceId ?? `${assetId}-legacy-${index + 1}`,
      );
      while (seenInstanceIds.has(instanceId)) {
        instanceId = `${instanceId}-copy`;
      }
      seenInstanceIds.add(instanceId);
      normalizedElements.push({
        instanceId,
        assetId,
        x: clamp(finiteNumber(item.x, asset.pose.x), 0, 100),
        y: clamp(finiteNumber(item.y, asset.pose.y), 0, 100),
        size: clamp(finiteNumber(item.size, asset.pose.size), 6, 32),
        rotation: clamp(
          finiteNumber(item.rotation, asset.pose.rotation),
          -180,
          180,
        ),
      });
    });

    const text = raw.text && typeof raw.text === "object" ? raw.text : {};
    const legacyLines = [
      sanitizeText(text.message, 120).trim(),
      text.signature
        ? `—— ${sanitizeText(text.signature, 24).replace(/^From\s*/i, "")}`
        : "",
    ].filter(Boolean);
    let content =
      typeof raw.text === "string"
        ? sanitizeText(raw.text, 80)
        : sanitizeText(
            text.content ??
              (legacyLines.length
                ? legacyLines.join("\n")
                : defaults.text.content),
            80,
          );
    const previousDefaultContents = new Set([
      "愿这个冬天，所有期待都如期而至。\n—— 一个惦记你的人",
      "愿这个冬天，所有期待都如期而至，所有想念都有回应。\n—— 一个惦记你的人",
      "诞诞的 就会顺顺的",
    ]);
    const useNewDefaultLayout = previousDefaultContents.has(content);
    if (useNewDefaultLayout) {
      content = defaults.text.content;
    }
    return {
      version: 7,
      theme,
      elements: normalizedElements,
      text: {
        content,
        x: useNewDefaultLayout
          ? defaults.text.x
          : clamp(finiteNumber(text.x, defaults.text.x), 0, 100),
        y: useNewDefaultLayout
          ? defaults.text.y
          : clamp(finiteNumber(text.y, defaults.text.y), 0, 100),
        size: useNewDefaultLayout
          ? defaults.text.size
          : clamp(finiteNumber(text.size, defaults.text.size), 4.5, 11),
        rotation: useNewDefaultLayout
          ? defaults.text.rotation
          : clamp(
              finiteNumber(text.rotation, defaults.text.rotation),
              -180,
              180,
            ),
        align: useNewDefaultLayout
          ? defaults.text.align
          : text.align === "left"
            ? "left"
            : "center",
        color: ["berry", "forest", "gold"].includes(text.color)
          ? text.color
          : "berry",
      },
    };
  }

  function encodeConfig(config) {
    const bytes = new TextEncoder().encode(JSON.stringify(config));
    let binary = "";
    const chunkSize = 0x8000;
    for (let offset = 0; offset < bytes.length; offset += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
    }
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  function decodeConfig(value) {
    const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  function loadInitialState() {
    const params = new URLSearchParams(window.location.search);
    const sharedValue = params.get("card");
    if (sharedValue) {
      try {
        return {
          state: sanitizeState(decodeConfig(sharedValue)),
          fromSharedLink: true,
          invalidSharedLink: false,
        };
      } catch {
        return {
          state: cloneDefaultState(),
          fromSharedLink: true,
          invalidSharedLink: true,
        };
      }
    }

    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return {
          state: sanitizeState(JSON.parse(stored)),
          fromSharedLink: false,
          invalidSharedLink: false,
        };
      }
    } catch {
      // Local storage can be unavailable in private browsing.
    }

    return {
      state: cloneDefaultState(),
      fromSharedLink: false,
      invalidSharedLink: false,
    };
  }

  const initial = loadInitialState();
  let state = initial.state;

  class BackgroundMusicPlayer {
    constructor(source, onStateChange, onError) {
      this.audio = new Audio();
      this.audio.src = source;
      this.audio.loop = true;
      this.audio.preload = "none";
      this.audio.volume = 0;
      this.playing = false;
      this.fadeTimer = 0;
      this.onStateChange = onStateChange;
      this.onError = onError;
    }

    fadeTo(targetVolume, duration = 700) {
      window.clearInterval(this.fadeTimer);
      const startVolume = this.audio.volume;
      const startedAt = performance.now();
      this.fadeTimer = window.setInterval(() => {
        const progress = Math.min(1, (performance.now() - startedAt) / duration);
        this.audio.volume = startVolume + (targetVolume - startVolume) * progress;
        if (progress >= 1) {
          window.clearInterval(this.fadeTimer);
        }
      }, 30);
    }

    async play() {
      try {
        if (this.audio.readyState > 0) {
          this.audio.currentTime = 0;
        }
        this.audio.volume = 0;
        await this.audio.play();
        this.playing = true;
        this.fadeTo(0.48);
        this.onStateChange?.(true);
        return true;
      } catch {
        this.playing = false;
        this.onStateChange?.(false);
        this.onError?.();
        return false;
      }
    }

    pause() {
      if (!this.playing) {
        return;
      }
      this.playing = false;
      window.clearInterval(this.fadeTimer);
      this.audio.pause();
      this.onStateChange?.(false);
    }

    stop() {
      this.playing = false;
      window.clearInterval(this.fadeTimer);
      this.audio.pause();
      if (this.audio.readyState > 0) {
        this.audio.currentTime = 0;
      }
      this.audio.volume = 0;
      this.onStateChange?.(false);
    }

    async toggle() {
      if (this.playing) {
        this.pause();
        return false;
      }
      return this.play();
    }
  }

  const musicBox = new BackgroundMusicPlayer(
    BACKGROUND_MUSIC_SRC,
    updateMusicUi,
    () => showToast("背景音乐加载失败，请稍后重试"),
  );

  function showToast(message) {
    window.clearTimeout(toastTimer);
    elements.toast.textContent = message;
    elements.toast.classList.add("is-visible");
    toastTimer = window.setTimeout(() => {
      elements.toast.classList.remove("is-visible");
    }, 2200);
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      elements.saveStatus.textContent = "已自动保存";
    } catch {
      elements.saveStatus.textContent = "仅本次有效";
    }
  }

  function scheduleSave() {
    elements.saveStatus.textContent = "正在保存";
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(saveState, 260);
  }

  function createCard(interactive) {
    const card = document.createElement("article");
    card.className = `christmas-card${interactive ? " is-interactive" : ""}`;
    card.dataset.theme = state.theme;
    card.setAttribute("aria-label", "用户制作的圣诞贺卡");

    card.innerHTML = `
      <img class="card-background" src="${CARD_BACKGROUND}" alt="" draggable="false" decoding="async" fetchpriority="high" />
      <div class="card-tint" aria-hidden="true"></div>
      <div class="card-paper-grain" aria-hidden="true"></div>
      <div class="tree-glints" aria-hidden="true"></div>
      <div class="placed-layer"></div>
      <div class="card-text-layer"></div>
    `;

    const glintLayer = card.querySelector(".tree-glints");
    for (const glint of GLINTS) {
      const sparkle = document.createElement("span");
      sparkle.className = "tree-glint";
      sparkle.style.left = `${glint.x}%`;
      sparkle.style.top = `${glint.y}%`;
      sparkle.style.setProperty("--delay", `${glint.delay}s`);
      glintLayer.append(sparkle);
    }

    const placedLayer = card.querySelector(".placed-layer");
    for (const elementState of state.elements) {
      const asset = ASSET_BY_ID.get(elementState.assetId);
      if (!asset) {
        continue;
      }

      const item = document.createElement("div");
      if (interactive) {
        item.tabIndex = 0;
        item.setAttribute("role", "button");
      } else {
        item.setAttribute("role", "img");
      }
      item.className = "placed-item";
      item.dataset.id = elementState.instanceId;
      item.dataset.assetId = elementState.assetId;
      item.setAttribute("aria-label", asset.name);
      item.style.left = `${elementState.x}%`;
      item.style.top = `${elementState.y}%`;
      item.style.width = `${elementState.size}%`;
      item.style.transform = `translate(-50%, -50%) rotate(${elementState.rotation}deg)`;
      item.style.setProperty("--item-rotation", `${elementState.rotation}deg`);
      item.style.setProperty(
        "--counter-rotation",
        `${-elementState.rotation}deg`,
      );

      const image = document.createElement("img");
      image.src = asset.src;
      image.alt = interactive ? "" : asset.name;
      image.draggable = false;
      item.append(image);
      if (interactive) {
        appendItemControls(item, elementState.instanceId);
      }
      placedLayer.append(item);

      if (interactive) {
        item.addEventListener("pointerdown", (event) =>
          startDragging(event, item, elementState.instanceId),
        );
        item.addEventListener("click", () =>
          selectElement(elementState.instanceId),
        );
        item.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            selectElement(elementState.instanceId);
          }
        });
        bindItemControlEvents(item, elementState.instanceId);
      }
    }

    const textLayer = card.querySelector(".card-text-layer");
    const textBlock = document.createElement("div");
    textBlock.className = "card-text-block";
    textBlock.dataset.id = TEXT_ID;
    textBlock.dataset.color = state.text.color;
    textBlock.setAttribute("aria-label", "贺卡文字");
    textBlock.style.left = `${state.text.x}%`;
    textBlock.style.top = `${state.text.y}%`;
    textBlock.style.fontSize = `${state.text.size}cqw`;
    textBlock.style.textAlign = state.text.align;
    textBlock.style.transform = `translate(-50%, -50%) rotate(${state.text.rotation}deg)`;
    textBlock.style.setProperty("--text-rotation", `${state.text.rotation}deg`);
    textBlock.style.setProperty(
      "--counter-rotation",
      `${-state.text.rotation}deg`,
    );
    if (interactive) {
      textBlock.tabIndex = 0;
      textBlock.setAttribute("role", "button");
      textBlock.setAttribute("aria-pressed", "false");
    } else {
      textBlock.setAttribute("role", "group");
    }
    const textContent = document.createElement("span");
    textContent.className = "card-text-content";
    textContent.textContent = state.text.content.trim();
    textBlock.append(textContent);
    if (interactive) {
      appendItemControls(textBlock, TEXT_ID);
    }
    textLayer.append(textBlock);

    if (interactive) {
      textBlock.addEventListener("pointerdown", (event) =>
        startDragging(event, textBlock, TEXT_ID),
      );
      textBlock.addEventListener("click", () => selectElement(TEXT_ID));
      textBlock.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          selectElement(TEXT_ID);
        }
      });
      bindItemControlEvents(textBlock, TEXT_ID);
    }

    updateCardText(card);

    if (!interactive) {
      card.classList.add("is-animation-ready");
    }

    if (interactive) {
      card.addEventListener("pointerdown", (event) => {
        if (
          !event.target.closest(".placed-item") &&
          !event.target.closest(".card-text-block")
        ) {
          selectElement(null);
        }
      });
    }

    return card;
  }

  function updateCardText(card) {
    if (!card) {
      return;
    }
    const textBlock = card.querySelector(".card-text-block");
    if (!textBlock) {
      return;
    }
    const content = card.querySelector(".card-text-content");
    content.textContent = state.text.content.trim();
    textBlock.dataset.color = state.text.color;
    textBlock.style.left = `${state.text.x}%`;
    textBlock.style.top = `${state.text.y}%`;
    textBlock.style.fontSize = `${state.text.size}cqw`;
    textBlock.style.textAlign = state.text.align;
    textBlock.style.transform = `translate(-50%, -50%) rotate(${state.text.rotation}deg)`;
    textBlock.style.setProperty(
      "--counter-rotation",
      `${-state.text.rotation}deg`,
    );
    textBlock.hidden = !state.text.content.trim();
  }

  function renderEditorCard() {
    editorCardElement = createCard(true);
    elements.editorCardMount.replaceChildren(editorCardElement);
    refreshSelectionUi();
  }

  function renderPreviewCard() {
    previewCardElement = createCard(false);
    elements.previewCardMount.replaceChildren(previewCardElement);
  }

  function createItemControl(kind, targetId) {
    const isText = targetId === TEXT_ID;
    const button = document.createElement("button");
    button.type = "button";
    button.className = `item-control item-control--${kind}`;
    button.dataset.control = kind;
    button.dataset.targetId = targetId;

    if (kind === "delete") {
      button.setAttribute(
        "aria-label",
        isText ? "删除贺卡文字" : "删除这个装饰",
      );
      button.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg>';
    } else if (kind === "rotate") {
      button.setAttribute(
        "aria-label",
        isText ? "拖动旋转文字" : "拖动旋转这个装饰",
      );
      button.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9a8 8 0 1 1-.2 6M4 9V4m0 5h5"/></svg>';
    } else {
      button.setAttribute(
        "aria-label",
        isText ? "拖动缩放文字" : "拖动缩放这个装饰",
      );
      button.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 16 16 8M9 8h7v7"/></svg>';
    }

    return button;
  }

  function appendItemControls(container, targetId) {
    const controls = document.createElement("div");
    controls.className = "item-controls";
    controls.setAttribute("role", "group");
    controls.setAttribute(
      "aria-label",
      targetId === TEXT_ID ? "文字调整" : "装饰调整",
    );
    controls.addEventListener("pointerdown", (event) =>
      event.stopPropagation(),
    );
    controls.append(
      createItemControl("delete", targetId),
      createItemControl("rotate", targetId),
      createItemControl("scale", targetId),
    );
    container.append(controls);
  }

  function bindItemControlEvents(container, targetId) {
    for (const control of container.querySelectorAll(".item-control")) {
      const kind = control.dataset.control;
      control.addEventListener("pointerdown", (event) => {
        event.stopPropagation();
        if (kind === "delete") {
          return;
        }
        startHandleTransform(event, container, targetId, kind);
      });
      control.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (performance.now() < controlClickSuppression) {
          return;
        }
        selectElement(targetId);
        if (kind === "delete") {
          adjustSelected("delete");
        } else if (kind === "rotate") {
          adjustSelected("rotate-right");
        } else {
          adjustSelected("scale-up");
        }
      });
    }
  }

  function applyItemTransform(item, targetId) {
    const target =
      targetId === TEXT_ID
        ? state.text
        : state.elements.find((element) => element.instanceId === targetId);
    if (!target) {
      return;
    }
    if (targetId === TEXT_ID) {
      item.style.fontSize = `${target.size}cqw`;
    } else {
      item.style.width = `${target.size}%`;
    }
    item.style.transform = `translate(-50%, -50%) rotate(${target.rotation}deg)`;
    item.style.setProperty("--counter-rotation", `${-target.rotation}deg`);
  }

  function startHandleTransform(event, item, targetId, kind) {
    if (event.button !== undefined && event.button !== 0) {
      return;
    }
    const target =
      targetId === TEXT_ID
        ? state.text
        : state.elements.find((element) => element.instanceId === targetId);
    if (!target) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    selectElement(targetId);

    const rect = item.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const startAngle = Math.atan2(event.clientY - centerY, event.clientX - centerX);
    const startDistance = Math.max(
      10,
      Math.hypot(event.clientX - centerX, event.clientY - centerY),
    );
    const startRotation = target.rotation;
    const startSize = target.size;
    let previousAngle = startAngle;
    let accumulatedRotation = 0;
    let moved = false;

    const onMove = (moveEvent) => {
      if (moveEvent.pointerId !== event.pointerId) {
        return;
      }
      moveEvent.preventDefault();
      if (kind === "rotate") {
        const currentAngle = Math.atan2(
          moveEvent.clientY - centerY,
          moveEvent.clientX - centerX,
        );
        let step = currentAngle - previousAngle;
        if (step > Math.PI) step -= Math.PI * 2;
        if (step < -Math.PI) step += Math.PI * 2;
        previousAngle = currentAngle;
        accumulatedRotation += step;
        if (Math.abs(accumulatedRotation) > 0.015) {
          moved = true;
        }
        target.rotation = startRotation + (accumulatedRotation * 180) / Math.PI;
      } else {
        const currentDistance = Math.max(
          10,
          Math.hypot(moveEvent.clientX - centerX, moveEvent.clientY - centerY),
        );
        const ratio = currentDistance / startDistance;
        if (Math.abs(ratio - 1) > 0.025) {
          moved = true;
        }
        const minSize = targetId === TEXT_ID ? 4.5 : 6;
        const maxSize = targetId === TEXT_ID ? 11 : 32;
        target.size = clamp(startSize * ratio, minSize, maxSize);
      }
      applyItemTransform(item, targetId);
    };

    const onEnd = (endEvent) => {
      if (endEvent.pointerId !== event.pointerId) {
        return;
      }
      item.removeEventListener("pointermove", onMove);
      item.removeEventListener("pointerup", onEnd);
      item.removeEventListener("pointercancel", onEnd);
      if (item.hasPointerCapture?.(endEvent.pointerId)) {
        item.releasePointerCapture(endEvent.pointerId);
      }
      if (moved) {
        controlClickSuppression = performance.now() + 260;
        scheduleSave();
      }
    };

    item.setPointerCapture?.(event.pointerId);
    item.addEventListener("pointermove", onMove);
    item.addEventListener("pointerup", onEnd);
    item.addEventListener("pointercancel", onEnd);
  }

  function renderThemeGrid() {
    const fragment = document.createDocumentFragment();
    for (const theme of THEMES) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `theme-option${state.theme === theme.id ? " is-selected" : ""}`;
      button.dataset.theme = theme.id;
      button.setAttribute("aria-pressed", String(state.theme === theme.id));
      button.setAttribute("aria-label", `使用${theme.name}背景`);
      button.innerHTML = `
        <span class="theme-thumb">
          <img src="${CARD_BACKGROUND}" alt="" draggable="false" decoding="async" fetchpriority="low" />
          <i class="theme-check" aria-hidden="true">✓</i>
        </span>
        <strong>${theme.name}</strong>
      `;
      button.addEventListener("click", () => {
        state.theme = theme.id;
        for (const card of [editorCardElement, previewCardElement]) {
          if (card) {
            card.dataset.theme = theme.id;
          }
        }
        renderThemeGrid();
        scheduleSave();
      });
      fragment.append(button);
    }
    elements.themeGrid.replaceChildren(fragment);
  }

  function renderDecorGrid() {
    const currentScroll = elements.decorGrid.scrollLeft;
    const usedCounts = new Map();
    for (const item of state.elements) {
      usedCounts.set(item.assetId, (usedCounts.get(item.assetId) || 0) + 1);
    }
    const selectedAssetId = state.elements.find(
      (item) => item.instanceId === selectedId,
    )?.assetId;
    const fragment = document.createDocumentFragment();

    for (const asset of ASSETS) {
      const usedCount = usedCounts.get(asset.id) || 0;
      const isUsed = usedCount > 0;
      const thumbnailSrc = asset.src.replace(/\.webp$/, "-thumb.webp");
      const button = document.createElement("button");
      button.type = "button";
      button.className = [
        "decor-option",
        isUsed ? "is-used" : "",
        selectedAssetId === asset.id ? "is-selected" : "",
      ]
        .filter(Boolean)
        .join(" ");
      button.dataset.assetId = asset.id;
      button.setAttribute(
        "aria-label",
        `添加${asset.name}${isUsed ? `，已有 ${usedCount} 个` : ""}`,
      );
      button.innerHTML = `
        <span class="decor-option__art">
          <img src="${thumbnailSrc}" alt="" draggable="false" loading="lazy" decoding="async" fetchpriority="low" />
        </span>
        <span class="decor-option__name">${asset.name}</span>
        <i class="decor-option__state" aria-hidden="true">${isUsed ? usedCount : ""}</i>
      `;
      button.addEventListener("click", () => {
        toggleAsset(asset);
      });
      fragment.append(button);
    }

    elements.decorGrid.replaceChildren(fragment);
    elements.decorGrid.scrollLeft = currentScroll;
  }

  function toggleAsset(asset) {
    if (state.elements.length >= MAX_DECORATION_INSTANCES) {
      showToast("装饰数量已达上限，请先删除一些再添加");
      return;
    }

    const sameAssetCount = state.elements.filter(
      (item) => item.assetId === asset.id,
    ).length;
    const offsets = [
      [0, 0],
      [5, -4],
      [-5, -4],
      [5, 4],
      [-5, 4],
      [0, -7],
      [0, 7],
    ];
    const [offsetX, offsetY] = offsets[sameAssetCount % offsets.length];
    const instance = {
      instanceId: createDecorationInstanceId(asset.id),
      assetId: asset.id,
      x: clamp(asset.pose.x + offsetX, 0, 100),
      y: clamp(asset.pose.y + offsetY, 0, 100),
      size: asset.pose.size,
      rotation: asset.pose.rotation,
    };
    state.elements.push(instance);
    selectedId = instance.instanceId;
    renderEditorCard();
    renderDecorGrid();
    scheduleSave();
    showToast(`已添加「${asset.name}」，再次点按可继续添加`);
  }

  function selectElement(id) {
    if (
      id &&
      id !== TEXT_ID &&
      !state.elements.some((item) => item.instanceId === id)
    ) {
      id = null;
    }
    if (id === TEXT_ID && !state.text.content.trim()) {
      id = null;
    }
    selectedId = id;
    refreshSelectionUi();
  }

  function refreshSelectionUi() {
    if (!editorCardElement) {
      return;
    }
    const itemElements = editorCardElement.querySelectorAll(
      ".placed-item, .card-text-block",
    );
    for (const item of itemElements) {
      const isSelected = item.dataset.id === selectedId;
      item.classList.toggle("is-selected", isSelected);
      item.setAttribute("aria-pressed", String(isSelected));
      const target =
        item.dataset.id === TEXT_ID
          ? state.text
          : state.elements.find(
              (element) => element.instanceId === item.dataset.id,
            );
      item.classList.toggle(
        "controls-below",
        Boolean(target && target.y < 16),
      );
      item.classList.toggle(
        "controls-align-right",
        Boolean(target && target.x > 64),
      );
      item.classList.toggle(
        "controls-align-left",
        Boolean(target && target.x < 36),
      );
    }
    const selectedAssetId = state.elements.find(
      (item) => item.instanceId === selectedId,
    )?.assetId;
    for (const option of elements.decorGrid.querySelectorAll(".decor-option")) {
      option.classList.toggle(
        "is-selected",
        option.dataset.assetId === selectedAssetId,
      );
    }
  }

  function startDragging(event, item, id) {
    if (event.button !== undefined && event.button !== 0) {
      return;
    }
    if (event.target.closest(".item-control")) {
      return;
    }
    const isText = id === TEXT_ID;
    const itemState = isText
      ? state.text
      : state.elements.find((element) => element.instanceId === id);
    if (!itemState || !editorCardElement) {
      return;
    }

    event.preventDefault();
    selectElement(id);
    const cardRect = editorCardElement.getBoundingClientRect();
    dragState = {
      pointerId: event.pointerId,
      item,
      itemState,
      cardRect,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startX: itemState.x,
      startY: itemState.y,
      isText,
      moved: false,
      frameId: 0,
      onMove: null,
      onEnd: null,
    };

    const paintDragPosition = () => {
      if (!dragState) {
        return;
      }
      dragState.item.style.left = `${dragState.itemState.x}%`;
      dragState.item.style.top = `${dragState.itemState.y}%`;
    };

    const scheduleDragPaint = () => {
      if (!dragState || dragState.frameId) {
        return;
      }
      dragState.frameId = window.requestAnimationFrame(() => {
        if (!dragState) {
          return;
        }
        dragState.frameId = 0;
        paintDragPosition();
      });
    };

    dragState.onMove = (moveEvent) => {
      if (!dragState || moveEvent.pointerId !== dragState.pointerId) {
        return;
      }
      const deltaX =
        ((moveEvent.clientX - dragState.startClientX) / dragState.cardRect.width) *
        100;
      const deltaY =
        ((moveEvent.clientY - dragState.startClientY) / dragState.cardRect.height) *
        100;
      if (Math.abs(deltaX) + Math.abs(deltaY) > 0.4) {
        dragState.moved = true;
      }
      dragState.itemState.x = clamp(dragState.startX + deltaX, 0, 100);
      dragState.itemState.y = clamp(dragState.startY + deltaY, 0, 100);
      scheduleDragPaint();
      dragState.item.classList.toggle(
        "controls-below",
        dragState.itemState.y < 16,
      );
      dragState.item.classList.toggle(
        "controls-align-right",
        dragState.itemState.x > 64,
      );
      dragState.item.classList.toggle(
        "controls-align-left",
        dragState.itemState.x < 36,
      );
    };

    dragState.onEnd = (endEvent) => {
      if (!dragState || endEvent.pointerId !== dragState.pointerId) {
        return;
      }
      if (dragState.frameId) {
        window.cancelAnimationFrame(dragState.frameId);
        dragState.frameId = 0;
      }
      paintDragPosition();
      item.removeEventListener("pointermove", dragState.onMove);
      item.removeEventListener("pointerup", dragState.onEnd);
      item.removeEventListener("pointercancel", dragState.onEnd);
      item.classList.remove("is-dragging");
      if (item.hasPointerCapture?.(endEvent.pointerId)) {
        item.releasePointerCapture(endEvent.pointerId);
      }
      if (dragState.moved) {
        scheduleSave();
      }
      dragState = null;
    };

    item.classList.add("is-dragging");
    item.setPointerCapture?.(event.pointerId);
    item.addEventListener("pointermove", dragState.onMove);
    item.addEventListener("pointerup", dragState.onEnd);
    item.addEventListener("pointercancel", dragState.onEnd);
  }

  function adjustSelected(action) {
    const selectedIsText = selectedId === TEXT_ID;
    const selected = selectedIsText
      ? state.text
      : state.elements.find((item) => item.instanceId === selectedId);
    if (!selected) {
      return;
    }

    if (action === "scale-down") {
      selected.size = selectedIsText
        ? clamp(selected.size - 0.6, 4.5, 11)
        : clamp(selected.size - 2, 6, 32);
    } else if (action === "scale-up") {
      selected.size = selectedIsText
        ? clamp(selected.size + 0.6, 4.5, 11)
        : clamp(selected.size + 2, 6, 32);
    } else if (action === "rotate-left") {
      selected.rotation -= selectedIsText ? 8 : 12;
    } else if (action === "rotate-right") {
      selected.rotation += selectedIsText ? 8 : 12;
    } else if (action === "delete") {
      if (selectedIsText) {
        state.text.content = "";
        syncForm();
      } else {
        state.elements = state.elements.filter(
          (item) => item.instanceId !== selectedId,
        );
      }
      selectedId = null;
    }

    renderEditorCard();
    renderDecorGrid();
    scheduleSave();
  }

  function syncForm() {
    elements.cardTextInput.value = state.text.content;
    elements.cardTextInput.style.fontFamily =
      '"Segoe Script", "Bradley Hand", "Liansheng Lingguangti", cursive';
    elements.cardTextInput.style.fontWeight = "650";
    elements.cardTextInput.style.fontVariationSettings = '"wght" 650';
    updateCounters();
    syncTextStyleControls();
  }

  function updateCounters() {
    elements.cardTextCount.textContent = `${elements.cardTextInput.value.length} / 80`;
  }

  function syncTextStyleControls() {
    for (const button of elements.textAlignButtons) {
      const selected = button.dataset.align === state.text.align;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    }
    for (const button of elements.textColorButtons) {
      const selected = button.dataset.color === state.text.color;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    }
  }

  function setTextAlign(align) {
    if (align !== "center" && align !== "left") {
      return;
    }
    state.text.align = align;
    updateCardText(editorCardElement);
    if (previewCardElement) {
      updateCardText(previewCardElement);
    }
    syncTextStyleControls();
    scheduleSave();
  }

  function setTextColor(color) {
    if (!["berry", "forest", "gold"].includes(color)) {
      return;
    }
    state.text.color = color;
    updateCardText(editorCardElement);
    if (previewCardElement) {
      updateCardText(previewCardElement);
    }
    syncTextStyleControls();
    scheduleSave();
  }

  function handleTextInput() {
    state.text.content = sanitizeText(elements.cardTextInput.value, 80);
    updateCounters();
    updateCardText(editorCardElement);
    if (previewCardElement) {
      updateCardText(previewCardElement);
    }
    if (state.text.content.trim()) {
      selectedId = TEXT_ID;
      refreshSelectionUi();
    } else {
      selectedId = null;
      refreshSelectionUi();
    }
    scheduleSave();
  }

  function setActiveTab(tabName) {
    const tabs = document.querySelectorAll(".editor-tab");
    const panels = document.querySelectorAll(".editor-panel");
    elements.editorDrawer.dataset.activePanel = tabName;
    for (const tab of tabs) {
      const active = tab.dataset.tab === tabName;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    }
    for (const panel of panels) {
      panel.hidden = panel.dataset.panel !== tabName;
    }
    if (tabName !== "decor") {
      selectElement(null);
    }
  }

  function resetCard() {
    const accepted = window.confirm("要清空当前内容并重新制作吗？");
    if (!accepted) {
      return;
    }
    state = cloneDefaultState();
    selectedId = null;
    syncForm();
    renderThemeGrid();
    renderDecorGrid();
    renderEditorCard();
    saveState();
    showToast("已恢复为默认圣诞贺卡");
  }

  function clearDecorations() {
    if (state.elements.length === 0) {
      showToast("当前还没有添加装饰");
      return;
    }
    state.elements = [];
    selectedId = null;
    renderEditorCard();
    renderDecorGrid();
    scheduleSave();
    showToast("已移除全部装饰");
  }

  function resetDecorShowcase() {
    window.clearTimeout(showcaseHideTimer);
    showcaseHideTimer = 0;
    elements.decorShowcase.classList.remove("is-visible");
    elements.decorShowcase.hidden = true;
    elements.decorShowcaseStage.replaceChildren();
    elements.previewScreen.classList.remove("is-showcasing");
  }

  function getUniqueSelectedAssets() {
    const seenAssetIds = new Set();
    const assets = [];
    for (const item of state.elements) {
      const asset = ASSET_BY_ID.get(item.assetId);
      if (!asset || seenAssetIds.has(asset.id)) {
        continue;
      }
      seenAssetIds.add(asset.id);
      assets.push(asset);
    }
    return assets;
  }

  function renderDecorShowcase() {
    const assets = getUniqueSelectedAssets();
    const fragment = document.createDocumentFragment();
    const count = assets.length;
    const step = Math.max(
      190,
      Math.min(950, 7000 / Math.max(count - 1, 1)),
    );
    const duration = Math.max(300, Math.min(1200, Math.round(step * 1.25)));

    const showcaseRotations = [-18, 14, -12, 17, -16];
    assets.forEach((asset, index) => {
      const item = document.createElement("div");
      item.className = "decor-showcase__item";
      item.style.setProperty("--showcase-delay", `${Math.round(index * step)}ms`);
      item.style.setProperty("--showcase-duration", `${duration}ms`);
      item.style.setProperty(
        "--showcase-rotation",
        `${showcaseRotations[index % showcaseRotations.length]}deg`,
      );

      const paper = document.createElement("div");
      paper.className = "decor-showcase__paper";
      const image = document.createElement("img");
      image.src = `./assets/elements/cutouts/${asset.id}.webp`;
      image.alt = asset.name;
      image.draggable = false;
      paper.append(image);
      item.append(paper);
      fragment.append(item);
    });

    elements.decorShowcaseStage.replaceChildren(fragment);
    return {
      count,
      totalDuration: count > 0 ? duration + (count - 1) * step : 0,
    };
  }

  function finishTreePlacement() {
    previewCardElement?.classList.remove("is-tree-entering");
    previewCardElement?.classList.add("is-tree-revealed", "is-celebrating");
    elements.previewCaption.textContent = "长按贺卡，保存或分享";
  }

  function beginTreeReveal() {
    elements.previewScreen.classList.remove("is-showcasing");
    elements.decorShowcase.classList.remove("is-visible");
    window.clearTimeout(showcaseHideTimer);
    showcaseHideTimer = window.setTimeout(() => {
      elements.decorShowcase.hidden = true;
    }, 550);

    previewCardElement?.classList.add("is-tree-entering");
    window.clearTimeout(placementTimer);
    placementTimer = window.setTimeout(() => {
      previewCardElement?.classList.add("is-placing-decorations");
      window.clearTimeout(openEffectsTimer);
      openEffectsTimer = window.setTimeout(
        finishTreePlacement,
        state.elements.length > 0 ? 1100 : 300,
      );
    }, 650);
  }

  function startDecorShowcase() {
    if (!previewCardElement) {
      return;
    }

    const { count, totalDuration } = renderDecorShowcase();
    if (count === 0) {
      beginTreeReveal();
      return;
    }

    elements.previewScreen.classList.add("is-showcasing");
    elements.decorShowcase.hidden = false;
    window.requestAnimationFrame(() => {
      elements.decorShowcase.classList.add("is-visible");
    });
    window.clearTimeout(openEffectsTimer);
    openEffectsTimer = window.setTimeout(
      beginTreeReveal,
      totalDuration + 520,
    );
  }

  function openPreview() {
    lastPreviewFocus = document.activeElement;
    hidePreviewActions();
    resetDecorShowcase();
    renderPreviewCard();
    elements.previewScreen.hidden = false;
    elements.previewScreen.classList.remove("is-open", "is-revealing");
    void elements.previewScreen.offsetWidth;
    elements.previewScreen.classList.add("is-open", "is-revealing");
    elements.previewScreen.setAttribute("role", "dialog");
    elements.previewScreen.setAttribute("aria-modal", "true");
    document.querySelector("#editorApp").inert = true;
    document.body.classList.add("preview-is-open");
    elements.previewCaption.textContent = "";
    createSnow();
    musicBox.play();

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    window.clearTimeout(decorationTimer);
    if (reducedMotion) {
      previewCardElement?.classList.add("is-tree-revealed", "is-celebrating");
      elements.previewScreen.classList.remove("is-revealing");
      elements.previewCaption.textContent = "长按贺卡，保存或分享";
    } else {
      decorationTimer = window.setTimeout(startDecorShowcase, 3000);
    }

    window.clearTimeout(revealTimer);
    revealTimer = window.setTimeout(() => {
      elements.previewScreen.classList.remove("is-revealing");
    }, reducedMotion ? 0 : 3600);
    window.setTimeout(() => elements.closePreviewButton.focus(), 30);
  }

  function closePreview() {
    hidePreviewActions();
    resetDecorShowcase();
    musicBox.stop();
    window.clearTimeout(openEffectsTimer);
    window.clearTimeout(revealTimer);
    window.clearTimeout(decorationTimer);
    window.clearTimeout(placementTimer);
    elements.previewScreen.classList.remove("is-open", "is-revealing");
    elements.previewScreen.hidden = true;
    elements.previewScreen.removeAttribute("aria-modal");
    document.querySelector("#editorApp").inert = false;
    document.body.classList.remove("preview-is-open");
    previewCardElement = null;
    lastPreviewFocus?.focus?.();
  }

  function showPreviewActions() {
    if (
      elements.previewScreen.hidden ||
      elements.previewScreen.classList.contains("is-revealing") ||
      elements.previewScreen.classList.contains("is-showcasing") ||
      previewCardElement?.classList.contains("is-tree-entering")
    ) {
      return;
    }
    elements.previewActionSheet.hidden = false;
    elements.previewActionBackdrop.hidden = false;
    window.requestAnimationFrame(() => {
      elements.previewActionSheet.classList.add("is-visible");
      elements.previewActionBackdrop.classList.add("is-visible");
    });
    navigator.vibrate?.(12);
  }

  function hidePreviewActions() {
    window.clearTimeout(previewPressTimer);
    previewPressTimer = 0;
    previewPressStart = null;
    elements.previewActionSheet.classList.remove("is-visible");
    elements.previewActionBackdrop.classList.remove("is-visible");
    elements.previewActionSheet.hidden = true;
    elements.previewActionBackdrop.hidden = true;
  }

  function cancelPreviewLongPress(event) {
    if (
      event &&
      previewPressStart &&
      event.pointerId !== previewPressStart.pointerId
    ) {
      return;
    }
    window.clearTimeout(previewPressTimer);
    previewPressTimer = 0;
    previewPressStart = null;
  }

  function startPreviewLongPress(event) {
    if (
      elements.previewScreen.hidden ||
      event.isPrimary === false ||
      (event.pointerType === "mouse" && event.button !== 0)
    ) {
      return;
    }
    cancelPreviewLongPress();
    previewPressStart = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
    previewPressTimer = window.setTimeout(showPreviewActions, 520);
  }

  function trackPreviewLongPress(event) {
    if (
      !previewPressStart ||
      event.pointerId !== previewPressStart.pointerId
    ) {
      return;
    }
    if (
      Math.hypot(
        event.clientX - previewPressStart.x,
        event.clientY - previewPressStart.y,
      ) > 9
    ) {
      cancelPreviewLongPress(event);
    }
  }

  function createSnow() {
    if (elements.snowLayer.childElementCount > 0) {
      return;
    }

    const fragment = document.createDocumentFragment();
    const flakeCount =
      window.matchMedia("(max-width: 700px), (pointer: coarse)").matches ? 28 : 36;
    for (let index = 0; index < flakeCount; index += 1) {
      const flake = document.createElement("span");
      flake.className = "snowflake";
      flake.style.setProperty("--x", `${Math.random() * 98}%`);
      flake.style.setProperty("--size", `${Math.random() * 3.2 + 1.6}px`);
      flake.style.setProperty("--duration", `${Math.random() * 8 + 8}s`);
      flake.style.setProperty("--delay", `${Math.random() * -14}s`);
      flake.style.setProperty("--opacity", `${Math.random() * 0.42 + 0.36}`);
      flake.style.setProperty("--drift", `${Math.random() * 80 - 40}px`);
      fragment.append(flake);
    }
    elements.snowLayer.replaceChildren(fragment);
  }

  function updateMusicUi(isPlaying = musicBox.playing) {
    if (!elements.previewMusicButton) {
      return;
    }
    elements.previewMusicButton.classList.toggle("is-playing", isPlaying);
    elements.previewMusicButton.setAttribute("aria-pressed", String(isPlaying));
    elements.previewMusicButton.setAttribute(
      "aria-label",
      isPlaying ? "暂停音乐" : "播放音乐",
    );
  }

  async function togglePreviewMusic() {
    if (elements.previewScreen.hidden) {
      return;
    }
    await musicBox.toggle();
  }

  function buildShareUrl() {
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = "";
    url.searchParams.set("mode", "preview");
    url.searchParams.set("card", encodeConfig(state));
    return url.toString();
  }

  async function copyText(text) {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";
    document.body.append(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    textarea.remove();
    if (!copied) {
      throw new Error("Copy failed");
    }
  }

  async function shareCard() {
    const shareUrl = buildShareUrl();
    const shareData = {
      title: "一份写给你的圣诞心意",
      text: state.text.content.trim() || "Merry Christmas",
      url: shareUrl,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if (error?.name === "AbortError") {
          return;
        }
      }
    }

    try {
      await copyText(shareUrl);
      showToast(
        window.location.protocol === "file:"
          ? "链接已复制；部署上线后对方才能直接打开"
          : "分享链接已复制",
      );
    } catch {
      window.prompt("复制下面的贺卡链接：", shareUrl);
    }
  }

  function loadImage(source) {
    if (imageCache.has(source)) {
      return imageCache.get(source);
    }
    const promise = new Promise((resolve, reject) => {
      const image = new Image();
      image.decoding = "async";
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(`Unable to load ${source}`));
      image.src = source;
    });
    imageCache.set(source, promise);
    return promise;
  }

  function wrapText(context, text, maxWidth) {
    const characters = Array.from(text);
    const lines = [];
    let currentLine = "";
    for (const character of characters) {
      if (character === "\n") {
        lines.push(currentLine);
        currentLine = "";
        continue;
      }
      const candidate = currentLine + character;
      if (currentLine && context.measureText(candidate).width > maxWidth) {
        lines.push(currentLine);
        currentLine = character;
      } else {
        currentLine = candidate;
      }
    }
    if (currentLine) {
      lines.push(currentLine);
    }
    return lines.length > 0 ? lines : [""];
  }

  async function createCardImage() {
    if (window.location.protocol === "file:") {
      throw new Error("file-protocol-export");
    }

    await document.fonts.ready;
    await document.fonts.load(
      '650 40px "Liansheng Lingguangti"',
      state.text.content,
    );

    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 1200;
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Canvas is unavailable");
    }

    const [background, ...assetImages] = await Promise.all([
      loadImage(CARD_BACKGROUND),
      ...state.elements.map((item) =>
        loadImage(ASSET_BY_ID.get(item.assetId).src),
      ),
    ]);

    context.drawImage(background, 0, 0, 900, 1200);

    if (state.theme === "sage") {
      context.save();
      context.globalCompositeOperation = "multiply";
      context.fillStyle = "rgba(53, 105, 80, 0.17)";
      context.fillRect(0, 0, 900, 1200);
      context.restore();
    } else if (state.theme === "berry") {
      context.save();
      context.globalCompositeOperation = "multiply";
      context.fillStyle = "rgba(68, 27, 40, 0.36)";
      context.fillRect(0, 0, 900, 1200);
      context.fillStyle = "rgba(100, 31, 34, 0.14)";
      context.fillRect(0, 0, 900, 1200);
      context.restore();
    }

    state.elements.forEach((item, index) => {
      const image = assetImages[index];
      const asset = ASSET_BY_ID.get(item.assetId);
      if (!image || !asset) {
        return;
      }
      const width = (item.size / 100) * 900;
      const height = width * (image.naturalHeight / image.naturalWidth);
      const centerX = (item.x / 100) * 900;
      const centerY = (item.y / 100) * 1200;
      context.save();
      context.translate(centerX, centerY);
      context.rotate((item.rotation * Math.PI) / 180);
      context.shadowColor = "rgba(24, 44, 35, 0.17)";
      context.shadowBlur = 8;
      context.shadowOffsetY = 5;
      context.drawImage(image, -width / 2, -height / 2, width, height);
      context.restore();
    });

    const cardText = state.text.content.trim();
    if (cardText) {
      const fontSize = (state.text.size / 100) * 900;
      const blockWidth = 900 * 0.72;
      const textColors = {
        berry: "#791f29",
        forest: "#1f5942",
        gold: "#ad711b",
      };
      context.save();
      context.translate(
        (state.text.x / 100) * 900,
        (state.text.y / 100) * 1200,
      );
      context.rotate((state.text.rotation * Math.PI) / 180);
      context.textAlign = state.text.align === "left" ? "left" : "center";
      context.textBaseline = "middle";
      context.fillStyle = textColors[state.text.color] || textColors.berry;
      context.font = `650 ${fontSize}px "Segoe Script", "Bradley Hand", "Lucida Handwriting", "Liansheng Lingguangti", "YouYuan", cursive`;
      context.shadowColor = "rgba(255, 248, 232, 0.68)";
      context.shadowBlur = 8;
      context.shadowOffsetX = 0;
      context.shadowOffsetY = 1;
      context.lineJoin = "round";

      const textLines = wrapText(context, cardText, blockWidth);
      const lineHeight = fontSize * 1.5;
      const firstLineY = -((textLines.length - 1) * lineHeight) / 2;
      const lineX = state.text.align === "left" ? -blockWidth / 2 : 0;
      textLines.forEach((line, index) => {
        context.fillText(line, lineX, firstLineY + index * lineHeight);
      });
      context.restore();
    }

    return canvas.toDataURL("image/png");
  }

  function smoothStep(minimum, maximum, value) {
    const progress = clamp((value - minimum) / (maximum - minimum), 0, 1);
    return progress * progress * (3 - 2 * progress);
  }

  function drawCoverImage(context, image, x, y, width, height) {
    const imageWidth = image.naturalWidth || image.width;
    const imageHeight = image.naturalHeight || image.height;
    const scale = Math.max(width / imageWidth, height / imageHeight);
    const drawWidth = imageWidth * scale;
    const drawHeight = imageHeight * scale;
    context.drawImage(
      image,
      x + (width - drawWidth) / 2,
      y + (height - drawHeight) / 2,
      drawWidth,
      drawHeight,
    );
  }

  function roundedRectPath(context, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + width, y, x + width, y + height, r);
    context.arcTo(x + width, y + height, x, y + height, r);
    context.arcTo(x, y + height, x, y, r);
    context.arcTo(x, y, x + width, y, r);
    context.closePath();
  }

  function drawVideoStar(context, x, y, radius, color, rotation = 0) {
    context.save();
    context.translate(x, y);
    context.rotate(rotation);
    context.fillStyle = color;
    context.beginPath();
    for (let point = 0; point < 16; point += 1) {
      const angle = (Math.PI * point) / 8 - Math.PI / 2;
      const length = point % 2 === 0 ? radius : radius * 0.34;
      const px = Math.cos(angle) * length;
      const py = Math.sin(angle) * length;
      if (point === 0) {
        context.moveTo(px, py);
      } else {
        context.lineTo(px, py);
      }
    }
    context.closePath();
    context.fill();
    context.restore();
  }

  function drawVideoEnvelopeFrame(context, time) {
    const background = context.createLinearGradient(0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);
    background.addColorStop(0, "#5a302d");
    background.addColorStop(0.5, "#381e1d");
    background.addColorStop(1, "#201313");
    context.fillStyle = background;
    context.fillRect(0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);

    context.save();
    context.globalAlpha = 0.3;
    for (let x = -10; x < VIDEO_WIDTH; x += 34) {
      context.fillStyle =
        x % 68 === 0 ? "rgba(255,239,213,0.08)" : "rgba(12,5,5,0.24)";
      context.fillRect(x, 0, 14, VIDEO_HEIGHT);
    }
    context.restore();

    const glow = context.createRadialGradient(360, 420, 12, 360, 420, 420);
    glow.addColorStop(0, "rgba(213,143,87,0.26)");
    glow.addColorStop(1, "rgba(213,143,87,0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);

    const stars = [
      [88, 134, 56, -0.25],
      [650, 188, 74, 0.16],
      [74, 1100, 39, 0.3],
      [650, 1160, 58, -0.18],
    ];
    for (const [x, y, radius, rotation] of stars) {
      drawVideoStar(
        context,
        x,
        y,
        radius,
        "rgba(255, 183, 181, 0.58)",
        rotation,
      );
    }

    const entrance = smoothStep(0.05, 0.62, time);
    const exit = smoothStep(2.1, 2.95, time);
    const opacity = entrance * (1 - exit);
    const rise = smoothStep(0.48, 1.85, time);
    const envelopeY = 700 + (1 - entrance) * 32 - exit * 24;

    context.save();
    context.globalAlpha = opacity;
    context.translate(360, envelopeY);
    const envelopeScale = 0.92 + entrance * 0.08;
    context.scale(envelopeScale, envelopeScale);

    context.fillStyle = "#9f1026";
    context.beginPath();
    context.moveTo(-276, -20);
    context.lineTo(0, -238);
    context.lineTo(276, -20);
    context.closePath();
    context.fill();

    const letterY = -290 - rise * 116;
    roundedRectPath(context, -220, letterY, 440, 352, 5);
    context.fillStyle = "#f6eedb";
    context.shadowColor = "rgba(45, 7, 10, 0.28)";
    context.shadowBlur = 18;
    context.shadowOffsetY = 9;
    context.fill();
    context.shadowColor = "transparent";

    context.strokeStyle = "rgba(39, 103, 70, 0.34)";
    context.lineWidth = 1;
    roundedRectPath(context, -195, letterY + 25, 390, 302, 2);
    context.stroke();
    context.fillStyle = "#27704c";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = '700 14px Georgia, "Times New Roman", serif';
    context.fillText("A LITTLE CHRISTMAS WISH", 0, letterY + 89);
    context.font = 'italic 64px Georgia, "Times New Roman", serif';
    context.fillText("Merry", 0, letterY + 158);
    context.fillText("Christmas", 0, letterY + 216);
    context.fillStyle = "#a32a32";
    context.font = '700 12px Georgia, "Times New Roman", serif';
    context.fillText("FOR YOU", 0, letterY + 275);

    const red = context.createLinearGradient(-276, 0, 276, 340);
    red.addColorStop(0, "#d31e35");
    red.addColorStop(0.62, "#a20d24");
    red.addColorStop(1, "#7d0b1e");
    context.fillStyle = red;
    context.fillRect(-276, -20, 552, 340);
    context.beginPath();
    context.moveTo(-276, -20);
    context.lineTo(0, 165);
    context.lineTo(276, -20);
    context.lineTo(276, 320);
    context.lineTo(-276, 320);
    context.closePath();
    context.fill();
    context.strokeStyle = "rgba(255, 207, 199, 0.2)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(-276, -20);
    context.lineTo(0, 165);
    context.lineTo(276, -20);
    context.moveTo(-276, 320);
    context.lineTo(0, 165);
    context.lineTo(276, 320);
    context.stroke();

    context.fillStyle = "#761020";
    context.beginPath();
    context.arc(0, 176, 22, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#f0d68b";
    context.font = "700 18px Georgia, serif";
    context.fillText("✦", 0, 179);
    context.restore();

    context.fillStyle = `rgba(255, 244, 224, ${0.58 * opacity})`;
    context.font = "700 10px sans-serif";
    context.textAlign = "center";
    context.fillText("OPENING YOUR CARD", 360, 1165);
  }

  function drawVideoPatternBackground(context) {
    drawCoverImage(context, videoPageBackground, 0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);
    const shade = context.createLinearGradient(0, 0, 0, VIDEO_HEIGHT);
    shade.addColorStop(0, "rgba(31,5,5,0.05)");
    shade.addColorStop(1, "rgba(31,5,5,0.24)");
    context.fillStyle = shade;
    context.fillRect(0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);
  }

  function drawVideoShowcaseItem(context, image, index, progress) {
    let alpha = 1;
    let motionRotation = 0;
    let scale = 1;
    let drop = 0;

    if (progress < 0.16) {
      const eased = progress / 0.16;
      alpha = eased;
      drop = (1 - eased) * 30;
      motionRotation = (1 - eased) * -4;
      scale = 0.78 + eased * 0.22;
    } else if (progress > 0.72) {
      const eased = (progress - 0.72) / 0.28;
      alpha = 1 - eased;
      drop = eased * -36;
      motionRotation = eased * 4;
      scale = 1 + eased * 0.04;
    }
    if (alpha <= 0) {
      return;
    }

    const fit = Math.min(
      600 / image.naturalWidth,
      900 / image.naturalHeight,
    );
    const width = image.naturalWidth * fit;
    const height = image.naturalHeight * fit;
    const rotations = [-18, 14, -12, 17, -16];
    const rotation = rotations[index % rotations.length] + motionRotation;

    context.save();
    context.globalAlpha = alpha;
    context.translate(360, VIDEO_HEIGHT / 2 + drop);
    context.rotate((rotation * Math.PI) / 180);
    context.scale(scale, scale);
    context.shadowColor = "rgba(32, 7, 11, 0.32)";
    context.shadowBlur = 22;
    context.shadowOffsetY = 18;
    context.drawImage(image, -width / 2, -height / 2, width, height);
    context.restore();
  }

  function drawVideoCardLayer(
    context,
    ornamentProgress,
    textProgress,
    elapsed,
  ) {
    context.clearRect(0, 0, 900, 1200);
    context.drawImage(videoCardBackground, 0, 0, 900, 1200);

    if (state.theme === "sage") {
      context.save();
      context.globalCompositeOperation = "multiply";
      context.fillStyle = "rgba(53, 105, 80, 0.17)";
      context.fillRect(0, 0, 900, 1200);
      context.restore();
    } else if (state.theme === "berry") {
      context.save();
      context.globalCompositeOperation = "multiply";
      context.fillStyle = "rgba(68, 27, 40, 0.36)";
      context.fillRect(0, 0, 900, 1200);
      context.fillStyle = "rgba(100, 31, 34, 0.14)";
      context.fillRect(0, 0, 900, 1200);
      context.restore();
    }

    const ornamentAlpha = smoothStep(0, 0.22, ornamentProgress);
    const ornamentScale = 0.42 + smoothStep(0, 0.72, ornamentProgress) * 0.66;
    state.elements.forEach((item, index) => {
      const image = videoFinalAssetImages[index];
      if (!image || !ASSET_BY_ID.get(item.assetId)) {
        return;
      }
      const width = (item.size / 100) * 900;
      const height = width * (image.naturalHeight / image.naturalWidth);
      context.save();
      context.globalAlpha = ornamentAlpha;
      context.translate((item.x / 100) * 900, (item.y / 100) * 1200);
      context.rotate((item.rotation * Math.PI) / 180);
      context.translate(0, -(1 - ornamentProgress) * 120);
      context.scale(ornamentScale, ornamentScale);
      context.shadowColor = "rgba(24, 44, 35, 0.17)";
      context.shadowBlur = 8;
      context.shadowOffsetY = 5;
      context.drawImage(image, -width / 2, -height / 2, width, height);
      context.restore();
    });

    if (ornamentProgress > 0.75) {
      context.save();
      context.globalCompositeOperation = "screen";
      GLINTS.forEach((glint, index) => {
        const alpha =
          0.32 +
          Math.sin(elapsed * 2.5 + index * 1.7) * 0.18 +
          (ornamentProgress - 0.75) * 0.7;
        context.fillStyle = `rgba(255, 237, 161, ${clamp(alpha, 0, 0.82)})`;
        context.beginPath();
        context.arc(
          (glint.x / 100) * 900,
          (glint.y / 100) * 1200,
          4.5,
          0,
          Math.PI * 2,
        );
        context.fill();
      });
      context.restore();
    }

    const cardText = state.text.content.trim();
    if (!cardText || textProgress <= 0) {
      return;
    }

    const fontSize = (state.text.size / 100) * 900;
    const blockWidth = 900 * 0.72;
    const textColors = {
      berry: "#791f29",
      forest: "#1f5942",
      gold: "#ad711b",
    };
    context.save();
    context.globalAlpha = smoothStep(0, 0.9, textProgress);
    context.translate(
      (state.text.x / 100) * 900,
      (state.text.y / 100) * 1200 + (1 - textProgress) * 12,
    );
    context.rotate((state.text.rotation * Math.PI) / 180);
    context.textAlign = state.text.align === "left" ? "left" : "center";
    context.textBaseline = "middle";
    context.fillStyle = textColors[state.text.color] || textColors.berry;
    context.font = `650 ${fontSize}px "Segoe Script", "Bradley Hand", "Lucida Handwriting", "Liansheng Lingguangti", "YouYuan", cursive`;
    context.shadowColor = "rgba(255, 248, 232, 0.68)";
    context.shadowBlur = 8;
    context.shadowOffsetY = 1;
    const lines = wrapText(context, cardText, blockWidth);
    const lineHeight = fontSize * 1.5;
    const firstLineY = -((lines.length - 1) * lineHeight) / 2;
    const lineX = state.text.align === "left" ? -blockWidth / 2 : 0;
    lines.forEach((line, index) => {
      context.fillText(line, lineX, firstLineY + index * lineHeight);
    });
    context.restore();
  }

  function createVideoSnowflakes(count) {
    let seed = 20261208;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    return Array.from({ length: count }, () => ({
      x: random(),
      offset: random(),
      speed: 0.025 + random() * 0.035,
      size: 1.4 + random() * 3.8,
      drift: 8 + random() * 28,
      opacity: 0.34 + random() * 0.5,
    }));
  }

  function drawVideoSnow(context, time, opacity) {
    context.save();
    videoSnowflakes.forEach((flake) => {
      const y =
        ((flake.offset + time * flake.speed) % 1.12) * VIDEO_HEIGHT -
        VIDEO_HEIGHT * 0.08;
      const x =
        flake.x * VIDEO_WIDTH +
        Math.sin(time * 0.8 + flake.offset * 9) * flake.drift;
      context.globalAlpha = opacity * flake.opacity;
      context.fillStyle = "#fff7dc";
      context.shadowColor = "rgba(255, 238, 190, 0.55)";
      context.shadowBlur = 5;
      context.beginPath();
      context.arc(x, y, flake.size, 0, Math.PI * 2);
      context.fill();
    });
    context.restore();
  }

  function buildVideoTimeline(assetCount) {
    const showcaseStart = 3;
    const itemStepMs =
      assetCount > 0
        ? Math.max(190, Math.min(950, 7000 / Math.max(assetCount - 1, 1)))
        : 0;
    const itemDurationMs = Math.max(
      300,
      Math.min(1200, Math.round(itemStepMs * 1.25)),
    );
    const itemStep = itemStepMs / 1000;
    const itemDuration = itemDurationMs / 1000;
    const showcaseEnd =
      showcaseStart +
      (assetCount > 0 ? itemDuration + (assetCount - 1) * itemStep : 0);
    const cardStart = showcaseEnd + 0.52;
    const ornamentsStart = cardStart + 0.65;
    const textStart = ornamentsStart + 1.1;
    return {
      showcaseStart,
      itemStep,
      itemDuration,
      showcaseEnd,
      cardStart,
      ornamentsStart,
      textStart,
      duration: textStart + 3,
    };
  }

  function drawVideoFrame(context, time, assets, timeline, cardLayer) {
    context.clearRect(0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);

    if (time < timeline.showcaseStart) {
      drawVideoEnvelopeFrame(context, time);
      const transition = smoothStep(2.25, 3, time);
      if (transition > 0) {
        context.save();
        context.globalAlpha = transition;
        drawVideoPatternBackground(context);
        context.restore();
      }
    } else if (time < timeline.cardStart) {
      drawVideoPatternBackground(context);
      assets.showcase.forEach((image, itemIndex) => {
        const localProgress =
          (time -
            timeline.showcaseStart -
            itemIndex * timeline.itemStep) /
          timeline.itemDuration;
        if (localProgress < 0 || localProgress > 1) {
          return;
        }
        drawVideoShowcaseItem(
          context,
          image,
          itemIndex,
          localProgress,
        );
      });
    } else {
      drawVideoPatternBackground(context);
      const appear = smoothStep(
        timeline.cardStart,
        timeline.cardStart + 0.65,
        time,
      );
      const ornamentProgress = smoothStep(
        timeline.ornamentsStart,
        timeline.ornamentsStart + 0.72,
        time,
      );
      const textProgress = smoothStep(
        timeline.textStart,
        timeline.textStart + 0.82,
        time,
      );
      drawVideoCardLayer(
        cardLayer.context,
        ornamentProgress,
        textProgress,
        time,
      );

      const cardWidth = 660;
      const cardHeight = 880;
      const cardX = (VIDEO_WIDTH - cardWidth) / 2;
      const cardY = (VIDEO_HEIGHT - cardHeight) / 2;
      context.save();
      context.globalAlpha = appear * 0.9;
      context.shadowColor = "rgba(24, 7, 8, 0.34)";
      context.shadowBlur = 34;
      context.shadowOffsetY = 20;
      roundedRectPath(context, cardX, cardY, cardWidth, cardHeight, 34);
      context.fillStyle = "#f8f2e8";
      context.fill();
      context.clip();
      context.shadowColor = "transparent";
      context.drawImage(cardLayer.canvas, cardX, cardY, cardWidth, cardHeight);
      context.restore();
      drawVideoSnow(
        context,
        time - timeline.cardStart,
        smoothStep(timeline.cardStart, timeline.cardStart + 0.5, time),
      );
    }

    const openingFade = 1 - smoothStep(0, 0.65, time);
    if (openingFade > 0) {
      context.fillStyle = `rgba(0,0,0,${openingFade})`;
      context.fillRect(0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);
    }
  }

  function getVideoRecorderFormat(hasAudio = false) {
    if (
      typeof window.MediaRecorder !== "function" ||
      typeof HTMLCanvasElement.prototype.captureStream !== "function"
    ) {
      return null;
    }
    const videoFormats = [
      { mime: "video/mp4;codecs=avc1.42E01E", extension: "mp4" },
      { mime: "video/webm;codecs=vp9", extension: "webm" },
      { mime: "video/webm;codecs=vp8", extension: "webm" },
      { mime: "video/webm", extension: "webm" },
    ];
    const audioFormats = [
      { mime: "video/mp4;codecs=avc1.42E01E,mp4a.40.2", extension: "mp4" },
      { mime: "video/webm;codecs=vp9,opus", extension: "webm" },
      { mime: "video/webm;codecs=vp8,opus", extension: "webm" },
      { mime: "video/webm", extension: "webm" },
    ];
    const formats = hasAudio ? audioFormats : videoFormats;
    return (
      formats.find((format) => MediaRecorder.isTypeSupported(format.mime)) ||
      null
    );
  }

  async function recordAnimatedCardVideo(onProgress) {
    if (window.location.protocol === "file:") {
      throw new Error("file-protocol-export");
    }
    if (
      typeof window.MediaRecorder !== "function" ||
      typeof HTMLCanvasElement.prototype.captureStream !== "function"
    ) {
      throw new Error("video-not-supported");
    }

    const exportAudio = new Audio(BACKGROUND_MUSIC_SRC);
    exportAudio.loop = true;
    exportAudio.preload = "auto";
    exportAudio.volume = 0;
    let exportAudioContext = null;
    let exportAudioDestination = null;
    try {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        exportAudioContext = new AudioContextClass();
        exportAudioDestination =
          exportAudioContext.createMediaStreamDestination();
        const source =
          exportAudioContext.createMediaElementSource(exportAudio);
        source.connect(exportAudioDestination);
        source.connect(exportAudioContext.destination);
        exportAudioContext.resume?.();
      }
    } catch {
      exportAudioContext?.close?.();
      exportAudioContext = null;
      exportAudioDestination = null;
    }
    const audioPlayback = exportAudio
      .play()
      .then(() => true)
      .catch(() => false);
    const stopExportAudio = () => {
      exportAudio.pause();
      try {
        exportAudio.currentTime = 0;
      } catch {
        // Ignore browsers that cannot seek before metadata is ready.
      }
      exportAudioContext?.close?.();
    };

    await document.fonts.ready;
    await document.fonts.load(
      '650 40px "Liansheng Lingguangti"',
      state.text.content,
    );

    const uniqueAssets = getUniqueSelectedAssets();
    const showcaseImagesPromise = Promise.all(
      uniqueAssets.map((asset) =>
        loadImage(`./assets/elements/cutouts/${asset.id}.webp`),
      ),
    );
    const finalAssetImagesPromise = Promise.all(
      state.elements.map((item) =>
        loadImage(ASSET_BY_ID.get(item.assetId)?.src || CARD_BACKGROUND),
      ),
    );
    const [pageBackground, cardBackground, showcase, finalAssets] =
      await Promise.all([
        loadImage(PAGE_BACKGROUND),
        loadImage(CARD_BACKGROUND),
        showcaseImagesPromise,
        finalAssetImagesPromise,
      ]);
    videoPageBackground = pageBackground;
    videoCardBackground = cardBackground;
    videoFinalAssetImages = finalAssets;

    const canvas = document.createElement("canvas");
    canvas.width = VIDEO_WIDTH;
    canvas.height = VIDEO_HEIGHT;
    canvas.className = "video-recording-canvas";
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("video-canvas-unavailable");
    }
    const cardLayerCanvas = document.createElement("canvas");
    cardLayerCanvas.width = 900;
    cardLayerCanvas.height = 1200;
    const cardLayer = {
      canvas: cardLayerCanvas,
      context: cardLayerCanvas.getContext("2d"),
    };
    if (!cardLayer.context) {
      throw new Error("video-canvas-unavailable");
    }

    const timeline = buildVideoTimeline(uniqueAssets.length);
    const assets = { showcase };
    const stream = canvas.captureStream(30);
    let hasAudio = false;
    try {
      const audioStarted = await audioPlayback;
      if (audioStarted) {
        if (exportAudioContext?.state === "suspended") {
          await exportAudioContext.resume();
        }
        try {
          exportAudio.currentTime = 0;
        } catch {
          // Some browsers expose currentTime only after buffering starts.
        }
        exportAudio.volume = 0.46;
      }
      if (
        audioStarted &&
        exportAudioDestination &&
        exportAudioContext?.state !== "closed"
      ) {
        const audioTrack = exportAudioDestination.stream.getAudioTracks()[0];
        if (audioTrack) {
          stream.addTrack(audioTrack);
          hasAudio = true;
        }
      }
    } catch {
      hasAudio = false;
    }

    let format = getVideoRecorderFormat(hasAudio);
    if (!format) {
      stopExportAudio();
      throw new Error("video-not-supported");
    }
    const chunks = [];
    let recorder;
    try {
      recorder = new MediaRecorder(stream, { mimeType: format.mime });
    } catch {
      stream.getAudioTracks().forEach((track) => {
        track.stop();
        stream.removeTrack(track);
      });
      format = getVideoRecorderFormat(false);
      if (!format) {
        stopExportAudio();
        throw new Error("video-not-supported");
      }
      recorder = new MediaRecorder(stream, { mimeType: format.mime });
    }
    document.body.append(canvas);
    drawVideoFrame(context, 0, assets, timeline, cardLayer);

    const stopped = new Promise((resolve, reject) => {
      let frameError = null;
      recorder.addEventListener("dataavailable", (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      });
      recorder.addEventListener("error", () => {
        reject(new Error("video-recording-failed"));
      });
      recorder.addEventListener("stop", () => {
        canvas.remove();
        stream.getTracks().forEach((track) => track.stop());
        if (frameError) {
          reject(frameError);
          return;
        }
        const blob = new Blob(chunks, { type: format.mime });
        if (blob.size === 0) {
          reject(new Error("video-empty"));
          return;
        }
        resolve({
          blob,
          extension: format.extension,
          duration: timeline.duration,
          hasAudio,
        });
      });

      recorder.start(200);
      const startedAt = performance.now();
      const render = (now) => {
        try {
          const elapsed = (now - startedAt) / 1000;
          const videoTime = Math.min(elapsed, timeline.duration);
          drawVideoFrame(context, videoTime, assets, timeline, cardLayer);
          onProgress?.(videoTime / timeline.duration);
          if (elapsed >= timeline.duration) {
            recorder.stop();
          } else {
            window.requestAnimationFrame(render);
          }
        } catch (error) {
          frameError = error;
          recorder.stop();
        }
      };
      window.requestAnimationFrame(render);
    });

    return stopped.finally(stopExportAudio);
  }

  function showVideoProgressDialog() {
    const dialog = document.createElement("dialog");
    dialog.className = "save-dialog video-dialog";
    dialog.innerHTML = `
      <div class="save-dialog__header">
        <div>
          <span>ANIMATED CHRISTMAS CARD</span>
          <strong>正在生成完整动画</strong>
        </div>
      </div>
      <div class="video-progress">
        <div class="video-progress__track">
          <span class="video-progress__bar"></span>
        </div>
        <p class="video-progress__status">正在准备素材…</p>
        <small>视频将包含背景音乐，请保持页面打开。</small>
      </div>
    `;
    document.body.append(dialog);
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    dialog.addEventListener("cancel", (event) => event.preventDefault());
    return {
      dialog,
      update(progress) {
        const percentage = Math.round(progress * 100);
        dialog.querySelector(".video-progress__bar").style.width =
          `${percentage}%`;
        dialog.querySelector(".video-progress__status").textContent =
          `正在录制动画 ${percentage}%`;
      },
    };
  }

  function showVideoPreview(result, dialog) {
    const url = URL.createObjectURL(result.blob);
    const stamp = new Date().toISOString().slice(0, 10).replaceAll("-", "");
    const filename = `christmas-card-animation-${stamp}.${result.extension}`;
    dialog.replaceChildren();

    const header = document.createElement("div");
    header.className = "save-dialog__header";
    header.innerHTML = `
      <div>
        <span>YOUR ANIMATION IS READY</span>
        <strong>圣诞贺卡动画</strong>
      </div>
      <button type="button" aria-label="关闭视频窗口">×</button>
    `;
    const video = document.createElement("video");
    video.className = "video-preview";
    video.dataset.hasAudio = String(result.hasAudio);
    video.src = url;
    video.controls = true;
    video.autoplay = true;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    const actions = document.createElement("div");
    actions.className = "video-dialog__actions";
    const audioNote = document.createElement("p");
    audioNote.className = "video-dialog__note";
    audioNote.textContent = result.hasAudio
      ? "已包含背景音乐"
      : "当前浏览器未能写入音轨";
    const saveLink = document.createElement("a");
    saveLink.className = "video-save-button";
    saveLink.href = url;
    saveLink.download = filename;
    saveLink.textContent = "保存视频";
    actions.append(saveLink);

    if (navigator.canShare) {
      const file = new File([result.blob], filename, { type: result.blob.type });
      if (navigator.canShare({ files: [file] })) {
        const shareButton = document.createElement("button");
        shareButton.type = "button";
        shareButton.className = "video-share-button";
        shareButton.textContent = "分享视频";
        shareButton.addEventListener("click", async () => {
          try {
            await navigator.share({ files: [file], title: "我的圣诞贺卡动画" });
          } catch (error) {
            if (error?.name !== "AbortError") {
              showToast("视频分享失败，请直接保存");
            }
          }
        });
        actions.append(shareButton);
      }
    }

    header.querySelector("button").addEventListener("click", () => dialog.close());
    dialog.append(header, video, audioNote, actions);
    dialog.addEventListener(
      "close",
      () => {
        URL.revokeObjectURL(url);
        dialog.remove();
      },
      { once: true },
    );
  }

  async function saveCardAsVideo() {
    elements.saveVideoButton.disabled = true;
    musicBox.pause();
    const progress = showVideoProgressDialog();
    try {
      const result = await recordAnimatedCardVideo((value) =>
        progress.update(value),
      );
      showVideoPreview(result, progress.dialog);
      showToast("动画视频已生成");
    } catch (error) {
      progress.dialog.close();
      progress.dialog.remove();
      if (error?.message === "file-protocol-export") {
        showToast("请通过网站地址打开后再生成视频");
      } else if (error?.message === "video-not-supported") {
        showToast("当前浏览器不支持视频导出，请使用最新版 Chrome、Edge 或 Safari");
      } else {
        showToast("视频生成失败，请稍后重试");
      }
    } finally {
      elements.saveVideoButton.disabled = false;
    }
  }

  function showSavePreview(dataUrl) {
    const dialog = document.createElement("dialog");
    dialog.className = "save-dialog";
    dialog.innerHTML = `
      <div class="save-dialog__header">
        <div>
          <span>YOUR CARD IS READY</span>
          <strong>长按图片保存到相册</strong>
        </div>
        <button type="button" aria-label="关闭保存窗口">×</button>
      </div>
      <img alt="保存预览" />
    `;
    const image = dialog.querySelector("img");
    image.src = dataUrl;
    const closeButton = dialog.querySelector("button");
    closeButton.addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => dialog.remove());
    document.body.append(dialog);
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  }

  function triggerDownload(dataUrl) {
    const link = document.createElement("a");
    const date = new Date();
    const stamp = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("");
    link.download = `christmas-card-${stamp}.png`;
    link.href = dataUrl;
    document.body.append(link);
    link.click();
    link.remove();
  }

  async function saveCardAsImage() {
    elements.saveCardButton.disabled = true;
    const originalLabel = elements.saveCardButton.textContent;
    elements.saveCardButton.textContent = "正在生成";
    try {
      const dataUrl = await createCardImage();
      const isIos =
        /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      if (isIos) {
        showSavePreview(dataUrl);
      } else {
        triggerDownload(dataUrl);
        showToast("贺卡图片已生成");
      }
    } catch (error) {
      if (error?.message === "file-protocol-export") {
        showToast("请通过本地服务器或网站地址打开后再保存图片");
      } else {
        showToast("图片生成失败，请稍后重试");
      }
    } finally {
      elements.saveCardButton.disabled = false;
      elements.saveCardButton.textContent = originalLabel;
    }
  }

  function bindEvents() {
    const tabs = document.querySelectorAll(".editor-tab");
    for (const tab of tabs) {
      tab.addEventListener("click", () => setActiveTab(tab.dataset.tab));
    }

    elements.openPreviewButton.addEventListener("click", openPreview);
    elements.closePreviewButton.addEventListener("click", closePreview);
    elements.previewMusicButton.addEventListener("click", togglePreviewMusic);
    elements.previewCardStage.addEventListener(
      "pointerdown",
      startPreviewLongPress,
    );
    elements.previewCardStage.addEventListener(
      "pointermove",
      trackPreviewLongPress,
    );
    elements.previewCardStage.addEventListener(
      "pointerup",
      cancelPreviewLongPress,
    );
    elements.previewCardStage.addEventListener(
      "pointercancel",
      cancelPreviewLongPress,
    );
    elements.previewCardStage.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      showPreviewActions();
    });
    elements.previewCardStage.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        showPreviewActions();
      }
    });
    elements.previewActionBackdrop.addEventListener("click", hidePreviewActions);
    elements.saveCardButton.addEventListener("click", () => {
      hidePreviewActions();
      saveCardAsImage();
    });
    elements.saveVideoButton.addEventListener("click", () => {
      hidePreviewActions();
      saveCardAsVideo();
    });
    elements.shareCardButton.addEventListener("click", () => {
      hidePreviewActions();
      shareCard();
    });

    elements.resetButton.addEventListener("click", resetCard);
    elements.clearDecorButton.addEventListener("click", clearDecorations);

    elements.cardTextInput.addEventListener("input", handleTextInput);
    for (const button of elements.textAlignButtons) {
      button.addEventListener("click", () => setTextAlign(button.dataset.align));
    }
    for (const button of elements.textColorButtons) {
      button.addEventListener("click", () => setTextColor(button.dataset.color));
    }
    elements.textForm.addEventListener("submit", (event) => event.preventDefault());

    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        !elements.previewActionSheet.hidden
      ) {
        hidePreviewActions();
        return;
      }
      if (
        event.key === "Escape" &&
        !elements.previewScreen.hidden &&
        !document.querySelector("dialog[open]")
      ) {
        closePreview();
      }
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && musicBox.playing) {
        musicBox.pause();
      }
    });

    window.addEventListener("pagehide", () => musicBox.stop());
  }

  function init() {
    syncForm();
    renderThemeGrid();
    renderDecorGrid();
    renderEditorCard();
    bindEvents();

    if (initial.invalidSharedLink) {
      window.setTimeout(
        () => showToast("分享链接内容不完整，已为你加载默认贺卡"),
        500,
      );
    }

    const params = new URLSearchParams(window.location.search);
    if (initial.fromSharedLink || params.get("mode") === "preview") {
      window.setTimeout(openPreview, 80);
    }
  }

  init();
})();
