// EJS Compiled Views - Generated on 2025-11-08T18:59:39.917Z
ejs.views_include = function(locals) {
  
  return function(path, d) {
    
    return ejs["views_" + path.replace(/\//g, "_").replace(/-/g, "_")](
      { ...d, ...locals },
      null,
      ejs.views_include(locals)
    );
  };
};
ejs._Users_sofiamamone_prj_spotilyzer_views_testing = function(locals, escapeFn, include = ejs.views_include(locals), rethrow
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
  , __lines = "Test sucessfull<br><br>\n\nObject passed is: <%= obj %>"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("Test sucessfull<br><br>\n\nObject passed is: ")
    ; __line = 3
    ; __append(escapeFn( obj ))
  }
  return __output;
} catch (e) {
  rethrow(e, __lines, __filename, __line, escapeFn);
}

}
ejs._Users_sofiamamone_prj_spotilyzer_views_index = function(locals, escapeFn, include = ejs.views_include(locals), rethrow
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
  , __lines = "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n    <title>Spotilyzer</title>\n    <link rel=\"stylesheet\" href=\"css/style.css\">\n</head>\n<body onload=\"init()\">\n    <header>\n        <!-- logo -->\n        <!-- title -->\n    </header>\n    <main>\n        <!-- description -->\n        <p>Upload your Spotify data export to discover insights about your music taste, see your top artists and songs, and track how your preferences have evolved over time.</p>\n\n        <!-- image -->\n        <h1>Top Artists & Songs</h1>\n        <p>Discover your most played artists, songs, and albums with detailed statistics.</p>\n\n        <!-- image -->\n        <h2>Music Evolution</h2>\n        <p>See how your music taste has changed and evolved over the years.</p>\n\n        <!-- image -->\n        <h3>Listening Patterns</h3>\n        <p>Analyze your listening habits and discover patterns in your music consumption.</p>\n\n        <!-- upload data -->\n        <section class=\"upload-section\">\n            <div class=\"upload-box\">\n                <div class=\"upload-icon\">⬆</div>\n                <h4>Upload Your Spotify Data</h4>\n                <p class=\"instructions\">Drag and drop your Spotify data export file here, or click to browse</p>\n                <label for=\"file-upload\" class=\"custom-file-upload\">Choose File</label>\n                <input id=\"file-upload\" type=\"file\"/>\n            </div>\n        </section>\n\n    </main>\n\n    <footer>\n        <!-- credits -->\n        <!-- about us page -->\n    </footer>\n\n    \n    <script src=\"js/index.js\"></script>\n    <script src=\"js/ejs.min.js\"></script>\n    <script src=\"js/views.js\"></script>\n</body>\n</html>"
  , __filename = undefined;
try {
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n    <title>Spotilyzer</title>\n    <link rel=\"stylesheet\" href=\"css/style.css\">\n</head>\n<body onload=\"init()\">\n    <header>\n        <!-- logo -->\n        <!-- title -->\n    </header>\n    <main>\n        <!-- description -->\n        <p>Upload your Spotify data export to discover insights about your music taste, see your top artists and songs, and track how your preferences have evolved over time.</p>\n\n        <!-- image -->\n        <h1>Top Artists & Songs</h1>\n        <p>Discover your most played artists, songs, and albums with detailed statistics.</p>\n\n        <!-- image -->\n        <h2>Music Evolution</h2>\n        <p>See how your music taste has changed and evolved over the years.</p>\n\n        <!-- image -->\n        <h3>Listening Patterns</h3>\n        <p>Analyze your listening habits and discover patterns in your music consumption.</p>\n\n        <!-- upload data -->\n        <section class=\"upload-section\">\n            <div class=\"upload-box\">\n                <div class=\"upload-icon\">⬆</div>\n                <h4>Upload Your Spotify Data</h4>\n                <p class=\"instructions\">Drag and drop your Spotify data export file here, or click to browse</p>\n                <label for=\"file-upload\" class=\"custom-file-upload\">Choose File</label>\n                <input id=\"file-upload\" type=\"file\"/>\n            </div>\n        </section>\n\n    </main>\n\n    <footer>\n        <!-- credits -->\n        <!-- about us page -->\n    </footer>\n\n    \n    <script src=\"js/index.js\"></script>\n    <script src=\"js/ejs.min.js\"></script>\n    <script src=\"js/views.js\"></script>\n</body>\n</html>")
    ; __line = 53
  }
  return __output;
} catch (e) {
  rethrow(e, __lines, __filename, __line, escapeFn);
}

}