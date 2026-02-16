/**
 * Red Hat design – basic page script (vanilla JS, no frameworks)
 */

(function () {
  'use strict';

  // Set current year in footer
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Learning card: "Mark as complete" toggle – label text + green confetti when complete
  const toggle = document.getElementById('mark-complete-toggle');
  const toggleLabel = document.getElementById('mark-complete-label');
  const learningCard = document.querySelector('.learning-card');
  const startLink = document.getElementById('start-now-link');
  if (toggle && toggleLabel && learningCard) {
    toggle.addEventListener('click', function () {
      const checked = this.getAttribute('aria-checked') === 'true';
      const willBeComplete = !checked;
      this.setAttribute('aria-checked', String(willBeComplete));
      if (willBeComplete) {
        toggleLabel.textContent = 'Complete';
        this.setAttribute('aria-label', 'Complete');
        learningCard.classList.add('is-complete');
        if (startLink) {
          startLink.setAttribute('aria-hidden', 'true');
          startLink.setAttribute('tabindex', '-1');
        }
        burstConfettiFromElement(this);
      } else {
        toggleLabel.textContent = 'Mark as complete';
        this.setAttribute('aria-label', 'Mark as complete');
        learningCard.classList.remove('is-complete');
        if (startLink) {
          startLink.removeAttribute('aria-hidden');
          startLink.removeAttribute('tabindex');
        }
      }
    });
  }

  function burstConfettiFromElement(el) {
    var rect = el.getBoundingClientRect();
    var centerX = rect.left + rect.width / 2;
    var centerY = rect.top + rect.height / 2;
    var container = document.createElement('div');
    container.className = 'confetti-container';
    container.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:999;';
    document.body.appendChild(container);
    var greenShades = ['#3d7317', '#63993d', '#87bb62', '#afdc8f', '#4a7c23', '#2d5a14'];
    var particleCount = 50;
    for (var i = 0; i < particleCount; i++) {
      var p = document.createElement('div');
      p.className = 'confetti-particle';
      var size = 4 + Math.random() * 6;
      var angle = (Math.PI * 2 * i) / particleCount + Math.random() * 0.5;
      var velocity = 80 + Math.random() * 120;
      var tx = Math.cos(angle) * velocity;
      var ty = Math.sin(angle) * velocity - 40;
      p.style.cssText =
        'position:absolute;left:' + centerX + 'px;top:' + centerY + 'px;' +
        'width:' + size + 'px;height:' + size + 'px;' +
        'background:' + greenShades[Math.floor(Math.random() * greenShades.length)] + ';' +
        'border-radius:2px;' +
        '--tx:' + tx + 'px;--ty:' + ty + 'px;';
      container.appendChild(p);
    }
    requestAnimationFrame(function () {
      container.classList.add('confetti-burst');
    });
    setTimeout(function () {
      if (container.parentNode) {
        container.parentNode.removeChild(container);
      }
    }, 1200);
  }

  // Easter egg: "Start now" CTA shows "Copied!" toast and copies link text to clipboard
  const toastEl = document.getElementById('toast');
  if (startLink && toastEl) {
    startLink.addEventListener('click', function (e) {
      e.preventDefault();
      var textToCopy = window.location.href;
      if (typeof navigator.clipboard !== 'undefined' && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(textToCopy).then(
          function () {
            showCopiedToast(toastEl);
          },
          function () {
            showCopiedToast(toastEl);
          }
        );
      } else {
        showCopiedToast(toastEl);
      }
    });
  }

  function showCopiedToast(toast) {
    toast.textContent = 'Copied!';
    toast.removeAttribute('hidden');
    toast.classList.add('is-visible');
    window.clearTimeout(window._toastTimeout);
    window._toastTimeout = window.setTimeout(function () {
      toast.classList.remove('is-visible');
      toast.setAttribute('hidden', '');
    }, 2000);
  }
})();
