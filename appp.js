 const API_KEY = "bd5e378503939ddaee76f12ad7a97608";
    let unit = "C";
    let lastData = null;

    function setUnit(u) {
        unit = u;
        document.getElementById("btn-c").classList.toggle("active", u === "C");
        document.getElementById("btn-f").classList.toggle("active", u === "F");
        if (lastData) renderData(lastData);
    }

    function toF(c) { return Math.round(c * 9/5 + 32); }
    function fmt(c) { return unit === "C" ? Math.round(c) + "°" : toF(c) + "°"; }

    function updateBackground(condition) {
        const body = document.body;
        const gradients = {
            Clear: "linear-gradient(135deg, #FF8C00 0%, #FDB813 100%)",
            Clouds: "linear-gradient(135deg, #606c88 0%, #3f4c6b 100%)",
            Rain: "linear-gradient(135deg, #203a43 0%, #2c5364 100%)",
            Snow: "linear-gradient(135deg, #83a4d4 0%, #b6fbff 100%)",
            Thunderstorm: "linear-gradient(135deg, #0f0c29 0%, #302b63 100%)",
            Default: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
        };
        body.style.background = gradients[condition] || gradients.Default;
    }

    function getLucideIcon(id) {
        if (id >= 200 && id < 300) return "cloud-lightning";
        if (id >= 300 && id < 600) return "cloud-rain";
        if (id >= 600 && id < 700) return "snowflake";
        if (id >= 700 && id < 800) return "cloud-fog";
        if (id === 800) return "sun";
        return "cloud";
    }

    function renderData(data) {
        const { current, forecast } = data;
        
        // Background update
        updateBackground(current.weather[0].main);

        // Header
        document.getElementById("city-label").textContent = current.name;
        document.getElementById("date-label").textContent = new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
        
        // Main Temp
        const iconName = getLucideIcon(current.weather[0].id);
        document.getElementById("w-icon").innerHTML = `<i data-lucide="${iconName}" class="w-icon-large"></i>`;
        document.getElementById("w-temp").textContent = fmt(current.main.temp);
        document.getElementById("w-desc").textContent = current.weather[0].description;
        
        // Stats
        document.getElementById("s-feels").textContent = fmt(current.main.feels_like);
        document.getElementById("s-hum").textContent = current.main.humidity + "%";
        document.getElementById("s-wind").textContent = Math.round(current.wind.speed * 3.6) + " km/h";
        
        document.getElementById("main-card").style.display = "block";

        // Forecast
        const fcRow = document.getElementById("forecast-row");
        fcRow.style.display = "flex";
        if (forecast) {
            const filteredDays = forecast.list.filter((_, index) => index % 8 === 0).slice(0, 5);
            fcRow.innerHTML = filteredDays.map(day => `
                <div class="fc-card">
                    <div class="fc-day">${new Date(day.dt * 1000).toLocaleDateString("en-US", { weekday: "short" })}</div>
                    <i data-lucide="${getLucideIcon(day.weather[0].id)}"></i>
                    <div class="fc-temp">${fmt(day.main.temp)}</div>
                </div>
            `).join("");
        }

        // Re-render Lucide icons
        lucide.createIcons();
    }

    async function search() {
        const city = document.getElementById("city-input").value.trim();
        if (!city) return;

        document.getElementById("error-msg").style.display = "none";
        document.getElementById("loading").style.display = "block";

        try {
            const [curRes, fcRes] = await Promise.all([
                fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`),
                fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`)
            ]);

            if (!curRes.ok) throw new Error("City not found");
            
            const current = await curRes.json();
            const forecast = await fcRes.json();
            
            lastData = { current, forecast };
            renderData(lastData);
        } catch (e) {
            document.getElementById("error-msg").textContent = e.message;
            document.getElementById("error-msg").style.display = "block";
        } finally {
            document.getElementById("loading").style.display = "none";
        }
    }

    document.getElementById("search-btn").addEventListener("click", search);
    document.getElementById("city-input").addEventListener("keypress", (e) => e.key === "Enter" && search());
    
    // Initialize Lucide
    lucide.createIcons();