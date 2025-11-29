
//For client-side rendering of pages
let spotifyData = null;
let genreCount = null;
let topGenresYearList = null;
let topHoursListened = null;
let countsArray = null;

async function refresh_overview_page() {
    console.log("overview")

    document.title = "Spotlight | Songs overview"

    //wait for data to be fetched if not already there
    if (!spotifyData) {
        try {
            spotifyData = await api.getAllData();
        } catch (err) {
            console.log("Couldnt load data, ", err)
        }
    }

    document.querySelector("main").innerHTML = ejs.analyzer_overview({ data: spotifyData });

    function refresh_top_authors() {
        let totalHours = spotifyData?.totalHours
        let topAuthors = (spotifyData?.authors)
            ? spotifyData.authors
                .sort((a, b) => (b.msPlayed || 0) - (a.mssPlayed || 0))
                .filter(artist => artist.name)
                // .slice(0, 10)
                .map(artist => ({
                    name: artist.name || 'Unknown',
                    plays: artist.count || 0,
                    hours: (artist.msPlayed / 3600000) || 0
                }))
            : [];

        const container = document.querySelector("main .top-artists.card");
        if (container) {

            container.innerHTML = ejs.analyzer_overview_topAuthors({ topAuthors, totalHours });

        }
    }

    function refresh_top_albums() {
        let topAlbums = (spotifyData?.albums)
            ? spotifyData.albums.sort((a, b) => (b.count || 0) - (a.count || 0))
                .filter(album => album.name)
                // .slice(0, 10)
                .map(album => ({
                    name: album.name || 'Unknown',
                    artist: album.author || 'Unknown Artist',
                    plays: album.count || 0
                }))
            : [];

        const container = document.querySelector("main .top-albums.card");
        if (container) {

            container.innerHTML = ejs.analyzer_overview_topAlbums({ topAlbums });

        }
    }

    function refresh_top_songs() {
        let topSongs = (spotifyData?.songs)
            ? spotifyData.songs.sort((a, b) => (b.count || 0) - (a.count || 0))
                .filter(song => song.name)
                // .slice(0, 10)
                .map(song => ({
                    name: song.name || 'Unknown',
                    artist: song.author || 'Unknown Artist',
                    plays: song.count || 0,
                    trackId: song.id || null
                }))
            : [];

        const container = document.querySelector("main .top-songs.card");
        if (container) {

            container.innerHTML = ejs.analyzer_overview_topSongs({ topSongs });

        }
    }

    refresh_top_albums();
    refresh_top_authors();
    refresh_top_songs();

    initDropdowns();
    initDeleteMode();
    initDeleteItemSelection();
    initPagination();

    intercept_links(document.querySelector('main'))
}

