// Clock Functionality
function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    
    document.getElementById('hours').textContent = hours;
    document.getElementById('minutes').textContent = minutes;
    document.getElementById('seconds').textContent = seconds;
    
    // Update date
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('date').textContent = now.toLocaleDateString('en-US', options);
}

// Update clock immediately and then every second
updateClock();
setInterval(updateClock, 1000);

// Compass Functionality
let compassSupported = false;

function updateCompass(event) {
    if (!compassSupported) return;
    
    // Alpha: 0-360 degrees, compass heading (rotation around z-axis)
    let heading = event.alpha;
    
    if (heading === null || heading === undefined) {
        document.getElementById('compassHeading').textContent = 'N/A';
        return;
    }
    
    // Adjust for device orientation
    if (window.orientation !== undefined) {
        // iOS devices need adjustment based on orientation
        const orientation = window.orientation;
        if (orientation === 90) {
            heading = (heading + 90) % 360;
        } else if (orientation === -90) {
            heading = (heading - 90 + 360) % 360;
        } else if (orientation === 180) {
            heading = (heading + 180) % 360;
        }
    }
    
    // Rotate compass needle (0 degrees = North)
    const needle = document.getElementById('compassNeedle');
    needle.style.transform = `translate(-50%, -100%) rotate(${heading}deg)`;
    
    // Update heading display
    const headingRounded = Math.round(heading);
    document.getElementById('compassHeading').textContent = `${headingRounded}°`;
}

// Request permission and initialize compass
if (window.DeviceOrientationEvent) {
    // Check if permission is needed (iOS 13+)
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        // iOS 13+ requires permission
        document.addEventListener('click', function requestPermission() {
            DeviceOrientationEvent.requestPermission()
                .then(response => {
                    if (response === 'granted') {
                        window.addEventListener('deviceorientation', updateCompass);
                        compassSupported = true;
                    } else {
                        document.getElementById('compassHeading').textContent = 'Denied';
                    }
                })
                .catch(console.error);
            document.removeEventListener('click', requestPermission);
        }, { once: true });
    } else {
        // Android and older browsers
        window.addEventListener('deviceorientation', updateCompass);
        compassSupported = true;
    }
} else {
    document.getElementById('compassHeading').textContent = 'Not supported';
}

// Timer Functionality
let stopwatchRunning = false;
let countdownRunning = false;
let stopwatchStartTime = 0;
let stopwatchElapsed = 0;
let countdownTarget = 300000; // 5 minutes in milliseconds
let countdownRemaining = 300000;
let countdownStartTime = 0;
let animationFrameId = null;

// Mode switching
const stopwatchModeBtn = document.getElementById('stopwatchModeBtn');
const countdownModeBtn = document.getElementById('countdownModeBtn');
const stopwatchMode = document.getElementById('stopwatchMode');
const countdownMode = document.getElementById('countdownMode');

stopwatchModeBtn.addEventListener('click', () => {
    stopwatchModeBtn.classList.add('active');
    countdownModeBtn.classList.remove('active');
    stopwatchMode.classList.remove('hidden');
    countdownMode.classList.add('hidden');
    // Pause countdown when switching
    if (countdownRunning) {
        pauseCountdown();
    }
});

countdownModeBtn.addEventListener('click', () => {
    countdownModeBtn.classList.add('active');
    stopwatchModeBtn.classList.remove('active');
    countdownMode.classList.remove('hidden');
    stopwatchMode.classList.add('hidden');
    // Pause stopwatch when switching
    if (stopwatchRunning) {
        pauseStopwatch();
    }
});

