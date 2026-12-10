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

function isMathOp(ch) {
  if (ch === "+" || ch === "-" || ch === "*" || ch === "/") {
    return true;
  }
  return false;
}

function parseNumberList(str) {
  let nums = [];
  let ops = [];
  let token = "";
  let i = 0;

  while (i < str.length) {
    let ch = str.charAt(i);
    let isUnaryMinus = false;
    if (ch === "-") {
      if (i === 0) {
        isUnaryMinus = true;
      } else {
        let prev = str.charAt(i - 1);
        if (isMathOp(prev) || prev === "%") {
          isUnaryMinus = true;
        }
      }
    }

    if (isUnaryMinus === true || (ch >= "0" && ch <= "9") || ch === "." || ch === "%") {
      token = token + ch;
      i++;
    } else if (isMathOp(ch)) {
      if (token === "") {
        return null;
      }
      let numVal = parseTokenValue(token);
      if (numVal === null || isNaN(numVal) || !isFinite(numVal)) {
        return null;
      }
      nums.push(numVal);
      ops.push(ch);
      token = "";
      i++;
    } else {
      return null;
    }
  }

  if (token === "") {
    return null;
  }
  let lastNum = parseTokenValue(token);
  if (lastNum === null || isNaN(lastNum) || !isFinite(lastNum)) {
    return null;
  }
  nums.push(lastNum);

  return { nums: nums, ops: ops };
}

function parseTokenValue(token) {
  let pctCount = 0;
  let core = "";
  for (let i = 0; i < token.length; i++) {
    let c = token.charAt(i);
    if (c === "%") {
      pctCount++;
    } else {
      if (pctCount > 0) {
        return null;
      }
      core = core + c;
    }
  }

  if (core === "" || core === "-") {
    return null;
  }

  let n = Number(core);
  if (isNaN(n) || !isFinite(n)) {
    return null;
  }

  for (let p = 0; p < pctCount; p++) {
    n = n / 100;
  }

  return n;
}

function solveMath(str) {
  if (str === "") {
    return "";
  }
  let last = str.charAt(str.length - 1);
  if (isMathOp(last)) {
    return "";
  }

  let parsed = parseNumberList(str);
  if (parsed === null) {
    return "Error";
  }

  let nums = parsed.nums;
  let ops = parsed.ops;

  let i = 0;
  while (i < ops.length) {
    if (ops[i] === "*" || ops[i] === "/") {
      let a = nums[i];
      let b = nums[i + 1];
      let res = 0;
      if (ops[i] === "*") {
        res = a * b;
      } else {
        if (b === 0) {
          return "Error";
        }
        res = a / b;
      }
      if (isNaN(res) || !isFinite(res)) {
        return "Error";
      }
      nums.splice(i, 2, res);
      ops.splice(i, 1);
    } else {
      i++;
    }
  }

  let total = nums[0];
  for (let j = 0; j < ops.length; j++) {
    if (ops[j] === "+") {
      total = total + nums[j + 1];
    } else if (ops[j] === "-") {
      total = total - nums[j + 1];
    }
  }

  if (isNaN(total) || !isFinite(total)) {
    return "Error";
  }

  total = Math.round(total * 100000000) / 100000000;
  return String(total);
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
    if (isMathOp(ch)) {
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

  if (ch === "%") {
    if (currentText === "") {
      return;
    }
    let lastCh = currentText.charAt(currentText.length - 1);
    if (isMathOp(lastCh)) {
      return;
    }
    currentText = currentText + "%";
    refreshScreen();
    return;
  }

  let lastPart = getLastPart(currentText);

  if (ch === ".") {
    if (lastPart.indexOf(".") !== -1 || lastPart.indexOf("%") !== -1) {
      return;
    }
    if (lastPart === "") {
      currentText = currentText + "0.";
      refreshScreen();
      return;
    }
  }

  if (ch === "0" || ch === "00") {
    if (lastPart.indexOf("%") !== -1) {
      return;
    }
    if (lastPart === "") {
      currentText = currentText + "0";
      refreshScreen();
      return;
    }
    if (lastPart === "0") {
      return;
    }
  }

  if (ch >= "1" && ch <= "9") {
    if (lastPart.indexOf("%") !== -1) {
      return;
    }
  }

  if (isMathOp(ch)) {
    if (currentText === "") {
      if (ch === "-") {
        currentText = "-";
        refreshScreen();
      }
      return;
    }
    let prevChar = currentText.charAt(currentText.length - 1);
    if (isMathOp(prevChar)) {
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