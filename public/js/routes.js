//For client-side rendering of pages
let spotifyOriginalData = null;

let spotifyData = null; //For overview

let topGenresYearList = null; //For evolution
let evolutionPromise = null;

let patterns = null; //For patterns
let patternsPromise = null;

let trivia = null; //All data for trivia
let triviaPromise = null;

let filterDeletedSet = new Set(); //Set of deleted items

let filterSettings = { start: 0, end: 100000000000000 }

function resetData() {
    if (spotifyOriginalData) {
        // Optimization: Use shallow copy for arrays instead of structuredClone (which is slow)
        spotifyData = { ...spotifyOriginalData };
        if (spotifyOriginalData.songs) spotifyData.songs = [...spotifyOriginalData.songs];
        if (spotifyOriginalData.authors) spotifyData.authors = [...spotifyOriginalData.authors];
        if (spotifyOriginalData.albums) spotifyData.albums = [...spotifyOriginalData.albums];
    }
}

async function refresh_overview_page() {

    document.title = "Spotlight | Overview"

    const main = document.querySelector("main");

    // 1. Optimistic Render: Show layout/icons immediately
    // If data isn't ready, render with a skeleton structure so the UI appears instantly.
    if (!spotifyData) {
        const skeletonData = { totalHours: 0, songs: [], authors: [], albums: [] };
        main.innerHTML = ejs.analyzer_overview({ data: skeletonData });
        main.classList.add('loading'); // Optional: for CSS styling
    } else {
        main.innerHTML = ejs.analyzer_overview({ data: spotifyData });
    }

    // Initialize UI components immediately so the sidebar/nav is interactive
    refresh_columns(); // Will render empty lists initially if no data
    initDropdowns();
    initDeleteMode();
    initDeleteItemSelection();
    initResetButton();
    initPagination();
    initExpandableLists();
    intercept_links(main);

    // 2. Fetch Data (if needed) and Re-render
    if (!spotifyData) {
        try {
            console.log("Fetched spotify data from server")
            spotifyOriginalData = await api.getAllData();
            resetData();

            // Data arrived: Update the view
            main.classList.remove('loading');
            main.innerHTML = ejs.analyzer_overview({ data: spotifyData });

            // Re-initialize components with actual data
            refresh_columns();
            initDropdowns();
            initDeleteMode();
            initDeleteItemSelection();
            initResetButton();
            initPagination();
            initExpandableLists();
            intercept_links(main);

        } catch (err) {
            console.log("Couldnt load data, ", err)
        }
    }
    prefetchData();
}

async function refresh_evolution_page() {

    document.title = "Spotlight | Evolution"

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
            if (!evolutionPromise) {
                evolutionPromise = api.getEvolutionData().then(res => {
                    console.log("Fetched genre data");
                    topGenresYearList = { topGenresYearList: res.topGenresYearList, years: res.years, topGenres: res.topGenres };
                    return topGenresYearList;
                });
            }
            await evolutionPromise;
        } catch (err) {
            console.log("Couldnt load evolution data, ", err);
            evolutionPromise = null;
        }
    }

    document.querySelector("main").innerHTML = ejs.analyzer_evolution({ data: spotifyData });




    refresh_genre_chart();
    refresh_genre_trends();

    intercept_links(document.querySelector('main'));

}


async function refresh_patterns_page() {

    document.title = "Spotlight | Patterns"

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
            if (!patternsPromise) {
                patternsPromise = api.getPatternData().then(res => {
                    console.log("Fetched patterns data");
                    patterns = {};
                    let topHoursListened = res.listeningHours;
                    patterns.countsArray = topHoursListened.map(item => item.count);
                    patterns.hoursListenedPerYear = res.hoursListenedPerYear;
                    patterns.seasonalTrends = res.seasonalTrends;
                    return patterns;
                });
            }
            await patternsPromise;
        } catch (err) {
            console.log("Couldnt load patterns data, ", err);
            patternsPromise = null;
        }
    }

    document.querySelector("main").innerHTML = ejs.analyzer_patterns({ data: spotifyData, patterns: patterns });

    refresh_peak_hours_chart();
    refresh_hours_per_year_chart();
    refresh_location_map();

    intercept_links(document.querySelector('main'));
}

