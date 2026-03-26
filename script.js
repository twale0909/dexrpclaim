/**
 * DeXRP – script.js
 * Handles: wallet-connect redirection, header button injection, and misc UI helpers.
 */

(function () {
  'use strict';

  /* ─────────────────────────────────────────────
   * 1. WALLET REDIRECTION
   *    Any click on elements matching the selectors
   *    below will navigate to wallets.html.
   * ───────────────────────────────────────────── */
  const WALLET_PAGE = 'wallets.html';

  /**
   * Returns true if the clicked element (or one of its ancestors)
   * looks like a "Connect Wallet" trigger.
   */
  function isWalletTrigger(el) {
    // Walk up to 5 levels up from the click target
    let node = el;
    for (let i = 0; i < 5; i++) {
      if (!node || node === document.body) break;

      const tag = (node.tagName || '').toLowerCase();
      const text = (node.innerText || node.textContent || '').trim().toLowerCase();
      const ariaLabel = (node.getAttribute('aria-label') || '').toLowerCase();
      const id = (node.id || '').toLowerCase();
      const cls = (node.className || '').toLowerCase();

      if (
        // Matches text content
        text === 'connect wallet' ||
        text === 'connect' ||
        text === 'connect evm wallet' ||
        // Aria label
        ariaLabel.includes('connect wallet') ||
        // IDs / classes from the legacy React build
        id.includes('connect-wallet') ||
        cls.includes('connect-wallet') ||
        // data attributes
        node.dataset.walletConnect !== undefined
      ) {
        return true;
      }

      node = node.parentElement;
    }
    return false;
  }

  document.addEventListener('click', function (e) {
    if (isWalletTrigger(e.target)) {
      e.preventDefault();
      e.stopPropagation();
      window.location.href = WALLET_PAGE;
    }
  }, true); // use capture so we intercept before any inline handlers

  /* ─────────────────────────────────────────────
   * 2. HEADER "CONNECT WALLET" BUTTON INJECTION
   *    Injects a styled CTA into the main site
   *    header (index.html) if no button already
   *    exists there.
   * ───────────────────────────────────────────── */
  function injectHeaderButton() {
    // Only run on the index page (or any page that has the main header)
    const nav = document.querySelector('header nav');
    if (!nav) return;

    // Don't inject twice
    if (nav.querySelector('[data-wallet-inject]')) return;

    const btn = document.createElement('a');
    btn.href = WALLET_PAGE;
    btn.setAttribute('data-wallet-inject', '1');
    btn.setAttribute('id', 'header-connect-wallet-btn');
    btn.className =
      'py-[10px] px-[18px] rounded-[10px] bg-white text-[#5D28CC] ' +
      'font-semibold text-[14px] laptop:text-[16px] ' +
      'hover:bg-[#EDE8FC] transition-all duration-200 ' +
      'hidden laptop:inline-flex items-center gap-[6px]';
    btn.textContent = 'Connect Wallet';

    nav.appendChild(btn);
  }

  /* ─────────────────────────────────────────────
   * 3. SECTION PADDING FIX
   *    Forces the hero padding / spacing that the
   *    Tailwind purge might have removed from the
   *    static HTML export.
   * ───────────────────────────────────────────── */
  function applyIndexPaddingFix() {
    // Hero bottom / top padding
    const heroPad = document.querySelector('.min-h-\\[100vh\\] .pb-\\[32px\\]');
    if (heroPad) {
      heroPad.style.paddingBottom = '32px';
      heroPad.style.paddingTop   = '180px';
    }

    // "No Noise. Just Execution" section
    const noNoise = document.querySelector('section.py-\\[80px\\]');
    if (noNoise) {
      noNoise.style.paddingTop    = '80px';
      noNoise.style.paddingBottom = '80px';
      noNoise.style.marginTop     = '80px';
    }
  }

  /* ─────────────────────────────────────────────
   * 4. INIT
   * ───────────────────────────────────────────── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* ─────────────────────────────────────────────
   * 3b. FAQ ACCORDION
   *    Wires up click-to-expand behaviour for
   *    every FAQ item in the page.
   * ───────────────────────────────────────────── */
  function initFaqAccordion() {
    // Each FAQ item = the parent div containing the question row + answer div
    // Structure (from the HTML):
    //   .faq-item-wrapper         (max-w-[780px] div)
    //     .question-row           (cursor-pointer flex row)
    //       <p> question text </p>
    //       <img> plus icon </img>
    //     .answer-panel           (overflow-hidden, max-h-0, opacity-0)
    //       <p> answer </p>

    // Find all question rows by their shared classes
    const questionRows = document.querySelectorAll(
      '.cursor-pointer.flex.justify-between.items-center'
    );

    questionRows.forEach(function (row) {
      // The answer panel is the very next sibling div
      const panel = row.nextElementSibling;
      const icon  = row.querySelector('img');

      if (!panel) return;

      // Ensure transitions work — set base styles explicitly
      panel.style.transition  = 'max-height 0.4s ease, opacity 0.35s ease';
      panel.style.overflow    = 'hidden';
      panel.style.maxHeight   = '0px';
      panel.style.opacity     = '0';

      row.addEventListener('click', function () {
        const isOpen = panel.getAttribute('data-open') === '1';

        // Close ALL panels first (accordion behaviour)
        questionRows.forEach(function (otherRow) {
          const otherPanel = otherRow.nextElementSibling;
          const otherIcon  = otherRow.querySelector('img');
          if (otherPanel) {
            otherPanel.style.maxHeight = '0px';
            otherPanel.style.opacity   = '0';
            otherPanel.setAttribute('data-open', '0');
          }
          if (otherIcon) {
            otherIcon.style.transform  = 'rotate(0deg)';
            otherIcon.style.transition = 'transform 0.3s ease';
          }
        });

        // If it was closed, open it
        if (!isOpen) {
          panel.style.maxHeight = panel.scrollHeight + 'px';
          panel.style.opacity   = '1';
          panel.setAttribute('data-open', '1');
          if (icon) {
            icon.style.transform  = 'rotate(45deg)';
            icon.style.transition = 'transform 0.3s ease';
          }
        }
      });
    });
  }

  function init() {
    injectHeaderButton();
    applyIndexPaddingFix();
    initFaqAccordion();

    // Hide the legacy wallet-dialog-overlay (kept in HTML for compatibility)
    const overlay = document.getElementById('wallet-dialog-overlay');
    if (overlay) overlay.style.display = 'none';
  }

})();
