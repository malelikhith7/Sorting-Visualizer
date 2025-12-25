const container = document.getElementById('visualizer-container');
const algoSelect = document.getElementById('algorithm');
const speedInput = document.getElementById('speed');
const sizeInput = document.getElementById('size');
const randomizeBtn = document.getElementById('randomize');
const startBtn = document.getElementById('start');
const resetBtn = document.getElementById('reset');
const applyCustomBtn = document.getElementById('apply-custom');
const customArrayInput = document.getElementById('custom-array');
const comparisonsEl = document.getElementById('comparisons');
const swapsEl = document.getElementById('swaps');
const complexityEl = document.getElementById('complexity');

let array = [];
let comparisons = 0;
let swaps = 0;
let isSorting = false;
let stopSorting = false;

const COMPLEXITY_MAP = {
    'bubble': 'O(n²)',
    'selection': 'O(n²)',
    'quick': 'O(n log n)',
    'merge': 'O(n log n)'
};

// Initialize
function init() {
    generateArray();
    updateComplexity();

    randomizeBtn.addEventListener('click', () => {
        if (isSorting) return;
        generateArray();
    });

    startBtn.addEventListener('click', startSortingAction);

    resetBtn.addEventListener('click', () => {
        if (isSorting) {
            stopSorting = true;
        } else {
            generateArray();
        }
    });

    sizeInput.addEventListener('input', () => {
        if (isSorting) return;
        generateArray();
    });

    algoSelect.addEventListener('change', updateComplexity);

    applyCustomBtn.addEventListener('click', () => {
        if (isSorting) return;
        applyCustomArray();
    });
}

function updateComplexity() {
    complexityEl.textContent = COMPLEXITY_MAP[algoSelect.value];
}

function generateArray() {
    const size = parseInt(sizeInput.value);
    const newArray = [];
    for (let i = 0; i < size; i++) {
        newArray.push(Math.floor(Math.random() * 90) + 10);
    }
    renderArray(newArray);
}

function applyCustomArray() {
    const input = customArrayInput.value;
    if (!input.trim()) return;

    const newArray = input.split(',')
        .map(item => item.trim())
        .filter(item => item !== '')
        .map(Number)
        .filter(num => !isNaN(num) && num > 0);

    if (newArray.length < 2) {
        alert('Please enter at least 2 numbers separated by commas.');
        return;
    }

    renderArray(newArray);
}

function renderArray(newArray) {
    array = [...newArray];
    container.innerHTML = '';
    comparisons = 0;
    swaps = 0;
    updateStats();

    // Adjust size slider to match custom array length
    sizeInput.value = array.length;

    for (let i = 0; i < array.length; i++) {
        const val = array[i];
        const bar = document.createElement('div');
        // If custom array has large numbers, we should normalize them to 100%
        const maxVal = Math.max(...array);
        const displayHeight = (val / maxVal) * 95 + 5; // Min 5% height

        bar.style.height = `${displayHeight}%`;
        bar.classList.add('bar');
        bar.id = `bar-${i}`;
        // Add value label for small arrays
        if (array.length <= 20) {
            const label = document.createElement('span');
            label.textContent = val;
            label.style.position = 'absolute';
            label.style.bottom = '-20px';
            label.style.left = '50%';
            label.style.transform = 'translateX(-50%)';
            label.style.fontSize = '10px';
            label.style.color = 'var(--text-muted)';
            bar.style.position = 'relative';
            bar.appendChild(label);
        }
        container.appendChild(bar);
    }
}

function updateStats() {
    comparisonsEl.textContent = comparisons;
    swapsEl.textContent = swaps;
}

function sleep(ms) {
    // Inverse speed input for better UX (higher value = faster)
    const delay = 101 - parseInt(speedInput.value);
    return new Promise(resolve => setTimeout(resolve, delay));
}

async function startSortingAction() {
    if (isSorting) return;

    isSorting = true;
    stopSorting = false;
    toggleControls(true);

    const algo = algoSelect.value;

    switch (algo) {
        case 'bubble':
            await bubbleSort();
            break;
        case 'selection':
            await selectionSort();
            break;
        case 'quick':
            await quickSort(0, array.length - 1);
            break;
        case 'merge':
            await mergeSort(0, array.length - 1);
            break;
    }

    if (!stopSorting) {
        markAllSorted();
    }

    isSorting = false;
    toggleControls(false);
}

