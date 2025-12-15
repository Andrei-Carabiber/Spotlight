const chartColors = ['#37DAFE', '#acf68eff', '#fd7e6bff', '#f93070ff'];

function cssVar(name) {
  return getComputedStyle(document.body).getPropertyValue(name).trim();
}

let myChart = null;

function refresh_genre_chart() {

    const chartDom = document.getElementById('genreChart');
    if (chartDom) {
        const echartsScript = document.createElement('script');
        echartsScript.src = 'https://cdn.jsdelivr.net/npm/echarts@5/dist/echarts.min.js';
        echartsScript.onload = () => {
            myChart = echarts.init(chartDom);


            const option = {
                color: chartColors,
                tooltip: {
                    trigger: 'axis',
                    order: 'valueDesc',
                    axisPointer: {
                        type: 'cross',
                        label: {
                            backgroundColor: cssVar('--purple-color')
                        }
                    }
                },
                legend: {
                    data: topGenresYearList.topGenres,
                    textStyle: {
                        color: cssVar('--general-text-color')
                    }
                },
                toolbox: {
                    feature: {
                        saveAsImage: {}
                    }
                },
                grid: {
                    left: 60,
                    right: 20,
                    top: 40,
                    bottom: 40,
                    containLabel: true
                },
                xAxis: [
                    {
                        type: 'category',
                        boundaryGap: false,
                        data: topGenresYearList.years,
                        axisLine: { lineStyle: { color: cssVar('--general-text-color') } },
                        axisLabel: { color: cssVar('--general-text-color') }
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
                            color: cssVar('--general-text-color'),
                            fontSize: 14,
                        },
                        axisLabel: { color: cssVar('--general-text-color') }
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
                                    color: '#4A8FFF'
                                },
                                {
                                    offset: 1,
                                    color: '#37DAFE'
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
                                    color: '#53ED84'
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
                                    color: '#FF0087'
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

            let hoveredSeries = null;

            // Synchronize hover with Genre Trends box AND Tooltip
            myChart.on('mouseover', function (params) {
                hoveredSeries = params.seriesName;

                // Update Genre Trends box
                const trendItems = document.querySelectorAll(".genre-trends .genre-info");
                for (const item of trendItems) {
                    const nameEl = item.querySelector(".genre-name");
                    if (nameEl && nameEl.textContent.trim() === hoveredSeries) {
                        item.style.opacity = '1';
                        item.style.filter = 'none';
                    } else {
                        item.style.opacity = '0.5';
                        item.style.filter = 'grayscale(100%)';
                    }
                };
            });

            myChart.on('mouseout', function () {
                hoveredSeries = null;

                // Reset Genre Trends box
                const trendItems = document.querySelectorAll(".genre-trends .genre-info");
                for (const item of trendItems) {
                    item.style.opacity = '1';
                    item.style.filter = 'none';
                };
            });

            // Update formatter to respond to hoveredSeries
            myChart.setOption({
                tooltip: {
                    formatter: function (params) {
                        // params is an array in 'axis' trigger
                        if (!Array.isArray(params)) {
                            params = [params];
                        }

                        let html = `<div style="margin-bottom: 5px; font-weight: bold;">${params[0].axisValueLabel}</div>`;

                        params.forEach(item => {
                            const seriesName = item.seriesName;
                            const value = item.value;
                            const color = item.color;

                            // Determine style based on hover state
                            let opacity = '1';
                            let filter = 'none';
                            let weight = 'normal';

                            if (hoveredSeries) {
                                if (hoveredSeries === seriesName) {
                                    weight = 'bold';
                                } else {
                                    opacity = '0.4';
                                    filter = 'grayscale(100%)';
                                }
                            }

                            const marker = `<span style="display:inline-block;margin-right:5px;border-radius:10px;width:10px;height:10px;background-color:${color};"></span>`;

                            html += `<div style="display: flex; align-items: center; opacity: ${opacity}; filter: ${filter}; font-weight: ${weight}; margin-top: 3px;">
                                ${marker}
                                <span style="flex: 1; margin-right: 15px;">${seriesName}</span>
                                <span>${value}</span>
                            </div>`;
                        });

                        return html;
                    }
                }
            });
        };
        document.body.appendChild(echartsScript);
    }
}

// Device-responsive chart
window.addEventListener('resize', () => {
  if (myChart) myChart.resize();
});

function refresh_genre_trends() {
    // Ensure the dataset exists before processing
    if (!topGenresYearList?.topGenres || !topGenresYearList.topGenresYearList)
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

        // Find the first non-zero value index
        // Find the first non-zero value index to start the meaningful trend
        const firstNonZeroIndex = series.findIndex(val => val > 0);
        let percent = 0;

        if (firstNonZeroIndex !== -1) {
            const startVal = series[firstNonZeroIndex];
            const endVal = series[series.length - 1];

            // Calculate number of years (periods)
            // If firstNonZeroIndex is 0 and length is 3 (indices 0, 1, 2), periods = 2.
            const periods = (series.length - 1) - firstNonZeroIndex;

            if (periods > 0 && startVal > 0) {
                // CAGR Formula: (End/Start)^(1/n) - 1
                const cagr = Math.pow(endVal / startVal, 1 / periods) - 1;
                percent = (cagr * 100).toFixed(1);
            }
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