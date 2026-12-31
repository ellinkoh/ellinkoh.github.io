// ---------- STARLIGHT CURSOR ----------

const oldCursor = document.querySelector(".viewfinder");

if (oldCursor) {
    oldCursor.remove();
}

const cursorStyle = document.createElement("style");

cursorStyle.textContent = `

    .starlight-cursor {
        position: fixed;
        top: 0;
        left: 0;
        width: 24px;
        height: 24px;
        display: grid;
        place-items: center;
        transform: translate(-50%, -50%);
        pointer-events: none;
        z-index: 10001;
        opacity: 0;
        filter: drop-shadow(0 0 5px #fff2d680);
    }

    .starlight-shape {
        width: 16px;
        height: 16px;
        background: #fff8e9;

        clip-path: polygon(
            50% 0%,
            61% 39%,
            100% 50%,
            61% 61%,
            50% 100%,
            39% 61%,
            0% 50%,
            39% 39%
        );

        transition:
            transform 0.25s ease,
            background 0.25s ease;
    }

    .starlight-glow {
        position: fixed;
        top: 0;
        left: 0;
        width: 230px;
        height: 230px;
        border-radius: 50%;
        pointer-events: none;
        transform: translate(-50%, -50%);
        z-index: 10000;
        opacity: 0;

        background: radial-gradient(
            circle,
            rgba(238, 222, 176, 0.20) 0%,
            rgba(238, 222, 176, 0.08) 35%,
            transparent 72%
        );

        transition: opacity 0.3s ease;
    }

    html.starlight-active,
    html.starlight-active body,
    html.starlight-active body * {
        cursor: none !important;
    }

    html.starlight-active .starlight-cursor,
    html.starlight-active .starlight-glow {
        opacity: 1;
    }

    .starlight-cursor.is-hovering .starlight-shape {
        transform: scale(1.65);
        background: #ffffff;
    }

    .starlight-cursor.is-flashing .starlight-shape {
        animation: starFlash 0.5s ease-out;
    }

    @keyframes starFlash {
        0% {
            transform: scale(1.4);
        }

        35% {
            transform: scale(3.2) rotate(30deg);
            background: #ffffff;
        }

        100% {
            transform: scale(1);
        }
    }

    body.credits-active .starlight-glow,
    html.starlight-credits .starlight-glow {
        opacity: 0;
    }

    body.credits-active .starlight-shape,
    html.starlight-credits .starlight-shape {
        background: #ffffff;
    }

    @media (prefers-reduced-motion: reduce) {
        .starlight-cursor,
        .starlight-glow {
            display: none !important;
        }
    }

`;

document.head.appendChild(cursorStyle);

const cursor = document.createElement("div");
cursor.className = "starlight-cursor";
cursor.setAttribute("aria-hidden", "true");

const star = document.createElement("span");
star.className = "starlight-shape";

cursor.appendChild(star);
document.body.appendChild(cursor);

const glow = document.createElement("div");
glow.className = "starlight-glow";
glow.setAttribute("aria-hidden", "true");

document.body.appendChild(glow);

const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

const finePointer = window.matchMedia(
    "(any-pointer: fine)"
);

let mouseX = 0;
let mouseY = 0;

let glowX = 0;
let glowY = 0;

let cursorVisible = false;
let glowFrame = 0;

function moveGlow() {

    glowX += (mouseX - glowX) * 0.16;
    glowY += (mouseY - glowY) * 0.16;

    glow.style.left = glowX + "px";
    glow.style.top = glowY + "px";

    const distance = Math.hypot(
        mouseX - glowX,
        mouseY - glowY
    );

    if (cursorVisible && distance > 0.3) {
        glowFrame = requestAnimationFrame(moveGlow);
    } else {
        glowFrame = 0;
    }
}

function hideCursor() {

    cursorVisible = false;

    document.documentElement.classList.remove(
        "starlight-active",
        "starlight-credits"
    );

    cancelAnimationFrame(glowFrame);
    glowFrame = 0;
}

function updateCursorTarget(target) {

    if (!(target instanceof Element)) {
        return false;
    }

    // Keep normal controls for videos and text fields.

    if (target.closest(
        "video, iframe, input, textarea, select, [contenteditable]"
    )) {
        hideCursor();
        return false;
    }

    const interactive = target.closest(
        "a[href], button:not([disabled]), summary, [role='button']"
    );

    cursor.classList.toggle(
        "is-hovering",
        Boolean(interactive)
    );

    document.documentElement.classList.toggle(
        "starlight-credits",
        Boolean(target.closest("#contact"))
    );

    return true;
}

