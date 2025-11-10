//EJS Compiled Views - This file was automatically generated on Mon Nov 10 2025 18:11:17 GMT+0100 (Central European Standard Time)
 ejs.views_include = function(locals) {
     
     return function(path, d) {
         console.log("ejs.views_include",path,d);
         return ejs["views_"+path.replace(/[\/]/g,"_").replace(/-/g,"_")]({...d,...locals}, null, ejs.views_include(locals));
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
  , __lines = "<!DOCTYPE html>\r\n<html lang=\"en\">\r\n<head>\r\n    <meta charset=\"UTF-8\">\r\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\r\n    <title>Spotilyzer</title>\r\n    <link rel=\"stylesheet\" href=\"css/style.css\">\r\n</head>\r\n<body onload=\"init()\">\r\n\r\n    <header>\r\n        <!-- logo -->\r\n        <!-- title -->\r\n        <h1>Spotify Data Analyzer</h1>\r\n    </header>\r\n\r\n    <main>\r\n        <!-- Description -->\r\n        <p class=\"description\">Upload your Spotify data export to discover insights about your music taste, see your top artists and songs, and track how your preferences have evolved over time.</p>\r\n\r\n        <!-- Features -->\r\n        <section class=\"features\">\r\n            <div class=\"feature1\">\r\n                <!-- image -->\r\n                <h2>Top Artists & Songs</h2>\r\n                <p>Discover your most played artists, songs, and albums with detailed statistics.</p>\r\n            </div>\r\n\r\n            <div class=\"feature2\">\r\n                <!-- image -->\r\n                <h3>Music Evolution</h3>\r\n                <p>See how your music taste has changed and evolved over the years.</p>\r\n            </div>\r\n\r\n            <div class=\"feature3\">\r\n                <!-- image -->\r\n                <h4>Listening Patterns</h4>\r\n                <p>Analyze your listening habits and discover patterns in your music consumption.</p>\r\n            </div>\r\n        </section>\r\n\r\n        <!-- Upload Data -->\r\n        <section class=\"upload-section\">\r\n            <div class=\"upload-box\">\r\n                <img class=\"upload-icon\" src=\"/icons/upload-icon.png\" alt=\"Upload icon\">\r\n                <h5>Upload Your Spotify Data</h5>\r\n                <p class=\"instructions\">Drag and drop your Spotify data export file here, or click to browse</p>\r\n                <label for=\"file-upload\" class=\"custom-file-upload\">Choose File</label>\r\n                <input id=\"file-upload\" type=\"file\"/>\r\n            </div>\r\n            <p>Don't have your Spotify data? <a class=\"request-data\" href=\"https://www.spotify.com/it/safetyandprivacy/personal-data-collected\">Request it from Spotify</a></p>\r\n        </section>\r\n    </main>\r\n\r\n    <hr>\r\n\r\n    <!-- Footer -->\r\n    <footer>\r\n        <!-- credits -->\r\n        <!-- about us -->\r\n    </footer>\r\n    \r\n    <script src=\"js/index.js\"></script>\r\n    <script src=\"js/ejs.min.js\"></script>\r\n    <script src=\"js/views.js\"></script>\r\n</body>\r\n</html>"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("<!DOCTYPE html>\r\n<html lang=\"en\">\r\n<head>\r\n    <meta charset=\"UTF-8\">\r\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\r\n    <title>Spotilyzer</title>\r\n    <link rel=\"stylesheet\" href=\"css/style.css\">\r\n</head>\r\n<body onload=\"init()\">\r\n\r\n    <header>\r\n        <!-- logo -->\r\n        <!-- title -->\r\n        <h1>Spotify Data Analyzer</h1>\r\n    </header>\r\n\r\n    <main>\r\n        <!-- Description -->\r\n        <p class=\"description\">Upload your Spotify data export to discover insights about your music taste, see your top artists and songs, and track how your preferences have evolved over time.</p>\r\n\r\n        <!-- Features -->\r\n        <section class=\"features\">\r\n            <div class=\"feature1\">\r\n                <!-- image -->\r\n                <h2>Top Artists & Songs</h2>\r\n                <p>Discover your most played artists, songs, and albums with detailed statistics.</p>\r\n            </div>\r\n\r\n            <div class=\"feature2\">\r\n                <!-- image -->\r\n                <h3>Music Evolution</h3>\r\n                <p>See how your music taste has changed and evolved over the years.</p>\r\n            </div>\r\n\r\n            <div class=\"feature3\">\r\n                <!-- image -->\r\n                <h4>Listening Patterns</h4>\r\n                <p>Analyze your listening habits and discover patterns in your music consumption.</p>\r\n            </div>\r\n        </section>\r\n\r\n        <!-- Upload Data -->\r\n        <section class=\"upload-section\">\r\n            <div class=\"upload-box\">\r\n                <img class=\"upload-icon\" src=\"/icons/upload-icon.png\" alt=\"Upload icon\">\r\n                <h5>Upload Your Spotify Data</h5>\r\n                <p class=\"instructions\">Drag and drop your Spotify data export file here, or click to browse</p>\r\n                <label for=\"file-upload\" class=\"custom-file-upload\">Choose File</label>\r\n                <input id=\"file-upload\" type=\"file\"/>\r\n            </div>\r\n            <p>Don't have your Spotify data? <a class=\"request-data\" href=\"https://www.spotify.com/it/safetyandprivacy/personal-data-collected\">Request it from Spotify</a></p>\r\n        </section>\r\n    </main>\r\n\r\n    <hr>\r\n\r\n    <!-- Footer -->\r\n    <footer>\r\n        <!-- credits -->\r\n        <!-- about us -->\r\n    </footer>\r\n    \r\n    <script src=\"js/index.js\"></script>\r\n    <script src=\"js/ejs.min.js\"></script>\r\n    <script src=\"js/views.js\"></script>\r\n</body>\r\n</html>")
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
  , __lines = "<!DOCTYPE html>\r\n<html lang=\"en\">\r\n<head>\r\n    <meta charset=\"UTF-8\">\r\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\r\n    <title>Spotilyzer</title>\r\n    <link rel=\"stylesheet\" href=\"css/style.css\">\r\n</head>\r\n<body onload=\"init()\">\r\n\r\n    <header>\r\n        <!-- logo -->\r\n        <!-- title -->\r\n        <h1>Spotify Data Analyzer</h1>\r\n    </header>\r\n\r\n    <main>\r\n        <!-- Description -->\r\n        <p class=\"description\">Upload your Spotify data export to discover insights about your music taste, see your top artists and songs, and track how your preferences have evolved over time.</p>\r\n\r\n        <!-- Features -->\r\n        <section class=\"features\">\r\n            <div class=\"feature1\">\r\n                <!-- image -->\r\n                <h2>Top Artists & Songs</h2>\r\n                <p>Discover your most played artists, songs, and albums with detailed statistics.</p>\r\n            </div>\r\n\r\n            <div class=\"feature2\">\r\n                <!-- image -->\r\n                <h3>Music Evolution</h3>\r\n                <p>See how your music taste has changed and evolved over the years.</p>\r\n            </div>\r\n\r\n            <div class=\"feature3\">\r\n                <!-- image -->\r\n                <h4>Listening Patterns</h4>\r\n                <p>Analyze your listening habits and discover patterns in your music consumption.</p>\r\n            </div>\r\n        </section>\r\n\r\n        <!-- Upload Data -->\r\n        <section class=\"upload-section\">\r\n            <div class=\"upload-box\">\r\n                <img class=\"upload-icon\" src=\"/icons/upload-icon.png\" alt=\"Upload icon\">\r\n                <h5>Upload Your Spotify Data</h5>\r\n                <p class=\"instructions\">Drag and drop your Spotify data export file here, or click to browse</p>\r\n                <label for=\"file-upload\" class=\"custom-file-upload\">Choose File</label>\r\n                <input id=\"file-upload\" type=\"file\"/>\r\n            </div>\r\n            <p>Don't have your Spotify data? <a class=\"request-data\" href=\"https://www.spotify.com/it/safetyandprivacy/personal-data-collected\">Request it from Spotify</a></p>\r\n        </section>\r\n    </main>\r\n\r\n    <hr>\r\n\r\n    <!-- Footer -->\r\n    <footer>\r\n        <!-- credits -->\r\n        <!-- about us -->\r\n    </footer>\r\n    \r\n    <script src=\"js/index.js\"></script>\r\n    <script src=\"js/ejs.min.js\"></script>\r\n    <script src=\"js/views.js\"></script>\r\n</body>\r\n</html>"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("<!DOCTYPE html>\r\n<html lang=\"en\">\r\n<head>\r\n    <meta charset=\"UTF-8\">\r\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\r\n    <title>Spotilyzer</title>\r\n    <link rel=\"stylesheet\" href=\"css/style.css\">\r\n</head>\r\n<body onload=\"init()\">\r\n\r\n    <header>\r\n        <!-- logo -->\r\n        <!-- title -->\r\n        <h1>Spotify Data Analyzer</h1>\r\n    </header>\r\n\r\n    <main>\r\n        <!-- Description -->\r\n        <p class=\"description\">Upload your Spotify data export to discover insights about your music taste, see your top artists and songs, and track how your preferences have evolved over time.</p>\r\n\r\n        <!-- Features -->\r\n        <section class=\"features\">\r\n            <div class=\"feature1\">\r\n                <!-- image -->\r\n                <h2>Top Artists & Songs</h2>\r\n                <p>Discover your most played artists, songs, and albums with detailed statistics.</p>\r\n            </div>\r\n\r\n            <div class=\"feature2\">\r\n                <!-- image -->\r\n                <h3>Music Evolution</h3>\r\n                <p>See how your music taste has changed and evolved over the years.</p>\r\n            </div>\r\n\r\n            <div class=\"feature3\">\r\n                <!-- image -->\r\n                <h4>Listening Patterns</h4>\r\n                <p>Analyze your listening habits and discover patterns in your music consumption.</p>\r\n            </div>\r\n        </section>\r\n\r\n        <!-- Upload Data -->\r\n        <section class=\"upload-section\">\r\n            <div class=\"upload-box\">\r\n                <img class=\"upload-icon\" src=\"/icons/upload-icon.png\" alt=\"Upload icon\">\r\n                <h5>Upload Your Spotify Data</h5>\r\n                <p class=\"instructions\">Drag and drop your Spotify data export file here, or click to browse</p>\r\n                <label for=\"file-upload\" class=\"custom-file-upload\">Choose File</label>\r\n                <input id=\"file-upload\" type=\"file\"/>\r\n            </div>\r\n            <p>Don't have your Spotify data? <a class=\"request-data\" href=\"https://www.spotify.com/it/safetyandprivacy/personal-data-collected\">Request it from Spotify</a></p>\r\n        </section>\r\n    </main>\r\n\r\n    <hr>\r\n\r\n    <!-- Footer -->\r\n    <footer>\r\n        <!-- credits -->\r\n        <!-- about us -->\r\n    </footer>\r\n    \r\n    <script src=\"js/index.js\"></script>\r\n    <script src=\"js/ejs.min.js\"></script>\r\n    <script src=\"js/views.js\"></script>\r\n</body>\r\n</html>")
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