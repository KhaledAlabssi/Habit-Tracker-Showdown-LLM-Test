import { loadData, saveData, setTheme, getTheme } from './storage.js';
import * as habits from './habits.js';
import { render } from './renderer.js';

// DOM Elements
const themeToggle = document.getElementById('theme-toggle');
const habitNameInput = document.getElementById('habit-name');
const habitColorSelect = document.getElementById('habit-color');
const habitTargetInput = document.getElementById('habit-target');
const addHabitBtn = document.getElementById('add-habit-btn');
const errorMessage = document.getElementById('error-message');
const filterColor = document.getElementById('filter-color');
const filterBehind = document.getElementById('filter-behind');
const habitGrid = document.getElementById('habit-grid');

// Initialize App
function init() {
    const currentTheme = getTheme();
    if (currentTheme === 'dark') {
        document.body.classList.add('dark-mode');
    }
    
    render();

    // Theme Toggle
    themeToggle.addEventListener('click', () => {
        const isDark = document.body.classList.contains('dark-mode');
        const newTheme = isDark ? 'light' : 'dark';
        document.body.classList.toggle('dark-mode', !isDark);
        setTheme(newTheme);
    });

    // Add Habit
    addHabitBtn.addEventListener('click', () => {
        const name = habitNameInput.value.trim();
        const color = habitColorSelect.value;
        const target = habitTargetInput.value;

        if (!name) {
            errorMessage.textContent = 'Name is required';
            return;
        }

        const targetInt = parseInt(target);
        if (isNaN(targetInt) || targetInt < 1 || targetInt > 7) {
            errorMessage.textContent = 'Target must be between 1 and 7';
            return;
        }

        try {
            habits.addHabit(name, color, targetInt);
            habitNameInput.value = '';
            habitTargetInput.value = '';
            render();
        } catch (e) {
            errorMessage.textContent = e.message;
        }
    });

    // Filter Color
    filterColor.addEventListener('change', () => {
        render(filterColor.value, filterBehind.checked);
    });

    // Filter Behind
    filterBehind.addEventListener('change', () => {
        render(filterColor.value, filterBehind.checked);
    });

    // Grid Clicks
    habitGrid.addEventListener('click', (e) => {
        const cell = e.target.closest('.grid-cell');
        if (cell) {
            const habitId = cell.dataset.habitId;
            const dateStr = cell.dataset.date;
            if (habitId && dateStr) {
                const date = new Date(dateStr.replace(/-/g, '/'));
                const today = new Date();
                if (date <= today) {
                    habits.toggleCompletion(habitId, dateStr);
                    render(filterColor.value, filterBehind.checked);
                }
            }
        }
    });

    // Edit/Delete Actions
    habitGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('.btn');
        if (!btn) return;
        
        const id = btn.dataset.id;
        if (btn.classList.contains('delete-btn')) {
            if (confirm('Are you sure you want to delete this habit?')) {
                habits.deleteHabit(id);
                render(filterColor.value, filterBehind.checked);
            }
        } else if (btn.classList.contains('edit-btn')) {
            showEditModal(id);
        }
    });
}

function showEditModal(id) {
    const data = loadData();
    const habit = data.habits.find(h => h.id === id);
    if (!habit) return;

    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-overlay"></div>
        <div class="modal-content">
            <h3>Edit Habit</h3>
            <input type="text" id="edit-name" value="${habit.name}" style="display:block; width:100%; margin-bottom:10px;">
            <select id="edit-color" style="display:block; width:100%; margin-bottom:10px;">
                <option value="#ff5733" ${habit.color === '#ff5733' ? 'selected' : ''}>Red</option>
                <option value="#33ff57" ${habit.color === '#33ff57' ? 'selected' : ''}>Green</option>
                <option value="#3357ff" ${habit.color === '#3357ff' ? 'selected' : ''}>Blue</option>
                <option value="#f3ff33" ${habit.color === '#f3ff33' ? 'selected' : ''}>Yellow</option>
                <option value="#ff33f3" ${habit.color === '#ff33f3' ? 'selected' : ''}>Pink</option>
            </select>
            <input type="number" id="edit-target" value="${habit.target}" style="display:block; width:100%; margin-bottom:10px;">
            <button id="save-edit" class="btn">Save</button>
            <button id="cancel-edit" class="btn">Cancel</button>
        </div>
    `;
    
    document.body.appendChild(modal);
    const overlay = modal.querySelector('.modal-overlay');
    overlay.onclick = () => {
        document.body.removeChild(modal);
    };
    
    modal.querySelector('#save-edit').onclick = () => {
        const name = document.getElementById('edit-name').value.trim();
        const color = document.getElementById('edit-color').value;
        const target = parseInt(document.getElementById('edit-target').value);
        
        if (name && !isNaN(target) && target >= 1 && target <= 7) {
            habits.updateHabit(id, { name, color, target: target });
            document.body.removeChild(modal);
            render(filterColor.value, filterBehind.checked);
        } else {
            alert('Invalid input');
        }
    };

    modal.querySelector('#cancel-edit').onclick = () => {
        document.body.removeChild(modal);
    };
}

init();
