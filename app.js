// ==================== FITSCREEN v2 APP ====================

// Configuration des exercices
const EXERCISES = {
    pushups: {
        name: 'Pompes',
        emoji: '💪',
        minutesPerRep: 5,
        repsToUnlock: 10,
        mode: 'reps',
        unit: 'répétitions'
    },
    situps: {
        name: 'Abdos',
        emoji: '🦾',
        minutesPerRep: 4,
        repsToUnlock: 10,
        mode: 'reps',
        unit: 'répétitions'
    },
    pullups: {
        name: 'Tractions',
        emoji: '🏋️',
        minutesPerRep: 5,
        repsToUnlock: 10,
        mode: 'reps',
        unit: 'répétitions'
    },
    running: {
        name: 'Course/Marche',
        emoji: '🏃',
        minutesPerKm: 10,
        repsToUnlock: 1, // 1 km pour débloquer
        mode: 'distance',
        unit: 'kilomètres'
    }
};

// État de l'application
let state = {
    currentScreen: 'lock',
    exerciseType: 'pushups',
    repCount: 0,
    earnedMinutes: 0,
    unlockedMinutes: 0,
    isCameraActive: false,
    isInDownPosition: false,
    stream: null,
    countdownInterval: null,
    countdownSeconds: 0,
    // Course
    isRunning: false,
    totalDistance: 0,
    watchId: null,
    lastPosition: null
};

// Éléments DOM
const screens = {
    lock: document.getElementById('lockScreen'),
    workout: document.getElementById('workoutScreen'),
    unlocked: document.getElementById('unlockedScreen')
};

const repMode = document.getElementById('repMode');
const runMode = document.getElementById('runMode');

// ==================== NAVIGATION ====================
function showScreen(screenName) {
    Object.keys(screens).forEach(key => screens[key].classList.remove('active'));
    screens[screenName].classList.add('active');
    state.currentScreen = screenName;
}

// ==================== SÉLECTION D'EXERCICE ====================
document.querySelectorAll('.exercise-card').forEach(card => {
    card.addEventListener('click', () => {
        document.querySelectorAll('.exercise-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        state.exerciseType = card.dataset.exercise;
    });
});

// ==================== CAMÉRA & DÉTECTION DE MOUVEMENT ====================
async function startCamera() {
    try {
        state.stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'user', width: 640, height: 480 },
            audio: false
        });
        
        const video = document.getElementById('video');
        video.srcObject = state.stream;
        state.isCameraActive = true;
        
        startMotionDetection();
        
        document.getElementById('postureFeedback').textContent = '👀 Analyse de ta posture...';
        document.getElementById('postureFeedback').className = 'posture-ready';
    } catch (err) {
        alert('Impossible d\'accéder à la caméra. Vérifie les permissions.');
        console.error(err);
    }
}

function stopCamera() {
    if (state.stream) {
        state.stream.getTracks().forEach(track => track.stop());
        state.stream = null;
        state.isCameraActive = false;
    }
}

// Détection de mouvement par différence de frames
let previousFrame = null;
let motionThreshold = 30;
let repInProgress = false;
let cooldownFrames = 0;
const COOLDOWN = 15;

function startMotionDetection() {
    const video = document.getElementById('video');
    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = 640;
    canvas.height = 480;
    
    function detectMotion() {
        if (!state.isCameraActive) return;
        if (EXERCISES[state.exerciseType].mode !== 'reps') {
            requestAnimationFrame(detectMotion);
            return;
        }
        
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const currentFrame = ctx.getImageData(0, 0, canvas.width, canvas.height);
        
        if (previousFrame && cooldownFrames <= 0) {
            const motionLevel = compareFrames(previousFrame, currentFrame);
            
            if (motionLevel > motionThreshold && !repInProgress) {
                repInProgress = true;
            } else if (motionLevel < motionThreshold / 2 && repInProgress) {
                repInProgress = false;
                registerRep();
                cooldownFrames = COOLDOWN;
            }
            
            const feedback = document.getElementById('postureFeedback');
            if (motionLevel > motionThreshold) {
                feedback.textContent = '💪 Mouvement détecté ! Continue !';
                feedback.className = 'posture-detected';
            } else if (repInProgress) {
                feedback.textContent = '🔄 En cours... Vas-y à fond !';
                feedback.className = 'posture-ready';
            } else {
                feedback.textContent = '⏳ Prêt pour la prochaine répétition';
                feedback.className = 'posture-ready';
            }
        }
        
        if (cooldownFrames > 0) cooldownFrames--;
        previousFrame = currentFrame;
        
        requestAnimationFrame(detectMotion);
    }
    
    detectMotion();
}