async function refresh_evolution_page() {
    console.log("evolution")

    document.title = "Spotlight | Songs evolution"

    if (!spotifyData) {
        try {
            spotifyData = await api.getAllData();
        } catch (err) {
            console.log("Couldnt load data, ", err)
        }
    }

    //Passed with years!
    if (!genreCount) {
        try {
            //TODO: Placeholders
            let startDate = null;
            let endDate = null;
            genreCount = await api.getGenreCount(startDate, endDate)
            console.log(genreCount)
        } catch (err) {
            console.log("Couldnt load genreCount, ", err)
        }
    }

     if (!topGenresYearList) {
        try {
            let res = await api.getEvolutionData();
            topGenresYearList = {topGenresYearList:res.topGenresYearList};
            topGenresYearList.years = res.years
            topGenresYearList.topGenres = res.topGenres;
        } catch (err) {
            console.log("Couldnt load  evolution data, ", err)
        }
    }

    document.querySelector("main").innerHTML = ejs.analyzer_evolution({ data: spotifyData });

    function refresh_genre_chart() {
        console.log("Refreshing")

        const chartDom = document.getElementById('genreChart');
        if (chartDom) {
            const echartsScript = document.createElement('script');
            echartsScript.src = 'https://cdn.jsdelivr.net/npm/echarts@5/dist/echarts.min.js';
            echartsScript.onload = () => {
                const myChart = echarts.init(chartDom);

                // Ex 
                const option = {
                    color: ['#80FFA5', '#00DDFF', '#37A2FF', '#FF0087', '#FFBF00'],
                    tooltip: {
                        trigger: 'axis',
                        axisPointer: {
                            type: 'cross',
                            label: {
                                backgroundColor: '#6a7985'
                            }
                        }
                    },
                    // legend: {
                    //     data: ['Line 1', 'Line 2', 'Line 3', 'Line 4', 'Line 5'],
                    //     color: '#ffffff'
                    // },
                    toolbox: {
                        feature: {
                            saveAsImage: {}
                        }
                    },
                    xAxis: [
                        {
                            type: 'category',
                            boundaryGap: false,
                            data: topGenresYearList.years,
                            axisLine: { lineStyle: { color: '#ffffff' } },
                            axisLabel: { color: '#ffffff' }
                        }
                    ],
                    yAxis: [
                        {
                            type: 'value',
                            axisLabel: { color: '#ffffff' }
                        }
                    ],
                    series: [
                        {
                            name: topGenresYearList.topGenres[0],
                            type: 'line',
                            stack: 'Total',
                            smooth: true,
                            lineStyle: {
                                width: 0
                            },
                            showSymbol: false,
                            areaStyle: {
                                opacity: 0.8,
                                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                                    {
                                        offset: 0,
                                        color: 'rgb(128, 255, 165)'
                                    },
                                    {
                                        offset: 1,
                                        color: 'rgb(1, 191, 236)'
                                    }
                                ])
                            },
                            emphasis: {
                                focus: 'series'
                            },
                            data: topGenresYearList.topGenresYearList[0]
                        },
                        {
                            name: topGenresYearList.topGenres[1],
                            type: 'line',
                            stack: 'Total',
                            smooth: true,
                            lineStyle: {
                                width: 0
                            },
                            showSymbol: false,
                            areaStyle: {
                                opacity: 0.8,
                                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                                    {
                                        offset: 0,
                                        color: 'rgb(0, 221, 255)'
                                    },
                                    {
                                        offset: 1,
                                        color: 'rgb(77, 119, 255)'
                                    }
                                ])
                            },
                            emphasis: {
                                focus: 'series'
                            },
                            data: topGenresYearList.topGenresYearList[1]
                        },
                        {
                            name: topGenresYearList.topGenres[2],
                            type: 'line',
                            stack: 'Total',
                            smooth: true,
                            lineStyle: {
                                width: 0
                            },
                            showSymbol: false,
                            areaStyle: {
                                opacity: 0.8,
                                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                                    {
                                        offset: 0,
                                        color: 'rgb(55, 162, 255)'
                                    },
                                    {
                                        offset: 1,
                                        color: 'rgb(116, 21, 219)'
                                    }
                                ])
                            },
                            emphasis: {
                                focus: 'series'
                            },
                            data: topGenresYearList.topGenresYearList[2]
                        },
                        {
                            name: topGenresYearList.topGenres[3],
                            type: 'line',
                            stack: 'Total',
                            smooth: true,
                            lineStyle: {
                                width: 0
                            },
                            showSymbol: false,
                            areaStyle: {
                                opacity: 0.8,
                                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                                    {
                                        offset: 0,
                                        color: 'rgb(255, 0, 135)'
                                    },
                                    {
                                        offset: 1,
                                        color: 'rgb(135, 0, 157)'
                                    }
                                ])
                            },
                            emphasis: {
                                focus: 'series'
                            },
                            data: topGenresYearList.topGenresYearList[3]
                        },
                    ]
                };

                myChart.setOption(option);
            };
            document.body.appendChild(echartsScript);
        }
    }

    refresh_genre_chart();

    intercept_links(document.querySelector('main'));

}


async function refresh_patterns_page() {
    console.log("patterns")

    document.title = "Spotlight | Songs patterns"

    if (!spotifyData) {
        try {
            spotifyData = await api.getAllData();
        } catch (err) {
            console.log("Couldnt load data, ", err)
        }
    }

    if(!topHoursListened || !countsArray){
        try{
            let res = await api.getPatternData();
            topHoursListened = res.listeningHours;
            countsArray = topHoursListened.map(item => item.count);
            console.log(countsArray);
        } catch(err){
            console.log("Couldnt load patterns data, ", err);
        }
    }

    document.querySelector("main").innerHTML = ejs.analyzer_patterns({ data: spotifyData });

    function refresh_hours_chart() {

        const chartDom = document.getElementById('hoursChart');
        if (chartDom) {
            const echartsScript = document.createElement('script');
            echartsScript.src = 'https://cdn.jsdelivr.net/npm/echarts@5/dist/echarts.min.js';
            echartsScript.onload = () => {
                const myChart = echarts.init(chartDom);

                // Ex
                const option = {
                    color: ['#8e7bed'],
                    xAxis: {
                        type: 'category',
                        data: ["12 AM", "1 AM", "2 AM", "3 AM", "4 AM", "5 AM", "6 AM", "7 AM", "8 AM", "9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM", "4 PM", "5 PM", "6 PM", "7 PM", "8 PM", "9 PM", "10 PM", "11 PM"],
                        axisLine: { lineStyle: { color: '#ffffff' } },
                        axisLabel: { color: '#ffffff' }
                    },
                    yAxis: {
                        type: 'value',
                        axisLabel: { color: '#ffffff' },
                        splitLine: {
                            show: true,
                            lineStyle: {
                                color: '#ffffff',
                                width: 1,
                                type: 'solid'
                            }
                        }

                    },
                    series: [
                        {
                            data: countsArray,
                            type: 'bar'
                        }
                    ]
                };

                myChart.setOption(option);
            };
            document.body.appendChild(echartsScript);
        }
    }

    function refresh_location_map() {

        const chartDom = document.getElementById('locationMap');

        const data = [
            {
                conn_country: "IT",
                plays: 1190
            },
            {
                conn_country: "GR",
                plays: 1000
            },
            {
                conn_country: "CH",
                plays: 1
            }
        ];

        const countryCoords = {
            "IT": [41.8719, 12.5674],
            "GR": [39.0742, 21.8243],
            "CH": [46.8182, 8.2275]
        };

        const map = L.map('locationMap').setView([46.8182, 8.2275], 5);

        L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png', {
            attribution: '&copy; Carto',
        }).addTo(map);

        data.forEach(item => {
            const coords = countryCoords[item.conn_country];
            if (coords) {
                L.circleMarker(coords, {
                    radius: 8,
                    color: "#9787F3",
                    fillColor: "#9787F3",
                    fillOpacity: 1
                })
                    .addTo(map)
                    .bindPopup(item.plays + " plays from " + item.conn_country);
            }
        });
    }

    refresh_hours_chart();
    refresh_location_map();

    intercept_links(document.querySelector('main'));
}

