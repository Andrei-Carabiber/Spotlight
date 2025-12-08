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