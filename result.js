/**
 * Result page – learning plan (vanilla JS, same dynamic functionality as index)
 */

(function () {
  'use strict';

  var totalItems = 6;
  var progressBar = document.getElementById('progress-bar');
  var progressCount = document.getElementById('progress-count');
  var toastEl = document.getElementById('toast');
  var yearEl = document.getElementById('year');

  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  function getCompletedCount() {
    var toggles = document.querySelectorAll('#plan-cards .learning-card__toggle[aria-checked="true"]');
    return toggles.length;
  }

  function updateProgress() {
    var completed = getCompletedCount();
    var pct = totalItems > 0 ? (completed / totalItems) * 100 : 0;
    if (progressBar) {
      progressBar.style.width = pct + '%';
      progressBar.setAttribute('aria-valuenow', String(completed));
    }
    if (progressCount) {
      progressCount.textContent = completed + ' of ' + totalItems + ' items completed';
    }
  }

  function moveCompletedCardsToBottom(container) {
    if (!container) return;
    var cards = Array.prototype.slice.call(container.querySelectorAll('.learning-card'));
    cards.sort(function (a, b) {
      var aDone = a.classList.contains('is-complete');
      var bDone = b.classList.contains('is-complete');
      if (aDone === bDone) return 0;
      return aDone ? 1 : -1;
    });
    cards.forEach(function (card) {
      container.appendChild(card);
    });
  }

  var MOVE_DELAY_MS = 2500;

  function delayThenMoveToBottom(container, completedCard) {
    setTimeout(function () {
      completedCard.classList.add('learning-card--sliding-down');
      completedCard.addEventListener('transitionend', function onSlideEnd() {
        completedCard.removeEventListener('transitionend', onSlideEnd);
        moveCompletedCardsToBottom(container);
        completedCard.classList.add('learning-card--slide-in-place');
        window.requestAnimationFrame(function () {
          completedCard.style.transform = 'translateY(0)';
        });
        completedCard.addEventListener('transitionend', function onSlideInEnd() {
          completedCard.removeEventListener('transitionend', onSlideInEnd);
          completedCard.classList.remove('learning-card--sliding-down');
          completedCard.classList.remove('learning-card--sliding-down-active');
          completedCard.classList.remove('learning-card--slide-in-place');
          completedCard.style.transform = '';
        });
      });
      window.requestAnimationFrame(function () {
        completedCard.classList.add('learning-card--sliding-down-active');
      });
    }, MOVE_DELAY_MS);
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

  var planCards = document.getElementById('plan-cards');

  // Toggle: event delegation for all cards
  if (planCards) {
    planCards.addEventListener('click', function (e) {
      var toggle = e.target.closest('.learning-card__toggle');
      if (!toggle) return;
      e.preventDefault();
      e.stopPropagation();
      var card = toggle.closest('.learning-card');
      var label = card ? card.querySelector('.learning-card__toggle-label') : null;
      var link = card ? card.querySelector('.learning-card__link') : null;
      var checked = toggle.getAttribute('aria-checked') === 'true';
      var willBeComplete = !checked;
      toggle.setAttribute('aria-checked', String(willBeComplete));
      if (label) {
        label.textContent = willBeComplete ? 'Done' : 'Mark as complete';
      }
      toggle.setAttribute('aria-label', willBeComplete ? 'Done' : 'Mark as complete');
      if (card) {
        if (willBeComplete) {
          card.classList.add('is-complete');
          if (link) {
            link.setAttribute('aria-hidden', 'true');
            link.setAttribute('tabindex', '-1');
          }
          burstConfettiFromElement(toggle);
        } else {
          card.classList.remove('is-complete');
          if (link) {
            link.removeAttribute('aria-hidden');
            link.removeAttribute('tabindex');
          }
        }
      }
      updateProgress();
      if (willBeComplete && card) {
        delayThenMoveToBottom(planCards, card);
      } else {
        moveCompletedCardsToBottom(planCards);
      }
    });

    // Start now: event delegation + toast
    if (toastEl) {
      planCards.addEventListener('click', function (e) {
        var link = e.target.closest('.learning-card__link');
        if (!link) return;
        var card = link.closest('.learning-card');
        if (card && card.classList.contains('is-complete')) return;
        e.preventDefault();
        var textToCopy = window.location.href;
        if (typeof navigator.clipboard !== 'undefined' && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(textToCopy).then(
            function () { showCopiedToast(toastEl); },
            function () { showCopiedToast(toastEl); }
          );
        } else {
          showCopiedToast(toastEl);
        }
      });
    }
  }

  updateProgress();
})();