// Stopwatch Functions
function formatTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const milliseconds = ms % 1000;
    
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(milliseconds).padStart(3, '0')}`;
}

function updateStopwatch() {
    if (!stopwatchRunning) return;
    
    const now = performance.now();
    const elapsed = stopwatchElapsed + (now - stopwatchStartTime);
    document.getElementById('stopwatchDisplay').textContent = formatTime(elapsed);
    
    animationFrameId = requestAnimationFrame(updateStopwatch);
}

function startStopwatch() {
    if (stopwatchRunning) return;
    
    stopwatchRunning = true;
    stopwatchStartTime = performance.now();
    document.getElementById('stopwatchStart').disabled = true;
    document.getElementById('stopwatchStop').disabled = false;
    
    updateStopwatch();
}

function pauseStopwatch() {
    if (!stopwatchRunning) return;
    
    stopwatchRunning = false;
    const now = performance.now();
    stopwatchElapsed += (now - stopwatchStartTime);
    document.getElementById('stopwatchStart').disabled = false;
    document.getElementById('stopwatchStop').disabled = true;
    
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }
}

function resetStopwatch() {
    stopwatchRunning = false;
    stopwatchElapsed = 0;
    document.getElementById('stopwatchDisplay').textContent = '00:00.000';
    document.getElementById('stopwatchStart').disabled = false;
    document.getElementById('stopwatchStop').disabled = true;
    
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }
}

// Countdown Functions
function parseTimeInput(input) {
    const parts = input.split(':');
    if (parts.length !== 2) return null;
    
    const minutes = parseInt(parts[0], 10);
    const seconds = parseInt(parts[1], 10);
    
    if (isNaN(minutes) || isNaN(seconds) || minutes < 0 || seconds < 0 || seconds >= 60) {
        return null;
    }
    
    return (minutes * 60 + seconds) * 1000;
}

function updateCountdown() {
    if (!countdownRunning) return;
    
    const now = performance.now();
    const elapsed = now - countdownStartTime;
    const remaining = countdownRemaining - elapsed;
    
    if (remaining <= 0) {
        document.getElementById('countdownDisplay').textContent = '00:00.000';
        pauseCountdown();
        resetCountdown();
        alert('Time is up!');
        return;
    }
    
    document.getElementById('countdownDisplay').textContent = formatTime(remaining);
    animationFrameId = requestAnimationFrame(updateCountdown);
}

function startCountdown() {
    if (countdownRunning) return;
    
    // Get time from input if not running
    const input = document.getElementById('countdownInput').value;
    const parsed = parseTimeInput(input);
    
    if (parsed === null) {
        alert('Please enter a valid time in MM:SS format (e.g., 05:30)');
        return;
    }
    
    countdownTarget = parsed;
    countdownRemaining = parsed;
    countdownRunning = true;
    countdownStartTime = performance.now();
    document.getElementById('countdownStart').disabled = true;
    document.getElementById('countdownStop').disabled = false;
    document.getElementById('countdownInput').disabled = true;
    
    updateCountdown();
}

function pauseCountdown() {
    if (!countdownRunning) return;
    
    countdownRunning = false;
    const now = performance.now();
    const elapsed = now - countdownStartTime;
    countdownRemaining -= elapsed;
    document.getElementById('countdownStart').disabled = false;
    document.getElementById('countdownStop').disabled = true;
    
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }
}

function resetCountdown() {
    countdownRunning = false;
    const input = document.getElementById('countdownInput').value;
    const parsed = parseTimeInput(input);
    if (parsed !== null) {
        countdownTarget = parsed;
        countdownRemaining = parsed;
    } else {
        countdownRemaining = countdownTarget;
    }
    document.getElementById('countdownDisplay').textContent = formatTime(countdownRemaining);
    document.getElementById('countdownStart').disabled = false;
    document.getElementById('countdownStop').disabled = true;
    document.getElementById('countdownInput').disabled = false;
    
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }
}

// Event Listeners
document.getElementById('stopwatchStart').addEventListener('click', startStopwatch);
document.getElementById('stopwatchStop').addEventListener('click', pauseStopwatch);
document.getElementById('stopwatchReset').addEventListener('click', resetStopwatch);

document.getElementById('countdownStart').addEventListener('click', startCountdown);
document.getElementById('countdownStop').addEventListener('click', pauseCountdown);
document.getElementById('countdownReset').addEventListener('click', resetCountdown);

// Update countdown display when input changes (if not running)
document.getElementById('countdownInput').addEventListener('input', function() {
    if (!countdownRunning) {
        const parsed = parseTimeInput(this.value);
        if (parsed !== null) {
            countdownTarget = parsed;
            countdownRemaining = parsed;
            document.getElementById('countdownDisplay').textContent = formatTime(parsed);
        }
    }
});

// Initialize countdown display
document.getElementById('countdownDisplay').textContent = formatTime(countdownTarget);
