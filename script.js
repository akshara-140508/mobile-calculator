let currentText = "";
let finished = false;

function toggleSize() {
  let box = document.getElementById("calcBox");
  if (box.className.indexOf("expanded") === -1) {
    box.className = box.className + " expanded";
  } else {
    box.className = "calculator";
  }
}

function makePrettyText(str) {
  let output = "";
  for (let i = 0; i < str.length; i++) {
    let ch = str.charAt(i);
    if (ch === "*") {
      output = output + "\u00D7";
    } else if (ch === "/") {
      output = output + "\u00F7";
    } else if (ch === "-") {
      output = output + "\u2212";
    } else {
      output = output + ch;
    }
  }
  return output;
}

function isOp(ch) {
  if (ch === "+" || ch === "-" || ch === "*" || ch === "/" || ch === "%") {
    return true;
  }
  return false;
}

function solveMath(str) {
  if (str === "") {
    return "";
  }
  let last = str.charAt(str.length - 1);
  if (last === "+" || last === "-" || last === "*" || last === "/") {
    return "";
  }
  let fixed = "";
  for (let i = 0; i < str.length; i++) {
    if (str.charAt(i) === "%") {
      fixed = fixed + "/100";
    } else {
      fixed = fixed + str.charAt(i);
    }
  }
  let val = eval(fixed);
  if (isNaN(val) || !isFinite(val)) {
    return "Error";
  }
  val = Math.round(val * 100000000) / 100000000;
  return String(val);
}

function refreshScreen() {
  let exprDiv = document.getElementById("exprBox");
  let ansDiv = document.getElementById("ansBox");

  exprDiv.innerHTML = makePrettyText(currentText);

  if (currentText === "" || finished === true) {
    ansDiv.innerHTML = "";
    return;
  }

  let hasOperator = false;
  for (let i = 0; i < currentText.length; i++) {
    if (isOp(currentText.charAt(i))) {
      hasOperator = true;
    }
  }

  if (hasOperator === true) {
    let liveAns = solveMath(currentText);
    if (liveAns !== "" && liveAns !== "Error") {
      ansDiv.innerHTML = "= " + liveAns;
    } else {
      ansDiv.innerHTML = "";
    }
  } else {
    ansDiv.innerHTML = "";
  }
}

function getLastPart(str) {
  let part = "";
  for (let i = 0; i < str.length; i++) {
    let ch = str.charAt(i);
    if (isOp(ch)) {
      part = "";
    } else {
      part = part + ch;
    }
  }
  return part;
}

function addChar(ch) {
  if (finished === true) {
    if (isOp(ch)) {
      finished = false;
    } else {
      if (ch === "00") {
        currentText = "0";
      } else {
        currentText = ch;
      }
      finished = false;
      refreshScreen();
      return;
    }
  }

  let lastPart = getLastPart(currentText);

  if (ch === ".") {
    if (lastPart.indexOf(".") !== -1) {
      return;
    }
    if (lastPart === "") {
      currentText = currentText + "0.";
      refreshScreen();
      return;
    }
  }

  if (ch === "0" || ch === "00") {
    if (lastPart === "") {
      currentText = currentText + "0";
      refreshScreen();
      return;
    }
    if (lastPart === "0") {
      return;
    }
  }

  if (isOp(ch)) {
    if (currentText === "") {
      if (ch === "-") {
        currentText = "-";
        refreshScreen();
      }
      return;
    }
    let prevChar = currentText.charAt(currentText.length - 1);
    if (prevChar === "+" || prevChar === "-" || prevChar === "*" || prevChar === "/") {
      currentText = currentText.substring(0, currentText.length - 1) + ch;
      refreshScreen();
      return;
    }
  }

  currentText = currentText + ch;
  refreshScreen();
}

function clearScreen() {
  currentText = "";
  finished = false;
  refreshScreen();
}

function deleteLast() {
  if (finished === true) {
    clearScreen();
    return;
  }
  currentText = currentText.substring(0, currentText.length - 1);
  refreshScreen();
}

function showResult() {
  if (currentText === "") {
    return;
  }
  let ans = solveMath(currentText);
  let exprDiv = document.getElementById("exprBox");
  let ansDiv = document.getElementById("ansBox");

  if (ans === "" || ans === "Error") {
    exprDiv.innerHTML = "Error";
    ansDiv.innerHTML = "";
    currentText = "";
    finished = true;
    return;
  }

  currentText = ans;
  finished = true;
  exprDiv.innerHTML = currentText;
  ansDiv.innerHTML = "";
}

document.onkeydown = function (e) {
  let k = e.key;
  if ((k >= "0" && k <= "9") || k === ".") {
    addChar(k);
  } else if (k === "+" || k === "-" || k === "*" || k === "/" || k === "%") {
    addChar(k);
  } else if (k === "Backspace") {
    deleteLast();
  } else if (k === "Enter" || k === "=") {
    showResult();
  } else if (k === "Escape") {
    clearScreen();
  }
};