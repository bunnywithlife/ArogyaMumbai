const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");

if (header && menuToggle) {
    menuToggle.addEventListener("click", () => {
        const isOpen = header.classList.toggle("open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });

    document.querySelectorAll(".main-nav a").forEach((link) => {
        link.addEventListener("click", () => {
            header.classList.remove("open");
            menuToggle.setAttribute("aria-expanded", "false");
        });
    });
}

const locationForm = document.querySelector("#hospital-location-form");

if (locationForm) {
    const locationButton = locationForm.querySelector("button");
    const latitudeInput = locationForm.querySelector('[name="lat"]');
    const longitudeInput = locationForm.querySelector('[name="lng"]');
    const locationMessage = document.querySelector("#location-message");

    locationButton.addEventListener("click", () => {
        if (!navigator.geolocation) {
            locationMessage.textContent = "Location is not supported by this browser. Showing hospitals near Mumbai.";
            return;
        }

        locationButton.disabled = true;
        locationButton.textContent = "Finding your location...";
        locationMessage.textContent = "Please allow location access in your browser.";

        navigator.geolocation.getCurrentPosition(
            (position) => {
                latitudeInput.value = position.coords.latitude;
                longitudeInput.value = position.coords.longitude;
                locationForm.submit();
            },
            () => {
                locationButton.disabled = false;
                locationButton.textContent = "Use my location";
                locationMessage.textContent = "Location was not available. Showing hospitals near Mumbai.";
            },
            { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
        );
    });
}
