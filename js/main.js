

(() => {
    'use strict';

    const CONFIG = {
        theme: {
            defaultHref: 'theme0.css',
            allowed: ['theme0.css', 'theme1.css', 'theme2.css'],
            storageKey: 'theme',
            linkId: 'theme-css',
            buttonSelector: '.site-header__theme-btn',
            activeClass: 'site-header__theme-btn--active'
        },
        typewriter: {
            titles: [
                'ARKFUTURE',
                'ARK LAB',
                'ARKFUTURE STUDIO',
                'Technology knows no bounds, dare to innovate',
                'Reflect on history to gain insight into the future',
                '技术无止，勇于创新',
                '以史为镜，洞察未来'
            ],
            typeSpeed: 100,
            deleteSpeed: 55,
            pauseFull: 1600,
            pauseEmpty: 350,
            blinkInterval: 500,
            maxUnits: 26
        }
    };

    const storage = {
        get(key) {
            try { return localStorage.getItem(key); } catch (_) { return null; }
        },
        set(key, value) {
            try { localStorage.setItem(key, value); } catch (_) {}
        }
    };

    const ThemeLoader = (() => {
        const cfg = CONFIG.theme;
        let buttons = [];

        function currentHref() {
            const link = document.getElementById(cfg.linkId);
            return link ? link.getAttribute('href') : null;
        }

        function updateActiveBtn(href) {
            buttons.forEach(btn => {
                btn.classList.toggle(cfg.activeClass, btn.dataset.theme === href);
            });
        }

        function load(href) {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.as = 'style';
            link.href = href;
            link.dataset.themeLoading = cfg.linkId;

            link.onload = function () {
                this.rel = 'stylesheet';
                this.id = cfg.linkId;
                delete this.dataset.themeLoading;
                document.querySelectorAll('#' + cfg.linkId).forEach(el => {
                    if (el !== this) el.remove();
                });
                updateActiveBtn(href);
            };

            link.onerror = function () {
                console.warn('[ThemeLoader] failed:', href);
                this.remove();
                updateActiveBtn(currentHref());
            };

            document.head.appendChild(link);
        }

        function init() {
            buttons = Array.from(document.querySelectorAll(cfg.buttonSelector));
            const saved = storage.get(cfg.storageKey);
            const initial = cfg.allowed.includes(saved) ? saved : cfg.defaultHref;
            load(initial);

            buttons.forEach(btn => {
                btn.addEventListener('click', () => {
                    const href = btn.dataset.theme;
                    if (!cfg.allowed.includes(href)) return;
                    storage.set(cfg.storageKey, href);
                    load(href);
                });
            });
        }

        return { load, init };
    })();

    const TitleTypewriter = (() => {
        const cfg = CONFIG.typewriter;
        const titles = cfg.titles.map(t => Array.from(t));
        let queue = [];
        let idx = -1;
        let pos = 0;
        let deleting = false;
        let cursor = true;
        let blinking = false;
        let cursorTimer = null;
        let timer = null;

        function charUnits(ch) {
            return /[\u1100-\u115F\u2E80-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE10-\uFE19\uFE30-\uFE6F\uFF00-\uFF60\uFFE0-\uFFE6]/.test(ch) ? 2 : 1;
        }

        function visibleTail(chars) {
            let units = 0;
            let start = chars.length;
            while (start > 0) {
                const width = charUnits(chars[start - 1]);
                if (units + width > cfg.maxUnits) break;
                units += width;
                start--;
            }
            return chars.slice(start).join('');
        }

        function refill() {
            queue = cfg.titles.map((_, i) => i);
            for (let i = queue.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                const tmp = queue[i];
                queue[i] = queue[j];
                queue[j] = tmp;
            }
            if (queue.length > 1 && queue[queue.length - 1] === idx) {
                const tmp = queue[0];
                queue[0] = queue[queue.length - 1];
                queue[queue.length - 1] = tmp;
            }
        }

        function nextIndex() {
            if (queue.length === 0) refill();
            return queue.pop();
        }

        idx = nextIndex();

        function render() {
            const text = titles[idx].slice(0, pos);
            document.title = visibleTail(text) + (cursor ? '█' : ' ');
        }

        function setCursorSolid() {
            clearInterval(cursorTimer);
            blinking = false;
            cursor = true;
        }

        function setCursorBlink() {
            if (blinking) return;
            blinking = true;
            cursorTimer = setInterval(() => {
                cursor = !cursor;
                render();
            }, cfg.blinkInterval);
        }

        function schedule(delay, fn) {
            clearTimeout(timer);
            timer = setTimeout(fn || step, delay);
        }

        function step() {
            const cur = titles[idx];
            if (!deleting) {
                if (pos < cur.length) {
                    setCursorSolid();
                    pos++;
                    render();
                    schedule(cfg.typeSpeed);
                } else {
                    setCursorBlink();
                    schedule(cfg.pauseFull, () => {
                        deleting = true;
                        step();
                    });
                }
            } else {
                if (pos > 0) {
                    setCursorSolid();
                    pos--;
                    render();
                    schedule(cfg.deleteSpeed);
                } else {
                    setCursorBlink();
                    idx = nextIndex();
                    deleting = false;
                    schedule(cfg.pauseEmpty);
                }
            }
        }

        return { start: step };
    })();

    const ConsoleCounter = (() => {
        let counter = 0;
        return {
            increment() {
                const now = new Date();
                console.log(`计: ${counter}; 时: ${now.toString()}; UTC: ${now.toUTCString()}; 戳: ${now.getTime()};`);
                counter++;
            }
        };
    })();

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            ThemeLoader.init();
            TitleTypewriter.start();
        });
    } else {
        ThemeLoader.init();
        TitleTypewriter.start();
    }

    window.loadCSS = ThemeLoader.load;
    window.incrementCounter = ConsoleCounter.increment;
    window.TYPEWRITER = TitleTypewriter;
})();
