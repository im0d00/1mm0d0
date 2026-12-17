// Main JavaScript for Aimad Security Website

function initApp() {
    initHeaderScroll();
    initThemeToggle();
    initMobileNav();
    initSearchModal();
    initScrollTop();
    initScrollReveal();
    initCodeBlocks();
    initDetailModalSystem();
    initContactForms();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

// Security Helpers
function escapeHtml(str) {
    return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function safeUrl(url, fallback = '#') {
    if (!url || typeof url !== 'string') return fallback;
    const trimmed = url.trim();
    if (!trimmed) return fallback;
    if (
        trimmed.startsWith('/') ||
        trimmed.startsWith('#') ||
        /^https?:\/\//i.test(trimmed) ||
        /^mailto:/i.test(trimmed)
    ) {
        return trimmed;
    }
    return fallback;
}

window.escapeHtml = escapeHtml;
window.safeUrl = safeUrl;

// 1. Header Scroll Effect (Smooth Cyber Scrolled State + Auto Hide/Show)
function initHeaderScroll() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;

    let ticking = false;
    let lastScrollY = window.scrollY;

    const updateHeader = () => {
        const currentScrollY = window.scrollY;
        const searchModal = document.getElementById('searchModal');
        const mobNav = document.getElementById('mobNav');
        const isOverlayOpen = (searchModal && searchModal.style.display === 'flex') ||
                              (mobNav && mobNav.classList.contains('open'));

        if (currentScrollY > 20) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        if (!isOverlayOpen && currentScrollY > 100) {
            if (currentScrollY > lastScrollY + 6) {
                navbar.classList.add('nav-hidden');
            } else if (currentScrollY < lastScrollY - 6) {
                navbar.classList.remove('nav-hidden');
            }
        } else {
            navbar.classList.remove('nav-hidden');
        }

        lastScrollY = currentScrollY <= 0 ? 0 : currentScrollY;
        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(updateHeader);
            ticking = true;
        }
    }, { passive: true });

    updateHeader();
}

// 2. Dark / Light Theme Toggle
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';

    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('aimad-theme', newTheme);

    updateThemeIcon(newTheme);
}
window.toggleTheme = toggleTheme;

function updateThemeIcon(theme) {
    const icon = document.getElementById('theme-toggle-icon');
    if (icon) {
        if (theme === 'light') {
            icon.className = 'fa-regular fa-sun';
        } else {
            icon.className = 'fa-regular fa-moon';
        }
    }
}

function initThemeToggle() {
    const savedTheme = localStorage.getItem('aimad-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

// 3. Mobile Navigation Drawer
function toggleMobileNav(e) {
    if (e && typeof e.stopPropagation === 'function') {
        e.stopPropagation();
    }
    const mobNav = document.getElementById('mobNav');
    if (mobNav && mobNav.classList.contains('open')) {
        closeMobileNav();
    } else {
        openMobileNav();
    }
}

function openMobileNav() {
    const mobNav = document.getElementById('mobNav');
    const mobOverlay = document.getElementById('mobOverlay');
    const ham = document.getElementById('ham');
    if (mobNav) mobNav.classList.add('open');
    if (mobOverlay) mobOverlay.classList.add('visible');
    if (ham) {
        ham.setAttribute('aria-expanded', 'true');
        ham.classList.add('is-active');
    }
    document.body.classList.add('menu-open');
}

function closeMobileNav() {
    const mobNav = document.getElementById('mobNav');
    const mobOverlay = document.getElementById('mobOverlay');
    const ham = document.getElementById('ham');
    if (mobNav) mobNav.classList.remove('open');
    if (mobOverlay) mobOverlay.classList.remove('visible');
    if (ham) {
        ham.setAttribute('aria-expanded', 'false');
        ham.classList.remove('is-active');
    }
    document.body.classList.remove('menu-open');
}

window.toggleMobileNav = toggleMobileNav;
window.openMobileNav = openMobileNav;
window.closeMobileNav = closeMobileNav;

function initMobileNav() {
    const ham = document.getElementById('ham');
    const mobOverlay = document.getElementById('mobOverlay');
    const mobCloseBtn = document.getElementById('mobCloseBtn');
    const mobSearchBtn = document.getElementById('mobSearchLink') || document.getElementById('mobSearchBtn');

    if (ham) {
        ham.onclick = function(e) {
            e.preventDefault();
            toggleMobileNav(e);
        };
    }

    if (mobOverlay) {
        mobOverlay.onclick = function(e) {
            e.preventDefault();
            closeMobileNav();
        };
    }

    if (mobCloseBtn) {
        mobCloseBtn.onclick = function(e) {
            e.preventDefault();
            closeMobileNav();
        };
    }

    if (mobSearchBtn) {
        mobSearchBtn.onclick = function(e) {
            e.preventDefault();
            closeMobileNav();
            openSearchModal();
        };
    }

    const mobileLinks = document.querySelectorAll('.mobile-links a, .mobile-actions a');
    mobileLinks.forEach(link => {
        link.onclick = function() {
            closeMobileNav();
        };
    });

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeMobileNav();
        }
    });
}

