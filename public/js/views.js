//EJS Compiled Views - This file was automatically generated on Mon Nov 10 2025 14:08:07 GMT+0100 (Central European Standard Time)
 ejs.views_include = function(locals) {
     
     return function(path, d) {
         console.log("ejs.views_include",path,d);
         return ejs["views_"+path.replace(/\//g,"_").replace(/-/g,"_")]({...d,...locals}, null, ejs.views_include(locals));
     }
 };
 ejs.views_index = function(locals, escapeFn, include = ejs.views_include(locals), rethrow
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
  , __lines = "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n    <title>Spotilyzer</title>\n    <link rel=\"stylesheet\" href=\"css/style.css\">\n</head>\n<body onload=\"init()\">\n\n    <header>\n        <!-- logo -->\n        <!-- title -->\n        <h1>Spotify Data Analyzer</h1>\n    </header>\n\n    <main>\n        <!-- Description -->\n        <p class=\"description\">Upload your Spotify data export to discover insights about your music taste, see your top artists and songs, and track how your preferences have evolved over time.</p>\n\n        <!-- Features -->\n        <section class=\"features\">\n            <div class=\"feature1\">\n                <!-- image -->\n                <h2>Top Artists & Songs</h2>\n                <p>Discover your most played artists, songs, and albums with detailed statistics.</p>\n            </div>\n\n            <div class=\"feature2\">\n                <!-- image -->\n                <h3>Music Evolution</h3>\n                <p>See how your music taste has changed and evolved over the years.</p>\n            </div>\n\n            <div class=\"feature3\">\n                <!-- image -->\n                <h4>Listening Patterns</h4>\n                <p>Analyze your listening habits and discover patterns in your music consumption.</p>\n            </div>\n        </section>\n\n        <!-- Upload Data -->\n        <section class=\"upload-section\">\n            <div class=\"upload-box\">\n                <img class=\"upload-icon\" src=\"/icons/upload-icon.png\" alt=\"Upload icon\">\n                <h5>Upload Your Spotify Data</h5>\n                <p class=\"instructions\">Drag and drop your Spotify data export file here, or click to browse</p>\n                <label for=\"file-upload\" class=\"custom-file-upload\">Choose File</label>\n                <input id=\"file-upload\" type=\"file\"/>\n            </div>\n            <p>Don't have your Spotify data? <a class=\"request-data\" href=\"https://www.spotify.com/it/safetyandprivacy/personal-data-collected\">Request it from Spotify</a></p>\n        </section>\n    </main>\n\n    <hr>\n\n    <!-- Footer -->\n    <footer>\n        <!-- credits -->\n        <!-- about us -->\n    </footer>\n    \n    <script src=\"js/index.js\"></script>\n    <script src=\"js/ejs.min.js\"></script>\n    <script src=\"js/views.js\"></script>\n</body>\n</html>"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n    <title>Spotilyzer</title>\n    <link rel=\"stylesheet\" href=\"css/style.css\">\n</head>\n<body onload=\"init()\">\n\n    <header>\n        <!-- logo -->\n        <!-- title -->\n        <h1>Spotify Data Analyzer</h1>\n    </header>\n\n    <main>\n        <!-- Description -->\n        <p class=\"description\">Upload your Spotify data export to discover insights about your music taste, see your top artists and songs, and track how your preferences have evolved over time.</p>\n\n        <!-- Features -->\n        <section class=\"features\">\n            <div class=\"feature1\">\n                <!-- image -->\n                <h2>Top Artists & Songs</h2>\n                <p>Discover your most played artists, songs, and albums with detailed statistics.</p>\n            </div>\n\n            <div class=\"feature2\">\n                <!-- image -->\n                <h3>Music Evolution</h3>\n                <p>See how your music taste has changed and evolved over the years.</p>\n            </div>\n\n            <div class=\"feature3\">\n                <!-- image -->\n                <h4>Listening Patterns</h4>\n                <p>Analyze your listening habits and discover patterns in your music consumption.</p>\n            </div>\n        </section>\n\n        <!-- Upload Data -->\n        <section class=\"upload-section\">\n            <div class=\"upload-box\">\n                <img class=\"upload-icon\" src=\"/icons/upload-icon.png\" alt=\"Upload icon\">\n                <h5>Upload Your Spotify Data</h5>\n                <p class=\"instructions\">Drag and drop your Spotify data export file here, or click to browse</p>\n                <label for=\"file-upload\" class=\"custom-file-upload\">Choose File</label>\n                <input id=\"file-upload\" type=\"file\"/>\n            </div>\n            <p>Don't have your Spotify data? <a class=\"request-data\" href=\"https://www.spotify.com/it/safetyandprivacy/personal-data-collected\">Request it from Spotify</a></p>\n        </section>\n    </main>\n\n    <hr>\n\n    <!-- Footer -->\n    <footer>\n        <!-- credits -->\n        <!-- about us -->\n    </footer>\n    \n    <script src=\"js/index.js\"></script>\n    <script src=\"js/ejs.min.js\"></script>\n    <script src=\"js/views.js\"></script>\n</body>\n</html>")
    ; __line = 67
  }
  return __output;
} catch (e) {
  rethrow(e, __lines, __filename, __line, escapeFn);
}

}
ejs.views_login = function(locals, escapeFn, include = ejs.views_include(locals), rethrow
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
  , __lines = "<%# Login view , DO NOT IMPLEMENT YET!!!%>"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
  }
  return __output;
} catch (e) {
  rethrow(e, __lines, __filename, __line, escapeFn);
}

}
ejs.views_register = function(locals, escapeFn, include = ejs.views_include(locals), rethrow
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
  , __lines = "<%# Register view , DO NOT IMPLEMENT YET!!!%>"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
  }
  return __output;
} catch (e) {
  rethrow(e, __lines, __filename, __line, escapeFn);
}

}
ejs.views_index = function(locals, escapeFn, include = ejs.views_include(locals), rethrow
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
  , __lines = "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n    <title>Spotilyzer</title>\n    <link rel=\"stylesheet\" href=\"css/style.css\">\n</head>\n<body onload=\"init()\">\n\n    <header>\n        <!-- logo -->\n        <!-- title -->\n        <h1>Spotify Data Analyzer</h1>\n    </header>\n\n    <main>\n        <!-- Description -->\n        <p class=\"description\">Upload your Spotify data export to discover insights about your music taste, see your top artists and songs, and track how your preferences have evolved over time.</p>\n\n        <!-- Features -->\n        <section class=\"features\">\n            <div class=\"feature1\">\n                <!-- image -->\n                <h2>Top Artists & Songs</h2>\n                <p>Discover your most played artists, songs, and albums with detailed statistics.</p>\n            </div>\n\n            <div class=\"feature2\">\n                <!-- image -->\n                <h3>Music Evolution</h3>\n                <p>See how your music taste has changed and evolved over the years.</p>\n            </div>\n\n            <div class=\"feature3\">\n                <!-- image -->\n                <h4>Listening Patterns</h4>\n                <p>Analyze your listening habits and discover patterns in your music consumption.</p>\n            </div>\n        </section>\n\n        <!-- Upload Data -->\n        <section class=\"upload-section\">\n            <div class=\"upload-box\">\n                <img class=\"upload-icon\" src=\"/icons/upload-icon.png\" alt=\"Upload icon\">\n                <h5>Upload Your Spotify Data</h5>\n                <p class=\"instructions\">Drag and drop your Spotify data export file here, or click to browse</p>\n                <label for=\"file-upload\" class=\"custom-file-upload\">Choose File</label>\n                <input id=\"file-upload\" type=\"file\"/>\n            </div>\n            <p>Don't have your Spotify data? <a class=\"request-data\" href=\"https://www.spotify.com/it/safetyandprivacy/personal-data-collected\">Request it from Spotify</a></p>\n        </section>\n    </main>\n\n    <hr>\n\n    <!-- Footer -->\n    <footer>\n        <!-- credits -->\n        <!-- about us -->\n    </footer>\n    \n    <script src=\"js/index.js\"></script>\n    <script src=\"js/ejs.min.js\"></script>\n    <script src=\"js/views.js\"></script>\n</body>\n</html>"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n    <title>Spotilyzer</title>\n    <link rel=\"stylesheet\" href=\"css/style.css\">\n</head>\n<body onload=\"init()\">\n\n    <header>\n        <!-- logo -->\n        <!-- title -->\n        <h1>Spotify Data Analyzer</h1>\n    </header>\n\n    <main>\n        <!-- Description -->\n        <p class=\"description\">Upload your Spotify data export to discover insights about your music taste, see your top artists and songs, and track how your preferences have evolved over time.</p>\n\n        <!-- Features -->\n        <section class=\"features\">\n            <div class=\"feature1\">\n                <!-- image -->\n                <h2>Top Artists & Songs</h2>\n                <p>Discover your most played artists, songs, and albums with detailed statistics.</p>\n            </div>\n\n            <div class=\"feature2\">\n                <!-- image -->\n                <h3>Music Evolution</h3>\n                <p>See how your music taste has changed and evolved over the years.</p>\n            </div>\n\n            <div class=\"feature3\">\n                <!-- image -->\n                <h4>Listening Patterns</h4>\n                <p>Analyze your listening habits and discover patterns in your music consumption.</p>\n            </div>\n        </section>\n\n        <!-- Upload Data -->\n        <section class=\"upload-section\">\n            <div class=\"upload-box\">\n                <img class=\"upload-icon\" src=\"/icons/upload-icon.png\" alt=\"Upload icon\">\n                <h5>Upload Your Spotify Data</h5>\n                <p class=\"instructions\">Drag and drop your Spotify data export file here, or click to browse</p>\n                <label for=\"file-upload\" class=\"custom-file-upload\">Choose File</label>\n                <input id=\"file-upload\" type=\"file\"/>\n            </div>\n            <p>Don't have your Spotify data? <a class=\"request-data\" href=\"https://www.spotify.com/it/safetyandprivacy/personal-data-collected\">Request it from Spotify</a></p>\n        </section>\n    </main>\n\n    <hr>\n\n    <!-- Footer -->\n    <footer>\n        <!-- credits -->\n        <!-- about us -->\n    </footer>\n    \n    <script src=\"js/index.js\"></script>\n    <script src=\"js/ejs.min.js\"></script>\n    <script src=\"js/views.js\"></script>\n</body>\n</html>")
    ; __line = 67
  }
  return __output;
} catch (e) {
  rethrow(e, __lines, __filename, __line, escapeFn);
}

}
ejs.views_login = function(locals, escapeFn, include = ejs.views_include(locals), rethrow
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
  , __lines = "<%# Login view , DO NOT IMPLEMENT YET!!!%>"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
  }
  return __output;
} catch (e) {
  rethrow(e, __lines, __filename, __line, escapeFn);
}

}
ejs.views_register = function(locals, escapeFn, include = ejs.views_include(locals), rethrow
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
  , __lines = "<%# Register view , DO NOT IMPLEMENT YET!!!%>"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
  }
  return __output;
} catch (e) {
  rethrow(e, __lines, __filename, __line, escapeFn);
}

}