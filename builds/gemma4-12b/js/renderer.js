import { getHabits, getStreak, getWeeklyProgress } from './habits.js';
import { loadData } from './storage.js';
import { getDateString } from './utils.js';

const habitGrid = document.getElementById('habit-grid');
const overallSummary = document.getElementById('overall-summary');
const errorMessage = document.getElementById('error-message');

export function render(filterColor = 'all', filterBehind = false) {
    const data = loadData();
    const habits = data.habits;
    
    errorMessage.textContent = '';
    habitGrid.innerHTML = '';

    if (habits.length === 0) {
        habitGrid.innerHTML = '<p>No habits added yet. Start by adding one!</p>';
    }

    let totalCheckoffs = 0;

    const filteredHabits = habits.filter(habit => {
        const { count, target, isBehind } = getWeeklyProgress(habit.completions, habit.target);
        
        const colorMatch = filterColor === 'all' || habit.color === filterColor;
        const behindMatch = !filterBehind || isBehind;
        
        return colorMatch && behindMatch;
    });

    filteredHabits.forEach(habit => {
        const { count, target, isBehind } = getWeeklyProgress(habit.completions, habit.target);
        totalCheckoffs += count;

        const row = document.createElement('div');
        row.className = 'habit-row';
        
        const info = document.createElement('div');
        info.className = 'habit-info';
        info.innerHTML = `
            <span class="habit-name" style="color: ${habit.color}">${habit.name}</span>
            <span class="habit-stats">Streak: ${getStreak(habit.completions)} | ${count}/${target} this week</span>
        `;
        
        const grid = document.createElement('div');
        grid.className = 'habit-grid';
        
        const today = new Date();
        for (let i = 13; i >= 0; i--) {
            const date = new Date();
            date.setDate(today.getDate() - i);
            const dateStr = getDateString(date);
            
            const cell = document.createElement('div');
            cell.className = 'grid-cell';
            if (habit.completions.includes(dateStr)) {
                cell.classList.add('done');
            }
            if (i === 0) {
                cell.classList.add('today');
            }
            if (date > today) {
                cell.classList.add('future');
                cell.style.cursor = 'not-allowed';
            } else {
                cell.style.cursor = 'pointer';
            }
            
            cell.dataset.habitId = habit.id;
            cell.dataset.date = dateStr;
            grid.appendChild(cell);
        }
        
        const actions = document.createElement('div');
        actions.className = 'habit-actions';
        actions.innerHTML = `
            <button class="btn edit-btn" data-id="${habit.id}">Edit</button>
            <button class="btn delete-btn" data-id="${habit.id}">Delete</button>
        `;
        
        row.appendChild(info);
        row.appendChild(grid);
        row.appendChild(actions);
        habitGrid.appendChild(row);
    });

    overallSummary.textContent = `Total check-offs this week: ${totalCheckoffs}`;
}