// 4. Global Search Engine (Modal, Multi-Word, Keyboard Navigation & Real-time Filter)
let searchRecords = null;
let currentSearchResults = [];
let searchSelectedIndex = -1;

function initSearchModal() {
    window.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            openSearchModal();
        } else if (e.key === 'Escape') {
            closeSearchModal();
        }
    });

    const searchInput = document.getElementById('searchInput');
    const searchClearBtn = document.getElementById('searchClearBtn');

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            performSearch(e.target.value);
        });

        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                moveSearchSelection(1);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                moveSearchSelection(-1);
            } else if (e.key === 'Enter') {
                e.preventDefault();
                openSelectedSearchResult();
            } else if (e.key === 'Escape') {
                e.preventDefault();
                closeSearchModal();
            }
        });
    }

    if (searchClearBtn) {
        searchClearBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (searchInput) {
                searchInput.value = '';
                searchInput.focus();
                performSearch('');
            }
        });
    }

    const searchCloseBtn = document.getElementById('searchCloseBtn');
    if (searchCloseBtn) {
        searchCloseBtn.addEventListener('click', closeSearchModal);
    }

    const searchModal = document.getElementById('searchModal');
    if (searchModal) {
        searchModal.addEventListener('click', (e) => {
            if (e.target === searchModal) {
                closeSearchModal();
            }
        });
    }
}

function openSearchModal() {
    const searchModal = document.getElementById('searchModal');
    if (searchModal) {
        searchModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';

        const navbar = document.getElementById('navbar');
        if (navbar) navbar.classList.remove('nav-hidden');

        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            setTimeout(() => {
                searchInput.focus();
                searchInput.select();
            }, 50);
            if (searchInput.value.trim().length > 0) {
                performSearch(searchInput.value);
            }
        }
    }

    if (!searchRecords) {
        fetch('/search.json')
            .then(res => res.text())
            .then(text => {
                let data = [];
                try {
                    data = JSON.parse(text);
                } catch (e) {
                    const cleaned = text.replace(/,\s*([\]}])/g, '$1');
                    data = JSON.parse(cleaned);
                }
                const seen = new Set();
                searchRecords = (Array.isArray(data) ? data : []).filter(item => {
                    if (!item || !item.title) return false;
                    const normUrl = (item.url || '').toLowerCase().replace(/\/+$/, '');
                    const key = `${normUrl}::${item.title.trim().toLowerCase()}`;
                    if (seen.has(key)) return false;
                    seen.add(key);
                    return true;
                });
                const searchInput = document.getElementById('searchInput');
                if (searchInput && searchInput.value.trim().length > 0) {
                    performSearch(searchInput.value);
                }
            })
            .catch(err => {
                console.error('Failed to load search database:', err);
                const resultsContainer = document.getElementById('searchResults');
                if (resultsContainer) {
                    resultsContainer.innerHTML = '<div style="text-align:center; color:#FF5555; padding:1.5rem; font-size:0.88rem;"><i class="fa-solid fa-triangle-exclamation"></i> Error loading search records. Please try again.</div>';
                }
            });
    }
}

function closeSearchModal() {
    const searchModal = document.getElementById('searchModal');
    if (searchModal) {
        searchModal.style.display = 'none';
        document.body.style.overflow = '';
        searchSelectedIndex = -1;
    }
}

window.openSearchModal = openSearchModal;
window.closeSearchModal = closeSearchModal;

function moveSearchSelection(delta) {
    if (!currentSearchResults || currentSearchResults.length === 0) return;
    const max = currentSearchResults.length;
    searchSelectedIndex = (searchSelectedIndex + delta + max) % max;
    updateSelectionHighlight();
}

function updateSelectionHighlight() {
    const items = document.querySelectorAll('#searchResults .search-result-item');
    items.forEach((item, idx) => {
        if (idx === searchSelectedIndex) {
            item.classList.add('selected');
            item.setAttribute('aria-selected', 'true');
            item.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        } else {
            item.classList.remove('selected');
            item.removeAttribute('aria-selected');
        }
    });
}

function openSelectedSearchResult() {
    if (!currentSearchResults || currentSearchResults.length === 0) return;
    const targetItem = (searchSelectedIndex >= 0 && searchSelectedIndex < currentSearchResults.length)
        ? currentSearchResults[searchSelectedIndex]
        : currentSearchResults[0];
    if (targetItem && targetItem.url) {
        const dest = safeUrl(targetItem.url, '');
        if (dest) {
            closeSearchModal();
            window.location.href = dest;
        }
    }
}

