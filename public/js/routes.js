//For client-side rendering of pages
let spotifyOriginalData = null;

let spotifyData = null; //For overview

let topGenresYearList = null; //For evolution

let patterns = null; //For patterns

let trivia = null; //All data for trivia

function resetData() {
    if (spotifyOriginalData) {
        spotifyData = spotifyOriginalData;
    }
}

async function refresh_overview_page() {

    resetData();

    document.title = "Spotlight | Songs overview"

    //wait for data to be fetched if not already there
    if (!spotifyData) {
        try {
            console.log("Fetched spotify data from server")
            spotifyOriginalData = await api.getAllData();
            spotifyData = spotifyOriginalData;
        } catch (err) {
            console.log("Couldnt load data, ", err)
        }
    }

    document.querySelector("main").innerHTML = ejs.analyzer_overview({ data: spotifyData });


    refresh_columns();

    initDropdowns();
    initDeleteMode();
    initDeleteItemSelection();
    initPagination();
    initExpandableLists();

    intercept_links(document.querySelector('main'));
}

async function refresh_evolution_page() {

    document.title = "Spotlight | Songs evolution"

    resetData();

    if (!spotifyData) {
        try {
            spotifyData = await api.getAllData();
        } catch (err) {
            console.log("Couldnt load data, ", err)
        }
    }

    if (!topGenresYearList) {
        try {
            let res = await api.getEvolutionData();
            console.log("Fetched genre data")
            topGenresYearList = { topGenresYearList: res.topGenresYearList };
            topGenresYearList.years = res.years
            topGenresYearList.topGenres = res.topGenres;
        } catch (err) {
            console.log("Couldnt load  evolution data, ", err)
        }
    }

    document.querySelector("main").innerHTML = ejs.analyzer_evolution({ data: spotifyData });




    refresh_genre_chart();
    refresh_genre_trends();

    intercept_links(document.querySelector('main'));

}


async function refresh_patterns_page() {

    document.title = "Spotlight | Songs patterns"

    resetData();

    if (!spotifyData) {
        try {
            spotifyData = await api.getAllData();
        } catch (err) {
            console.log("Couldnt load data, ", err)
        }
    }

    if (!patterns) {
        try {
            let res = await api.getPatternData();
            console.log("Fetched patterns data")
            patterns = {};
            let topHoursListened = res.listeningHours;
            patterns.countsArray = topHoursListened.map(item => item.count);
            patterns.hoursListenedPerYear = res.hoursListenedPerYear;
            patterns.seasonalTrends = res.seasonalTrends;
        } catch (err) {
            console.log("Couldnt load patterns data, ", err);
        }
    }

    document.querySelector("main").innerHTML = ejs.analyzer_patterns({ data: spotifyData, patterns: patterns });

    refresh_peak_hours_chart();
    refresh_hours_per_year_chart();
    //refresh_location_map();

    intercept_links(document.querySelector('main'));
}

async function refresh_trivia_page() {

    resetData();

    document.title = "Spotlight | Songs trivia"

    if (!spotifyData) {
        try {
            spotifyData = await api.getAllData();
        } catch (err) {
            console.log("Couldnt load data, ", err)
        }
    }

    if (!trivia) {
        try {
            trivia = {}
            let peakDayObj = await api.getPeakDay();
            let peakDay = peakDayObj?.peakDay

            trivia.peakDay = peakDay

            let playedOnceObj = await api.getFivePlayedOnce();

            let playedOnce = playedOnceObj.playedOnce;
            let twoRandom = playedOnceObj.twoRandoms;

            trivia.playedOnce = { playedOneTime: playedOnce, twoRandom: twoRandom };

            // Oldest Streamed Song
            let oldestSongObj = await api.getOldestListenedSong();

            trivia.oldestSong = oldestSongObj?.oldestSong;

            // Highest Ms day
            let fiveHighestMs = await api.getHighestMsDay();
            trivia.fiveHighestMs = fiveHighestMs;

            // Top 5 shuffled songs
            let shuffledSongs = await api.getTopFiveShuffle();
            trivia.topFiveShuffle = shuffledSongs;

            // Most skipped
            let mostSkipped = await api.getMostSkipped();
            trivia.mostSkipped = mostSkipped.mostSkipped;


            //Testing
            console.log(trivia)
        } catch (err) {
            console.log("Couldnt load trivia data, ", err);
        }
    }

    document.querySelector("main").innerHTML = ejs.analyzer_trivia({ data: spotifyData, trivia: trivia });

    triviaCardFlip();
    triviaQuiz();

    intercept_links(document.querySelector('main'));

}



