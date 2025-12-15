let peakHoursChart = null;
let yearlyHoursChart = null;

function cssVar(name) {
    return getComputedStyle(document.body).getPropertyValue(name).trim();
}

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
            yearlyHoursChart = echarts.init(chartDom);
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
                    left: window.innerWidth < 480 ? 40 : 60,
                    right: 20,
                    top: 40,
                    bottom: 40,
                    containLabel: true
                },
                xAxis: {
                    type: 'category',
                    data: years,
                    axisLine: { lineStyle: { color: cssVar('--general-text-color') } },
                    axisLabel: { color: cssVar('--general-text-color') }
                },
                yAxis: {
                    type: 'value',
                    name: 'Hours',
                    nameLocation: 'middle',
                    nameGap: 50,
                    nameRotate: 90,
                    nameTextStyle: {
                        color: cssVar('--general-text-color'),
                        fontSize: 14,
                    },
                    axisLabel: { color: cssVar('--general-text-color') },
                    splitLine: {
                        show: true,
                        lineStyle: {
                            color: cssVar('--general-text-color'),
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

            yearlyHoursChart.setOption(option);
        };
        document.body.appendChild(echartsScript);
    }
}

//Hours listened at each hour of the day
function refresh_peak_hours_chart() {

    const chartDom = document.getElementById('hoursChart');
    if (chartDom) {
        const isMobile = window.innerWidth < 480;

        const xAxisLabelRotation = isMobile ? 90 : 45;       // vertical on mobile
        const xAxisLabelInterval = isMobile ? 1 : 0;         // show every 2nd label on mobile
        const xAxisLabelFormatter = (value) => value;

        const echartsScript = document.createElement('script');
        echartsScript.src = 'https://cdn.jsdelivr.net/npm/echarts@5/dist/echarts.min.js';
        echartsScript.onload = () => {
            peakHoursChart = echarts.init(chartDom);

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
                    left: window.innerWidth < 480 ? 40 : 60,
                    right: 20,
                    bottom: 40,
                    containLabel: true
                },
                xAxis: {
                    type: 'category',
                    data: ["12 AM", "1 AM", "2 AM", "3 AM", "4 AM", "5 AM", "6 AM", "7 AM", "8 AM", "9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM", "4 PM", "5 PM", "6 PM", "7 PM", "8 PM", "9 PM", "10 PM", "11 PM"],
                    axisLine: { lineStyle: { color: cssVar('--general-text-color') } },
                    axisLabel: {
                        color: cssVar('--general-text-color'),
                        interval: xAxisLabelInterval,
                        rotate: xAxisLabelRotation,
                        formatter: xAxisLabelFormatter
                    }
                },
                yAxis: {
                    type: 'value',
                    name: 'Plays',
                    nameLocation: 'middle',
                    nameGap: 50,
                    nameRotate: 90,
                    nameTextStyle: {
                        color: cssVar('--general-text-color'),
                        fontSize: 14,
                    },
                    axisLabel: { color: cssVar('--general-text-color') },
                    splitLine: {
                        show: true,
                        lineStyle: {
                            color: cssVar('--general-text-color'),
                            width: 1,
                            type: 'solid'
                        }
                    }

                },
                series: [
                    {
                        data: patterns.countsArray,
                        name: 'Plays',
                        type: 'bar'
                    }
                ]
            };

            peakHoursChart.setOption(option);

            window.addEventListener('resize', () => {
                if (!peakHoursChart) return;

                peakHoursChart.resize();

                const isMobile = window.innerWidth < 480;
                peakHoursChart.setOption({
                    xAxis: {
                        axisLabel: {
                            interval: isMobile ? 1 : 0,
                            rotate: isMobile ? 90 : 45,
                            formatter: (value) => value

                        }
                    },
                    grid: {
                        left: isMobile ? 40 : 60
                    }
                });
            });
        };
        document.body.appendChild(echartsScript);
    }
}

