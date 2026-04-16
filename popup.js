// const variables
const bookmarksBtn = document.querySelector("#bookmarks-btn");
const addBookmarksBtn = document.querySelector("#save-bookmark-btn");
const deleteBookmarksBtn = document.querySelector("#delete-bookmarks-btn");
const settingsBtn = document.querySelector(".settings-btn");
const closeBtn = document.querySelector(".close-btn");
const closeSettingsBtn = document.querySelector(".close-settings-btn");
const darkModeBtn = document.querySelector("#dark-mode-btn");
const lightModeBtn = document.querySelector("#light-mode-btn");
const autoBookmarkBtn = document.querySelector("#auto-bookmark-on-off-btn");
const extensionBtn = document.querySelector("#extension-on-off-btn");

const settingsDiv = document.querySelector(".settings-div");
const bookmarksDiv = document.querySelector(".bookmarks-div");

const bookmarkCardHolderEl = document.querySelector(".bookmark-cards-holder");

// DB
let myDB = [];

// load
const saved = JSON.parse(localStorage.getItem("myDB"));
if (saved) {
    myDB = saved;
    renderAll();
}


// Auto Bookmarks Toggle
const bookmarkStatus = localStorage.getItem("bookmarkStatus") || "manual";
bookmarkStatus === "auto" ? autoBookmarkBtn.checked = true : autoBookmarkBtn.checked = false;
bookmarkStatus === "auto" ? getComicDataAndBookmarkIt() : null;

autoBookmarkBtn.addEventListener("change", () => {
    if (autoBookmarkBtn.checked) {
        localStorage.setItem("bookmarkStatus", "auto");
        getComicDataAndBookmarkIt();
    } else {
        localStorage.setItem("bookmarkStatus", "manual");
    }
});

// events
bookmarksBtn.addEventListener("click", () => {
    bookmarksDiv.classList.add("active");
});

addBookmarksBtn.addEventListener("click", () => {
    getComicDataAndBookmarkIt();
});

deleteBookmarksBtn.addEventListener("click", () => {
    if (myDB.length > 0) {
        myDB.pop();
        saveDB();
        renderAll();
    }
});

deleteBookmarksBtn.addEventListener("dblclick", () => {
    myDB = [];
    saveDB();
    renderAll();
});

settingsBtn.addEventListener("click", () => {
    settingsDiv.classList.add("active");
});

closeBtn.addEventListener("click", () => {
    bookmarksDiv.classList.remove("active");
});

closeSettingsBtn.addEventListener("click", () => {
    settingsDiv.classList.remove("active");
});

// functions
// scrape url for comic data and push to myDB
function getComicDataAndBookmarkIt() { 
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {

        if (!tabs || !tabs[0] || !tabs[0].url) return;

        const url = tabs[0].url;
        if (!url.includes("/Comic/")) return;

        const rawData = url.split("/");
        const comicIndex = rawData.indexOf("Comic");

        if (comicIndex === -1 || !rawData[comicIndex + 1]) return;

        let title = rawData[comicIndex + 1] || "No Title";
        let info = rawData[comicIndex + 2] || "Main Page";

        if (info && info.includes("?")) {
            info = info.split("?")[0];
        }

        let page = url.includes("#") ? url.split("#")[1] : "—";

        title = title.replaceAll("-", " ");
        info = info.replaceAll("-", " ");

        const currentDate = new Date().toLocaleDateString();

        const newBookmark = {
            title,
            info,
            page,
            date: currentDate
        };

        myDB.push(newBookmark);
        saveDB();
        renderAll();
        addBookmarksBtn.textContent = "SAVED!";
        setTimeout(()=> {
            addBookmarksBtn.textContent = "✚";
        }, 800);

    });
}

function renderAll() {
    bookmarkCardHolderEl.innerHTML = "";
    myDB.forEach(renderBookmark);
}

function renderBookmark(bookmark) {
    const card = document.createElement("div");
    card.className = "bookmark-card";

    card.innerHTML = `
        <h5>${bookmark.title}</h5>
        <p>${bookmark.info}</p>
        <p>Page ${bookmark.page}</p>
        <h6><img src="./assets/calendar.svg">${bookmark.date}</h6>
    `;

    bookmarkCardHolderEl.appendChild(card);
}

function saveDB() {
    localStorage.setItem("myDB", JSON.stringify(myDB));
}

// theme switching
let currentThme = localStorage.getItem("theme") || "dark";

darkModeBtn.addEventListener("click", () => {
    console.log("dark mode");
    localStorage.setItem("theme", "dark");
    document.body.classList.remove("light-mode");
    lightModeBtn.style.fontWeight = "normal";
    darkModeBtn.style.fontWeight = "800";
});

lightModeBtn.addEventListener("click", () => {
    console.log("light mode");
    localStorage.setItem("theme", "light");
    document.body.classList.add("light-mode");
    darkModeBtn.style.fontWeight = "normal";
    lightModeBtn.style.fontWeight = "800";
});

currentThme === "dark" ? darkModeBtn.click() : lightModeBtn.click();

