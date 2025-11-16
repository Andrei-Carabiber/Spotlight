// EJS Compiled Views - Generated on 2025-11-16T10:20:26.899Z
ejs.views_include = function(locals) {
  
  return function(path, d) {
    
    return ejs["views_" + path.replace(/\//g, "_").replace(/-/g, "_")](
      { ...d, ...locals },
      null,
      ejs.views_include(locals)
    );
  };
};
ejs.register = function(locals, escapeFn, include = ejs.views_include(locals), rethrow
) {
rethrow = rethrow || function rethrow(err, str, flnm, lineno, esc) {
  var lines = str.split('\n');
  var start = Math.max(lineno - 3, 0);
  var end = Math.min(lines.length, lineno + 3);
  var filename = esc(flnm);
  // Error context
  var context = lines.slice(start, end).map(function (line, i){
    var curr = i + start + 1;
    return (curr == lineno ? ' >> ' : '    ')
      + curr
      + '| '
      + line;
  }).join('\n');

  // Alter exception message
  err.path = filename;
  err.message = (filename || 'ejs') + ':'
    + lineno + '\n'
    + context + '\n\n'
    + err.message;

  throw err;
};
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
var __line = 1
  , __lines = "<%# Implement around this form, to not break the form only add CLASSES for css %>\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n    <title>Spotilyzer | Sign up</title>\n    <link rel=\"stylesheet\" href=\"css/account.css\">\n</head>\n\n<body>\n    <header>\n        <!-- logo -->\n    </header>\n\n    <main>\n        <div class=\"welcome\">\n            <!-- logo -->\n            <p>Welcome to Spotilyzer</p>\n        </div>\n\n        <% if (error) { %>\n            <div class=\"alert alert-danger\">\n                <%= error %>\n            </div>\n        <% } %>\n\n        <div class=\"container\">\n            <form action=\"/register\" method=\"POST\">\n                <h7>Register</h7>\n                <div>\n                    <label for=\"name\">Name</label>\n                    <input type=\"text\" id=\"name\" name=\"name\" value=\"<%= name %>\" placeholder=\"Username\" required>\n                </div>\n                <div>\n                    <label for=\"email\">Email</label>\n                    <input type=\"email\" id=\"email\" name=\"email\" value=\"<%= email %>\" placeholder=\"example@mail.com\" required>\n                </div>\n                <div>\n                    <label for=\"password\">Password</label>\n                    <input type=\"password\" id=\"password\" name=\"password\" placeholder=\"Password\" required>\n                    <div class=\"show\"><input type=\"checkbox\" onclick=\"password.type = this.checked ? 'text' : 'password'\">Show password</div>\n                </div>\n                <button type=\"submit\">Register</button>\n            </form>\n        </div>\n\n        <div class=\"login\">Already have an account? <a href=\"/login\">Login</a></div>\n    </main>\n</body>\n"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n    <title>Spotilyzer | Sign up</title>\n    <link rel=\"stylesheet\" href=\"css/account.css\">\n</head>\n\n<body>\n    <header>\n        <!-- logo -->\n    </header>\n\n    <main>\n        <div class=\"welcome\">\n            <!-- logo -->\n            <p>Welcome to Spotilyzer</p>\n        </div>\n\n        ")
    ; __line = 20
    ;  if (error) { 
    ; __append("\n            <div class=\"alert alert-danger\">\n                ")
    ; __line = 22
    ; __append(escapeFn( error ))
    ; __append("\n            </div>\n        ")
    ; __line = 24
    ;  } 
    ; __append("\n\n        <div class=\"container\">\n            <form action=\"/register\" method=\"POST\">\n                <h7>Register</h7>\n                <div>\n                    <label for=\"name\">Name</label>\n                    <input type=\"text\" id=\"name\" name=\"name\" value=\"")
    ; __line = 31
    ; __append(escapeFn( name ))
    ; __append("\" placeholder=\"Username\" required>\n                </div>\n                <div>\n                    <label for=\"email\">Email</label>\n                    <input type=\"email\" id=\"email\" name=\"email\" value=\"")
    ; __line = 35
    ; __append(escapeFn( email ))
    ; __append("\" placeholder=\"example@mail.com\" required>\n                </div>\n                <div>\n                    <label for=\"password\">Password</label>\n                    <input type=\"password\" id=\"password\" name=\"password\" placeholder=\"Password\" required>\n                    <div class=\"show\"><input type=\"checkbox\" onclick=\"password.type = this.checked ? 'text' : 'password'\">Show password</div>\n                </div>\n                <button type=\"submit\">Register</button>\n            </form>\n        </div>\n\n        <div class=\"login\">Already have an account? <a href=\"/login\">Login</a></div>\n    </main>\n</body>\n")
    ; __line = 49
  }
  return __output;
} catch (e) {
  rethrow(e, __lines, __filename, __line, escapeFn);
}

}
ejs.overview = function(locals, escapeFn, include = ejs.views_include(locals), rethrow
) {
rethrow = rethrow || function rethrow(err, str, flnm, lineno, esc) {
  var lines = str.split('\n');
  var start = Math.max(lineno - 3, 0);
  var end = Math.min(lines.length, lineno + 3);
  var filename = esc(flnm);
  // Error context
  var context = lines.slice(start, end).map(function (line, i){
    var curr = i + start + 1;
    return (curr == lineno ? ' >> ' : '    ')
      + curr
      + '| '
      + line;
  }).join('\n');

  // Alter exception message
  err.path = filename;
  err.message = (filename || 'ejs') + ':'
    + lineno + '\n'
    + context + '\n\n'
    + err.message;

  throw err;
};
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
var __line = 1
  , __lines = "<%# This is the file that should open after clicking the \"Analyze\" button in the homepage (index.ejs) %>\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n    <title>Spotilyzer | Your Spotify Analysis</title>\n    <link rel=\"stylesheet\" href=\"css/analysis.css\">\n</head>\n<body>\n    <header>\n        <div class=\"left-section\">\n            <!-- logo -->\n            <% if (user) { %>\n                <h1><%= user.name %>'s Spotify Analysis</h1>\n            <% } else { %>\n                <h1>Your Spotify Analysis</h1>\n            <% } %>\n            <p class=\"about\">Insights from your <%= user.data.songs.length %> tracks</p>\n        </div>\n\n        <div class=\"right-section\">\n            <!-- share button not yet functional -->\n            <button id=\"share\" class=\"share-button\"><img class=\"share-icon\" src=\"/icons/share-icon.png\" alt=\"Share icon\">Share</button>\n            <form action=\"/logout?_method=DELETE\" method=\"POST\">\n                <button class=\"logout-btn\" type=\"submit\">Logout</button>\n            </form>\n        </div>\n    </header>\n\n    <main>\n        <!-- Main information -->\n        <section class=\"info\">\n\n            <div class=\"block\">\n                <div class=\"left\">\n                    Total Tracks\n                    <p class=\"num\"><%= user.data.songs.length %></p>\n                </div>\n                <!-- img -->\n            </div>\n\n            <div class=\"block\">\n                <div class=\"left\">\n                    Unique Artists\n                    <p class=\"num\"><%= user.data.authors.length %></p>\n                </div>\n                <!-- img -->\n            </div>\n\n            <div class=\"block\">\n                <div class=\"left\">\n                    Albums Played\n                    <p class=\"num\"><%= user.data.albums.length %></p>\n                </div>\n                <!-- img -->\n            </div>\n\n            <div class=\"block\">\n                <div class=\"left\">\n                    Hours Listened\n                    <p class=\"num\"><%= hours %></p>\n                </div>\n                <!-- img -->\n            </div>\n\n        </section>\n\n        <!-- Navigation bar -->\n        <nav>\n            <ul>\n                <li class=\"option\"><a href=\"/overview\">Overview</a></li>\n                <!-- Note: evolution.ejs, patterns.ejs, and trivia.ejs are to be added -->\n                <li class=\"option\"><a href=\"/evolution\">Evolution</a></li>\n                <li class=\"option\"><a href=\"/patterns\">Patterns</a></li>\n                <li class=\"option\"><a href=\"/trivia\">Trivia</a></li>\n            </ul>\n        </nav>\n\n        <!-- Analysis -->\n        <section class=\"analysis\">\n            <!-- ejs -->\n        </section>\n    </main>\n</body>"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n    <title>Spotilyzer | Your Spotify Analysis</title>\n    <link rel=\"stylesheet\" href=\"css/analysis.css\">\n</head>\n<body>\n    <header>\n        <div class=\"left-section\">\n            <!-- logo -->\n            ")
    ; __line = 12
    ;  if (user) { 
    ; __append("\n                <h1>")
    ; __line = 13
    ; __append(escapeFn( user.name ))
    ; __append("'s Spotify Analysis</h1>\n            ")
    ; __line = 14
    ;  } else { 
    ; __append("\n                <h1>Your Spotify Analysis</h1>\n            ")
    ; __line = 16
    ;  } 
    ; __append("\n            <p class=\"about\">Insights from your ")
    ; __line = 17
    ; __append(escapeFn( user.data.songs.length ))
    ; __append(" tracks</p>\n        </div>\n\n        <div class=\"right-section\">\n            <!-- share button not yet functional -->\n            <button id=\"share\" class=\"share-button\"><img class=\"share-icon\" src=\"/icons/share-icon.png\" alt=\"Share icon\">Share</button>\n            <form action=\"/logout?_method=DELETE\" method=\"POST\">\n                <button class=\"logout-btn\" type=\"submit\">Logout</button>\n            </form>\n        </div>\n    </header>\n\n    <main>\n        <!-- Main information -->\n        <section class=\"info\">\n\n            <div class=\"block\">\n                <div class=\"left\">\n                    Total Tracks\n                    <p class=\"num\">")
    ; __line = 36
    ; __append(escapeFn( user.data.songs.length ))
    ; __append("</p>\n                </div>\n                <!-- img -->\n            </div>\n\n            <div class=\"block\">\n                <div class=\"left\">\n                    Unique Artists\n                    <p class=\"num\">")
    ; __line = 44
    ; __append(escapeFn( user.data.authors.length ))
    ; __append("</p>\n                </div>\n                <!-- img -->\n            </div>\n\n            <div class=\"block\">\n                <div class=\"left\">\n                    Albums Played\n                    <p class=\"num\">")
    ; __line = 52
    ; __append(escapeFn( user.data.albums.length ))
    ; __append("</p>\n                </div>\n                <!-- img -->\n            </div>\n\n            <div class=\"block\">\n                <div class=\"left\">\n                    Hours Listened\n                    <p class=\"num\">")
    ; __line = 60
    ; __append(escapeFn( hours ))
    ; __append("</p>\n                </div>\n                <!-- img -->\n            </div>\n\n        </section>\n\n        <!-- Navigation bar -->\n        <nav>\n            <ul>\n                <li class=\"option\"><a href=\"/overview\">Overview</a></li>\n                <!-- Note: evolution.ejs, patterns.ejs, and trivia.ejs are to be added -->\n                <li class=\"option\"><a href=\"/evolution\">Evolution</a></li>\n                <li class=\"option\"><a href=\"/patterns\">Patterns</a></li>\n                <li class=\"option\"><a href=\"/trivia\">Trivia</a></li>\n            </ul>\n        </nav>\n\n        <!-- Analysis -->\n        <section class=\"analysis\">\n            <!-- ejs -->\n        </section>\n    </main>\n</body>")
    ; __line = 83
  }
  return __output;
} catch (e) {
  rethrow(e, __lines, __filename, __line, escapeFn);
}

}
ejs.login = function(locals, escapeFn, include = ejs.views_include(locals), rethrow
) {
rethrow = rethrow || function rethrow(err, str, flnm, lineno, esc) {
  var lines = str.split('\n');
  var start = Math.max(lineno - 3, 0);
  var end = Math.min(lines.length, lineno + 3);
  var filename = esc(flnm);
  // Error context
  var context = lines.slice(start, end).map(function (line, i){
    var curr = i + start + 1;
    return (curr == lineno ? ' >> ' : '    ')
      + curr
      + '| '
      + line;
  }).join('\n');

  // Alter exception message
  err.path = filename;
  err.message = (filename || 'ejs') + ':'
    + lineno + '\n'
    + context + '\n\n'
    + err.message;

  throw err;
};
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
var __line = 1
  , __lines = "<%# Implement around this form, to not break the form only add CLASSES for css %>\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n    <title>Spotilyzer | Log in</title>\n    <link rel=\"stylesheet\" href=\"css/account.css\">\n</head>\n\n<body>\n    <header>\n        <!-- logo -->\n    </header>\n\n    <main>\n        <div class=\"welcome\">Welcome back</div>\n\n        <% if (messages.error) { %>\n            <div class=\"alert alert-danger\">\n            <%= messages.error %>\n            </div>\n        <% } %>\n\n        <% if (messages.success_msg) { %>\n            <div class=\"success\">\n            <%= messages.success_msg %>\n            </div>\n        <% } %>\n\n        <div class=\"container\">\n            <form action=\"/login\" method=\"POST\">\n                <h6>Log in</h6>\n                <div>\n                    <label for=\"email\">Email</label>\n                    <input type=\"email\" id=\"email\" name=\"email\" placeholder=\"example@mail.com\" required>\n                </div>\n                <div>\n                    <label for=\"password\">Password</label>\n                    <input type=\"password\" id=\"password\" name=\"password\" placeholder=\"Password\" required>\n                    <div class=\"show\"><input type=\"checkbox\" onclick=\"password.type = this.checked ? 'text' : 'password'\">Show password</div>\n                </div>\n                <button type=\"submit\">Login</button>\n            </form>\n        </div>\n\n        <div class=\"register\">New to Spotilyzer? <a href=\"/register\">Register</a></div>\n    </main>\n</body>\n"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n    <title>Spotilyzer | Log in</title>\n    <link rel=\"stylesheet\" href=\"css/account.css\">\n</head>\n\n<body>\n    <header>\n        <!-- logo -->\n    </header>\n\n    <main>\n        <div class=\"welcome\">Welcome back</div>\n\n        ")
    ; __line = 17
    ;  if (messages.error) { 
    ; __append("\n            <div class=\"alert alert-danger\">\n            ")
    ; __line = 19
    ; __append(escapeFn( messages.error ))
    ; __append("\n            </div>\n        ")
    ; __line = 21
    ;  } 
    ; __append("\n\n        ")
    ; __line = 23
    ;  if (messages.success_msg) { 
    ; __append("\n            <div class=\"success\">\n            ")
    ; __line = 25
    ; __append(escapeFn( messages.success_msg ))
    ; __append("\n            </div>\n        ")
    ; __line = 27
    ;  } 
    ; __append("\n\n        <div class=\"container\">\n            <form action=\"/login\" method=\"POST\">\n                <h6>Log in</h6>\n                <div>\n                    <label for=\"email\">Email</label>\n                    <input type=\"email\" id=\"email\" name=\"email\" placeholder=\"example@mail.com\" required>\n                </div>\n                <div>\n                    <label for=\"password\">Password</label>\n                    <input type=\"password\" id=\"password\" name=\"password\" placeholder=\"Password\" required>\n                    <div class=\"show\"><input type=\"checkbox\" onclick=\"password.type = this.checked ? 'text' : 'password'\">Show password</div>\n                </div>\n                <button type=\"submit\">Login</button>\n            </form>\n        </div>\n\n        <div class=\"register\">New to Spotilyzer? <a href=\"/register\">Register</a></div>\n    </main>\n</body>\n")
    ; __line = 48
  }
  return __output;
} catch (e) {
  rethrow(e, __lines, __filename, __line, escapeFn);
}

}
ejs.index = function(locals, escapeFn, include = ejs.views_include(locals), rethrow
) {
rethrow = rethrow || function rethrow(err, str, flnm, lineno, esc) {
  var lines = str.split('\n');
  var start = Math.max(lineno - 3, 0);
  var end = Math.min(lines.length, lineno + 3);
  var filename = esc(flnm);
  // Error context
  var context = lines.slice(start, end).map(function (line, i){
    var curr = i + start + 1;
    return (curr == lineno ? ' >> ' : '    ')
      + curr
      + '| '
      + line;
  }).join('\n');

  // Alter exception message
  err.path = filename;
  err.message = (filename || 'ejs') + ':'
    + lineno + '\n'
    + context + '\n\n'
    + err.message;

  throw err;
};
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
var __line = 1
  , __lines = "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n    <title>Spotilyzer - Spotify Data Analyzer</title>\n    <link rel=\"stylesheet\" href=\"css/style.css\">\n</head>\n<body onload=\"init()\">\n\n    <header>\n        <div class=\"left\">\n            <!-- logo -->\n            <!-- title -->\n            <h1>Spotify Data Analyzer</h1>\n        </div>\n        <div class=\"user-controls\">\n            <% if (user) { %>\n                <form action=\"/logout?_method=DELETE\" method=\"POST\">\n                    <button class=\"logout-btn\" type=\"submit\">Logout</button>\n                </form>\n            <% } else { %>\n                <a class=\"right\" href=\"/login\">Login</a>\n                <a class=\"right\" href=\"/register\">Register</a>\n            <% } %>\n        </div>\n    </header>\n\n    <main>\n        <!-- Welcome message -->\n        <% if (user) { %>\n            <span>Welcome, <%= user.name %></span>\n        <% } %>\n\n        <!-- Description -->\n        <p class=\"description\">Drop your Spotify data and watch your music story come to life — your top artists, favorite songs, and listening trends, all in one vibe-filled dashboard.</p>\n\n        <!-- Features -->\n        <section class=\"features\">\n            <div class=\"feature1\">\n                <img class=\"feature1-icon\" src=\"/icons/feature1-icon.png\" alt=\"Feature 1 icon\">\n                <h2>Top Artists & Songs</h2>\n                <p>Discover your most played artists, songs, and albums with detailed statistics.</p>\n            </div>\n\n            <div class=\"feature2\">\n                <img class=\"feature2-icon\" src=\"/icons/feature2-icon.png\" alt=\"Feature 2 icon\">\n                <h3>Music Evolution</h3>\n                <p>See how your music taste has changed and evolved over the years.</p>\n            </div>\n\n            <div class=\"feature3\">\n                <img class=\"feature3-icon\" src=\"/icons/feature3-icon.png\" alt=\"Feature 3 icon\">\n                <h4>Listening Patterns</h4>\n                <p>Track your listening habits and uncover the story behind your musical journey.</p>\n            </div>\n        </section>\n\n        <!-- Upload Data -->\n         <% if (user) { %>\n            <section class=\"upload-section\">\n                <form action=\"/analyze\" method=\"POST\" enctype=\"multipart/form-data\">\n                    <div id=\"dropZone\" class=\"upload-box\">\n                        <img class=\"upload-icon\" src=\"/icons/upload-icon.png\" alt=\"Upload icon\">\n                        <h5>Upload Your Spotify Data</h5>\n\n                        <!-- Show only before uploading a valid zip file -->\n                        <p id=\"instructions\" class=\"instructions\">Drag and drop your Spotify data export file here, or click to browse</p>\n                        <label for=\"file-upload\" id=\"chooseFileLabel\" class=\"custom-file-upload\">Choose ZIP File</label>\n                        <input id=\"file-upload\" name=\"spotifyData\" type=\"file\" accept=\".zip,application/zip\" required/>\n\n                        <!-- Show only before uploading a valid zip file -->\n                        <p id=\"file-name\" class=\"file-name\">No file selected</p>\n\n                        <!-- Show only after having uploaded a valid zip file -->\n                        <div>\n                            <button id=\"upload-button\" type=\"submit\" class=\"upload-button\" style=\"display: none;\">Analyze</button>\n                        </div>\n                    </div>\n                </form>\n                <p>Don't have your Spotify data? <a class=\"request-data\" href=\"https://www.spotify.com/it/account/privacy/\" target=\"_blank\">Request it from Spotify</a></p>\n            </section>\n         <% } else {%>\n            \n            LOGIN TO PROCEED\n\n        <% }%>\n        \n    </main>\n\n    <!-- Footer -->\n    <footer>\n        <!-- credits -->\n        <!-- about us -->\n    </footer>\n    \n    <script src=\"js/index.js\"></script>\n    <script src=\"js/ejs.min.js\"></script>\n    <script src=\"js/views.js\"></script>\n    <script>\n        const fileInput = document.getElementById(\"file-upload\");\n        const fileNameText = document.getElementById(\"file-name\");\n        const uploadBtn = document.getElementById(\"upload-button\");\n        const chooseFileLabel = document.querySelector(\".custom-file-upload\");\n        const dropZone = document.getElementById(\"dropZone\");\n        const instructions = document.getElementById(\"instructions\");\n\n        function handleFile(file) {\n            // No file chosen\n            if (!file) {\n                fileNameText.textContent = \"No file selected\";\n                fileNameText.style.display = \"block\";\n                uploadBtn.style.display = \"none\";\n                chooseFileLabel.style.display = \"inline-block\";\n                instructions.style.display = \"block\";\n                return;\n            }\n\n            // Invalid ZIP\n            if (!file.name.endsWith(\".zip\")) {\n                fileNameText.textContent = \"Only ZIP files are allowed\";\n                fileNameText.style.color = \"#ff6b6b\";\n                fileInput.value = \"\";\n                uploadBtn.style.display = \"none\";\n                chooseFileLabel.style.display = \"inline-block\";\n                instructions.style.display = \"block\";\n                return;\n            }\n\n            // Valid ZIP >> update UI\n            fileNameText.textContent = \"📁 \" + file.name;\n            fileNameText.style.color = \"\";\n            uploadBtn.style.display = \"\";\n            chooseFileLabel.style.display = \"none\";\n            instructions.style.display = \"none\";\n\n            // Set the file into the hidden input (needed for form submission)\n            const dataTransfer = new DataTransfer();\n            dataTransfer.items.add(file);\n            fileInput.files = dataTransfer.files;\n        }\n\n        // File selected through the file input\n        function attachFileInputListener() {\n            fileInput.addEventListener(\"change\", () => { // \"change\" is used every time the user selects a file to upload\n                const file = fileInput.files[0]; // a file list containing all files the user selected, but we take only the first one\n                handleFile(file); // checks if it's a valid zip file and handles it accordingly\n            });\n        }\n        attachFileInputListener();\n\n        // Drag & drop events\n        dropZone.addEventListener(\"dragover\", (e) => {\n            e.preventDefault(); // file is dropped in the upload-box, not opened in the browser\n            dropZone.classList.add(\"dragover\"); // for css \n        });\n\n        dropZone.addEventListener(\"dragleave\", () => {\n            dropZone.classList.remove(\"dragover\"); // recognizes when the user moves the cursor outside the upload box\n        });\n\n        dropZone.addEventListener(\"drop\", (e) => {\n            e.preventDefault();\n            dropZone.classList.remove(\"dragover\");\n\n            const droppedFile = e.dataTransfer.files[0]; // list of files that were dropped, but we consider only the first one\n            if (droppedFile) {\n                handleFile(droppedFile);\n            }\n        });\n\n        // Clicking the whole box opens file picker\n        dropZone.addEventListener(\"click\", (e) => {\n            if (e.target === uploadBtn || e.target === chooseFileLabel) return;\n\n            fileInput.click(); // lets user select a file\n        });\n    </script>\n\n</body>\n</html>"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n    <title>Spotilyzer - Spotify Data Analyzer</title>\n    <link rel=\"stylesheet\" href=\"css/style.css\">\n</head>\n<body onload=\"init()\">\n\n    <header>\n        <div class=\"left\">\n            <!-- logo -->\n            <!-- title -->\n            <h1>Spotify Data Analyzer</h1>\n        </div>\n        <div class=\"user-controls\">\n            ")
    ; __line = 18
    ;  if (user) { 
    ; __append("\n                <form action=\"/logout?_method=DELETE\" method=\"POST\">\n                    <button class=\"logout-btn\" type=\"submit\">Logout</button>\n                </form>\n            ")
    ; __line = 22
    ;  } else { 
    ; __append("\n                <a class=\"right\" href=\"/login\">Login</a>\n                <a class=\"right\" href=\"/register\">Register</a>\n            ")
    ; __line = 25
    ;  } 
    ; __append("\n        </div>\n    </header>\n\n    <main>\n        <!-- Welcome message -->\n        ")
    ; __line = 31
    ;  if (user) { 
    ; __append("\n            <span>Welcome, ")
    ; __line = 32
    ; __append(escapeFn( user.name ))
    ; __append("</span>\n        ")
    ; __line = 33
    ;  } 
    ; __append("\n\n        <!-- Description -->\n        <p class=\"description\">Drop your Spotify data and watch your music story come to life — your top artists, favorite songs, and listening trends, all in one vibe-filled dashboard.</p>\n\n        <!-- Features -->\n        <section class=\"features\">\n            <div class=\"feature1\">\n                <img class=\"feature1-icon\" src=\"/icons/feature1-icon.png\" alt=\"Feature 1 icon\">\n                <h2>Top Artists & Songs</h2>\n                <p>Discover your most played artists, songs, and albums with detailed statistics.</p>\n            </div>\n\n            <div class=\"feature2\">\n                <img class=\"feature2-icon\" src=\"/icons/feature2-icon.png\" alt=\"Feature 2 icon\">\n                <h3>Music Evolution</h3>\n                <p>See how your music taste has changed and evolved over the years.</p>\n            </div>\n\n            <div class=\"feature3\">\n                <img class=\"feature3-icon\" src=\"/icons/feature3-icon.png\" alt=\"Feature 3 icon\">\n                <h4>Listening Patterns</h4>\n                <p>Track your listening habits and uncover the story behind your musical journey.</p>\n            </div>\n        </section>\n\n        <!-- Upload Data -->\n         ")
    ; __line = 60
    ;  if (user) { 
    ; __append("\n            <section class=\"upload-section\">\n                <form action=\"/analyze\" method=\"POST\" enctype=\"multipart/form-data\">\n                    <div id=\"dropZone\" class=\"upload-box\">\n                        <img class=\"upload-icon\" src=\"/icons/upload-icon.png\" alt=\"Upload icon\">\n                        <h5>Upload Your Spotify Data</h5>\n\n                        <!-- Show only before uploading a valid zip file -->\n                        <p id=\"instructions\" class=\"instructions\">Drag and drop your Spotify data export file here, or click to browse</p>\n                        <label for=\"file-upload\" id=\"chooseFileLabel\" class=\"custom-file-upload\">Choose ZIP File</label>\n                        <input id=\"file-upload\" name=\"spotifyData\" type=\"file\" accept=\".zip,application/zip\" required/>\n\n                        <!-- Show only before uploading a valid zip file -->\n                        <p id=\"file-name\" class=\"file-name\">No file selected</p>\n\n                        <!-- Show only after having uploaded a valid zip file -->\n                        <div>\n                            <button id=\"upload-button\" type=\"submit\" class=\"upload-button\" style=\"display: none;\">Analyze</button>\n                        </div>\n                    </div>\n                </form>\n                <p>Don't have your Spotify data? <a class=\"request-data\" href=\"https://www.spotify.com/it/account/privacy/\" target=\"_blank\">Request it from Spotify</a></p>\n            </section>\n         ")
    ; __line = 83
    ;  } else {
    ; __append("\n            \n            LOGIN TO PROCEED\n\n        ")
    ; __line = 87
    ;  }
    ; __append("\n        \n    </main>\n\n    <!-- Footer -->\n    <footer>\n        <!-- credits -->\n        <!-- about us -->\n    </footer>\n    \n    <script src=\"js/index.js\"></script>\n    <script src=\"js/ejs.min.js\"></script>\n    <script src=\"js/views.js\"></script>\n    <script>\n        const fileInput = document.getElementById(\"file-upload\");\n        const fileNameText = document.getElementById(\"file-name\");\n        const uploadBtn = document.getElementById(\"upload-button\");\n        const chooseFileLabel = document.querySelector(\".custom-file-upload\");\n        const dropZone = document.getElementById(\"dropZone\");\n        const instructions = document.getElementById(\"instructions\");\n\n        function handleFile(file) {\n            // No file chosen\n            if (!file) {\n                fileNameText.textContent = \"No file selected\";\n                fileNameText.style.display = \"block\";\n                uploadBtn.style.display = \"none\";\n                chooseFileLabel.style.display = \"inline-block\";\n                instructions.style.display = \"block\";\n                return;\n            }\n\n            // Invalid ZIP\n            if (!file.name.endsWith(\".zip\")) {\n                fileNameText.textContent = \"Only ZIP files are allowed\";\n                fileNameText.style.color = \"#ff6b6b\";\n                fileInput.value = \"\";\n                uploadBtn.style.display = \"none\";\n                chooseFileLabel.style.display = \"inline-block\";\n                instructions.style.display = \"block\";\n                return;\n            }\n\n            // Valid ZIP >> update UI\n            fileNameText.textContent = \"📁 \" + file.name;\n            fileNameText.style.color = \"\";\n            uploadBtn.style.display = \"\";\n            chooseFileLabel.style.display = \"none\";\n            instructions.style.display = \"none\";\n\n            // Set the file into the hidden input (needed for form submission)\n            const dataTransfer = new DataTransfer();\n            dataTransfer.items.add(file);\n            fileInput.files = dataTransfer.files;\n        }\n\n        // File selected through the file input\n        function attachFileInputListener() {\n            fileInput.addEventListener(\"change\", () => { // \"change\" is used every time the user selects a file to upload\n                const file = fileInput.files[0]; // a file list containing all files the user selected, but we take only the first one\n                handleFile(file); // checks if it's a valid zip file and handles it accordingly\n            });\n        }\n        attachFileInputListener();\n\n        // Drag & drop events\n        dropZone.addEventListener(\"dragover\", (e) => {\n            e.preventDefault(); // file is dropped in the upload-box, not opened in the browser\n            dropZone.classList.add(\"dragover\"); // for css \n        });\n\n        dropZone.addEventListener(\"dragleave\", () => {\n            dropZone.classList.remove(\"dragover\"); // recognizes when the user moves the cursor outside the upload box\n        });\n\n        dropZone.addEventListener(\"drop\", (e) => {\n            e.preventDefault();\n            dropZone.classList.remove(\"dragover\");\n\n            const droppedFile = e.dataTransfer.files[0]; // list of files that were dropped, but we consider only the first one\n            if (droppedFile) {\n                handleFile(droppedFile);\n            }\n        });\n\n        // Clicking the whole box opens file picker\n        dropZone.addEventListener(\"click\", (e) => {\n            if (e.target === uploadBtn || e.target === chooseFileLabel) return;\n\n            fileInput.click(); // lets user select a file\n        });\n    </script>\n\n</body>\n</html>")
    ; __line = 181
  }
  return __output;
} catch (e) {
  rethrow(e, __lines, __filename, __line, escapeFn);
}

}