async function refresh_trivia_page() {

    resetData();

    document.title = "Spotlight | Trivia"

    if (!spotifyData) {
        try {
            spotifyData = await api.getAllData();
        } catch (err) {
            console.log("Couldnt load data, ", err)
        }
    }

    if (!trivia) {
        try {
            if (!triviaPromise) {
                console.log("Fetching trivia data")
                triviaPromise = api.getTrivia().then(res => {
                    trivia = res;
                    return res;
                });
            }
            await triviaPromise;
            //Testing
            console.log(trivia)
        } catch (err) {
            console.log("Couldnt load trivia data, ", err);
            triviaPromise = null;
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

        // --- INIT: mark default option in the menu
        if (defaultOption) {
            // clear any pre-existing selected states
            dropdown.querySelectorAll(".option").forEach(o => o.classList.remove("selected"));
            defaultOption.classList.add("selected");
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
                dropdown.querySelectorAll(".option").forEach(o => o.classList.remove("selected"));

                // highlight clicked
                option.classList.add("selected");

                // --- 1. Get the text of the filter that was just clicked ---
                const filterText = option.textContent.trim();
                let startDate = 0; // Default to "All time"

                if (filterText === "Last year") {
                    const lastYear = new Date();
                    lastYear.setFullYear(lastYear.getFullYear() - 1);
                    startDate = dateToNumericTimestamp(lastYear);
                } else if (filterText === "Last 6 months") {
                    const last6Months = new Date();
                    last6Months.setMonth(last6Months.getMonth() - 6);
                    startDate = dateToNumericTimestamp(last6Months);
                }

                // Now call the refactored function with correct arguments
                filterSettings.start = startDate;

                filter_and_delete(startDate, undefined, filterDeletedSet);

                await refresh_overview_page();

                // --- 2. After refresh, find the new dropdown and restore its state ---
                const newFilterDropdown = document.querySelector(".dropdown.filter-button");
                if (newFilterDropdown) {
                    // Find the option that matches the text we clicked before the refresh
                    const newSelectedOption = Array.from(newFilterDropdown.querySelectorAll('.option')).find(o => o.textContent.trim() === filterText);
                    if (newSelectedOption) {
                        // Clear old selection and apply new one
                        newFilterDropdown.querySelectorAll('.option').forEach(o => o.classList.remove('selected'));
                        newSelectedOption.classList.add('selected');
                    }
                }

                // update visible label only if not a keep-text dropdown
                if (selectedSpan && !selectedBox.classList.contains("keep-text")) {
                    selectedSpan.textContent = option.textContent.trim();
                }

                // OPTIONAL: call your filter logic here
                // applyFilter(option.textContent.trim());
            });
        };

        //Add event listener to calendar button

        // This button is inside the modal, so we should select it once outside the loop.
        const calendarBtn = document.querySelector("#customTimeModal .calendar-btn");
        if (calendarBtn && !calendarBtn.dataset.initialized) {
            calendarBtn.dataset.initialized = "true"; // Prevent adding multiple listeners
            calendarBtn.addEventListener("click", async (e) => {
                e.stopPropagation();
                e.preventDefault();

                //Remove modal from view (remove class show-modal)
                let modal = document.getElementById("customTimeModal");
                modal.classList.remove("show-modal");

                // A better way to get the dates: from the flatpickr instance
                const startInput = modal.querySelector("#startDate");
                const endInput = modal.querySelector("#endDate");

                // The flatpickr instance is stored on the input element
                const startDate = startInput?._flatpickr?.selectedDates[0];
                let endDate = endInput?._flatpickr?.selectedDates[0];

                // Set end date to end of day for inclusive filtering
                if (endDate) {
                    endDate.setHours(23, 59, 59, 999);
                }

                // Convert dates to the YYYYMMDDHHMMSS numeric format
                const startTimestamp = dateToNumericTimestamp(startDate);
                const endTimestamp = dateToNumericTimestamp(endDate);

                console.log("Start Timestamp:", startTimestamp);
                console.log("End Timestamp:", endTimestamp);

                filterSettings.start = startTimestamp;
                filterSettings.end = endTimestamp;

                filter_and_delete(startTimestamp, endTimestamp, filterDeletedSet);

                await refresh_overview_page();

                // After refresh, make custom date as selected filter
                const newFilterDropdown = document.querySelector(".dropdown.filter-button");
                if (newFilterDropdown) {
                    const customOption = newFilterDropdown.querySelector('.option.has-submenu');
                    if (customOption) {
                        // Clear any other selections
                        newFilterDropdown.querySelectorAll('.option').forEach(o => o.classList.remove('selected'));

                        // Select the "Custom Range" option
                        customOption.classList.add('selected');
                    }
                }
            });
        }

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
            //Find out which was the filter before refresh
            let filterDropDownMenu = document.querySelector(".dropdown.filter-button ul.dropdown-menu").innerHTML;
            await refresh_overview_page()
            //Reapply the filter on the selected
            let newFilterDropDownMenu = document.querySelector(".dropdown.filter-button ul.dropdown-menu");
            newFilterDropDownMenu.innerHTML = filterDropDownMenu;
            return;
        }

        artistsSelected.forEach(cb => {
            const li = cb.closest(".list-item");
            filterDeletedSet.add(li?.querySelector("span.artist-name")?.textContent.trim() || "")
        });

        albumsSelected.forEach(cb => {
            const li = cb.closest(".list-item");
            filterDeletedSet.add(li?.querySelector("span.album-name")?.textContent.trim() || "")
        });

        songsSelected.forEach(cb => {
            const li = cb.closest(".list-item");
            filterDeletedSet.add(li?.querySelector("span.song-name a")?.textContent.trim() || "")
        });


        filter_and_delete(filterSettings.start, filterSettings.end, filterDeletedSet);

        let filterText = document.querySelector(".dropdown.filter-button .option.selected")?.textContent.trim() || "";

        await refresh_overview_page();

        // --- 2. After refresh, find the new dropdown and restore its state ---
        const newFilterDropdown = document.querySelector(".dropdown.filter-button");
        if (newFilterDropdown) {
            // Find the option that matches the text we clicked before the refresh
            const newSelectedOption = Array.from(newFilterDropdown.querySelectorAll('.option')).find(o => o.textContent.trim() === filterText);
            if (newSelectedOption) {
                // Clear old selection and apply new one
                newFilterDropdown.querySelectorAll('.option').forEach(o => o.classList.remove('selected'));
                newSelectedOption.classList.add('selected');
            }
        }



    });
}

