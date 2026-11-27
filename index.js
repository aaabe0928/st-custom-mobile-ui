(function () {
    const BANNER_IMAGE = 'https://img.baibai.cv/f/37wzCe/IMG_20261127_203500.jpg';

    const FLIPBOOK_IMAGES = [
        'https://img.baibai.cv/f/XQ2yHd/IMG_20261127_203813.jpg',
        'https://img.baibai.cv/f/B2mYhX/IMG_20261127_203823.jpg',
        'https://img.baibai.cv/f/AnDLuX/IMG_20261127_203846.jpg'
    ];

    // 输入栏提示文案（可自由修改）
    const INPUT_PLACEHOLDER = '搜索或输入你想说的话...';

    // 留在最左侧的原生元素（菜单、魔法棒及其弹窗）
    const LEFT_KEEP_IDS = new Set([
        'options_button',
        'extensionsMenuButton',
        'options',
        'extensionsMenu'
    ]);

    // 留在主容器内不动的原生结构
    const CONTAINER_KEEP_IDS = new Set([
        'leftSendForm',
        'rightSendForm',
        'send_textarea',
        'options',
        'extensionsMenu',
        'send_but_sheld'
    ]);

    const originalPositions = new WeakMap();
    const movedNodesByMes = new WeakMap();
    let bottomMovedNodes = [];
    let bottomEnhanced = false;
    let originalPlaceholder = null;
    let themeCheckTimer = null;

    function isThemeActive() {
        const val = getComputedStyle(document.documentElement)
            .getPropertyValue('--custom-flipbook-theme')
            .trim();
        return val === '1';
    }

    function moveNode(el, targetParent, movedList) {
        if (!el || !targetParent || el === targetParent) return;
        if (!originalPositions.has(el)) {
            originalPositions.set(el, {
                parent: el.parentNode,
                nextSibling: el.nextSibling
            });
        }
        targetParent.appendChild(el);
        if (!movedList.includes(el)) {
            movedList.push(el);
        }
    }

    function restoreNode(el) {
        const pos = originalPositions.get(el);
        if (!pos || !pos.parent) return;
        if (pos.nextSibling && pos.nextSibling.parentNode === pos.parent) {
            pos.parent.insertBefore(el, pos.nextSibling);
        } else {
            pos.parent.appendChild(el);
        }
    }

    function updateInputPlaceholder(active) {
        const textarea = document.getElementById('send_textarea');
        if (!textarea) return;
        if (originalPlaceholder === null) {
            originalPlaceholder = textarea.getAttribute('placeholder') || '';
        }
        textarea.placeholder = active ? INPUT_PLACEHOLDER : originalPlaceholder;
    }

    /* ---------------- 底栏：左（菜单+魔法棒）| 中（搜索框+左侧放大镜）| 右（QR助手等额外扩展） ---------------- */
    function organizeBottomButtons() {
        const container = document.getElementById('nonQRFormItems');
        const leftForm = document.getElementById('leftSendForm');
        const rightForm = document.getElementById('rightSendForm');
        if (!container || !leftForm || !rightForm) return;

        // 1. 确保菜单和魔法棒在最左侧
        const optionsBtn = document.getElementById('options_button');
        const extMenuBtn = document.getElementById('extensionsMenuButton');
        if (optionsBtn && optionsBtn.parentNode !== leftForm) {
            moveNode(optionsBtn, leftForm, bottomMovedNodes);
        }
        if (extMenuBtn && extMenuBtn.parentNode !== leftForm) {
            moveNode(extMenuBtn, leftForm, bottomMovedNodes);
        }

        // 2. 把第三方扩展插进 leftSendForm 的按钮统一移到右侧
        Array.from(leftForm.children).forEach((child) => {
            if (LEFT_KEEP_IDS.has(child.id)) return;
            if (child.classList.contains('list-group') || child.classList.contains('options-content')) return;
            moveNode(child, rightForm, bottomMovedNodes);
        });

        // 3. 把第三方扩展（如 QR 助手）直接插在 nonQRFormItems 里的按钮也统一移到右侧
        Array.from(container.children).forEach((child) => {
            if (CONTAINER_KEEP_IDS.has(child.id)) return;
            if (child.classList.contains('custom-search-box')) return;
            if (child.classList.contains('list-group') || child.classList.contains('options-content')) return;
            moveNode(child, rightForm, bottomMovedNodes);
        });
    }

    function enhanceBottomBar() {
        const container = document.getElementById('nonQRFormItems');
        const textarea = document.getElementById('send_textarea');
        const sendBut = document.getElementById('send_but');
        const leftForm = document.getElementById('leftSendForm');
        const rightForm = document.getElementById('rightSendForm');
        if (!container || !textarea || !sendBut) return;

        if (!bottomEnhanced) {
            bottomEnhanced = true;
            bottomMovedNodes = [];

            const searchBox = document.createElement('div');
            searchBox.className = 'custom-search-box';

            const mesStop = document.getElementById('mes_stop');

            // 搜索框内部：放大镜（发送键）与停止键在最左侧，紧跟输入框
            moveNode(sendBut, searchBox, bottomMovedNodes);
            if (mesStop) moveNode(mesStop, searchBox, bottomMovedNodes);
            moveNode(textarea, searchBox, bottomMovedNodes);

            if (leftForm && leftForm.parentNode === container) {
                leftForm.insertAdjacentElement('afterend', searchBox);
            } else if (rightForm && rightForm.parentNode === container) {
                container.insertBefore(searchBox, rightForm);
            } else {
                container.appendChild(searchBox);
            }
        }

        organizeBottomButtons();
    }

    function restoreBottomBar() {
        if (!bottomEnhanced) return;
        for (let i = bottomMovedNodes.length - 1; i >= 0; i--) {
            restoreNode(bottomMovedNodes[i]);
        }
        bottomMovedNodes = [];
        document.querySelectorAll('.custom-search-box').forEach((el) => el.remove());
        bottomEnhanced = false;
    }

    /* ---------------- 消息头部：左侧翻页手册 + 右侧原比例底图 ---------------- */
    function enhanceMessage(mes) {
        if (!mes || mes.dataset.customUiApplied === '1') return;
        const mesBlock = mes.querySelector('.mes_block');
        if (!mesBlock) return;

        mes.dataset.customUiApplied = '1';
        const movedList = [];

        const headerWrap = document.createElement('div');
        headerWrap.className = 'custom-mes-header';

        const flipbook = document.createElement('div');
        flipbook.className = 'custom-flipbook';
        flipbook.dataset.page = '0';

        const pageImgs = FLIPBOOK_IMAGES.map((src, idx) => {
            const img = document.createElement('img');
            img.className = 'custom-flipbook-img' + (idx === 0 ? '' : ' is-hidden');
            img.src = src;
            img.alt = '';
            flipbook.appendChild(img);
            return img;
        });

        flipbook.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (flipbook.classList.contains('is-flipping')) return;

            const currIdx = parseInt(flipbook.dataset.page || '0', 10);
            const nextIdx = (currIdx + 1) % pageImgs.length;

            flipbook.classList.add('is-flipping');

            setTimeout(() => {
                pageImgs[currIdx].classList.add('is-hidden');
                pageImgs[nextIdx].classList.remove('is-hidden');
                flipbook.dataset.page = String(nextIdx);
            }, 130);

            setTimeout(() => {
                flipbook.classList.remove('is-flipping');
            }, 280);
        });

        const banner = document.createElement('div');
        banner.className = 'custom-header-banner';

        const bannerImg = document.createElement('img');
        bannerImg.className = 'custom-banner-img';
        bannerImg.src = BANNER_IMAGE;
        bannerImg.alt = '';
        banner.appendChild(bannerImg);

        const infoBox = document.createElement('div');
        infoBox.className = 'custom-header-info';

        const metaRow = document.createElement('div');
        metaRow.className = 'custom-meta-row';

        moveNode(mes.querySelector('.name_text'), infoBox, movedList);
        moveNode(mes.querySelector('.timestamp'), infoBox, movedList);
        moveNode(mes.querySelector('.mes_timer'), metaRow, movedList);
        moveNode(mes.querySelector('.tokenCounterDisplay'), metaRow, movedList);
        moveNode(mes.querySelector('.mesIDDisplay'), metaRow, movedList);

        infoBox.appendChild(metaRow);
        banner.appendChild(infoBox);

        headerWrap.appendChild(flipbook);
        headerWrap.appendChild(banner);

        mesBlock.insertBefore(headerWrap, mesBlock.firstChild);
        movedNodesByMes.set(mes, movedList);
    }

    function restoreMessage(mes) {
        if (!mes || mes.dataset.customUiApplied !== '1') return;

        const movedList = movedNodesByMes.get(mes) || [];
        for (let i = movedList.length - 1; i >= 0; i--) {
            restoreNode(movedList[i]);
        }
        movedNodesByMes.delete(mes);

        const headerWrap = mes.querySelector('.custom-mes-header');
        if (headerWrap) headerWrap.remove();

        delete mes.dataset.customUiApplied;
    }

    function syncThemeState() {
        const active = isThemeActive();
        updateInputPlaceholder(active);
        const messages = document.querySelectorAll('#chat .mes');
        if (active) {
            enhanceBottomBar();
            messages.forEach(enhanceMessage);
        } else {
            restoreBottomBar();
            messages.forEach(restoreMessage);
        }
    }

    function scheduleSync() {
        clearTimeout(themeCheckTimer);
        themeCheckTimer = setTimeout(syncThemeState, 120);
    }

    function initObserver() {
        const chatEl = document.getElementById('chat');
        if (!chatEl) {
            setTimeout(initObserver, 500);
            return;
        }

        syncThemeState();
        // 延迟兜底两次，捕获晚加载的第三方扩展按钮（如 QR 助手）
        setTimeout(() => { if (isThemeActive()) enhanceBottomBar(); }, 1500);
        setTimeout(() => { if (isThemeActive()) enhanceBottomBar(); }, 3500);

        const chatObserver = new MutationObserver((mutations) => {
            if (!isThemeActive()) return;
            enhanceBottomBar();
            updateInputPlaceholder(true);
            for (const m of mutations) {
                m.addedNodes.forEach((node) => {
                    if (node.nodeType === 1) {
                        if (node.classList?.contains('mes')) {
                            enhanceMessage(node);
                        } else {
                            node.querySelectorAll?.('.mes').forEach(enhanceMessage);
                        }
                    }
                });
            }
        });
        chatObserver.observe(chatEl, { childList: true, subtree: true });

        // 同时监听左侧栏和输入主行，新出现的扩展按钮立刻归到右侧
        const bottomObserver = new MutationObserver(() => {
            if (isThemeActive()) organizeBottomButtons();
        });
        const leftForm = document.getElementById('leftSendForm');
        const nonQR = document.getElementById('nonQRFormItems');
        if (leftForm) bottomObserver.observe(leftForm, { childList: true });
        if (nonQR) bottomObserver.observe(nonQR, { childList: true });

        const headObserver = new MutationObserver(scheduleSync);
        headObserver.observe(document.head, {
            childList: true,
            subtree: true,
            characterData: true
        });

        document.addEventListener('change', (e) => {
            if (e.target && (e.target.id === 'themes' || e.target.id === 'customCSS')) {
                scheduleSync();
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initObserver);
    } else {
        initObserver();
    }
})();