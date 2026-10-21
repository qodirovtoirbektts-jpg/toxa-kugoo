// Kugoo Kirin Interactive App Logic

document.addEventListener('DOMContentLoaded', () => {
  // Toast notification
  const toast = document.getElementById('cyberToast');
  function showToast(msg) {
    if (!toast) return;
    toast.querySelector('.toast-msg').textContent = msg;
    toast.classList.add('active');
    setTimeout(() => {
      toast.classList.remove('active');
    }, 3000);
  }

  // Add to cart buttons
  const addCartBtns = document.querySelectorAll('.add-cart-btn');
  addCartBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const name = btn.getAttribute('data-name');
      showToast(`${name} added to cart!`);
    });
  });

  // Color picker
  const colorBtns = document.querySelectorAll('.color-btn');
  const deck = document.querySelector('.scooter-deck');
  colorBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      colorBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const color = btn.getAttribute('data-color');
      if (deck) {
        if (color === 'volt') {
          deck.style.background = 'linear-gradient(90deg, #1f232e 0%, #ffb703 100%)';
        } else if (color === 'obsidian') {
          deck.style.background = 'linear-gradient(90deg, #111318 0%, #303542 100%)';
        } else {
          deck.style.background = 'linear-gradient(90deg, #4b5262 0%, #9da7b8 100%)';
        }
      }
    });
  });

  // Range & Savings Calculator
  const distanceRange = document.getElementById('commuteDistanceRange');
  const distanceVal = document.getElementById('commuteDistanceVal');
  const weightRange = document.getElementById('riderWeightRange');
  const weightVal = document.getElementById('riderWeightVal');
  const modeBtns = document.querySelectorAll('#modeToggles .mode-btn');

  const batteryUsedVal = document.getElementById('batteryUsedVal');
  const fuelSavingsVal = document.getElementById('fuelSavingsVal');
  const co2SavedVal = document.getElementById('co2SavedVal');

  let currentMode = 'standard';

  modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      modeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentMode = btn.getAttribute('data-mode');
      calculateCommute();
    });
  });

  function calculateCommute() {
    const dist = parseInt(distanceRange.value) || 22;
    const weight = parseInt(weightRange.value) || 75;

    distanceVal.textContent = `${dist} KM`;
    weightVal.textContent = `${weight} KG`;

    // Mode factor
    let modeMultiplier = 1.0;
    if (currentMode === 'eco') modeMultiplier = 0.8;
    if (currentMode === 'turbo') modeMultiplier = 1.35;

    // Weight factor (normalized around 75kg)
    const weightFactor = 1 + ((weight - 75) * 0.005);

    // Battery capacity: 80km range
    const effectiveRange = 80 / (modeMultiplier * weightFactor);
    const batteryPercent = Math.min(100, Math.round((dist / effectiveRange) * 100));

    batteryUsedVal.textContent = `${batteryPercent}%`;

    // Annual fuel savings: ~250 work days * distance * gas cost
    const annualKm = dist * 250;
    const annualSavings = Math.round(annualKm * 0.32);
    fuelSavingsVal.textContent = `$${annualSavings.toLocaleString()}`;

    // CO2 prevented
    const co2Kg = Math.round(annualKm * 0.075);
    co2SavedVal.textContent = `${co2Kg} kg`;
  }

  if (distanceRange) distanceRange.addEventListener('input', calculateCommute);
  if (weightRange) weightRange.addEventListener('input', calculateCommute);

  // Buy now trigger
  const buyNowBtn = document.getElementById('buyNowBtn');
  if (buyNowBtn) {
    buyNowBtn.addEventListener('click', () => {
      showToast('Kugoo G3 Pro reserved with Free 5A Fast-Charger!');
    });
  }
});
