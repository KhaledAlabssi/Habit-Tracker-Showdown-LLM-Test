const Filters = (() => {
  /**
   * Apply colour and behind-target filters to a list of habits.
   * Both filters combine with AND logic.
   *
   * @param {Array} habits - Array of habit objects
   * @param {string|null} selectedColour - Colour hex or null for no colour filter
   * @param {boolean} showBehindOnly - Whether to show only habits behind target
   * @returns {Array} Filtered habits
   */
  function applyFilters(habits, selectedColour, showBehindOnly) {
    return habits.filter(habit => {
      // Colour filter
      if (selectedColour && habit.colour !== selectedColour) {
        return false;
      }

      // Behind-target filter
      if (showBehindOnly) {
        const doneDates = new Set(habit.doneDates || []);
        const weeklyDone = Streak.weeklyCompletion(doneDates);
        if (weeklyDone >= habit.target) {
          return false;
        }
      }

      return true;
    });
  }

  return {
    applyFilters
  };
})();
