// shreya's world — one comic at a time, with arrows.
// To add a comic: drop the png in pngs/ and add its number to this list.
var COMIC_NUMBERS = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];

$(function () {
   var comics = COMIC_NUMBERS.map(function (n) {
      return { num: n, src: 'pngs/shreyas_world_' + n + '.png' };
   });
   var last = comics.length - 1;
   var current = last;

   // Build the archive dropdown
   var $archive = $('#archive-list');
   comics.forEach(function (c, i) {
      $archive.append(
         $('<li>').append(
            $('<a class="dropdown-item" href="#">').text('#' + (i + 1)).attr('href', '#' + (i + 1))
         )
      );
   });

   // Preload neighbours so arrows feel instant
   function preload(i) {
      if (i >= 0 && i <= last) { new Image().src = comics[i].src; }
   }

   function show(i, updateHash) {
      i = Math.max(0, Math.min(last, i));
      current = i;

      var $img = $('#comic');
      $img.addClass('loading');
      $img.one('load', function () { $img.removeClass('loading'); });
      $img.attr({ src: comics[i].src, alt: "shreya's world, comic " + (i + 1) });

      $('#count').text((i + 1) + ' / ' + comics.length);
      $('#prev').prop('disabled', i === 0);
      $('#next').prop('disabled', i === last);
      $('#first, #prev-text').toggleClass('disabled', i === 0);
      $('#next-text, #last').toggleClass('disabled', i === last);

      if (updateHash !== false) {
         history.replaceState(null, '', '#' + (i + 1));
      }

      preload(i - 1);
      preload(i + 1);
   }

   function fromHash() {
      var n = parseInt(location.hash.replace('#', ''), 10);
      return isNaN(n) ? last : n - 1;
   }

   // Arrow buttons + text nav
   $('#prev, #prev-text').on('click', function (e) { e.preventDefault(); show(current - 1); });
   $('#next, #next-text').on('click', function (e) { e.preventDefault(); show(current + 1); });
   $('#first').on('click', function (e) { e.preventDefault(); show(0); });
   $('#last, #nav-latest, #brand').on('click', function (e) { e.preventDefault(); show(last); });
   $('#nav-random').on('click', function (e) {
      e.preventDefault();
      var r;
      do { r = Math.floor(Math.random() * comics.length); } while (r === current && comics.length > 1);
      show(r);
   });
   $archive.on('click', 'a', function (e) {
      e.preventDefault();
      show(parseInt($(this).attr('href').slice(1), 10) - 1);
   });

   // Clicking the comic itself goes forward
   $('#comic').on('click', function () { if (current < last) { show(current + 1); } }).css('cursor', 'pointer');

   // Keyboard arrows
   $(document).on('keydown', function (e) {
      if ($(e.target).is('input, textarea')) { return; }
      if (e.key === 'ArrowLeft') { show(current - 1); }
      if (e.key === 'ArrowRight') { show(current + 1); }
   });

   // Swipe on touch screens
   var touchX = null;
   $('.comic-frame').on('touchstart', function (e) {
      touchX = e.originalEvent.touches[0].clientX;
   }).on('touchend', function (e) {
      if (touchX === null) { return; }
      var dx = e.originalEvent.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 40) { show(dx < 0 ? current + 1 : current - 1); }
      touchX = null;
   });

   show(fromHash(), location.hash !== '');
});
