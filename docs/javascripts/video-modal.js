// Video pop-up: a thumbnail button (.animation__thumb, data-video="...") opens the
// video in a pop-up. The video file is requested only after the click.
(function () {
  function init() {
    var thumbs = document.querySelectorAll('.animation__thumb');
    if (!thumbs.length) return;

    var modal = document.createElement('div');
    modal.className = 'video-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML =
      '<div class="video-modal__overlay"></div>' +
      '<div class="video-modal__content">' +
      '<button type="button" class="video-modal__close" aria-label="Close">&times;</button>' +
      '<video class="video-modal__video" controls playsinline preload="none"></video>' +
      '<p class="video-modal__title"></p>' +
      '</div>';
    document.body.appendChild(modal);

    var video = modal.querySelector('video');
    var title = modal.querySelector('.video-modal__title');
    var closeButton = modal.querySelector('.video-modal__close');
    var lastThumb = null;

    function open(thumb) {
      var figure = thumb.closest('.animation');
      var titleEl = figure ? figure.querySelector('.animation__title') : null;
      var img = thumb.querySelector('img');

      video.setAttribute('src', thumb.dataset.video);
      if (img) video.setAttribute('poster', img.getAttribute('src'));
      title.innerHTML = titleEl ? titleEl.innerHTML : '';
      video.load();

      lastThumb = thumb;
      modal.classList.add('video-modal--active');
      document.body.style.overflow = 'hidden';
      closeButton.focus();

      var playing = video.play();
      if (playing && playing.catch) playing.catch(function () {});
    }

    function close() {
      modal.classList.remove('video-modal--active');
      document.body.style.overflow = '';
      video.pause();
      video.removeAttribute('src');
      video.removeAttribute('poster');
      video.load();
      if (lastThumb) lastThumb.focus();
    }

    thumbs.forEach(function (thumb) {
      thumb.addEventListener('click', function () { open(thumb); });
    });
    closeButton.addEventListener('click', close);
    modal.querySelector('.video-modal__overlay').addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('video-modal--active')) close();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