// Use this function to intercept all clicks on links and use the client-side router to call the corresponding refresh_* function
function intercept_links(dom) {

    //Prevent links
    for (const link of dom.querySelectorAll("a")) {
        link.addEventListener("click", (e) => {

            // Parse the link URL
            let url = new URL(e.currentTarget.href);

            // prevent the browser from following the link
            e.preventDefault()

            // Pass the link URL the client-side router
            route(url);

        });
    };

} //intercept_links

//function to open dropdowns
function initDropdowns() {
    for (const dropdown of document.querySelectorAll(".dropdown")) {

        const selectedBox = dropdown.querySelector(".dropdown-selected");
        const selectedSpan = selectedBox?.querySelector("span") || null;
        const menu = dropdown.querySelector(".dropdown-menu");

        // Find default option (menu item with data-default)
        const defaultOption = dropdown.querySelector(".option[data-default]");

        // --- INIT: mark default option in the menu (but don't change the button text if keep-text) ---
        if (defaultOption) {
            // clear any pre-existing selected states
            dropdown.querySelectorAll(".option").forEach(o => o.classList.remove("selected"));
            defaultOption.classList.add("selected");

            // Update button label only if the dropdown SHOULD show the selected text
            // Use a helper class `keep-text` on .dropdown-selected to prevent changing label (e.g. Filter Items)
            if (selectedSpan && !selectedBox.classList.contains("keep-text")) {
                selectedSpan.textContent = defaultOption.textContent.trim();
            }
        }

        // --- OPEN/CLOSE TOGGLE ---
        selectedBox?.addEventListener("click", (e) => {
            e.stopPropagation();
            // close other dropdowns first (nice UX)
            document.querySelectorAll(".dropdown").forEach(d => {
                if (d !== dropdown) d.classList.remove("open");
            });
            dropdown.classList.toggle("open");

            // initialize Flatpickr for Custom submenu inputs
            dropdown.querySelectorAll(".option.has-submenu").forEach(option => {
                const subMenu = option.querySelector(".sub-menu");
                const startInput = option.querySelector("#startDate");
                const endInput = option.querySelector("#endDate");

                // stop clicks inside submenu from closing dropdown
                if (subMenu) subMenu.addEventListener("click", e => e.stopPropagation());

                // prevent submenu from closing when clicking inputs
                [startInput, endInput].forEach(input => {
                    if (input) {
                        input.addEventListener("click", e => e.stopPropagation()); // prevents closing
                    }
                });

                // initialize Flatpickr
                if (startInput && !startInput._flatpickr) {
                    const start = flatpickr(startInput, {
                        enableTime: false,
                        dateFormat: "Y-m-d",
                        altInput: true,
                        altFormat: "F j, Y",
                        onChange: function (selectedDates) {
                            if (endInput._flatpickr) endInput._flatpickr.set('minDate', selectedDates[0]);
                        },
                        onOpen: function (selectedDates, dateStr, instance) {
                            // stop clicks on the calendar popup from closing dropdown
                            instance.calendarContainer.addEventListener('click', e => e.stopPropagation());
                        }
                    });

                    const end = flatpickr(endInput, {
                        enableTime: false,
                        dateFormat: "Y-m-d",
                        altInput: true,
                        altFormat: "F j, Y",
                        onChange: function (selectedDates) {
                            if (startInput._flatpickr) startInput._flatpickr.set('maxDate', selectedDates[0]);
                        },
                        onOpen: function (selectedDates, dateStr, instance) {
                            // stop clicks on the calendar popup from closing dropdown
                            instance.calendarContainer.addEventListener('click', e => e.stopPropagation());
                        }
                    });
                }
            });

        });

        // --- CALENDAR POPUP ---
        function showCustomTimeModal() {
            const modal = document.getElementById("customTimeModal");
            if (!modal) return;

            modal.classList.add("show-modal");

            const startInput = modal.querySelector("#startDate");
            const endInput = modal.querySelector("#endDate");

            if (startInput && !startInput._flatpickr) {
                flatpickr(startInput, {
                    enableTime: false,
                    dateFormat: "Y-m-d",
                    altInput: true,
                    altFormat: "F j, Y",
                    onChange(dates) {
                        if (endInput._flatpickr) endInput._flatpickr.set("minDate", dates[0]);
                    }
                });

                flatpickr(endInput, {
                    enableTime: false,
                    dateFormat: "Y-m-d",
                    altInput: true,
                    altFormat: "F j, Y",
                    onChange(dates) {
                        if (startInput._flatpickr) startInput._flatpickr.set("maxDate", dates[0]);
                    }
                });
            }
        }

        function hideCustomTimeModal() {
            const modal = document.getElementById("customTimeModal");
            if (!modal) return;
            modal.classList.remove("show-modal");
        }

        // Close when clicking background
        window.addEventListener("click", (e) => {
            const modal = document.getElementById("customTimeModal");
            if (e.target === modal) {
                hideCustomTimeModal();
            }
        });

        // Close when clicking X button
        document.getElementById("closeCustom")?.addEventListener("click", (e) => {
            e.stopPropagation();
            hideCustomTimeModal();
        });

        // --- OPTION CLICK HANDLING ---
        for (const option of dropdown.querySelectorAll(".option")) {
            option.addEventListener("click", async (e) => {
                e.stopPropagation();

                if (option.classList.contains("has-submenu")) {
                    dropdown.classList.remove("open");
                    showCustomTimeModal();
                    return;
                }

                // remove highlight from all options in this dropdown
                dropdown.querySelectorAll(".option").map(o => o.classList.remove("selected"));

                // highlight clicked
                option.classList.add("selected");
                try {
                    let newData = await api.sendFilter(option.innerHTML);

                    spotifyData.albums = newData.albums;
                    spotifyData.authors = newData.authors;
                    spotifyData.songs = newData.songs;
                    spotifyData.totalHours = newData.totalHours
                } catch (err) {
                    console.error("Error sending filter:", err);
                }

                refresh_overview_page();

                // update visible label only if not a keep-text dropdown
                if (selectedSpan && !selectedBox.classList.contains("keep-text")) {
                    selectedSpan.textContent = option.textContent.trim();
                }

                // close menu
                dropdown.classList.remove("open");

                // OPTIONAL: call your filter logic here
                // applyFilter(option.textContent.trim());
            });
        };

        // --- CLOSE WHEN CLICKING OUTSIDE ---
        document.addEventListener("click", (e) => {
            if (!dropdown.contains(e.target)) {
                dropdown.classList.remove("open");

                // hide any open submenus
                for (const sub of dropdown.querySelectorAll(".option.has-submenu .sub-menu")) {
                    sub.style.display = "none";
                };
            }
        });
    };
}
//Top songs, authors albums dropdown
let deletedItems = {
    songs: new Set(),
    authors: new Set(),
    albums: new Set()
};

