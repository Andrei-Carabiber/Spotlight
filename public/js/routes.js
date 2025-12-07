
//For client-side rendering of pages
let spotifyData = null; //For overview

let topGenresYearList = null; //For evolution

let patterns = null; //For patterns

let trivia = null; //All data for trivia

async function refresh_overview_page() {

    document.title = "Spotlight | Songs overview"

    //wait for data to be fetched if not already there
    if (!spotifyData) {
        try {
            console.log("Fetched spotify data from server")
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
                .sort((a, b) => (b.msPlayed || 0) - (a.msPlayed || 0))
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

    intercept_links(document.querySelector('main'));
}

async function refresh_evolution_page() {

    document.title = "Spotlight | Songs evolution"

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

    const chartColors = ['#80FFA5', '#00DDFF', '#37A2FF', '#FF0087', '#FFBF00'];

    function refresh_genre_chart() {

        const chartDom = document.getElementById('genreChart');
        if (chartDom) {
            const echartsScript = document.createElement('script');
            echartsScript.src = 'https://cdn.jsdelivr.net/npm/echarts@5/dist/echarts.min.js';
            echartsScript.onload = () => {
                const myChart = echarts.init(chartDom);

                const option = {
                    color: chartColors,
                    tooltip: {
                        trigger: 'axis',
                        order: 'valueDesc',
                        axisPointer: {
                            type: 'cross',
                            label: {
                                backgroundColor: '#6a7985'
                            }
                        }
                    },
                    legend: {
                        data: topGenresYearList.topGenres,
                        textStyle: {
                            color: '#EAEFFE'
                        }
                    },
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
                            axisLine: { lineStyle: { color: '#EAEFFE' } },
                            axisLabel: { color: '#EAEFFE' }
                        }
                    ],
                    yAxis: [
                        {
                            type: 'value',
                            name: 'Plays',
                            nameLocation: 'middle',
                            nameGap: 50,
                            nameRotate: 90,
                            nameTextStyle: {
                                color: '#EAEFFE',
                                fontSize: 14,
                            },
                            axisLabel: { color: '#EAEFFE' }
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

                // Synchronize hover with Genre Trends box
                myChart.on('mouseover', function (params) {
                    const seriesName = params.seriesName;
                    const trendItems = document.querySelectorAll(".genre-trends .genre-info");
                    trendItems.forEach(item => {
                        const nameEl = item.querySelector(".genre-name");
                        if (nameEl && nameEl.textContent.trim() === seriesName) {
                            item.style.opacity = '1';
                        } else {
                            item.style.opacity = '0.3';
                        }
                    });
                });

                myChart.on('mouseout', function () {
                    const trendItems = document.querySelectorAll(".genre-trends .genre-info");
                    trendItems.forEach(item => {
                        item.style.opacity = '1';
                    });
                });
            };
            document.body.appendChild(echartsScript);
        }
    }

    function refresh_genre_trends() {
        // Ensure the dataset exists before processing
        if (!topGenresYearList || !topGenresYearList.topGenres || !topGenresYearList.topGenresYearList)
            return;

        const genreNames = topGenresYearList.topGenres; // Example: ["Pop", "Rock", ...]
        const genreSeries = topGenresYearList.topGenresYearList; // Example: [[year1,year2,...], ...]

        const trendContainer = document.querySelector(".genre-trends");
        if (!trendContainer) return;

        const trendItems = trendContainer.querySelectorAll(".genre-info");

        trendItems.forEach((item, index) => {
            const nameEl = item.querySelector(".genre-name");
            const statEl = item.querySelector(".statistics span");
            const colorEl = item.querySelector(".genre-color");

            const genreName = genreNames[index];
            const series = genreSeries[index];

            // Apply color from the shared palette
            if (colorEl && chartColors[index]) {
                colorEl.style.backgroundColor = chartColors[index];
            }

            // Skip if the genre has no valid series
            if (!series || series.length < 2) return;

            // Calculate start and end values
            // const start = series[0];
            // const end = series[series.length - 1];

            // Compute percentage change
            // let percent = 0;
            // if (start !== 0) {
            //     percent = ((end - start) / start * 100).toFixed(1);
            // }

            const firstYears = series.slice(0, 2);
            const lastYears = series.slice(-2);

            const startAvg = firstYears.reduce((a, b) => a + b, 0) / firstYears.length;
            const endAvg = lastYears.reduce((a, b) => a + b, 0) / lastYears.length;

            let percent = 0;

            if (startAvg > 0) {
                percent = ((endAvg - startAvg) / startAvg * 100).toFixed(1);
            }

            // Update genre name in the UI
            nameEl.textContent = genreName;

            // Update trend direction and style
            const numericPercent = parseFloat(percent);

            if (numericPercent >= 0) {
                statEl.classList.remove("dec");
                statEl.classList.add("inc");
                statEl.innerHTML = `<span class="trend-arrow">&nearr;</span><span>+${Math.abs(numericPercent).toFixed(1)}%</span>`;
            } else {
                statEl.classList.remove("inc");
                statEl.classList.add("dec");
                statEl.innerHTML = `<span class="trend-arrow">&searr;</span><span>-${Math.abs(numericPercent).toFixed(1)}%</span>`;
            }
        });
    }

    refresh_genre_chart();
    refresh_genre_trends();

    intercept_links(document.querySelector('main'));

}


async function refresh_patterns_page() {

    document.title = "Spotlight | Songs patterns"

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

    //Hours listened per year
    function refresh_hours_per_year_chart() {
        const chartDom = document.getElementById('yearlyHoursChart');
        const years = [];
        const values = []

        patterns.hoursListenedPerYear.forEach(yearObj => {
            const year = Object.keys(yearObj)[0];  // Get the year key
            const hours = yearObj[year];           // Get the hours value
            years.push(year);
            values.push(hours);
        });

        if (chartDom) {
            const echartsScript = document.createElement('script');
            echartsScript.src = 'https://cdn.jsdelivr.net/npm/echarts@5/dist/echarts.min.js';
            echartsScript.onload = () => {
                const myChart = echarts.init(chartDom);
                // Ex
                const option = {
                    color: ['#BAAEFA'],
                    tooltip: {
                        trigger: 'axis',
                        axisPointer: {
                            type: 'shadow'
                        }
                    },
                    grid: {
                        left: '3%',
                        right: '4%',
                        bottom: '3%',
                        containLabel: true
                    },
                    xAxis: {
                        type: 'category',
                        data: years,
                        axisLine: { lineStyle: { color: '#EAEFFE' } },
                        axisLabel: { color: '#EAEFFE' }
                    },
                    yAxis: {
                        type: 'value',
                        name: 'Hours',
                        nameLocation: 'middle',
                        nameGap: 32,
                        nameRotate: 90,
                        nameTextStyle: {
                            color: '#EAEFFE',
                            fontSize: 14,
                        },
                        axisLabel: { color: '#EAEFFE' },
                        splitLine: {
                            show: true,
                            lineStyle: {
                                color: '#EAEFFE',
                                width: 1,
                                type: 'solid'
                            }
                        }

                    },
                    series: [
                        {
                            data: values,
                            type: 'bar',
                            name: 'Hours',
                            barWidth: '60%',
                        }
                    ]
                };

                myChart.setOption(option);
            };
            document.body.appendChild(echartsScript);
        }
    }

    //Hours listened at each hour of the day
    function refresh_peak_hours_chart() {

        const chartDom = document.getElementById('hoursChart');
        if (chartDom) {
            const echartsScript = document.createElement('script');
            echartsScript.src = 'https://cdn.jsdelivr.net/npm/echarts@5/dist/echarts.min.js';
            echartsScript.onload = () => {
                const myChart = echarts.init(chartDom);

                // Ex
                const option = {
                    color: ['#BAAEFA'],
                    tooltip: {
                        trigger: 'axis',
                        axisPointer: {
                            type: 'shadow'
                        }
                    },
                    grid: {
                        left: '3%',
                        right: '4%',
                        bottom: '3%',
                        containLabel: true
                    },
                    xAxis: {
                        type: 'category',
                        data: ["12 AM", "1 AM", "2 AM", "3 AM", "4 AM", "5 AM", "6 AM", "7 AM", "8 AM", "9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM", "4 PM", "5 PM", "6 PM", "7 PM", "8 PM", "9 PM", "10 PM", "11 PM"],
                        axisLine: { lineStyle: { color: '#EAEFFE' } },
                        axisLabel: { color: '#EAEFFE' }
                    },
                    yAxis: {
                        type: 'value',
                        name: 'Plays',
                        nameLocation: 'middle',
                        nameGap: 40,
                        nameRotate: 90,
                        nameTextStyle: {
                            color: '#EAEFFE',
                            fontSize: 14,
                        },
                        axisLabel: { color: '#EAEFFE' },
                        splitLine: {
                            show: true,
                            lineStyle: {
                                color: '#EAEFFE',
                                width: 1,
                                type: 'solid'
                            }
                        }

                    },
                    series: [
                        {
                            data: patterns.countsArray,
                            type: 'bar'
                        }
                    ]
                };

                myChart.setOption(option);
            };
            document.body.appendChild(echartsScript);
        }
    }

    // function refresh_location_map() {

    //     const chartDom = document.getElementById('locationMap');
    //     if (!chartDom) return;

    //     // Aggregate data by country
    //     const countryCounts = {};
    //     if (spotifyData && spotifyData.songs) {
    //         spotifyData.songs.forEach(song => {
    //             if (song.tsStats) {
    //                 song.tsStats.forEach(stat => {
    //                     if (stat.country) {
    //                         if (!countryCounts[stat.country]) {
    //                             countryCounts[stat.country] = 0;
    //                         }
    //                         countryCounts[stat.country]++;
    //                     }
    //                 });
    //             }
    //         });
    //     }

    //     const data = Object.keys(countryCounts).map(countryCode => ({
    //         conn_country: countryCode,
    //         plays: countryCounts[countryCode]
    //     }));

    //     // Coordinates for countries (ISO 3166-1 alpha-2)
    //     const countryCoords = {
    //         "AD": [42.5462, 1.6016], "AE": [23.4241, 53.8478], "AF": [33.9391, 67.7100], "AG": [17.0608, -61.7964], "AI": [18.2206, -63.0686], "AL": [41.1533, 20.1683], "AM": [40.0691, 45.0382], "AO": [-11.2027, 17.8739], "AQ": [-75.2509, -0.0714], "AR": [-38.4161, -63.6167], "AS": [-14.2710, -170.1322], "AT": [47.5162, 14.5501], "AU": [-25.2744, 133.7751], "AW": [12.5211, -69.9683], "AX": [60.1785, 19.9156], "AZ": [40.1431, 47.5769],
    //         "BA": [43.9159, 17.6791], "BB": [13.1939, -59.5432], "BD": [23.6850, 90.3563], "BE": [50.5039, 4.4699], "BF": [12.2383, -1.5616], "BG": [42.7339, 25.4858], "BH": [26.0667, 50.5577], "BI": [-3.3731, 29.9189], "BJ": [9.3077, 2.3158], "BL": [17.9000, -62.8333], "BM": [32.3214, -64.7574], "BN": [4.5353, 114.7277], "BO": [-16.2902, -63.5887], "BQ": [12.2000, -68.2333], "BR": [-14.2350, -51.9253], "BS": [25.0343, -77.3963], "BT": [27.5142, 90.4336], "BV": [-54.4232, 3.4139], "BW": [-22.3285, 24.6849], "BY": [53.7098, 27.9534], "BZ": [17.1899, -88.4976],
    //         "CA": [56.1304, -106.3468], "CC": [-12.1642, 96.8710], "CD": [-4.0383, 21.7587], "CF": [6.6111, 20.9394], "CG": [-0.2280, 15.8277], "CH": [46.8182, 8.2275], "CI": [7.5400, -5.5471], "CK": [-21.2367, -159.7777], "CL": [-35.6751, -71.5430], "CM": [7.3697, 12.3547], "CN": [35.8617, 104.1954], "CO": [4.5709, -74.2973], "CR": [9.7489, -83.7534], "CU": [21.5218, -77.7812], "CV": [16.0021, -24.0131], "CW": [12.1696, -68.9900], "CX": [-10.4475, 105.6904], "CY": [35.1264, 33.4299], "CZ": [49.8175, 15.4730],
    //         "DE": [51.1657, 10.4515], "DJ": [11.8251, 42.5903], "DK": [56.2639, 9.5018], "DM": [15.4150, -61.3710], "DO": [18.7357, -70.1627], "DZ": [28.0339, 1.6596],
    //         "EC": [-1.8312, -78.1834], "EE": [58.5953, 25.0136], "EG": [26.8206, 30.8025], "EH": [24.2155, -12.8858], "ER": [15.1794, 39.7823], "ES": [40.4637, -3.7492], "ET": [9.1450, 40.4897],
    //         "FI": [61.9241, 25.7482], "FJ": [-17.7134, 178.0650], "FK": [-51.7963, -59.5236], "FM": [7.4256, 150.5508], "FO": [61.8926, -6.9118], "FR": [46.2276, 2.2137],
    //         "GA": [-0.8037, 11.6094], "GB": [55.3781, -3.4360], "GD": [12.1165, -61.6790], "GE": [42.3154, 43.3569], "GF": [3.9339, -53.1258], "GG": [49.4482, -2.5895], "GH": [7.9465, -1.0232], "GI": [36.1408, -5.3536], "GL": [71.7069, -42.6043], "GM": [13.4432, -15.3101], "GN": [9.9456, -9.6966], "GP": [16.9960, -61.7028], "GQ": [1.6508, 10.2679], "GR": [39.0742, 21.8243], "GS": [-54.4296, -36.5879], "GT": [15.7835, -90.2308], "GU": [13.4443, 144.7937], "GW": [11.8037, -15.1804], "GY": [4.8604, -58.9302],
    //         "HK": [22.3193, 114.1694], "HM": [-53.0818, 73.5042], "HN": [15.2000, -86.2419], "HR": [45.1000, 15.2000], "HT": [18.9712, -72.2852], "HU": [47.1625, 19.5033],
    //         "ID": [-0.7893, 113.9213], "IE": [53.1424, -7.6921], "IL": [31.0461, 34.8516], "IM": [54.2361, -4.5481], "IN": [20.5937, 78.9629], "IO": [-6.3432, 71.8765], "IQ": [33.2232, 43.6793], "IR": [32.4279, 53.6880], "IS": [64.9631, -19.0208], "IT": [41.8719, 12.5674],
    //         "JE": [49.2144, -2.1313], "JM": [18.1096, -77.2975], "JO": [30.5852, 36.2384], "JP": [36.2048, 138.2529],
    //         "KE": [-0.0236, 37.9062], "KG": [41.2044, 74.7661], "KH": [12.5657, 104.9910], "KI": [-3.3704, -168.7340], "KM": [-11.8750, 43.8722], "KN": [17.3578, -62.7830], "KP": [40.3399, 127.5101], "KR": [35.9078, 127.7669], "KW": [29.3117, 47.4818], "KY": [19.5137, -80.5601], "KZ": [48.0196, 66.9237],
    //         "LA": [19.8563, 102.4955], "LB": [33.8547, 35.8623], "LC": [13.9094, -60.9789], "LI": [47.1660, 9.5554], "LK": [7.8731, 80.7718], "LR": [6.4281, -9.4295], "LS": [-29.6099, 28.2336], "LT": [55.1694, 23.8813], "LU": [49.8153, 6.1296], "LV": [56.8796, 24.6032], "LY": [26.3351, 17.2283],
    //         "MA": [31.7917, -7.0926], "MC": [43.7384, 7.4246], "MD": [47.4116, 28.3699], "ME": [42.7087, 19.3744], "MF": [18.0708, -63.0501], "MG": [-18.7669, 46.8691], "MH": [7.1315, 171.1845], "MK": [41.6086, 21.7453], "ML": [17.5707, -3.9962], "MM": [21.9162, 95.9560], "MN": [46.8625, 103.8467], "MO": [22.1987, 113.5439], "MP": [17.3308, 145.3847], "MQ": [14.6415, -61.0242], "MR": [21.0079, -10.9408], "MS": [16.7425, -62.1874], "MT": [35.9375, 14.3754], "MU": [-20.3484, 57.5522], "MV": [3.2028, 73.2207], "MW": [-13.2543, 34.3015], "MX": [23.6345, -102.5528], "MY": [4.2105, 101.9758], "MZ": [-18.6657, 35.5296],
    //         "NA": [-22.9576, 18.4904], "NC": [-20.9043, 165.6180], "NE": [17.6078, 8.0817], "NF": [-29.0408, 167.9547], "NG": [9.0820, 8.6753], "NI": [12.8654, -85.2072], "NL": [52.1326, 5.2913], "NO": [60.4720, 8.4689], "NP": [28.3949, 84.1240], "NR": [-0.5228, 166.9315], "NU": [-19.0544, -169.8672], "NZ": [-40.9006, 174.8860],
    //         "OM": [21.5126, 55.9233],
    //         "PA": [8.5380, -80.7821], "PE": [-9.1900, -75.0152], "PF": [-17.6797, -149.4068], "PG": [-6.314993, 143.95555], "PH": [12.8797, 121.7740], "PK": [30.3753, 69.3451], "PL": [51.9194, 19.1451], "PM": [46.9419, -56.2711], "PN": [-24.7036, -127.4393], "PR": [18.2208, -66.5901], "PS": [31.9522, 35.2332], "PT": [39.3999, -8.2245], "PW": [7.5150, 134.5825], "PY": [-23.4425, -58.4438],
    //         "QA": [25.3548, 51.1839],
    //         "RE": [-21.1151, 55.5364], "RO": [45.9432, 24.9668], "RS": [44.0165, 21.0059], "RU": [61.5240, 105.3188], "RW": [-1.9403, 29.8739],
    //         "SA": [23.8859, 45.0792], "SB": [-9.6457, 160.1562], "SC": [-4.6796, 55.4920], "SD": [12.8628, 30.2176], "SE": [60.1282, 18.6435], "SG": [1.3521, 103.8198], "SH": [-24.1435, -10.0307], "SI": [46.1512, 14.9955], "SJ": [77.5536, 23.6703], "SK": [48.6690, 19.6990], "SL": [8.4606, -11.7799], "SM": [43.9424, 12.4578], "SN": [14.4974, -14.4524], "SO": [5.1521, 46.1996], "SR": [3.9193, -56.0278], "SS": [6.8770, 31.3070], "ST": [0.1864, 6.6131], "SV": [13.7942, -88.8965], "SX": [18.0425, -63.0548], "SY": [34.8021, 38.9968], "SZ": [-26.5225, 31.4659],
    //         "TC": [21.6940, -71.7979], "TD": [15.4542, 18.7322], "TF": [-49.2804, 69.3486], "TG": [8.6195, 0.8248], "TH": [15.8700, 100.9925], "TJ": [38.8610, 71.2761], "TK": [-8.9673, -171.8559], "TL": [8.8742, 125.7275], "TM": [38.9697, 59.5563], "TN": [33.8869, 9.5375], "TO": [-21.1790, -175.1982], "TR": [38.9637, 35.2433], "TT": [10.6918, -61.2225], "TV": [-7.1095, 177.6493], "TW": [23.6978, 120.9605], "TZ": [-6.3690, 34.8888],
    //         "UA": [48.3794, 31.1656], "UG": [1.3733, 32.2903], "UM": [45.5017, -122.6795], "US": [37.0902, -95.7129], "UY": [-32.5228, -55.7658], "UZ": [41.3775, 64.5853],
    //         "VA": [41.9029, 12.4534], "VC": [12.9843, -61.2872], "VE": [6.4238, -66.5897], "VG": [18.4207, -64.6400], "VI": [18.3358, -64.8963], "VN": [14.0583, 108.2772], "VU": [-15.3767, 166.9592],
    //         "WF": [-13.7691, -177.1560], "WS": [-13.7590, -172.1046],
    //         "XK": [42.6026, 20.9030],
    //         "YE": [15.5527, 48.5164], "YT": [-12.8275, 45.1662],
    //         "ZA": [-30.5595, 22.9375], "ZM": [-13.1339, 27.8493], "ZW": [-19.0154, 29.1549]
    //     };

    //     // Center map based on the country with most plays, or default to world view
    //     let center = [20, 0];
    //     let zoom = 2;

    //     if (data.length > 0) {
    //         // Find country with max plays
    //         const topCountry = data.reduce((prev, current) => (prev.plays > current.plays) ? prev : current);
    //         if (countryCoords[topCountry.conn_country]) {
    //             center = countryCoords[topCountry.conn_country];
    //             zoom = 4;
    //         }
    //     }

    //     const map = L.map('locationMap').setView(center, zoom);

    //     L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png', {
    //         attribution: '&copy; Carto',
    //     }).addTo(map);

    //     data.forEach(item => {
    //         const coords = countryCoords[item.conn_country];
    //         if (coords) {
    //             // Calculate radius based on plays (logarithmic scale for better visualization)
    //             // Base radius 5, plus log of plays
    //             const radius = 5 + Math.log(item.plays) * 2;

    //             L.circleMarker(coords, {
    //                 radius: radius,
    //                 color: "#9787F3",
    //                 fillColor: "#9787F3",
    //                 fillOpacity: 0.6
    //             })
    //                 .addTo(map)
    //                 .bindPopup(`<b>${item.conn_country}</b><br>${item.plays} plays`);
    //         }
    //     });
    // }

    function refresh_location_map() {
        const chartDom = document.getElementById("locationMap");
        if (!chartDom) return;

        const myChart = echarts.init(chartDom);

        // Aggregate data by country
        const countryCounts = {};
        if (spotifyData && spotifyData.songs) {
            spotifyData.songs.forEach(song => {
                if (song.tsStats) {
                    song.tsStats.forEach(stat => {
                        if (stat.country) {
                            if (!countryCounts[stat.country]) {
                                countryCounts[stat.country] = 0;
                            }
                            countryCounts[stat.country]++;
                        }
                    });
                }
            });
        }

        // Map ISO2 -> Country name
        const isoToName = {
            "AF": "Afghanistan",
            "AX": "Aland Islands",
            "AL": "Albania",
            "DZ": "Algeria",
            "AS": "American Samoa",
            "AD": "Andorra",
            "AO": "Angola",
            "AI": "Anguilla",
            "AQ": "Antarctica",
            "AG": "Antigua and Barbuda",
            "AR": "Argentina",
            "AM": "Armenia",
            "AW": "Aruba",
            "AU": "Australia",
            "AT": "Austria",
            "AZ": "Azerbaijan",
            "BS": "Bahamas",
            "BH": "Bahrain",
            "BD": "Bangladesh",
            "BB": "Barbados",
            "BY": "Belarus",
            "BE": "Belgium",
            "BZ": "Belize",
            "BJ": "Benin",
            "BM": "Bermuda",
            "BT": "Bhutan",
            "BO": "Bolivia",
            "BQ": "Bonaire, Sint Eustatius and Saba",
            "BA": "Bosnia and Herzegovina",
            "BW": "Botswana",
            "BV": "Bouvet Island",
            "BR": "Brazil",
            "IO": "British Indian Ocean Territory",
            "BN": "Brunei",
            "BG": "Bulgaria",
            "BF": "Burkina Faso",
            "BI": "Burundi",
            "KH": "Cambodia",
            "CM": "Cameroon",
            "CA": "Canada",
            "CV": "Cape Verde",
            "KY": "Cayman Islands",
            "CF": "Central African Republic",
            "TD": "Chad",
            "CL": "Chile",
            "CN": "China",
            "CX": "Christmas Island",
            "CC": "Cocos (Keeling) Islands",
            "CO": "Colombia",
            "KM": "Comoros",
            "CG": "Congo",
            "CD": "Congo (DRC)",
            "CK": "Cook Islands",
            "CR": "Costa Rica",
            "CI": "Côte d'Ivoire",
            "HR": "Croatia",
            "CU": "Cuba",
            "CW": "Curacao",
            "CY": "Cyprus",
            "CZ": "Czech Republic",
            "DK": "Denmark",
            "DJ": "Djibouti",
            "DM": "Dominica",
            "DO": "Dominican Republic",
            "EC": "Ecuador",
            "EG": "Egypt",
            "SV": "El Salvador",
            "GQ": "Equatorial Guinea",
            "ER": "Eritrea",
            "EE": "Estonia",
            "SZ": "Eswatini",
            "ET": "Ethiopia",
            "FK": "Falkland Islands",
            "FO": "Faroe Islands",
            "FJ": "Fiji",
            "FI": "Finland",
            "FR": "France",
            "GF": "French Guiana",
            "PF": "French Polynesia",
            "TF": "French Southern Territories",
            "GA": "Gabon",
            "GM": "Gambia",
            "GE": "Georgia",
            "DE": "Germany",
            "GH": "Ghana",
            "GI": "Gibraltar",
            "GR": "Greece",
            "GL": "Greenland",
            "GD": "Grenada",
            "GP": "Guadeloupe",
            "GU": "Guam",
            "GT": "Guatemala",
            "GG": "Guernsey",
            "GN": "Guinea",
            "GW": "Guinea-Bissau",
            "GY": "Guyana",
            "HT": "Haiti",
            "HM": "Heard Island and McDonald Islands",
            "VA": "Holy See",
            "HN": "Honduras",
            "HK": "Hong Kong",
            "HU": "Hungary",
            "IS": "Iceland",
            "IN": "India",
            "ID": "Indonesia",
            "IR": "Iran",
            "IQ": "Iraq",
            "IE": "Ireland",
            "IM": "Isle of Man",
            "IL": "Israel",
            "IT": "Italy",
            "JM": "Jamaica",
            "JP": "Japan",
            "JE": "Jersey",
            "JO": "Jordan",
            "KZ": "Kazakhstan",
            "KE": "Kenya",
            "KI": "Kiribati",
            "KP": "North Korea",
            "KR": "South Korea",
            "KW": "Kuwait",
            "KG": "Kyrgyzstan",
            "LA": "Laos",
            "LV": "Latvia",
            "LB": "Lebanon",
            "LS": "Lesotho",
            "LR": "Liberia",
            "LY": "Libya",
            "LI": "Liechtenstein",
            "LT": "Lithuania",
            "LU": "Luxembourg",
            "MO": "Macao",
            "MG": "Madagascar",
            "MW": "Malawi",
            "MY": "Malaysia",
            "MV": "Maldives",
            "ML": "Mali",
            "MT": "Malta",
            "MH": "Marshall Islands",
            "MQ": "Martinique",
            "MR": "Mauritania",
            "MU": "Mauritius",
            "YT": "Mayotte",
            "MX": "Mexico",
            "FM": "Micronesia",
            "MD": "Moldova",
            "MC": "Monaco",
            "MN": "Mongolia",
            "ME": "Montenegro",
            "MS": "Montserrat",
            "MA": "Morocco",
            "MZ": "Mozambique",
            "MM": "Myanmar",
            "NA": "Namibia",
            "NR": "Nauru",
            "NP": "Nepal",
            "NL": "Netherlands",
            "NC": "New Caledonia",
            "NZ": "New Zealand",
            "NI": "Nicaragua",
            "NE": "Niger",
            "NG": "Nigeria",
            "NU": "Niue",
            "NF": "Norfolk Island",
            "MK": "North Macedonia",
            "MP": "Northern Mariana Islands",
            "NO": "Norway",
            "OM": "Oman",
            "PK": "Pakistan",
            "PW": "Palau",
            "PS": "Palestine",
            "PA": "Panama",
            "PG": "Papua New Guinea",
            "PY": "Paraguay",
            "PE": "Peru",
            "PH": "Philippines",
            "PN": "Pitcairn",
            "PL": "Poland",
            "PT": "Portugal",
            "PR": "Puerto Rico",
            "QA": "Qatar",
            "RE": "Reunion",
            "RO": "Romania",
            "RU": "Russia",
            "RW": "Rwanda",
            "BL": "Saint Barthelemy",
            "SH": "Saint Helena",
            "KN": "Saint Kitts and Nevis",
            "LC": "Saint Lucia",
            "MF": "Saint Martin",
            "PM": "Saint Pierre and Miquelon",
            "VC": "Saint Vincent and the Grenadines",
            "WS": "Samoa",
            "SM": "San Marino",
            "ST": "Sao Tome and Principe",
            "SA": "Saudi Arabia",
            "SN": "Senegal",
            "RS": "Serbia",
            "SC": "Seychelles",
            "SL": "Sierra Leone",
            "SG": "Singapore",
            "SX": "Sint Maarten",
            "SK": "Slovakia",
            "SI": "Slovenia",
            "SB": "Solomon Islands",
            "SO": "Somalia",
            "ZA": "South Africa",
            "GS": "South Georgia and South Sandwich Islands",
            "SS": "South Sudan",
            "ES": "Spain",
            "LK": "Sri Lanka",
            "SD": "Sudan",
            "SR": "Suriname",
            "SJ": "Svalbard and Jan Mayen",
            "SE": "Sweden",
            "CH": "Switzerland",
            "SY": "Syria",
            "TW": "Taiwan",
            "TJ": "Tajikistan",
            "TZ": "Tanzania",
            "TH": "Thailand",
            "TL": "Timor-Leste",
            "TG": "Togo",
            "TK": "Tokelau",
            "TO": "Tonga",
            "TT": "Trinidad and Tobago",
            "TN": "Tunisia",
            "TR": "Turkey",
            "TM": "Turkmenistan",
            "TC": "Turks and Caicos Islands",
            "TV": "Tuvalu",
            "UG": "Uganda",
            "UA": "Ukraine",
            "AE": "United Arab Emirates",
            "GB": "United Kingdom",
            "US": "United States",
            "UM": "United States Minor Outlying Islands",
            "UY": "Uruguay",
            "UZ": "Uzbekistan",
            "VU": "Vanuatu",
            "VE": "Venezuela",
            "VN": "Vietnam",
            "VG": "Virgin Islands (British)",
            "VI": "Virgin Islands (U.S.)",
            "WF": "Wallis and Futuna",
            "EH": "Western Sahara",
            "YE": "Yemen",
            "ZM": "Zambia",
            "ZW": "Zimbabwe",
            "XK": "Kosovo"
        };

        const data = Object.keys(countryCounts)
            .filter(code => isoToName[code])
            .map(code => ({
                name: isoToName[code],
                value: countryCounts[code]
            }));

        const maxValue = data.length > 0 ? Math.max(...data.map(d => d.value)) : 100;

        const option = {
            tooltip: {
                trigger: "item",
                formatter: function (params) {
                    const val = params.value || 0;
                    return `${params.name}: ${val} plays`;
                }
            },

            visualMap: {
                min: 0,
                max: maxValue,
                left: "left",
                bottom: 20,
                text: ["High", "Low"],
                calculable: true,
                inRange: {
                    color: ['#aba3d6', '#2D274B']
                }
            },

            series: [
                {
                    type: "map",
                    map: "world",
                    roam: true,
                    zoom: 3,
                    label: { show: false },
                    emphasis: { label: { show: false } },
                    data: data
                }
            ]
        };

        // Rendering map
        myChart.setOption(option);
    }

    refresh_peak_hours_chart();
    refresh_hours_per_year_chart();
    refresh_location_map();

    intercept_links(document.querySelector('main'));
}

async function refresh_trivia_page() {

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
    document.querySelectorAll(".dropdown").forEach(dropdown => {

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

        // --- OPTION CLICK HANDLING ---
        dropdown.querySelectorAll(".option").forEach(option => {
            option.addEventListener("click", async (e) => {
                e.stopPropagation();

                if (option.classList.contains("has-submenu")) {
                    const subMenu = option.querySelector(".sub-menu");
                    if (subMenu) {
                        subMenu.style.display = "block"; // show submenu
                        subMenu.addEventListener("click", e => e.stopPropagation());

                        const startInput = subMenu.querySelector("#startDate");
                        const endInput = subMenu.querySelector("#endDate");

                        [startInput, endInput].forEach(input => {
                            if (input) input.addEventListener("click", e => e.stopPropagation());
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
                    }
                    return; // do not close dropdown
                }

                // remove highlight from all options in this dropdown
                dropdown.querySelectorAll(".option").forEach(o => o.classList.remove("selected"));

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
        });

        // --- CLOSE WHEN CLICKING OUTSIDE ---
        document.addEventListener("click", (e) => {
            if (!dropdown.contains(e.target)) {
                dropdown.classList.remove("open");

                // hide any open submenus
                dropdown.querySelectorAll(".option.has-submenu .sub-menu").forEach(sub => {
                    sub.style.display = "none";
                });
            }
        });
    });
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
                { text: "Song 1", correct: false }, 
                { text: "Song 2", correct: false }, 
                { text: "Song 3", correct: true }
            ] 
        },
        "3": { 
            question: "[song name] is your most interrupted song. How many times was it skipped?", 
            answers: [
                { text: "0", correct: false }, 
                { text: "47", correct: true }, 
                { text: "2659", correct: false }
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