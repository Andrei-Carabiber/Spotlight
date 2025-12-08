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
                                    color: 'rgba(74, 143, 255, 1)'
                                },
                                {
                                    offset: 1,
                                    color: 'rgba(55, 218, 254, 1)'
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
                                    color: '#53ed84ff'
                                },
                                {
                                    offset: 1,
                                    color: '#FAFF81'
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
                                    color: '#DAF187'
                                },
                                {
                                    offset: 1,
                                    color: '#F27460'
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
                                    color: '#F0587C'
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