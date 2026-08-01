/* dates.js — all date maths, in LOCAL time.
 *
 * Day keys are "YYYY-MM-DD" strings built from the local calendar date. We never use
 * Date#toISOString() here: it converts to UTC first, which shifts the day for anyone
 * west of Greenwich (and after ~midday for anyone east of it). Because the format is
 * zero-padded and fixed-width, plain string comparison is also correct date ordering.
 */
(function (HT) {
  'use strict';

  var WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function pad(n) {
    return n < 10 ? '0' + n : String(n);
  }

  /* Date object -> "YYYY-MM-DD" using its local calendar fields. */
  function keyOf(date) {
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  }

  /* "YYYY-MM-DD" -> Date at local midnight. */
  function toDate(key) {
    var parts = String(key).split('-');
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  }

  function todayKey() {
    return keyOf(new Date());
  }

  /* Shift a key by n days (n may be negative). Date handles month/year/DST rollover. */
  function addDays(key, n) {
    var d = toDate(key);
    d.setDate(d.getDate() + n);
    return keyOf(d);
  }

  /* n day keys ending with today, oldest first -> today is the last element. */
  function lastNDays(n, endKey) {
    var end = endKey || todayKey();
    var out = [];
    for (var i = n - 1; i >= 0; i--) out.push(addDays(end, -i));
    return out;
  }

  function isFuture(key, todayK) {
    return key > (todayK || todayKey());
  }

  function isToday(key, todayK) {
    return key === (todayK || todayKey());
  }

  /* Weeks run Monday -> Sunday. getDay() is 0 for Sunday, so (day + 6) % 7 maps
   * Mon->0 ... Sun->6, which is how far back the week's Monday is. */
  function startOfWeek(key) {
    var d = toDate(key);
    return addDays(key, -((d.getDay() + 6) % 7));
  }

  /* The 7 keys of the week containing `key`, Monday first. */
  function weekKeys(key) {
    var monday = startOfWeek(key);
    var out = [];
    for (var i = 0; i < 7; i++) out.push(addDays(monday, i));
    return out;
  }

  /* How many days of this week have started, counting today. Monday -> 1, Sunday -> 7. */
  function dayOfWeekIndex(key) {
    return ((toDate(key).getDay() + 6) % 7) + 1;
  }

  function weekdayShort(key) {
    return WEEKDAYS[toDate(key).getDay()];
  }

  function dayOfMonth(key) {
    return toDate(key).getDate();
  }

  /* "Mon 27 Jul" — used in cell labels and the delete/edit dialogs. */
  function longLabel(key) {
    var d = toDate(key);
    return WEEKDAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()];
  }

  HT.dates = {
    keyOf: keyOf,
    toDate: toDate,
    todayKey: todayKey,
    addDays: addDays,
    lastNDays: lastNDays,
    isFuture: isFuture,
    isToday: isToday,
    startOfWeek: startOfWeek,
    weekKeys: weekKeys,
    dayOfWeekIndex: dayOfWeekIndex,
    weekdayShort: weekdayShort,
    dayOfMonth: dayOfMonth,
    longLabel: longLabel
  };
})(window.HT = window.HT || {});