function toggleControls(disable) {
    randomizeBtn.disabled = disable;
    startBtn.disabled = disable;
    algoSelect.disabled = disable;
    sizeInput.disabled = disable;
}

function markAllSorted() {
    const bars = document.getElementsByClassName('bar');
    for (let bar of bars) {
        bar.classList.add('sorted');
    }
}

async function swapElements(i, j) {
    if (stopSorting) return;

    const bar1 = document.getElementById(`bar-${i}`);
    const bar2 = document.getElementById(`bar-${j}`);

    bar1.classList.add('swapping');
    bar2.classList.add('swapping');

    await sleep();

    let temp = array[i];
    array[i] = array[j];
    array[j] = temp;

    bar1.style.height = `${array[i]}%`;
    bar2.style.height = `${array[j]}%`;

    swaps++;
    updateStats();

    await sleep();

    bar1.classList.remove('swapping');
    bar2.classList.remove('swapping');
}

async function compareElements(i, j) {
    if (stopSorting) return;

    const bar1 = document.getElementById(`bar-${i}`);
    const bar2 = document.getElementById(`bar-${j}`);

    if (bar1) bar1.classList.add('comparing');
    if (bar2) bar2.classList.add('comparing');

    comparisons++;
    updateStats();

    await sleep();

    if (bar1) bar1.classList.remove('comparing');
    if (bar2) bar2.classList.remove('comparing');
}

// Algorithms

async function bubbleSort() {
    const n = array.length;
    for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
            if (stopSorting) return;
            await compareElements(j, j + 1);
            if (array[j] > array[j + 1]) {
                await swapElements(j, j + 1);
            }
        }
    }
}

async function selectionSort() {
    const n = array.length;
    for (let i = 0; i < n - 1; i++) {
        let minIdx = i;
        for (let j = i + 1; j < n; j++) {
            if (stopSorting) return;
            await compareElements(minIdx, j);
            if (array[j] < array[minIdx]) {
                minIdx = j;
            }
        }
        if (minIdx !== i) {
            await swapElements(i, minIdx);
        }
    }
}

async function quickSort(low, high) {
    if (low < high) {
        let pi = await partition(low, high);
        if (stopSorting) return;
        await quickSort(low, pi - 1);
        await quickSort(pi + 1, high);
    }
}

async function partition(low, high) {
    let pivot = array[high];
    let i = low - 1;

    for (let j = low; j < high; j++) {
        if (stopSorting) return -1;
        await compareElements(j, high);
        if (array[j] < pivot) {
            i++;
            await swapElements(i, j);
        }
    }
    await swapElements(i + 1, high);
    return i + 1;
}

async function mergeSort(l, r) {
    if (l < r) {
        let m = Math.floor(l + (r - l) / 2);
        await mergeSort(l, m);
        await mergeSort(m + 1, r);
        if (stopSorting) return;
        await merge(l, m, r);
    }
}

async function merge(l, m, r) {
    let n1 = m - l + 1;
    let n2 = r - m;

    let L = new Array(n1);
    let R = new Array(n2);

    for (let i = 0; i < n1; i++) L[i] = array[l + i];
    for (let j = 0; j < n2; j++) R[j] = array[m + 1 + j];

    let i = 0, j = 0, k = l;

    while (i < n1 && j < n2) {
        if (stopSorting) return;
        await compareElements(l + i, m + 1 + j);
        if (L[i] <= R[j]) {
            array[k] = L[i];
            i++;
        } else {
            array[k] = R[j];
            j++;
        }

        const bar = document.getElementById(`bar-${k}`);
        bar.style.height = `${array[k]}%`;
        bar.classList.add('swapping');
        swaps++;
        updateStats();
        await sleep();
        bar.classList.remove('swapping');
        k++;
    }

    while (i < n1) {
        if (stopSorting) return;
        array[k] = L[i];
        const bar = document.getElementById(`bar-${k}`);
        bar.style.height = `${array[k]}%`;
        bar.classList.add('swapping');
        swaps++;
        updateStats();
        await sleep();
        bar.classList.remove('swapping');
        i++;
        k++;
    }

    while (j < n2) {
        if (stopSorting) return;
        array[k] = R[j];
        const bar = document.getElementById(`bar-${k}`);
        bar.style.height = `${array[k]}%`;
        bar.classList.add('swapping');
        swaps++;
        updateStats();
        await sleep();
        bar.classList.remove('swapping');
        j++;
        k++;
    }
}

// Start
init();
