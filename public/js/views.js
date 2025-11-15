// EJS Compiled Views - Generated on 2025-11-15T17:21:12.880Z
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
  , __lines = "<%# Implement around this form, to not break the form only add CLASSES for css %>\n<html lang=\"en\">\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n    <title>Spotilyzer | Sign up</title>\n    <link rel=\"stylesheet\" href=\"css/account.css\">\n</head>\n\n<body>\n    <header>\n        <!-- logo -->\n    </header>\n\n    <main>\n        <div class=\"welcome\">\n            <!-- logo -->\n            <p>Welcome to Spotilyzer</p>\n        </div>\n\n        <% if (error) { %>\n            <div class=\"alert alert-danger\">\n                <%= error %>\n            </div>\n        <% } %>\n\n        <div class=\"container\">\n            <form action=\"/register\" method=\"POST\">\n                <div>\n                    <label for=\"name\">Name</label>\n                    <input type=\"text\" id=\"name\" name=\"name\" value=\"<%= name %>\" required>\n                </div>\n                <div>\n                    <label for=\"email\">Email</label>\n                    <input type=\"email\" id=\"email\" name=\"email\" value=\"<%= email %>\" placeholder=\"example@mail.com\" required>\n                </div>\n                <div>\n                    <label for=\"password\">Password</label>\n                    <input type=\"password\" id=\"password\" name=\"password\" placeholder=\"password\" required>\n                    <div class=\"show\"><input type=\"checkbox\" onclick=\"password.type = this.checked ? 'text' : 'password'\">Show password</div>\n                </div>\n                <button type=\"submit\">Register</button>\n            </form>\n        </div>\n\n        <div class=\"login\">Already have an account? <a href=\"/login\">Login</a></div>\n    </main>\n</body>\n"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("\n<html lang=\"en\">\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n    <title>Spotilyzer | Sign up</title>\n    <link rel=\"stylesheet\" href=\"css/account.css\">\n</head>\n\n<body>\n    <header>\n        <!-- logo -->\n    </header>\n\n    <main>\n        <div class=\"welcome\">\n            <!-- logo -->\n            <p>Welcome to Spotilyzer</p>\n        </div>\n\n        ")
    ; __line = 21
    ;  if (error) { 
    ; __append("\n            <div class=\"alert alert-danger\">\n                ")
    ; __line = 23
    ; __append(escapeFn( error ))
    ; __append("\n            </div>\n        ")
    ; __line = 25
    ;  } 
    ; __append("\n\n        <div class=\"container\">\n            <form action=\"/register\" method=\"POST\">\n                <div>\n                    <label for=\"name\">Name</label>\n                    <input type=\"text\" id=\"name\" name=\"name\" value=\"")
    ; __line = 31
    ; __append(escapeFn( name ))
    ; __append("\" required>\n                </div>\n                <div>\n                    <label for=\"email\">Email</label>\n                    <input type=\"email\" id=\"email\" name=\"email\" value=\"")
    ; __line = 35
    ; __append(escapeFn( email ))
    ; __append("\" placeholder=\"example@mail.com\" required>\n                </div>\n                <div>\n                    <label for=\"password\">Password</label>\n                    <input type=\"password\" id=\"password\" name=\"password\" placeholder=\"password\" required>\n                    <div class=\"show\"><input type=\"checkbox\" onclick=\"password.type = this.checked ? 'text' : 'password'\">Show password</div>\n                </div>\n                <button type=\"submit\">Register</button>\n            </form>\n        </div>\n\n        <div class=\"login\">Already have an account? <a href=\"/login\">Login</a></div>\n    </main>\n</body>\n")
    ; __line = 49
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
  , __lines = "<%# Implement around this form, to not break the form only add CLASSES for css %>\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n    <title>Spotilyzer | Log in</title>\n    <link rel=\"stylesheet\" href=\"css/account.css\">\n</head>\n\n<% if (messages.error) { %>\n    <div>\n      <%= messages.error %>\n    </div>\n<% } %>\n\n<% if (messages.success_msg) { %>\n    <div>\n    <%= messages.success_msg %>\n    </div>\n<% } %>\n\n<body>\n    <header>\n        <!-- logo -->\n    </header>\n\n    <main>\n        <div class=\"welcome\">Welcome back</div>\n\n        <div class=\"container\">\n            <form action=\"/login\" method=\"POST\">\n                <div>\n                    <label for=\"email\">Email</label>\n                    <input type=\"email\" id=\"email\" name=\"email\" placeholder=\"example@mail.com\" required>\n                </div>\n                <div>\n                    <label for=\"password\">Password</label>\n                    <input type=\"password\" id=\"password\" name=\"password\" placeholder=\"password\" required>\n                    <div class=\"show\"><input type=\"checkbox\" onclick=\"password.type = this.checked ? 'text' : 'password'\">Show password</div>\n                </div>\n                <button type=\"submit\">Login</button>\n            </form>\n        </div>\n\n        <div class=\"register\">New to Spotilyzer? <a href=\"/register\">Register</a></div>\n    </main>\n</body>\n"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n    <title>Spotilyzer | Log in</title>\n    <link rel=\"stylesheet\" href=\"css/account.css\">\n</head>\n\n")
    ; __line = 9
    ;  if (messages.error) { 
    ; __append("\n    <div>\n      ")
    ; __line = 11
    ; __append(escapeFn( messages.error ))
    ; __append("\n    </div>\n")
    ; __line = 13
    ;  } 
    ; __append("\n\n")
    ; __line = 15
    ;  if (messages.success_msg) { 
    ; __append("\n    <div>\n    ")
    ; __line = 17
    ; __append(escapeFn( messages.success_msg ))
    ; __append("\n    </div>\n")
    ; __line = 19
    ;  } 
    ; __append("\n\n<body>\n    <header>\n        <!-- logo -->\n    </header>\n\n    <main>\n        <div class=\"welcome\">Welcome back</div>\n\n        <div class=\"container\">\n            <form action=\"/login\" method=\"POST\">\n                <div>\n                    <label for=\"email\">Email</label>\n                    <input type=\"email\" id=\"email\" name=\"email\" placeholder=\"example@mail.com\" required>\n                </div>\n                <div>\n                    <label for=\"password\">Password</label>\n                    <input type=\"password\" id=\"password\" name=\"password\" placeholder=\"password\" required>\n                    <div class=\"show\"><input type=\"checkbox\" onclick=\"password.type = this.checked ? 'text' : 'password'\">Show password</div>\n                </div>\n                <button type=\"submit\">Login</button>\n            </form>\n        </div>\n\n        <div class=\"register\">New to Spotilyzer? <a href=\"/register\">Register</a></div>\n    </main>\n</body>\n")
    ; __line = 47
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
  , __lines = "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n    <title>Spotilyzer</title>\n    <link rel=\"stylesheet\" href=\"css/style.css\">\n</head>\n<body onload=\"init()\">\n\n    <header>\n        <!-- logo -->\n        <!-- title -->\n        <div class=\"user-controls\">\n            <% if (user) { %>\n                <span>Welcome, <%= user.name %></span>\n                <form action=\"/logout?_method=DELETE\" method=\"POST\">\n                    <button type=\"submit\">Logout</button>\n                </form>\n            <% } else { %>\n                <a href=\"/login\">Login</a>\n                <a href=\"/register\">Register</a>\n            <% } %>\n        </div>\n        <h1>Spotify Data Analyzer</h1>\n    </header>\n\n    <main>\n        <!-- Description -->\n        <p class=\"description\">Drop your Spotify data and watch your music story come to life — your top artists, favorite songs, and listening trends, all in one vibe-filled dashboard.</p>\n\n        <!-- Features -->\n        <section class=\"features\">\n            <div class=\"feature1\">\n                <!-- ADDED --> <img class=\"feature1-icon\" src=\"/icons/feature1-icon.png\" alt=\"Feature 1 icon\">\n                <h2>Top Artists & Songs</h2>\n                <p>Discover your most played artists, songs, and albums with detailed statistics.</p>\n            </div>\n\n            <div class=\"feature2\">\n                <!-- ADDED --> <img class=\"feature2-icon\" src=\"/icons/feature2-icon.png\" alt=\"Feature 2 icon\">\n                <h3>Music Evolution</h3>\n                <p>See how your music taste has changed and evolved over the years.</p>\n            </div>\n\n            <div class=\"feature3\">\n                <!-- ADDED --> <img class=\"feature3-icon\" src=\"/icons/feature3-icon.png\" alt=\"Feature 3 icon\">\n                <h4>Listening Patterns</h4>\n                <p>Track your listening habits and uncover the story behind your musical journey.</p>\n            </div>\n        </section>\n\n        <!-- Upload Data -->\n        <section class=\"upload-section\">\n            <div class=\"upload-box\">\n                <img class=\"upload-icon\" src=\"/icons/upload-icon.png\" alt=\"Upload icon\">\n                <h5>Upload Your Spotify Data</h5>\n                <p class=\"instructions\">Drag and drop your Spotify data export file here, or click to browse</p>\n                <label for=\"file-upload\" class=\"custom-file-upload\">Choose File</label>\n                <input id=\"file-upload\" type=\"file\" accept=\".zip,application/zip\"/>\n            </div>\n            <p>Don't have your Spotify data? <a class=\"request-data\" href=\"https://www.spotify.com/it/account/privacy/\">Request it from Spotify</a></p>\n        </section>\n    </main>\n\n    <!-- Footer -->\n    <footer>\n        <!-- credits -->\n        <!-- about us -->\n    </footer>\n    \n    <script src=\"js/index.js\"></script>\n    <script src=\"js/ejs.min.js\"></script>\n    <script src=\"js/views.js\"></script>\n</body>\n</html>"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n    <title>Spotilyzer</title>\n    <link rel=\"stylesheet\" href=\"css/style.css\">\n</head>\n<body onload=\"init()\">\n\n    <header>\n        <!-- logo -->\n        <!-- title -->\n        <div class=\"user-controls\">\n            ")
    ; __line = 15
    ;  if (user) { 
    ; __append("\n                <span>Welcome, ")
    ; __line = 16
    ; __append(escapeFn( user.name ))
    ; __append("</span>\n                <form action=\"/logout?_method=DELETE\" method=\"POST\">\n                    <button type=\"submit\">Logout</button>\n                </form>\n            ")
    ; __line = 20
    ;  } else { 
    ; __append("\n                <a href=\"/login\">Login</a>\n                <a href=\"/register\">Register</a>\n            ")
    ; __line = 23
    ;  } 
    ; __append("\n        </div>\n        <h1>Spotify Data Analyzer</h1>\n    </header>\n\n    <main>\n        <!-- Description -->\n        <p class=\"description\">Drop your Spotify data and watch your music story come to life — your top artists, favorite songs, and listening trends, all in one vibe-filled dashboard.</p>\n\n        <!-- Features -->\n        <section class=\"features\">\n            <div class=\"feature1\">\n                <!-- ADDED --> <img class=\"feature1-icon\" src=\"/icons/feature1-icon.png\" alt=\"Feature 1 icon\">\n                <h2>Top Artists & Songs</h2>\n                <p>Discover your most played artists, songs, and albums with detailed statistics.</p>\n            </div>\n\n            <div class=\"feature2\">\n                <!-- ADDED --> <img class=\"feature2-icon\" src=\"/icons/feature2-icon.png\" alt=\"Feature 2 icon\">\n                <h3>Music Evolution</h3>\n                <p>See how your music taste has changed and evolved over the years.</p>\n            </div>\n\n            <div class=\"feature3\">\n                <!-- ADDED --> <img class=\"feature3-icon\" src=\"/icons/feature3-icon.png\" alt=\"Feature 3 icon\">\n                <h4>Listening Patterns</h4>\n                <p>Track your listening habits and uncover the story behind your musical journey.</p>\n            </div>\n        </section>\n\n        <!-- Upload Data -->\n        <section class=\"upload-section\">\n            <div class=\"upload-box\">\n                <img class=\"upload-icon\" src=\"/icons/upload-icon.png\" alt=\"Upload icon\">\n                <h5>Upload Your Spotify Data</h5>\n                <p class=\"instructions\">Drag and drop your Spotify data export file here, or click to browse</p>\n                <label for=\"file-upload\" class=\"custom-file-upload\">Choose File</label>\n                <input id=\"file-upload\" type=\"file\" accept=\".zip,application/zip\"/>\n            </div>\n            <p>Don't have your Spotify data? <a class=\"request-data\" href=\"https://www.spotify.com/it/account/privacy/\">Request it from Spotify</a></p>\n        </section>\n    </main>\n\n    <!-- Footer -->\n    <footer>\n        <!-- credits -->\n        <!-- about us -->\n    </footer>\n    \n    <script src=\"js/index.js\"></script>\n    <script src=\"js/ejs.min.js\"></script>\n    <script src=\"js/views.js\"></script>\n</body>\n</html>")
    ; __line = 76
  }
  return __output;
} catch (e) {
  rethrow(e, __lines, __filename, __line, escapeFn);
}

}