function compareFrames(frame1, frame2) {
    let diff = 0;
    const pixels1 = frame1.data;
    const pixels2 = frame2.data;
    const step = 4;
    
    for (let i = 0; i < pixels1.length; i += step * 4) {
        diff += Math.abs(pixels1[i] - pixels2[i]);
    }
    
    return diff / (pixels1.length / (step * 4));
}

function registerRep() {
    const exercise = EXERCISES[state.exerciseType];
    state.repCount++;
    state.earnedMinutes += exercise.minutesPerRep;
    
    updateRepUI();
    
    if (navigator.vibrate) {
        navigator.vibrate(100);
    }
    
    const feedback = document.getElementById('postureFeedback');
    feedback.textContent = `✅ +${exercise.minutesPerRep} min ! (${state.repCount} reps)`;
    feedback.className = 'posture-detected';
    
    setTimeout(() => {
        feedback.className = 'posture-ready';
    }, 1000);
}

function updateRepUI() {
    const exercise = EXERCISES[state.exerciseType];
    
    document.getElementById('repCount').textContent = state.repCount;
    document.getElementById('workoutEarned').textContent = state.earnedMinutes + ' min';
    document.getElementById('repUnit').textContent = exercise.unit;
    document.getElementById('progressUnit').textContent = exercise.unit;
    
    const progress = Math.min((state.repCount / exercise.repsToUnlock) * 100, 100);
    document.getElementById('progressFill').style.width = progress + '%';
    document.getElementById('currentProgress').textContent = Math.min(state.repCount, exercise.repsToUnlock);
    
    if (state.repCount >= exercise.repsToUnlock) {
        const unlockBtn = document.getElementById('unlockNow');
        unlockBtn.disabled = false;
        unlockBtn.style.animation = 'pulse 1s infinite';
        document.getElementById('unlockMinutes').textContent = state.earnedMinutes;
    }
}

// ==================== MODE COURSE/MARCHE (GPS) ====================
function startRunning() {
    if (!navigator.geolocation) {
        alert('Géolocalisation non disponible sur cet appareil.');
        return;
    }
    
    state.isRunning = true;
    state.totalDistance = 0;
    state.lastPosition = null;
    
    document.getElementById('startRun').classList.add('hidden');
    document.getElementById('stopRun').classList.remove('hidden');
    document.getElementById('gpsStatus').textContent = '📍 GPS actif - En cours de course...';
    document.getElementById('gpsStatus').className = 'gps-active';
    
    const options = {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
    };
    
    state.watchId = navigator.geolocation.watchPosition(
        (position) => {
            if (state.lastPosition && state.isRunning) {
                const distance = calculateDistance(
                    state.lastPosition.lat,
                    state.lastPosition.lng,
                    position.coords.latitude,
                    position.coords.longitude
                );
                
                state.totalDistance += distance;
                state.earnedMinutes = Math.floor(state.totalDistance * EXERCISES.running.minutesPerKm);
                
                updateRunUI();
            }
            state.lastPosition = {
                lat: position.coords.latitude,
                lng: position.coords.longitude
            };
        },
        (error) => {
            document.getElementById('gpsStatus').textContent = '⚠️ Erreur GPS : ' + error.message;
            document.getElementById('gpsStatus').className = 'gps-waiting';
        },
        options
    );
}