function initResetButton() {
    const resetBtn = document.getElementById("reset-filters-btn");
    if (!resetBtn) return;

    resetBtn.addEventListener("click", async () => {
        // Clear the set of deleted items
        filterDeletedSet.clear();
        filterSettings = { start: 0, end: 100000000000000 }

        // Reset spotifyData to a fresh copy of the original data
        resetData();

        // Refresh the page to show the unfiltered data
        await refresh_overview_page();
    });
}

/**
 * Converts a JavaScript Date object to a number in YYYYMMDDHHMMSS format.
 * @param {Date} date The date object to convert.
 * @returns {number} The date represented as a number (e.g., 20231027143000).
 */
function dateToNumericTimestamp(date) {
    if (!date) return undefined;

    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0'); // Month is 0-indexed
    const dd = String(date.getDate()).padStart(2, '0');
    const hh = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    const ss = String(date.getSeconds()).padStart(2, '0');

    return Number(`${yyyy}${mm}${dd}${hh}${min}${ss}`);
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


function initExpandableLists() {
    document.querySelectorAll('.list-item.expandable .item-row').forEach(row => {
        row.addEventListener('click', function (e) {

            const analysisSection = document.querySelector("section.analysis");
            if (analysisSection?.classList.contains("delete-mode")) return;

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

function prefetchData() {
    // Prefetch Evolution Data
    if (!topGenresYearList && !evolutionPromise) {
        evolutionPromise = api.getEvolutionData().then(res => {
            console.log("Background: Fetched genre data");
            topGenresYearList = { topGenresYearList: res.topGenresYearList, years: res.years, topGenres: res.topGenres };
            return topGenresYearList;
        }).catch(err => {
            console.log("Background fetch evolution failed", err);
            evolutionPromise = null;
        });
    }

    // Prefetch Patterns Data
    if (!patterns && !patternsPromise) {
        patternsPromise = api.getPatternData().then(res => {
            console.log("Background: Fetched patterns data");
            patterns = {};
            let topHoursListened = res.listeningHours;
            patterns.countsArray = topHoursListened.map(item => item.count);
            patterns.hoursListenedPerYear = res.hoursListenedPerYear;
            patterns.seasonalTrends = res.seasonalTrends;
            return patterns;
        }).catch(err => {
            console.log("Background fetch patterns failed", err);
            patternsPromise = null;
        });
    }

    if (!trivia && !triviaPromise) {
        triviaPromise = api.getTrivia().then(res => {
            console.log("Background: Fetched trivia data");
            trivia = res;
            return res;
        }).catch(err => {
            console.log("Background fetch trivia failed", err);
            triviaPromise = null;
        });
    }
}