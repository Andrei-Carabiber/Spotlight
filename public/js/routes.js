//For client-side rendering of pages
let spotifyData = null;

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
                .filter(artist => artist.name)
                .slice(0, 10)
                .map(artist => ({
                    name: artist.name || 'Unknown',
                    plays: artist.count || 0,
                    hours: (artist.minsPlayed / 60) || 0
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
                .slice(0, 10)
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
        let topSongs = (spotifyData?.albums)
            ? spotifyData.songs.sort((a, b) => (b.count || 0) - (a.count || 0))
                .filter(song => song.name)
                .slice(0, 10)
                .map(album => ({
                    name: album.name || 'Unknown',
                    artist: album.author || 'Unknown Artist',
                    plays: album.count || 0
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

    document.querySelector("main").innerHTML = ejs.analyzer_evolution({ data: spotifyData });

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
                        data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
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
                            data: [120, 200, 150, 80, 70, 110, 130],
                            type: 'bar'
                        }
                    ]
                };

                myChart.setOption(option);
            };
            document.body.appendChild(echartsScript);
        }
    }

    refresh_hours_chart();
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