//function to delete songs, artists, albums
function initDeleteMode() {
    const toggleBtn = document.getElementById("delete-toggle-btn");
    const confirmBar = document.querySelector(".confirm-delete-bar");
    const confirmBtn = document.querySelector(".confirm-delete-btn");
    const cancelBtn = document.querySelector(".cancel-delete-btn");

    let deleteMode = false;

    toggleBtn.addEventListener("click", () => {
        deleteMode = !deleteMode;
        document.querySelector("section.analysis").classList.toggle("delete-mode", deleteMode);
        document.querySelector("div.action-bar").classList.toggle("delete-mode", deleteMode);
    });

    cancelBtn.addEventListener("click", () => {
        deleteMode = false;
        document.querySelector("section.analysis").classList.remove("delete-mode");
        document.querySelector("div.action-bar").classList.remove("delete-mode");

        // deselect everything
        document.querySelectorAll(".delete-checkbox").forEach(cb => cb.checked = false);
        document.querySelectorAll(".list-item.selected").forEach(item => item.classList.remove("selected"));
    });

    confirmBtn.addEventListener("click", async () => {

        const artistsSelected = [...document.querySelectorAll(".top-artists .delete-checkbox:checked")]

        const albumsSelected = [...document.querySelectorAll(".top-albums .delete-checkbox:checked")]

        const songsSelected = [...document.querySelectorAll(".top-songs .delete-checkbox:checked")]

        if (artistsSelected.length === 0 && albumsSelected.length === 0 && songsSelected.length === 0) {
            refresh_overview_page();
            return;
        }

        const itemsToDelete = {
            //All current displaying songs
            alreadyDeleted: {
                songs: Array.from(deletedItems.songs),
                authors: Array.from(deletedItems.authors),
                albums: Array.from(deletedItems.albums)
            },
            //Items to remove
            authors: artistsSelected.map(cb => {
                const li = cb.closest(".list-item");
                return li?.querySelector("span.artist-name")?.textContent.trim() || ""
            }),

            albums: albumsSelected.map(cb => {
                const li = cb.closest(".list-item");
                return li?.querySelector("span.album-name")?.textContent.trim() || ""
            }),

            songs: songsSelected.map(cb => {
                const li = cb.closest(".list-item");
                return li?.querySelector("span.song-name a")?.textContent.trim() || ""
            })
        }

        console.log("Deleting:", itemsToDelete);

        try {
            let newData = await api.deleteElements(itemsToDelete)

            spotifyData.albums = newData.newAlbums;
            spotifyData.songs = newData.newSongs;
            spotifyData.authors = newData.newAuthors;
            spotifyData.totalHours = newData.newTotalHours

            itemsToDelete.songs.forEach(s => deletedItems.songs.add(s));
            itemsToDelete.authors.forEach(a => deletedItems.authors.add(a));
            itemsToDelete.albums.forEach(al => deletedItems.albums.add(al));

            console.log("Assigned new data to spotifyData")
        } catch (error) {
            console.log("error while deleting elements:", error)

        }

        finally {
            refresh_overview_page()
        }


    });
}

