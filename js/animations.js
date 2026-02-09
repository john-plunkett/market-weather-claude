/**
 * Weather Animations Module
 * Handles visual weather effects
 */

const WeatherAnimations = {
    /**
     * Initialize clouds
     */
    initClouds() {
        const cloudsContainer = document.getElementById('clouds');
        cloudsContainer.innerHTML = '';

        for (let i = 1; i <= 3; i++) {
            const cloud = document.createElement('div');
            cloud.className = `cloud cloud-${i}`;
            cloudsContainer.appendChild(cloud);
        }
    },

    /**
     * Create rain effect
     */
    createRain(intensity = 'normal') {
        const rainContainer = document.getElementById('rain');
        rainContainer.innerHTML = '';

        const dropCount = intensity === 'heavy' ? 100 : intensity === 'light' ? 30 : 60;

        for (let i = 0; i < dropCount; i++) {
            const drop = document.createElement('div');
            drop.className = 'raindrop';
            drop.style.left = `${Math.random() * 100}%`;
            drop.style.animationDuration = `${0.5 + Math.random() * 0.5}s`;
            drop.style.animationDelay = `${Math.random() * 2}s`;
            drop.style.opacity = 0.3 + Math.random() * 0.5;
            rainContainer.appendChild(drop);
        }

        rainContainer.classList.add('active');
    },

    /**
     * Stop rain
     */
    stopRain() {
        const rainContainer = document.getElementById('rain');
        rainContainer.classList.remove('active');
    },

    /**
     * Trigger lightning flash
     */
    triggerLightning() {
        const lightning = document.getElementById('lightning');
        lightning.classList.add('flash');
        setTimeout(() => lightning.classList.remove('flash'), 200);
    },

    /**
     * Start lightning loop for storms
     */
    startLightningLoop() {
        this.lightningInterval = setInterval(() => {
            if (Math.random() > 0.6) {
                this.triggerLightning();
            }
        }, 3000);
    },

    /**
     * Stop lightning loop
     */
    stopLightningLoop() {
        if (this.lightningInterval) {
            clearInterval(this.lightningInterval);
        }
    },

    /**
     * Show/hide sun
     */
    setSunVisibility(visible) {
        const sun = document.getElementById('sun');
        if (visible) {
            sun.classList.remove('hidden');
        } else {
            sun.classList.add('hidden');
        }
    },

    /**
     * Set cloud style (normal or stormy)
     */
    setCloudStyle(stormy) {
        const clouds = document.getElementById('clouds');
        if (stormy) {
            clouds.classList.add('stormy');
        } else {
            clouds.classList.remove('stormy');
        }
    },

    /**
     * Apply weather theme
     */
    applyWeatherTheme(condition) {
        const app = document.getElementById('app');

        // Remove all weather classes
        app.classList.remove('sunny', 'partly-cloudy', 'cloudy', 'rainy', 'stormy', 'hurricane');

        // Add current weather class
        const classMap = {
            'Sunny': 'sunny',
            'Partly Cloudy': 'partlyCloudy',
            'Cloudy': 'cloudy',
            'Rainy': 'rainy',
            'Stormy': 'stormy',
            'Hurricane': 'hurricane'
        };

        const weatherClass = classMap[condition] || 'cloudy';
        app.classList.add(weatherClass);

        // Apply effects based on condition
        this.initClouds();
        this.stopRain();
        this.stopLightningLoop();

        switch (condition) {
            case 'Sunny':
                this.setSunVisibility(true);
                this.setCloudStyle(false);
                break;
            case 'Partly Cloudy':
                this.setSunVisibility(true);
                this.setCloudStyle(false);
                break;
            case 'Cloudy':
                this.setSunVisibility(false);
                this.setCloudStyle(false);
                break;
            case 'Rainy':
                this.setSunVisibility(false);
                this.setCloudStyle(true);
                this.createRain('normal');
                break;
            case 'Stormy':
                this.setSunVisibility(false);
                this.setCloudStyle(true);
                this.createRain('heavy');
                this.startLightningLoop();
                break;
            case 'Hurricane':
                this.setSunVisibility(false);
                this.setCloudStyle(true);
                this.createRain('heavy');
                this.startLightningLoop();
                break;
        }
    },

    /**
     * Animate temperature change
     */
    animateTemperature(element, targetValue, duration = 1500) {
        const startValue = 0;
        const startTime = performance.now();

        const update = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const currentValue = Math.round(startValue + (targetValue - startValue) * easeOut);

            element.textContent = currentValue;

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        };

        requestAnimationFrame(update);
    }
};

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = WeatherAnimations;
}
