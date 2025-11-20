function init() {
    //Test console
    console.log("EJS Loaded");

    //render index.ejs
    document.querySelector("html").innerHTML = ejs.index()
}