function initDeleteItemSelection() {
    document.querySelector("section.analysis").addEventListener("click", (e) => {

        // Only active in delete mode
        if (!document.querySelector("section.analysis").classList.contains("delete-mode")) return;

        const item = e.target.closest(".list-item");
        if (!item) return;

        const checkbox = item.querySelector(".delete-checkbox");
        if (!checkbox) return;

        if (e.target !== checkbox) {
            checkbox.checked = !checkbox.checked;
        }

        // Apply highlight
        item.classList.toggle("selected", checkbox.checked);
    });
}//delete item

// PAGINATION FOR SONGS / ARTISTS / ALBUMS
function initPagination() {

    const PAGE_SIZE = 10;

    function paginate(listSelector) {

        const items = document.querySelectorAll(`${listSelector} .list-item`);
        if (!items.length) return;

        let page = 0;

        function render() {
            const start = page * PAGE_SIZE;

            const list = document.querySelector(listSelector);
            if (list) {
                list.style.counterReset = `list-counter ${start}`;
            }

            items.forEach((item, i) => {
                item.style.display =
                    (i >= page * PAGE_SIZE && i < (page + 1) * PAGE_SIZE)
                        ? "flex"
                        : "none";
            });
        }

        render();

        return {
            next() {
                if ((page + 1) * PAGE_SIZE < items.length) {
                    page++;
                    render();
                }
            },
            prev() {
                if (page > 0) {
                    page--;
                    render();
                }
            }
        };
    }

    // init pagers
    const pagers = {
        songs: paginate("#songs-list"),
        artists: paginate("#artists-list"),
        albums: paginate("#albums-list")
    };

    // next buttons
    document.querySelectorAll(".next-page").forEach(btn => {
        btn.addEventListener("click", () => {
            pagers[btn.dataset.type]?.next();
        });
    });

    // prev buttons
    document.querySelectorAll(".prev-page").forEach(btn => {
        btn.addEventListener("click", () => {
            pagers[btn.dataset.type]?.prev();
        });
    });
}