async function refresh_trivia_page() {
    console.log("trivia")

    document.title = "Spotlight | Songs trivia"

}



// Use this function to intercept all clicks on links and use the client-side router to call the corresponding refresh_* function
function intercept_links(dom) {

    //Prevent links
    dom.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", (e) => {

            // Parse the link URL
            let url = new URL(e.currentTarget.href);

            // prevent the browser from following the link
            e.preventDefault()

            // Pass the link URL the client-side router
            route(url);

        });
    });

} //intercept_links

//function to open dropdowns
function initDropdowns() {
    const dropdowns = document.querySelectorAll(".dropdown");

    dropdowns.forEach(dropdown => {
        const selected = dropdown.querySelector(".dropdown-selected");
        const options = dropdown.querySelectorAll(".dropdown-menu .option");

        if (!selected) return;

        // Toggle menu
        selected.addEventListener("click", (e) => {
            e.stopPropagation();
            dropdowns.forEach(d => d !== dropdown && d.classList.remove("open"));
            dropdown.classList.toggle("open");
        });

        // Set selected option text
        options.forEach(option => {
            option.addEventListener("click", (e) => {
                e.stopPropagation();
                selected.querySelector("span").textContent = option.textContent;
                dropdown.classList.remove("open");
                // Optionally, refresh your data here based on selection
            });
        });
    });

    document.addEventListener("click", () => {
        dropdowns.forEach(dropdown => dropdown.classList.remove("open"));
    });
} //authors dropdown

//function to delete songs, artists, albums
function initDeleteMode() {
    const toggleBtn = document.getElementById("delete-toggle-btn");
    const confirmBar = document.querySelector(".confirm-delete-bar");
    const confirmBtn = document.querySelector(".confirm-delete-btn");
    const cancelBtn = document.querySelector(".cancel-delete-btn");

    let deleteMode = false;

    toggleBtn.addEventListener("click", () => {
        deleteMode = !deleteMode;
        document.body.classList.toggle("delete-mode", deleteMode);
    });

    cancelBtn.addEventListener("click", () => {
        document.body.classList.remove("delete-mode");
        deleteMode = false;

        // deselect everything
        document.querySelectorAll(".delete-checkbox").forEach(cb => cb.checked = false);
    });

    confirmBtn.addEventListener("click", () => {
        const selected = [...document.querySelectorAll(".delete-checkbox:checked")];

        if (selected.length === 0) return;

        const itemsToDelete = selected.map(cb => {
            const li = cb.closest(".list-item");
            return {
                type: li.dataset.type,
                name: li.dataset.name,
                artist: li.dataset.artist || null
            };
        });

        console.log("Deleting:", itemsToDelete);

        // send delete request to server
        fetch("/analysis/delete-items", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ items: itemsToDelete })
        })
            .then(res => res.json())
            .then(data => {
                // Refresh your three sections
                refresh_overview_page();
            });

        // exit delete mode
        document.body.classList.remove("delete-mode");
        deleteMode = false;
    });
}

function initDeleteItemSelection() {
    document.addEventListener("click", (e) => {

        // Only allow selecting items in delete mode
        if (!document.body.classList.contains("delete-mode")) return;

        const item = e.target.closest(".list-item");
        if (!item) return;

        const checkbox = item.querySelector(".delete-checkbox");
        if (!checkbox) return;

        // Toggle internal checkbox
        checkbox.checked = !checkbox.checked;

        // Toggle highlight class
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

        console.log(args);

        routes[match](...args);

        return true;

    } else {
        console.error("404 unknown link: " + url.pathname);

        return false;
    }

} //route

async function refresh_page(){
    refresh_overview_page();
    refresh_evolution_page();
    refresh_patterns_page();
}