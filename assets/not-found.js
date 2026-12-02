/**
 * 404 page: the "You are here" marker wanders inside the unbuilt room, and
 * walks out through the door while "Take me home" is hovered or focused.
 * With reduced motion it simply stays in the middle of the room.
 */
(function () {
    'use strict';

    var marker = document.getElementById('notFoundMarker');
    var home = document.querySelector('.nf-home');
    if (!marker) return;

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var center = { x: 450, y: 238 };
    var exit = [{ x: 450, y: 300 }, { x: 450, y: 352 }, { x: 450, y: 410 }];
    var pos = { x: center.x, y: center.y };
    var leaving = false;
    var leg = 0;
    var start = performance.now();

    function place() {
        marker.setAttribute('transform', 'translate(' + pos.x.toFixed(1) + ' ' + pos.y.toFixed(1) + ')');
    }

    function frame(now) {
        var t = (now - start) / 1000;
        var target;
        if (leaving) {
            target = exit[Math.min(leg, exit.length - 1)];
            if (Math.hypot(target.x - pos.x, target.y - pos.y) < 3 && leg < exit.length - 1) leg += 1;
        } else {
            // an aimless loop, as if looking for the way out
            target = {
                x: center.x + Math.sin(t * .62) * 46 + Math.sin(t * 1.7) * 7,
                y: center.y + Math.cos(t * .81) * 22 + Math.sin(t * 2.3) * 4
            };
        }
        var ease = leaving ? .08 : .05;
        pos.x += (target.x - pos.x) * ease;
        pos.y += (target.y - pos.y) * ease;
        place();
        marker.classList.toggle('is-out', leaving && leg === exit.length - 1);
        requestAnimationFrame(frame);
    }

    place();
    if (reduce) return;
    // start wandering once the plan has drawn itself
    setTimeout(function () { requestAnimationFrame(frame); }, 1700);

    if (home) {
        var go = function () { leaving = true; leg = 0; };
        var stay = function () { leaving = false; leg = 0; start = performance.now() - 4000; };
        home.addEventListener('pointerenter', go);
        home.addEventListener('focus', go);
        home.addEventListener('pointerleave', stay);
        home.addEventListener('blur', stay);
    }
}());
