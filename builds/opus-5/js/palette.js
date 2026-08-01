/* palette.js — the fixed colour palette. Single source of truth for colours.
 * Habits store a palette `id`; every other module resolves the hex from here. */
(function (HT) {
  'use strict';

  var COLORS = [
    { id: 'red',    label: 'Red',    hex: '#e5484d' },
    { id: 'orange', label: 'Orange', hex: '#f76b15' },
    { id: 'amber',  label: 'Amber',  hex: '#e8a700' },
    { id: 'green',  label: 'Green',  hex: '#30a46c' },
    { id: 'teal',   label: 'Teal',   hex: '#12a594' },
    { id: 'blue',   label: 'Blue',   hex: '#0091ff' },
    { id: 'violet', label: 'Violet', hex: '#8e4ec6' }
  ];

  function all() {
    return COLORS.slice();
  }

  function has(id) {
    return COLORS.some(function (c) { return c.id === id; });
  }

  function get(id) {
    for (var i = 0; i < COLORS.length; i++) {
      if (COLORS[i].id === id) return COLORS[i];
    }
    return COLORS[0];
  }

  function defaultId() {
    return COLORS[0].id;
  }

  HT.palette = { all: all, has: has, get: get, defaultId: defaultId };
})(window.HT = window.HT || {});