function stopRunning() {
    state.isRunning = false;
    
    if (state.watchId !== null) {
        navigator.geolocation.clearWatch(state.watchId);
        state.watchId = null;
    }
    
    document.getElementById('startRun').classList.remove('hidden');
    document.getElementById('stopRun').classList.add('hidden');
    document.getElementById('gpsStatus').textContent = '📍 Course arrêtée';
    document.getElementById('gpsStatus').className = 'gps-waiting';
    
    updateRunUI();
    updateRepUI();
}

function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Rayon de la Terre en km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
        Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

function updateRunUI() {
    document.getElementById('distanceDisplay').textContent = state.totalDistance.toFixed(2);
    document.getElementById('runEarnedDisplay').textContent = state.earnedMinutes;
    document.getElementById('workoutEarned').textContent = state.earnedMinutes + ' min';
    
    // Mettre à jour la barre de progression
    const target = EXERCISES.running.repsToUnlock;
    state.repCount = state.totalDistance; // Pour la compatibilité
    document.getElementById('repCount').textContent = state.totalDistance.toFixed(2);
    document.getElementById('repUnit').textContent = 'km';
    document.getElementById('progressUnit').textContent = 'km';
    
    const progress = Math.min((state.totalDistance / target) * 100, 100);
    document.getElementById('progressFill').style.width = progress + '%';
    document.getElementById('currentProgress').textContent = state.totalDistance.toFixed(1);
    
    if (state.totalDistance >= target) {
        const unlockBtn = document.getElementById('unlockNow');
        unlockBtn.disabled = false;
        unlockBtn.style.animation = 'pulse 1s infinite';
        document.getElementById('unlockMinutes').textContent = state.earnedMinutes;
    }
}

// ==================== GESTION DU TEMPS DÉBLOQUÉ ====================
function unlockScreen() {
    stopCamera();
    stopRunningSilent();
    state.unlockedMinutes = state.earnedMinutes;
    state.countdownSeconds = state.unlockedMinutes * 60;
    
    document.getElementById('grantedTime').textContent = state.unlockedMinutes;
    
    showScreen('unlocked');
    startCountdown();
}

function stopRunningSilent() {
    if (state.isRunning) {
        state.isRunning = false;
        if (state.watchId !== null) {
            navigator.geolocation.clearWatch(state.watchId);
            state.watchId = null;
        }
    }
}

function startCountdown() {
    updateCountdownDisplay();
    
    state.countdownInterval = setInterval(() => {
        state.countdownSeconds--;
        updateCountdownDisplay();
        
        if (state.countdownSeconds <= 0) {
            clearInterval(state.countdownInterval);
            lockScreen();
        }
    }, 1000);
}

