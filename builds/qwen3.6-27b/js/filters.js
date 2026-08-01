let activeFilters = {
  colour: null,
  behindTarget: false,
};

function setActiveFilters(filters) {
  activeFilters = { ...activeFilters, ...filters };
}

function getFilteredHabits(habits) {
  return habits.filter((habit) => {
    if (activeFilters.colour && habit.colour !== activeFilters.colour) {
      return false;
    }
    if (activeFilters.behindTarget && !isBehindTarget(habit)) {
      return false;
    }
    return true;
  });
}

function getActiveFilters() {
  return { ...activeFilters };
}