document.addEventListener("pointermove", (event) => {

    if (
        event.pointerType !== "mouse" ||
        !finePointer.matches ||
        reduceMotion.matches
    ) {
        hideCursor();
        return;
    }

    if (!updateCursorTarget(event.target)) {
        return;
    }

    mouseX = event.clientX;
    mouseY = event.clientY;

    cursor.style.left = mouseX + "px";
    cursor.style.top = mouseY + "px";

    if (!cursorVisible) {

        glowX = mouseX;
        glowY = mouseY;

        glow.style.left = glowX + "px";
        glow.style.top = glowY + "px";

        cursorVisible = true;

        document.documentElement.classList.add(
            "starlight-active"
        );
    }

    if (!glowFrame) {
        glowFrame = requestAnimationFrame(moveGlow);
    }

});

document.addEventListener("pointerleave", hideCursor);
window.addEventListener("blur", hideCursor);
reduceMotion.addEventListener("change", hideCursor);
finePointer.addEventListener("change", hideCursor);

document.addEventListener("pointerout", (event) => {

    if (!event.relatedTarget) {
        hideCursor();
    }

});

window.addEventListener("scroll", () => {

    if (!cursorVisible) return;

    updateCursorTarget(
        document.elementFromPoint(mouseX, mouseY)
    );

}, { passive: true });


// ---------- WEBSITE ELEMENTS ----------

const clapper = document.querySelector("#clapperboard");
const home = document.querySelector("#home");
const curtain = document.querySelector("#curtain");
const contact = document.querySelector("#contact");
const replay = document.querySelector(".replay-link");


// ---------- SLATE MOVEMENT ----------

home.addEventListener("pointermove", (event) => {

    if (
        event.pointerType !== "mouse" ||
        reduceMotion.matches
    ) return;

    const rect = clapper.getBoundingClientRect();

    const x =
        event.clientX - rect.left - rect.width / 2;

    const y =
        event.clientY - rect.top - rect.height / 2;

    const rotateX = Math.max(
        -9, Math.min(9, -y / 30)
    );

    const rotateY = Math.max(
        -9, Math.min(9, x / 30)
    );

    clapper.style.setProperty(
        "--rx", rotateX + "deg"
    );

    clapper.style.setProperty(
        "--ry", rotateY + "deg"
    );

});

function resetSlateTilt() {

    clapper.style.setProperty("--rx", "0deg");
    clapper.style.setProperty("--ry", "0deg");

}

home.addEventListener(
    "pointerleave",
    resetSlateTilt
);


// ---------- CLAPPER SOUND ----------

let audioContext;

function playClap() {

    const AudioContextClass =
        window.AudioContext ||
        window.webkitAudioContext;

    if (!AudioContextClass) return;

    try {

        audioContext =
            audioContext || new AudioContextClass();

        audioContext.resume().then(() => {

            const sampleRate =
                audioContext.sampleRate;

            const buffer = audioContext.createBuffer(
                1,
                Math.round(sampleRate * 0.085),
                sampleRate
            );

            const data = buffer.getChannelData(0);

            for (let i = 0; i < data.length; i++) {

                const decay = Math.exp(
                    -i / (sampleRate * 0.012)
                );

                data[i] =
                    (Math.random() * 2 - 1) * decay;
            }

            const sound =
                audioContext.createBufferSource();

            const filter =
                audioContext.createBiquadFilter();

            const volume =
                audioContext.createGain();

            sound.buffer = buffer;

            filter.type = "bandpass";
            filter.frequency.value = 1800;

            volume.gain.value = 0.35;

            sound.connect(filter);
            filter.connect(volume);
            volume.connect(audioContext.destination);

            sound.start();

        }).catch(() => {});

    } catch (error) {}

}


// ---------- START THE STORY ----------

clapper.addEventListener("click", () => {

    if (
        clapper.classList.contains("is-clapping")
    ) return;

    resetSlateTilt();

    clapper.classList.add("is-clapping");

    playClap();

    if (cursorVisible && !reduceMotion.matches) {

        cursor.classList.remove("is-flashing");

        void cursor.offsetWidth;

        cursor.classList.add("is-flashing");

        setTimeout(() => {
            cursor.classList.remove("is-flashing");
        }, 500);

    }

    setTimeout(() => {

        document.querySelector("#experience")
            .scrollIntoView({

                behavior: reduceMotion.matches
                    ? "instant"
                    : "smooth"

            });

    }, 200);

    setTimeout(() => {

        clapper.classList.remove("is-clapping");

    }, 700);

});