function updateCountdownDisplay() {
    const minutes = Math.floor(state.countdownSeconds / 60);
    const seconds = state.countdownSeconds % 60;
    document.getElementById('countdown').textContent = 
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function lockScreen() {
    if (state.countdownInterval) {
        clearInterval(state.countdownInterval);
    }
    
    stopCamera();
    stopRunningSilent();
    
    // Reset
    state.repCount = 0;
    state.earnedMinutes = 0;
    state.unlockedMinutes = 0;
    state.countdownSeconds = 0;
    state.totalDistance = 0;
    state.lastPosition = null;
    previousFrame = null;
    
    // Reset UI
    document.getElementById('repCount').textContent = '0';
    document.getElementById('workoutEarned').textContent = '0 min';
    document.getElementById('progressFill').style.width = '0%';
    document.getElementById('currentProgress').textContent = '0';
    document.getElementById('unlockNow').disabled = true;
    document.getElementById('unlockNow').style.animation = '';
    document.getElementById('earnedMinutes').textContent = '0';
    document.getElementById('distanceDisplay').textContent = '0.00';
    document.getElementById('runEarnedDisplay').textContent = '0';
    document.getElementById('startRun').classList.remove('hidden');
    document.getElementById('stopRun').classList.add('hidden');
    document.getElementById('repUnit').textContent = 'répétitions';
    document.getElementById('progressUnit').textContent = 'répétitions';
    
    updateExerciseUI();
    showScreen('lock');
}

// ==================== MISE À JOUR DE L'INTERFACE EXERCICE ====================
function updateExerciseUI() {
    const exercise = EXERCISES[state.exerciseType];
    
    document.getElementById('exerciseTitle').textContent = exercise.name.toUpperCase();
    document.getElementById('totalNeeded').textContent = exercise.repsToUnlock;
    document.getElementById('repUnit').textContent = exercise.unit;
    document.getElementById('progressUnit').textContent = exercise.unit;
    
    // Mode répétitions vs distance
    if (exercise.mode === 'distance') {
        repMode.classList.add('hidden');
        runMode.classList.remove('hidden');
        document.getElementById('repCount').textContent = '0.00';
    } else {
        repMode.classList.remove('hidden');
        runMode.classList.add('hidden');
        document.getElementById('repCount').textContent = '0';
    }
    
    // Reset compteurs
    state.repCount = 0;
    state.earnedMinutes = 0;
    state.totalDistance = 0;
    state.lastPosition = null;
    
    document.getElementById('workoutEarned').textContent = '0 min';
    document.getElementById('progressFill').style.width = '0%';
    document.getElementById('currentProgress').textContent = '0';
    document.getElementById('unlockNow').disabled = true;
    document.getElementById('unlockNow').style.animation = '';
}

// ==================== EVENT LISTENERS ====================
document.getElementById('startWorkout').addEventListener('click', () => {
    updateExerciseUI();
    showScreen('workout');
    
    const exercise = EXERCISES[state.exerciseType];
    if (exercise.mode === 'reps') {
        startCamera();
    }
});

document.getElementById('backBtn').addEventListener('click', () => {
    stopCamera();
    stopRunningSilent();
    lockScreen();
});

document.getElementById('switchExercise').addEventListener('click', () => {
    const exercises = Object.keys(EXERCISES);
    const currentIndex = exercises.indexOf(state.exerciseType);
    const nextIndex = (currentIndex + 1) % exercises.length;
    state.exerciseType = exercises[nextIndex];
    
    // Mettre à jour la sélection sur l'écran de verrouillage
    document.querySelectorAll('.exercise-card').forEach(c => c.classList.remove('selected'));
    document.querySelector(`[data-exercise="${state.exerciseType}"]`).classList.add('selected');
    
    // Mettre à jour le label du bouton
    const nextAfter = exercises[(nextIndex + 1) % exercises.length];
    document.getElementById('switchLabel').textContent = EXERCISES[nextAfter].name;
    
    // Arrêter la course si on change
    stopRunningSilent();
    
    updateExerciseUI();
    
    // Relancer la caméra si mode reps
    if (EXERCISES[state.exerciseType].mode === 'reps') {
        stopCamera();
        startCamera();
    }
});

document.getElementById('startRun').addEventListener('click', startRunning);
document.getElementById('stopRun').addEventListener('click', stopRunning);

document.getElementById('unlockNow').addEventListener('click', () => {
    const exercise = EXERCISES[state.exerciseType];
    if (state.repCount >= exercise.repsToUnlock || state.totalDistance >= exercise.repsToUnlock) {
        unlockScreen();
    }
});

document.getElementById('useTime').addEventListener('click', () => {
    alert(`✅ Profite de tes ${state.unlockedMinutes} minutes !\n\nDans une vraie app, ici on te laisserait utiliser ton téléphone normalement.`);
    lockScreen();
});

document.getElementById('lockAgain').addEventListener('click', () => {
    lockScreen();
});

// ==================== INITIALISATION ====================
document.getElementById('totalNeeded').textContent = EXERCISES.pushups.repsToUnlock;
document.getElementById('switchLabel').textContent = EXERCISES.situps.name;
showScreen('lock');

// Bloquer le retour
window.addEventListener('beforeunload', (e) => {
    e.preventDefault();
    e.returnValue = 'Tu vas perdre ton temps gagné !';
});

console.log('🏋️ FitScreen v2 ready!');