/* FOR TRIVIA */
function triviaCardFlip() {
    document.querySelectorAll('.flip-card').forEach(card => {
        const inner = card.querySelector('.inner');
        const closeBtn = card.querySelector('.close-btn');

        // Flip card on front click
        card.addEventListener('click', e => {
            if (!card.classList.contains('flipped')) {
                card.classList.add('flipped');
            }
        });

        // Close button flips it back
        closeBtn.addEventListener('click', e => {
            e.stopPropagation(); // prevent parent click
            card.classList.remove('flipped');
        });
    });
}

// Trivia Quiz
// Global variable for quiz score
globalThis.triviaScore = 0;

// Randomize options order
function shuffle(arr) {
    return arr.slice().sort(() => Math.random() - 0.5);
}

function triviaQuiz() {
    const quizData = {
        "1": {
            question: "Which of these songs did you play only once?",
            answers: [
                { text: trivia.playedOnce.playedOneTime[0]?.name, correct: true },
                { text: trivia.playedOnce.twoRandom[0].name, correct: false },
                { text: trivia.playedOnce.twoRandom[1].name, correct: false }
            ]
        },
        "2": {
            question: "Which song appeared most often while shuffle was on?",
            answers: [
                { text: trivia.topFiveShuffle.random.name + " - " + trivia.topFiveShuffle.random.author, correct: false },
                { text: trivia.topFiveShuffle.topFiveShuffle[3].name + " - " + trivia.topFiveShuffle.topFiveShuffle[3].author, correct: false },
                { text: trivia.topFiveShuffle.topFiveShuffle[0].name + " - " + trivia.topFiveShuffle.topFiveShuffle[0].author, correct: true }
            ]
        },
        "3": {
            question: trivia.mostSkipped[0].name + " is your most interrupted song. How many times was it skipped?",
            answers: [
                { text: trivia.mostSkipped[5].skipped, correct: false },
                { text: trivia.mostSkipped[0].skipped, correct: true },
                { text: trivia.mostSkipped[10].skipped, correct: false }
            ]
        },
        "4": {
            question: "What was the very first song you ever played on Spotify?",
            answers: [
                { text: trivia.playedOnce.twoRandom[0].name, correct: false },
                { text: trivia.oldestSong.track, correct: true },
                { text: trivia.playedOnce.twoRandom[1].name, correct: false }
            ]
        },
        "5": {
            question: "What day did you listen to songs the most?",
            answers: [
                { text: trivia.fiveHighestMs.highestMsDay[4].date, correct: false },
                { text: trivia.fiveHighestMs.highestMsDay[0].date, correct: true },
                { text: trivia.fiveHighestMs.highestMsDay[3].date, correct: false }
            ]
        },
        "6": {
            question: "On which day of the week do you listen to music the most?",
            answers: [
                { text: "Monday", correct: false },
                { text: "Sunday", correct: false },
                { text: "Saturday", correct: true }
            ]
        }
    };

    document.querySelectorAll(".flip-card").forEach(card => {
        const front = card.querySelector(".front");
        const closeBtn = card.querySelector(".close-btn");
        const quizCard = card.querySelector(".quiz-card");
        const id = quizCard.dataset.id;

        const qData = quizData[id];

        // Fill quiz
        const qEl = quizCard.querySelector(".quiz-question");
        const buttons = [...quizCard.querySelectorAll(".guess")];
        const answers = shuffle(qData.answers);

        qEl.textContent = qData.question;
        buttons.forEach((btn, i) => {
            btn.textContent = answers[i].text;
            btn.dataset.correct = answers[i].correct;
        });

        // Open/Close card
        front.addEventListener("click", () => card.classList.add("flipped"));
        closeBtn.addEventListener("click", () => card.classList.remove("flipped"));

        // Answer handler
        buttons.forEach(btn => {
            btn.addEventListener("click", e => {
                e.stopPropagation();
                if (card.dataset.answered === "true") return;

                card.dataset.answered = "true";
                const correct = btn.dataset.correct === "true";

                if (correct) {
                    btn.classList.add("correct");
                    window.triviaScore++;
                    showConfetti(2000);
                } else {
                    btn.classList.add("incorrect");
                    buttons.forEach(b => { if (b.dataset.correct === "true") b.classList.add("correct"); });
                    showShake(quizCard);
                }

                buttons.forEach(b => b.disabled = true);

                // Show Info button
                const moreBtn = card.querySelector(".more-btn");
                if (moreBtn) moreBtn.style.display = "inline-block";
            });
        });

        // More button shows more info about that card's topic
        const moreBtn = card.querySelector(".more-btn");
        if (moreBtn) {
            moreBtn.addEventListener("click", e => {

                const info = card.querySelector(".info-side");

                info.classList.add("active");  // show info
            });
        }

        // Back buttons takes you back to the quiz
        const backBtn = card.querySelector(".back-btn");
        if (backBtn) {
            backBtn.addEventListener("click", e => {

                const info = card.querySelector(".info-side");

                info.classList.remove("active"); // hide info
            });
        }

        // // Close button on info side flips the card
        // const infoCloseBtn = card.querySelector(".info-side .close-btn");
        // if (infoCloseBtn) {
        //   infoCloseBtn.addEventListener("click", e => {
        //     card.classList.remove("flipped");
        //     // const back = card.querySelector(".back");
        //     const info = card.querySelector(".info-side");
        //     // info.style.display = "none";
        //     // back.style.display = "flex"; // ready for next view

        //     info.classList.remove("active");   // hide info
        //   });
        // }
    });

    // For losing animation
    function showShake(el) {
        el.classList.add("shake");
        setTimeout(() => el.classList.remove("shake"), 400);
    }

    // For winning animation
    function showConfetti(duration) {
        const container = document.createElement("div");
        container.className = "confetti-container";
        for (let i = 0; i < 40; i++) {
            const p = document.createElement("div");
            p.className = "confetti-piece";
            p.style.left = Math.random() * 100 + "vw";
            p.style.animationDelay = Math.random() * 0.5 + "s";
            container.appendChild(p);
        }
        document.body.appendChild(container);
        setTimeout(() => {
            container.classList.add("confetti-fade");
            setTimeout(() => container.remove(), 700);
        }, duration);
    }
}