function performSearch(query) {
    const resultsContainer = document.getElementById('searchResults');
    const searchClearBtn = document.getElementById('searchClearBtn');
    const searchStats = document.getElementById('searchStats');
    if (!resultsContainer) return;

    searchSelectedIndex = -1;
    const rawTrimmed = query.trim();
    const trimmed = rawTrimmed.toLowerCase();

    if (searchClearBtn) {
        searchClearBtn.style.display = rawTrimmed.length > 0 ? 'inline-flex' : 'none';
    }

    if (!trimmed) {
        currentSearchResults = [];
        if (searchStats) searchStats.innerText = 'Type keywords to search across all published records';
        resultsContainer.innerHTML = `
            <div style="text-align:center; color:var(--muted); padding:2rem 1rem; font-size:0.9rem;">
                <i class="fa-solid fa-terminal" style="font-size:1.8rem; color:rgba(0,217,255,0.4); margin-bottom:0.75rem; display:block;"></i>
                Type a query to search across all published articles, labs, projects, research papers, and pages...
            </div>
        `;
        return;
    }

    if (!searchRecords) {
        resultsContainer.innerHTML = '<div style="text-align:center; color:#00D9FF; padding:1.5rem; font-size:0.9rem;"><i class="fa-solid fa-spinner fa-spin"></i> Loading search database...</div>';
        return;
    }

    const words = trimmed.split(/\s+/).filter(Boolean);

    const scoredMatches = [];
    for (const item of searchRecords) {
        const title = (item.title || '').toLowerCase();
        const desc = (item.description || item.subtitle || '').toLowerCase();
        const bodyContent = (item.content || '').toLowerCase();
        const cat = (item.category || '').toLowerCase();
        const catsAll = Array.isArray(item.categories) ? item.categories.map(c => String(c).toLowerCase()).join(' ') : '';
        const format = (item.format || '').toLowerCase();
        const type = (item.type || '').toLowerCase();
        const tags = Array.isArray(item.tags) ? item.tags.map(t => String(t).toLowerCase()).join(' ') : '';
        const combined = `${title} ${desc} ${cat} ${catsAll} ${format} ${type} ${tags} ${bodyContent}`;

        const allWordsMatch = words.every(w => combined.includes(w));
        if (allWordsMatch) {
            let score = 0;
            if (title === trimmed) score += 200;
            else if (title.startsWith(trimmed)) score += 120;
            else if (title.includes(trimmed)) score += 80;

            words.forEach(w => {
                if (title.includes(w)) score += 30;
                if (cat.includes(w) || catsAll.includes(w)) score += 20;
                if (tags.includes(w)) score += 15;
                if (desc.includes(w)) score += 10;
                if (bodyContent.includes(w)) score += 5;
            });

            if (item.type === 'Page' || item.type === 'Blog' || item.type === 'Project' || item.type === 'Lab' || item.type === 'Research') {
                score += 15;
            }

            scoredMatches.push({ item, score });
        }
    }

    scoredMatches.sort((a, b) => b.score - a.score);

    const seenUrls = new Set();
    const uniqueMatches = [];
    for (const match of scoredMatches) {
        const normUrl = (match.item.url || '').toLowerCase().replace(/\/+$/, '');
        if (!seenUrls.has(normUrl)) {
            seenUrls.add(normUrl);
            uniqueMatches.push(match.item);
        }
    }

    currentSearchResults = uniqueMatches;

    if (uniqueMatches.length === 0) {
        if (searchStats) searchStats.innerText = '0 records found';
        resultsContainer.innerHTML = `
            <div style="text-align:center; color:var(--muted); padding:2rem 1rem;">
                <i class="fa-solid fa-triangle-exclamation" style="font-size:1.8rem; color:#00D9FF; margin-bottom:0.75rem; display:block;"></i>
                <div style="font-weight:600; color:var(--white); font-size:1rem; margin-bottom:0.4rem;">No matching security records found</div>
                <div style="font-size:0.85rem; color:var(--silver); max-width:440px; margin:0 auto; line-height:1.4;">
                    No results for "<strong>${escapeHtml(rawTrimmed)}</strong>". Try searching for topics like <em>DFIR</em>, <em>Malware</em>, <em>Nmap</em>, <em>Wireshark</em>, <em>Linux</em>, or <em>Cybersecurity</em>.
                </div>
            </div>
        `;
        return;
    }

    if (searchStats) {
        searchStats.innerText = `${uniqueMatches.length} record${uniqueMatches.length === 1 ? '' : 's'} found`;
    }

    resultsContainer.innerHTML = uniqueMatches.slice(0, 18).map((item, idx) => {
        const safeItemUrl = escapeHtml(safeUrl(item.url, '/'));
        return `
        <a href="${safeItemUrl}" class="search-result-item" data-index="${idx}" onclick="closeSearchModal()" role="option" aria-label="${escapeHtml(item.title || '')}">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
                <span style="font-family:'Space Grotesk',sans-serif; font-size:0.95rem; font-weight:600; color:var(--white); display:flex; align-items:center; gap:0.45rem;">
                    ${getTypeIcon(item.type)}
                    <span>${escapeHtml(item.title || '')}</span>
                </span>
                <span style="font-family:'JetBrains Mono',monospace; font-size:0.68rem; color:#00D9FF; background:rgba(0,212,255,0.08); padding:2px 8px; border-radius:4px; border:1px solid rgba(0,212,255,0.2); white-space:nowrap;">${escapeHtml(item.type || 'Record')}</span>
            </div>
            ${item.description ? `<p style="font-size:0.82rem; color:var(--silver); margin:0; line-height:1.4; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">${escapeHtml(item.description)}</p>` : ''}
            <div style="display:flex; justify-content:space-between; align-items:center; font-family:'JetBrains Mono',monospace; font-size:0.72rem; color:var(--muted); margin-top:2px;">
                <span><i class="fa-solid fa-folder-open fa-xs"></i> ${escapeHtml(item.category || 'General')}</span>
                <span style="color:rgba(0,217,255,0.65);"><i class="fa-solid fa-arrow-right fa-xs"></i> ${escapeHtml(item.url || '')}</span>
            </div>
        </a>`;
    }).join('');
}