// ---------- SIDEBAR NAVIGATION ----------

const sections = document.querySelectorAll(
    "main section[id], footer[id]"
);

const navLinks = document.querySelectorAll("nav a");

function updateNavigation() {

    const homeBottom =
        home.getBoundingClientRect().bottom;

    const isMobile =
        window.innerWidth <= 700;

    document.body.classList.toggle(

        "sidebar-visible",

        homeBottom <= (isMobile ? 100 : 150)

    );

    let current = "home";

    const threshold = Math.min(
        window.innerHeight * 0.32,
        220
    );

    sections.forEach((section) => {

        if (
            section.getBoundingClientRect().top
            <= threshold
        ) {
            current = section.id;
        }

    });

    navLinks.forEach((link) => {

        const active =
            link.getAttribute("href") === "#" + current;

        link.classList.toggle("active", active);

        if (active) {

            link.setAttribute(
                "aria-current", "location"
            );

        } else {

            link.removeAttribute("aria-current");

        }

    });

    document.body.classList.toggle(
        "credits-active",
        current === "contact"
    );

}

window.addEventListener(
    "scroll",
    updateNavigation,
    { passive: true }
);

window.addEventListener(
    "resize",
    updateNavigation
);

updateNavigation();


// ---------- END CREDITS ----------

if ("IntersectionObserver" in window) {

    const creditsObserver =
        new IntersectionObserver((entries) => {

            entries.forEach((entry) => {

                if (entry.isIntersecting) {

                    contact.classList.add(
                        "credits-playing"
                    );

                } else {

                    contact.classList.remove(
                        "credits-playing"
                    );

                }

            });

        }, { threshold: 0.18 });

    creditsObserver.observe(contact);

}


// ---------- REPLAY ----------

replay.addEventListener("click", (event) => {

    event.preventDefault();

    curtain.classList.remove("is-opening");
    home.classList.remove("intro-running");
    contact.classList.remove("credits-playing");

    window.scrollTo({
        top: 0,
        behavior: "instant"
    });

    history.replaceState(null, "", "#home");

    void curtain.offsetWidth;

    curtain.classList.add("is-opening");
    home.classList.add("intro-running");

    resetSlateTilt();
    updateNavigation();

});


// ---------- VIDEO DISPLAY ----------

document.querySelectorAll(".portfolio-video")
    .forEach((video) => {

        const placeholder = video
            .closest(".film-screen")
            .querySelector(".video-placeholder");

        function showVideo() {

            video.hidden = false;
            placeholder.hidden = true;

        }

        function showVideoPlaceholder() {

            video.hidden = true;
            placeholder.hidden = false;

        }

        video.addEventListener(
            "loadedmetadata",
            showVideo
        );

        video.addEventListener(
            "error",
            showVideoPlaceholder
        );

        if (video.readyState >= 1) {
            showVideo();
        } else if (video.error) {
            showVideoPlaceholder();
        }

        if (
            location.protocol === "http:" ||
            location.protocol === "https:"
        ) {

            fetch(video.getAttribute("src"), {
                method: "HEAD"
            })

            .then((response) => {

                const type =
                    response.headers.get("content-type")
                    || "";

                if (
                    response.ok &&
                    (
                        type.includes("video/") ||
                        type.includes(
                            "application/octet-stream"
                        ) ||
                        !type
                    )
                ) {

                    if (!video.error) showVideo();

                }

            })

            .catch(() => {});

        }

    });


// ---------- PHOTOGRAPHY DISPLAY ----------

document.querySelectorAll(".gallery-photo img")
    .forEach((image) => {

        const frame =
            image.closest(".gallery-photo");

        const link =
            frame.querySelector(".photo-link");

        const placeholder =
            frame.querySelector(".photo-placeholder");

        function updatePhoto() {

            const loaded =
                image.complete &&
                image.naturalWidth > 0;

            link.hidden = !loaded;
            placeholder.hidden = loaded;

        }

        image.addEventListener("load", updatePhoto);
        image.addEventListener("error", updatePhoto);

        updatePhoto();

    });