function initExpandableLists() {
  document.querySelectorAll('.list-item.expandable .item-row').forEach(row => {
    row.addEventListener('click', function (e) {

      if (
        e.target.closest('a') ||
        e.target.classList.contains('delete-checkbox') ||
        e.target.classList.contains('custom-checkbox')
      ) return;

      const item = this.closest('.list-item');

      item.classList.toggle('expanded');
    });
  });
}




// THEME-SWITCH: LIGHT MODE <--> DARK MODE 
function themeSwitch() {
    let lightmode = localStorage.getItem("lightmode");
    const themeSwitch = document.getElementById("theme-switch");

    const enableLightMode = () => {
        document.body.classList.add("lightmode");
        localStorage.setItem("lightmode", "active");
    }

    const disableLightMode = () => {
        document.body.classList.remove("lightmode");
        localStorage.setItem("lightmode", null);
    }

    if (lightmode === "active") {
        enableLightMode();
    }

    if (themeSwitch) {
        themeSwitch.addEventListener("click", () => {
            lightmode = localStorage.getItem("lightmode");
            lightmode !== "active" ? enableLightMode() : disableLightMode();
        });
    }
}

themeSwitch();



// Lookup the function corresponding to the url and call it. If needed extract parameter values from the URL pathname
/**
 * @param {URL} url
 * @returns true if the url matches a route, false otherwise
 */
function route(url) {

    const routes =
    {
        "/overview": refresh_overview_page,
        "/evolution": refresh_evolution_page,
        "/patterns": refresh_patterns_page,
        "/trivia": refresh_trivia_page,
    };

    let href = url.pathname.split("/");

    let args = [];

    let match = Object.keys(routes).find((path) => {

        args = [];

        let p = path.split("/");

        if (p.length == href.length) {

            return p.every((segment, i) => {

                if (segment.startsWith(":")) {
                    args.push(href[i]);
                }

                return segment.startsWith(":") || segment == href[i];

            });

        }

        return false;

    });

    if (match) {

        //Pass the params if they exist
        if (url.search) {
            args.push(url.search);
            args.push(url);
        }

        routes[match](...args);

        return true;

    } else {
        console.error("404 unknown link: " + url.pathname);

        return false;
    }

} //route

async function refresh_page() {
    refresh_overview_page();
    refresh_evolution_page();
    refresh_patterns_page();
}