function getTypeIcon(type) {
    switch (type) {
        case 'Blog':
            return '<i class="fa-solid fa-pen-nib" style="color:#00D9FF; font-size:0.85rem;" aria-hidden="true"></i>';
        case 'Project':
            return '<i class="fa-solid fa-folder-open" style="color:#00D9FF; font-size:0.85rem;" aria-hidden="true"></i>';
        case 'Lab':
            return '<i class="fa-solid fa-flask" style="color:#00D9FF; font-size:0.85rem;" aria-hidden="true"></i>';
        case 'Research':
            return '<i class="fa-solid fa-file-contract" style="color:#00D9FF; font-size:0.85rem;" aria-hidden="true"></i>';
        case 'Download':
            return '<i class="fa-solid fa-download" style="color:#00D9FF; font-size:0.85rem;" aria-hidden="true"></i>';
        case 'Certification':
            return '<i class="fa-solid fa-award" style="color:#00D9FF; font-size:0.85rem;" aria-hidden="true"></i>';
        case 'Experience':
            return '<i class="fa-solid fa-briefcase" style="color:#00D9FF; font-size:0.85rem;" aria-hidden="true"></i>';
        case 'Training':
            return '<i class="fa-solid fa-graduation-cap" style="color:#00FF88; font-size:0.85rem;" aria-hidden="true"></i>';
        case 'Skill':
            return '<i class="fa-solid fa-layer-group" style="color:#00FF88; font-size:0.85rem;" aria-hidden="true"></i>';
        case 'Tool':
            return '<i class="fa-solid fa-screwdriver-wrench" style="color:#00D9FF; font-size:0.85rem;" aria-hidden="true"></i>';
        case 'Learning Pathway':
            return '<i class="fa-solid fa-cloud" style="color:#00D9FF; font-size:0.85rem;" aria-hidden="true"></i>';
        default:
            return '<i class="fa-solid fa-file" style="color:#00D9FF; font-size:0.85rem;" aria-hidden="true"></i>';
    }
}

// 5. Scroll To Top Button
function initScrollTop() {
    const scrollTopBtn = document.getElementById('scroll-top');
    if (!scrollTopBtn) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 350) {
            scrollTopBtn.classList.add('visible');
        } else {
            scrollTopBtn.classList.remove('visible');
        }
    }, { passive: true });

    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// 6. Scroll Reveal Observer
function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');
    if (!reveals.length) return;

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        reveals.forEach(el => observer.observe(el));
    } else {
        reveals.forEach(el => el.classList.add('in'));
    }
}

// 7. Code Blocks Copy & Filename Enhancement
function initCodeBlocks() {
    const codeBlocks = document.querySelectorAll('pre code, .code-block pre');
    codeBlocks.forEach(codeEl => {
        const pre = codeEl.closest('pre');
        if (!pre) return;
        if (
            pre.closest('.code-block-wrap') ||
            pre.closest('.terminal-block-wrap') ||
            pre.closest('.file-tree-wrap') ||
            pre.closest('.code-block-wrapper') ||
            pre.querySelector('.code-copy-btn')
        ) {
            return;
        }

        const wrapper = document.createElement('div');
        wrapper.className = 'code-block-wrapper';
        wrapper.style.position = 'relative';
        wrapper.style.margin = '1.5rem 0';
        pre.parentNode.insertBefore(wrapper, pre);
        wrapper.appendChild(pre);

        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'code-copy-btn';
        copyBtn.innerHTML = '<i class="fa-regular fa-copy"></i> Copy';
        copyBtn.setAttribute('aria-label', 'Copy code to clipboard');
        copyBtn.style.cssText = 'position:absolute; top:8px; right:8px; background:rgba(0,212,255,0.1); border:1px solid rgba(0,212,255,0.3); color:var(--cyan); font-family:"JetBrains Mono",monospace; font-size:0.75rem; padding:4px 10px; border-radius:4px; cursor:pointer; z-index:5; transition:all 0.2s ease;';

        copyBtn.addEventListener('click', () => {
            const textToCopy = codeEl.innerText || codeEl.textContent;
            navigator.clipboard.writeText(textToCopy).then(() => {
                copyBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
                copyBtn.style.background = 'rgba(0,255,136,0.2)';
                copyBtn.style.borderColor = 'var(--green)';
                copyBtn.style.color = 'var(--green)';
                setTimeout(() => {
                    copyBtn.innerHTML = '<i class="fa-regular fa-copy"></i> Copy';
                    copyBtn.style.background = 'rgba(0,212,255,0.1)';
                    copyBtn.style.borderColor = 'rgba(0,212,255,0.3)';
                    copyBtn.style.color = 'var(--cyan)';
                }, 2000);
            }).catch(err => {
                console.error('Copy error:', err);
            });
        });

        const parentWrapper = pre.closest('.code-block-wrapper') || pre.parentNode;
        parentWrapper.appendChild(copyBtn);
    });
}

