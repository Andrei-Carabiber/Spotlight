//For client-side rendering of pages

api = function () {
    function validateResponse(res) {
        if (res.status == 200 || res.status == 201) {
            const contentType = res.headers.get("Content-Type") || "";

            if (contentType.includes("application/json")) {
                return res.json();
            } else {
                return res.text();
            }
        } else {
            throw res.status;
        }
    }

    async function fetchJSON(method, url, body, headers) {

        // configure the accept and if necessary the content-type headers to use JSON
        function addHeaders(headers) {
            let newHeaders = { ...headers };
            newHeaders['Accept'] = 'application/json';
            if (method == 'POST' || method == 'PUT' || method == 'PATCH')
                newHeaders['Content-Type'] = 'application/json';
            return newHeaders;
        }

        // transform the body object into a JSON string
        if (method === 'POST' || method == 'PUT' || method == 'PATCH') {
            body = JSON.stringify(body);
        }

        // console.log("_fetchJSON", method, url, body, headers);

        // send the HTTP request and wait until the response has started to arrive
        const res = await fetch(url, { method, headers: addHeaders(headers), body });
        return validateResponse(res);

    }


    function getAllData() {
        return fetchJSON('GET', '/overview')
    }

    function getSongs() {
        return fetchJSON('GET', '/overview/songs')
    }

    function getAuthors() {
        return fetchJSON('GET', '/overview/authors')
    }

    function getAlbums() {
        return fetchJSON('GET', '/overview/albums')
    }

    function getTotalHours() {
        return fetchJSON('GET', '/overview/hours').then(data => data.hours);
    }

    function getLoadingStatus() {
        return fetchJSON('GET', '/status')
    }

    function getGenreCount(startDate=null, endDate=null) {
        return fetchJSON('POST', '/evolution/genre', { startDate, endDate })
    }

    function getEvolutionData() {
        return fetchJSON('GET', '/evolution/graphData')
    }

    function getPatternData() {
        return fetchJSON('GET', '/pattern/graphData')
    }

    function sendFilter(option) {
        return fetchJSON('POST', '/overview/filter', { option })
    }



    return {
        getAllData,
        getSongs,
        getAuthors,
        getAlbums,
        getTotalHours,
        getLoadingStatus,
        getGenreCount,
        getEvolutionData,
        getPatternData,
        sendFilter
    }
}();