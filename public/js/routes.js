//For client-side rendering of pages

async function refresh_overview_page() {
    console.log("overview")

    document.title = "Spotlight | Songs overview"

    //wait for data to be fetched
    let data;
    let hours;
    try {
        data = await api.getAllData();
    }
    catch (err){
        console.log("Couldnt load data, ", err)
    }

    try {
        hours = await api.getTotalHours();
    }
    catch (err){
        console.log("Couldnt load hours, ", err)
        hours = null;
    }

    console.log(data)

    document.querySelector("main").innerHTML = ejs.analyzer_overview({ data, hours });

    intercept_links(document.querySelector("main"))



}

async function refresh_evolution_page() {
    console.log("evolution")

    document.title = "Spotlight | Songs evolution"

}


async function refresh_patterns_page() {
    console.log("patterns")

    document.title = "Spotlight | Songs patterns"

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