// 8. Unified Contact Form Handler (Works on both Home and /contact/)
function initContactForms() {
    document.querySelectorAll('form.con-form').forEach(form => {
        form.addEventListener('submit', handleForm);
    });
}

function handleForm(e) {
    if (e && e.preventDefault) e.preventDefault();
    const form = e.target;
    if (!form) return;

    const btn = form.querySelector('button[type="submit"]');
    const okEl = form.querySelector('.form-ok') || document.getElementById('formOk');
    const rawAction = form.getAttribute('action') || '';
    const endpoint = safeUrl(rawAction, '');

    const nameVal = (form.querySelector('[name="name"]')?.value || '').trim();
    const emailVal = (form.querySelector('[name="email"]')?.value || '').trim();
    const orgVal = (form.querySelector('[name="organization"]')?.value || '').trim();
    const typeVal = (form.querySelector('[name="type"]')?.value || '').trim();
    const msgVal = (form.querySelector('[name="message"]')?.value || '').trim();

    if (!nameVal || !emailVal || !msgVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        if (okEl) {
            okEl.style.display = 'block';
            okEl.style.color = '#ff5555';
            okEl.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Please enter a valid name, email address, and message.';
        }
        return;
    }

    const defaultBtnHtml = btn ? btn.innerHTML : '';
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';
    }

    if (endpoint && endpoint !== '#' && /^https?:\/\//i.test(endpoint)) {
        const formData = new FormData(form);
        fetch(endpoint, {
            method: 'POST',
            body: formData,
            headers: {
                'Accept': 'application/json'
            }
        }).then(async response => {
            if (response.ok) {
                if (okEl) {
                    okEl.style.display = 'block';
                    okEl.style.color = '#00FF88';
                    okEl.innerHTML = '<i class="fa-solid fa-circle-check"></i> Thank you! Message sent successfully.';
                }
                form.reset();
            } else {
                let errMsg = 'Form submission failed. Please try again or email directly.';
                try {
                    const data = await response.json();
                    if (data && typeof data.error === 'string') errMsg = data.error;
                    else if (data && Array.isArray(data.errors)) {
                        errMsg = data.errors.map(err => err && err.message ? String(err.message) : '').filter(Boolean).join(', ') || errMsg;
                    }
                } catch (_) {}
                throw new Error(errMsg);
            }
        }).catch(err => {
            if (okEl) {
                okEl.style.display = 'block';
                okEl.style.color = '#ff5555';
                okEl.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> ${escapeHtml(err && err.message ? err.message : 'Error submitting form. Please try again or email directly.')}`;
            }
        }).finally(() => {
            if (btn) {
                btn.disabled = false;
                btn.innerHTML = defaultBtnHtml || '<i class="fa-solid fa-paper-plane fa-xs"></i> Send Message';
            }
        });
    } else {
        const targetEmail = 'info@aimadulislam.dpdns.org';
        const subject = encodeURIComponent(`[Website Contact] ${typeVal || 'Inquiry'} from ${nameVal}`);
        const body = encodeURIComponent(`Name: ${nameVal}\nEmail: ${emailVal}\nOrganization: ${orgVal}\nType: ${typeVal}\n\nMessage:\n${msgVal}`);
        window.location.href = `mailto:${targetEmail}?subject=${subject}&body=${body}`;

        if (okEl) {
            okEl.style.display = 'block';
            okEl.style.color = '#00FF88';
            okEl.innerHTML = '<i class="fa-solid fa-circle-check"></i> Opening your email client to send message...';
        }
        form.reset();
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = defaultBtnHtml || '<i class="fa-solid fa-paper-plane fa-xs"></i> Send Message';
        }
    }
}
window.handleForm = handleForm;

// 9. Category Filtering, Tech Icons & Detail Modals (No inline JSON attributes)
function filterCategory(type, category, btn) {
    if (btn && btn.parentElement) {
        btn.parentElement.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    }

    let selector = '';
    if (type === 'proj') selector = '.proj-item';
    else if (type === 'lab') selector = '.lab-item';
    else if (type === 'tl') selector = '.tl-card-item';

    if (!selector) return;
    const items = document.querySelectorAll(selector);
    items.forEach(el => {
        const cat = el.getAttribute('data-category') || '';
        if (category === 'all' || cat.toLowerCase().includes(String(category).toLowerCase())) {
            el.style.display = selector === '.tl-card-item' ? 'block' : 'flex';
            el.classList.add('in');
        } else {
            el.style.display = 'none';
        }
    });
}
window.filterCategory = filterCategory;

function filterToolLevel(level, btn) {
    if (btn && btn.parentElement) {
        btn.parentElement.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    }
    const groups = document.querySelectorAll('.tool-tier-group');
    groups.forEach(group => {
        const tier = group.getAttribute('data-tool-tier') || '';
        if (level === 'all' || tier.toLowerCase() === String(level).toLowerCase()) {
            group.style.display = 'block';
            group.classList.add('in');
        } else {
            group.style.display = 'none';
        }
    });
}
window.filterToolLevel = filterToolLevel;

function filterCertGroup(category, btn) {
    if (btn && btn.parentElement) {
        btn.parentElement.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    }
    const groups = document.querySelectorAll('.cert-group');
    groups.forEach(group => {
        const cat = group.getAttribute('data-cert-group') || '';
        if (category === 'all' || cat.toLowerCase() === String(category).toLowerCase()) {
            group.style.display = 'block';
            group.classList.add('in');
        } else {
            group.style.display = 'none';
        }
    });
}
window.filterCertGroup = filterCertGroup;

function getTechIcon(name) {
    const n = String(name || '').toLowerCase();
    if (n.includes('python')) return 'fa-brands fa-python';
    if (n.includes('linux') || n.includes('ubuntu') || n.includes('kali')) return 'fa-brands fa-linux';
    if (n.includes('docker')) return 'fa-brands fa-docker';
    if (n.includes('aws') || n.includes('amazon')) return 'fa-brands fa-aws';
    if (n.includes('git') || n.includes('github')) return 'fa-brands fa-git-alt';
    if (n.includes('windows') || n.includes('active directory')) return 'fa-brands fa-windows';
    if (n.includes('bash') || n.includes('shell') || n.includes('terminal')) return 'fa-solid fa-terminal';
    if (n.includes('powershell')) return 'fa-solid fa-code';
    if (n.includes('nmap') || n.includes('scanner') || n.includes('nessus')) return 'fa-solid fa-radar';
    if (n.includes('wireshark') || n.includes('network') || n.includes('tcpdump')) return 'fa-solid fa-network-wired';
    if (n.includes('burp') || n.includes('web') || n.includes('owasp')) return 'fa-solid fa-bug';
    if (n.includes('metasploit') || n.includes('exploit') || n.includes('hydra') || n.includes('hashcat')) return 'fa-solid fa-skull-crossbones';
    if (n.includes('forensics') || n.includes('autopsy') || n.includes('volatility')) return 'fa-solid fa-magnifying-glass-chart';
    if (n.includes('snort') || n.includes('suricata') || n.includes('siem') || n.includes('wazuh') || n.includes('splunk')) return 'fa-solid fa-shield-cat';
    return 'fa-solid fa-microchip';
}
window.getTechIcon = getTechIcon;

let portfolioModalData = null;

function getPortfolioModalData() {
    if (portfolioModalData) return portfolioModalData;
    const dataEl = document.getElementById('portfolio-modal-data');
    if (dataEl) {
        try {
            portfolioModalData = JSON.parse(dataEl.textContent || '{}');
            return portfolioModalData;
        } catch (err) {
            console.error('Failed to parse portfolio modal data:', err);
        }
    }
    return {};
}

function handleModalTrigger(trigger) {
    const type = trigger.getAttribute('data-modal-type');
    const idx = parseInt(trigger.getAttribute('data-modal-index'), 10);
    const data = getPortfolioModalData();

    if (type === 'skill' && Array.isArray(data.skills)) {
        const catIdx = parseInt(trigger.getAttribute('data-cat-index'), 10);
        const cat = data.skills[catIdx];
        const skill = cat && Array.isArray(cat.skills) ? cat.skills[idx] : null;
        if (skill) openSkillModal(skill, cat.category_name || 'Cybersecurity');
    } else if (type === 'proj' && Array.isArray(data.projects)) {
        const proj = data.projects[idx];
        if (proj) openProjModal(proj);
    } else if (type === 'lab' && Array.isArray(data.labs)) {
        const lab = data.labs[idx];
        if (lab) openLabModal(lab);
    }
}

function initDetailModalSystem() {
    const detailModal = document.getElementById('detailModal');
    if (detailModal) {
        detailModal.setAttribute('role', 'dialog');
        detailModal.setAttribute('aria-modal', 'true');
        detailModal.setAttribute('aria-labelledby', 'modalTitle');
        detailModal.addEventListener('click', (e) => {
            if (e.target === detailModal) closeDetailModal();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeDetailModal();
            return;
        }
        if (e.key === 'Enter' || e.key === ' ') {
            const trigger = e.target.closest('[data-modal-type]');
            if (trigger && trigger.tagName !== 'BUTTON' && trigger.tagName !== 'A') {
                e.preventDefault();
                handleModalTrigger(trigger);
            }
        }
    });

    document.addEventListener('click', (e) => {
        const trigger = e.target.closest('[data-modal-type]');
        if (!trigger) return;
        handleModalTrigger(trigger);
    });
}

function closeDetailModal() {
    const detailModal = document.getElementById('detailModal');
    if (detailModal) detailModal.style.display = 'none';
}
window.closeDetailModal = closeDetailModal;

function openSkillModal(skill, categoryName) {
    const detailModal = document.getElementById('detailModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    if (!skill) return;

    const levelLabel = escapeHtml(skill.level || 'Hands-on experience');
    const skillNameEsc = escapeHtml(skill.name || '');
    const catNameEsc = escapeHtml(categoryName || '');
    const descEsc = escapeHtml(skill.description || 'Applied knowledge practiced through structured labs and command-line tooling.');
    const toolList = Array.isArray(skill.tools) && skill.tools.length > 0 ? skill.tools : [skill.name];
    const toolsHtml = toolList
        .map(t => `<span class="tech-badge"><i class="${getTechIcon(t)}"></i> ${escapeHtml(t)}</span>`)
        .join('');

    if (modalTitle) modalTitle.innerHTML = `<i class="fa-solid fa-code" style="color:var(--cyan);"></i> ${skillNameEsc}`;
    if (modalBody) modalBody.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.6rem; margin-bottom:1.2rem; background:rgba(0,212,255,0.06); padding:0.8rem 1rem; border-radius:8px; border:1px solid var(--border);">
            <div><span style="color:var(--muted); font-size:0.8rem;">Category:</span> <strong style="color:var(--cyan); font-family:'Space Grotesk',sans-serif;">${catNameEsc}</strong></div>
            <div><span style="color:var(--muted); font-size:0.8rem;">Experience Tier:</span> <strong style="color:var(--green); font-family:'JetBrains Mono',monospace;">${levelLabel}</strong></div>
        </div>
        <div style="margin-bottom:1.2rem;">
            <div style="font-size:0.82rem; color:var(--muted); text-transform:uppercase; margin-bottom:0.4rem;">Practical Scope</div>
            <p style="color:var(--silver); line-height:1.6; font-size:0.95rem;">${descEsc}</p>
        </div>
        <div>
            <div style="font-size:0.82rem; color:var(--muted); text-transform:uppercase; margin-bottom:0.4rem;">Associated Tools &amp; Focus</div>
            <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
                ${toolsHtml}
            </div>
        </div>
    `;
    if (detailModal) detailModal.style.display = 'flex';
}
window.openSkillModal = openSkillModal;

function openProjModal(proj) {
    const detailModal = document.getElementById('detailModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    if (!proj) return;

    const techBadges = (proj.technologies || [])
        .map(t => `<span class="tech-badge"><i class="${getTechIcon(t)}"></i> ${escapeHtml(t)}</span>`)
        .join('');
    const featuresHtml = Array.isArray(proj.key_features) && proj.key_features.length > 0
        ? `<div style="margin-bottom:1.2rem;">
             <div style="font-size:0.82rem; color:var(--muted); text-transform:uppercase; margin-bottom:0.4rem;">Key Features</div>
             <ul style="margin:0; padding-left:1.2rem; color:var(--silver); font-size:0.9rem; line-height:1.6;">
               ${proj.key_features.map(f => `<li>${escapeHtml(f)}</li>`).join('')}
             </ul>
           </div>`
        : '';
    const ghUrl = safeUrl(proj.github_link, '');
    const demoUrl = safeUrl(proj.live_demo, '');
    const docUrl = safeUrl(proj.documentation, '');
    const pdfUrl = safeUrl(proj.pdf, '');

    if (modalTitle) modalTitle.innerHTML = `<i class="fa-solid fa-folder-open" style="color:var(--green);"></i> ${escapeHtml(proj.title || '')}`;
    if (modalBody) modalBody.innerHTML = `
        <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:0.5rem; margin-bottom:1rem; color:var(--cyan); font-family:'JetBrains Mono',monospace; font-size:0.82rem;">
            <span>CATEGORY: ${escapeHtml((proj.category || 'CYBERSECURITY').toUpperCase())}</span>
            ${proj.status ? `<span style="color:var(--green);">${escapeHtml(proj.status.toUpperCase())}</span>` : ''}
        </div>
        ${proj.purpose ? `<p style="color:var(--white); font-size:0.94rem; line-height:1.55; margin-bottom:0.8rem;"><strong>Purpose:</strong> ${escapeHtml(proj.purpose)}</p>` : ''}
        <p style="color:var(--silver); font-size:0.94rem; line-height:1.6; margin-bottom:1.2rem;">${escapeHtml(proj.description || '')}</p>
        ${featuresHtml}
        <div style="margin-bottom:1.4rem;">
            <div style="font-size:0.82rem; color:var(--muted); text-transform:uppercase; margin-bottom:0.5rem;">Tools & Technologies</div>
            <div style="display:flex; flex-wrap:wrap; gap:0.4rem;">${techBadges}</div>
        </div>
        <div style="display:flex; gap:0.75rem; flex-wrap:wrap; margin-top:1.2rem; border-top:1px solid var(--border); padding-top:1rem;">
            ${ghUrl ? `<a href="${escapeHtml(ghUrl)}" target="_blank" rel="noopener noreferrer" class="res-dl" style="font-size:0.85rem; padding:8px 16px;"><i class="fa-brands fa-github"></i> View GitHub Repo</a>` : ''}
            ${docUrl ? `<a href="${escapeHtml(docUrl)}" class="res-dl" style="font-size:0.85rem; padding:8px 16px; background:var(--panel); border:1px solid var(--border2); color:var(--cyan);"><i class="fa-solid fa-book-open"></i> Related Writeup</a>` : ''}
            ${demoUrl ? `<a href="${escapeHtml(demoUrl)}" target="_blank" rel="noopener noreferrer" class="res-dl" style="font-size:0.85rem; padding:8px 16px; background:var(--panel); border:1px solid var(--border2); color:var(--cyan);"><i class="fa-solid fa-arrow-up-right-from-square"></i> Live Demo</a>` : ''}
            ${pdfUrl ? `<a href="${escapeHtml(pdfUrl)}" download class="res-dl" style="font-size:0.85rem; padding:8px 16px; background:rgba(124,58,237,0.2); color:var(--violet2);"><i class="fa-solid fa-file-pdf"></i> Download PDF</a>` : ''}
        </div>
    `;
    if (detailModal) detailModal.style.display = 'flex';
}
window.openProjModal = openProjModal;

function openLabModal(lab) {
    const detailModal = document.getElementById('detailModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    if (!lab) return;

    const toolBadges = (lab.tools || [])
        .map(t => `<span class="tech-badge"><i class="${getTechIcon(t)}"></i> ${escapeHtml(t)}</span>`)
        .join('');
    const writeupUrl = safeUrl(lab.writeup_url, '');
    const detailUrl = safeUrl(lab.detail_url || lab.documentation_url, '');
    const objective = lab.learning_objective || lab.objective || '';
    const outcome = lab.what_i_learned || lab.observations || lab.outcome || '';

    if (modalTitle) modalTitle.innerHTML = `<i class="fa-solid fa-flask" style="color:var(--violet2);"></i> ${escapeHtml(lab.name || lab.title || '')}`;
    if (modalBody) modalBody.innerHTML = `
        <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:0.5rem; margin-bottom:1rem; color:var(--violet2); font-family:'JetBrains Mono',monospace; font-size:0.82rem;">
            <span>PLATFORM: ${escapeHtml((lab.platform || 'VIRTUAL LAB').toUpperCase())}</span>
            ${lab.status ? `<span style="color:var(--green);">${escapeHtml(lab.status.toUpperCase())}</span>` : (lab.category ? `<span style="color:var(--cyan);">${escapeHtml(lab.category.toUpperCase())}</span>` : '')}
        </div>
        ${lab.environment ? `<p style="color:var(--cyan); font-size:0.88rem; margin-bottom:0.7rem;"><strong>Environment:</strong> ${escapeHtml(lab.environment)}</p>` : ''}
        ${objective ? `<p style="color:var(--white); font-size:0.94rem; line-height:1.55; margin-bottom:0.8rem;"><strong>Objective:</strong> ${escapeHtml(objective)}</p>` : ''}
        <p style="color:var(--silver); font-size:0.94rem; line-height:1.6; margin-bottom:1rem;">${escapeHtml(lab.description || '')}</p>
        ${outcome ? `<p style="color:var(--green); font-size:0.9rem; line-height:1.55; margin-bottom:1.2rem;"><strong>Key Takeaways:</strong> ${escapeHtml(outcome)}</p>` : ''}
        <div style="margin-bottom:1.4rem;">
            <div style="font-size:0.82rem; color:var(--muted); text-transform:uppercase; margin-bottom:0.5rem;">Tools &amp; Environment</div>
            <div style="display:flex; flex-wrap:wrap; gap:0.4rem;">${toolBadges}</div>
        </div>
        ${(detailUrl || writeupUrl) ? `
        <div style="margin-top:1.2rem; border-top:1px solid var(--border); padding-top:1rem; display:flex; gap:0.75rem; flex-wrap:wrap;">
            ${detailUrl ? `<a href="${escapeHtml(detailUrl)}" class="res-dl" style="font-size:0.85rem; padding:8px 16px;"><i class="fa-solid fa-flask"></i> Open Lab Page</a>` : ''}
            ${writeupUrl ? `<a href="${escapeHtml(writeupUrl)}" class="res-dl" style="font-size:0.85rem; padding:8px 16px; background:var(--panel); border:1px solid var(--border2); color:var(--cyan);"><i class="fa-solid fa-book-open"></i> Read Related Writeup</a>` : ''}
        </div>` : ''}
    `;
    if (detailModal) detailModal.style.display = 'flex';
}
window.openLabModal = openLabModal;
