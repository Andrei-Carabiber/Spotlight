function init() {
    //Test console
    console.log("Test");

    //render index.ejs
    document.querySelector("html").innerHTML = ejs.views_index()
}