//Location map
function refresh_location_map() {
    const chartDom = document.getElementById("locationMap");
    if (!chartDom) return;

    const loadScriptOnce = (src) => new Promise((resolve, reject) => {
        const existing = document.querySelector(`script[src="${src}"]`);
        if (existing) {
            if (existing.dataset.loaded === "true") {
                resolve();
            } else {
                existing.addEventListener("load", () => resolve(), { once: true });
                existing.addEventListener("error", reject, { once: true });
            }
            return;
        }

        const script = document.createElement("script");
        script.src = src;
        script.async = true;
        script.dataset.loaded = "false";
        script.onload = () => {
            script.dataset.loaded = "true";
            resolve();
        };
        script.onerror = reject;
        document.head.appendChild(script);
    });

    // Aggregate data per country
    const countryCounts = {};
    if (spotifyData && spotifyData.songs) {
        spotifyData.songs.forEach((song) => {
            if (song.tsStats) {
                song.tsStats.forEach((stat) => {
                    if (stat.country) {
                        countryCounts[stat.country] = (countryCounts[stat.country] || 0) + 1;
                    }
                });
            }
        });
    }

    const data = Object.keys(countryCounts).map((code) => ({
        id: code,
        value: countryCounts[code],
    }));

    let minVal = Infinity;
    let maxVal = -Infinity;

    data.forEach(item => {
        if (item.value < minVal) minVal = item.value;
        if (item.value > maxVal) maxVal = item.value;
    });

    // Fallback if no data
    if (minVal === Infinity) minVal = 0;
    if (maxVal === -Infinity) maxVal = 0;


    const renderMap = () => {
        // If the chart already exists, dispose it first
        if (chartDom._am5Root) {
            if (chartDom._zoomHandler) {
                window.removeEventListener("keydown", chartDom._zoomHandler);
                chartDom._zoomHandler = null;
            }
            chartDom._am5Root.dispose();
        }

        const root = am5.Root.new("locationMap");
        chartDom._am5Root = root;

        const bulletColor = am5.color(0x6a329f);
        const polygonColor = am5.color(0xd9cec8);

        const myTheme = am5.Theme.new(root);
        myTheme.rule("InterfaceColors").setAll({
            primaryButton: am5.color(0x351c75),
            primaryButtonHover: am5.Color.lighten(am5.color(0x351c75), 0.2),
            primaryButtonDown: am5.Color.lighten(am5.color(0x351c75), -0.2),
            primaryButtonActive: am5.color(0xd9cec8),
        });
        myTheme.rule("Label").setAll({ fontSize: "0.8em" });
        root.setThemes([am5themes_Animated.new(root), myTheme]);

        const chart = root.container.children.push(
            am5map.MapChart.new(root, {
                projection: am5map.geoMercator(),
                panX: "translateX",
                panY: "translateY",
                wheelY: "none"
            })
        );

        // Add keyboard zoom controls
        const zoomHandler = (e) => {
            let btnId = null;
            if (e.key === "+" || e.key === "=") {
                chart.zoomIn();
                btnId = "zoomInBtn";
            } else if (e.key === "-" || e.key === "_") {
                chart.zoomOut();
                btnId = "zoomOutBtn";
            }

            if (btnId) {
                const btn = document.getElementById(btnId);
                if (btn) {
                    btn.classList.add("pressed");
                    setTimeout(() => btn.classList.remove("pressed"), 150);
                }
            }
        };

        window.addEventListener("keydown", zoomHandler);
        chartDom._zoomHandler = zoomHandler;

        // Add button zoom controls
        const zoomInBtn = document.getElementById("zoomInBtn");
        const zoomOutBtn = document.getElementById("zoomOutBtn");

        if (zoomInBtn && zoomOutBtn) {
            // Remove old listeners by cloning (simplest way to clear anonymous listeners of previous closures)
            const newZoomIn = zoomInBtn.cloneNode(true);
            const newZoomOut = zoomOutBtn.cloneNode(true);
            zoomInBtn.parentNode.replaceChild(newZoomIn, zoomInBtn);
            zoomOutBtn.parentNode.replaceChild(newZoomOut, zoomOutBtn);

            newZoomIn.addEventListener("click", () => chart.zoomIn());
            newZoomOut.addEventListener("click", () => chart.zoomOut());
        }

        const graticuleSeries = chart.series.unshift(
            am5map.GraticuleSeries.new(root, { step: 10 })
        );
        graticuleSeries.mapLines.template.set("strokeOpacity", 0.05);

        // Country polygons
        const polygonSeries = chart.series.push(
            am5map.MapPolygonSeries.new(root, {
                geoJSON: am5geodata_worldLow,
                valueField: "value",
                calculateAggregates: true,
                exclude: ["AQ"],
            })
        );

        polygonSeries.set("heatRules", [
            {
                target: polygonSeries.mapPolygons.template,
                dataField: "value",
                min: am5.color(0xb4a7d6),
                max: am5.color(0x20124d),
                key: "fill",
                logarithmic: true,
            },
        ]);

        polygonSeries.mapPolygons.template.setAll({
            fill: polygonColor,
            stroke: am5.color(0xffffff),
        });

        polygonSeries.mapPolygons.template.adapters.add("tooltipText", function (text, target) {
            const dataItem = target.dataItem;
            const value = dataItem.get("value") || 0;
            return "{name}: " + value + " plays";
        });

        polygonSeries.data.setAll(data);

        // Legend
        const heatLegend = chart.children.push(
            am5.HeatLegend.new(root, {
                orientation: "vertical",
                startColor: am5.color(0xb4a7d6),
                endColor: am5.color(0x20124d),
                startText: minVal,
                endText: maxVal,
                stepCount: 8,
                x: am5.p100,
                centerX: am5.p100,
                paddingRight: 20,
                paddingTop: 20,
                paddingBottom: 20
            })
        );

        heatLegend.startLabel.setAll({
            fontSize: 12,
            fill: heatLegend.get("startColor"),
        });

        heatLegend.endLabel.setAll({
            fontSize: 12,
            fill: heatLegend.get("endColor"),
        });

        // Switch map/globe
        const cont = chart.children.push(
            am5.Container.new(root, {
                layout: root.horizontalLayout,
                x: am5.percent(15),
                centerX: 0,
                y: am5.percent(100),
                dy: -40,
            })
        );

        cont.children.push(
            am5.Label.new(root, {
                centerY: am5.p50,
                text: "Map",
            })
        );

        const switchButton = cont.children.push(
            am5.Button.new(root, {
                themeTags: ["switch"],
                centerY: am5.p50,
                icon: am5.Circle.new(root, { themeTags: ["icon"] }),
            })
        );

        switchButton.on("active", () => {
            if (!switchButton.get("active")) {
                chart.set("projection", am5map.geoMercator());
                chart.set("panY", "translateY");
                chart.set("rotationY", 0);
                polygonSeries.set("exclude", ["AQ"]);
            } else {
                chart.set("projection", am5map.geoOrthographic());
                chart.set("panY", "rotateY");
                chart.set("panX", "rotateX");
                polygonSeries.set("exclude", []);
                chart.animate({
                    key: "rotationX",
                    to: chart.get("rotationX") + 360,
                    duration: 15000,
                    easing: am5.ease.inOut(am5.ease.cubic),
                });
            }
        });

        cont.children.push(
            am5.Label.new(root, {
                centerY: am5.p50,
                text: "Globe",
            })
        );
        window.addEventListener("resize", () => {
            if (peakHoursChart) {
                peakHoursChart.resize();
            }
            if (yearlyHoursChart) {
                yearlyHoursChart.resize();
            }
        });
    };

    Promise.all([
        loadScriptOnce("https://cdn.amcharts.com/lib/5/index.js"),
        loadScriptOnce("https://cdn.amcharts.com/lib/5/map.js"),
        loadScriptOnce("https://cdn.amcharts.com/lib/5/geodata/worldLow.js"),
        loadScriptOnce("https://cdn.amcharts.com/lib/5/themes/Animated.js"),
    ])
        .then(renderMap)
        .catch((err) => {
            console.error("Error loading map", err);
        });
}