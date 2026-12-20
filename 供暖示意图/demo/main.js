(function () {
  var boiler = "off";
  var hp = false;
  var valveStuck = false;
  var bypassOpen = false;
  var temp = 15;
  var timer = null;
  var rooms = {
    n1: true, kit: false, n2: false, n3: true,
    bath: false, wc: false, hall: true, sbed: true, dine: true
  };

  var setInput = document.getElementById("setpoint");
  var setOut = document.getElementById("set-out");
  var statusEl = document.getElementById("status");
  var tempEl = document.getElementById("temp");

  function setpoint() {
    return Number(setInput.value);
  }

  function hot() {
    return boiler === "burn" && temp >= setpoint();
  }

  function electricOpen() {
    if (valveStuck) return false;
    if (boiler !== "burn") return true;
    return hot();
  }

  function waterMoving() {
    return hot() && (electricOpen() || bypassOpen);
  }

  function floorOn() {
    if (!(waterMoving() || hp)) return false;
    return Object.keys(rooms).some(function (id) { return rooms[id]; });
  }

  function setImage(id, file) {
    var img = document.getElementById(id);
    img.setAttribute("href", file);
    img.setAttributeNS("http://www.w3.org/1999/xlink", "href", file);
  }

  function setValve(imgId, txtId, open) {
    setImage(imgId, open ? "img/ball-open.svg" : "img/ball-shut.svg");
    var label = document.getElementById(txtId);
    if (!label) return;
    label.textContent = open ? "球阀 开" : "球阀 合";
  }

  function setPump(imgId, txtId, on, name) {
    document.getElementById(imgId).classList.toggle("run", on);
    document.getElementById(txtId).textContent = name + (on ? " 转" : " 停");
  }

  function setPipes(name, on) {
    document.querySelectorAll('.pipe[data-flow="' + name + '"]').forEach(function (el) {
      el.classList.toggle("flow", on);
    });
  }

  function render() {
    var set = setpoint();
    setOut.textContent = set + "℃";
    var boilerHot = hot();
    var floor = floorOn();

    tempEl.textContent = boiler === "burn" ? (temp + "℃") : "—";
    var eOpen = electricOpen();
    document.getElementById("thermo-box").classList.toggle("on", boilerHot);
    document.getElementById("txt-thermo").textContent = "温控器";
    setImage("img-evalve", eOpen ? "img/evalve-open.svg" : "img/evalve-shut.svg");
    document.getElementById("txt-evalve-state").textContent = valveStuck ? "卡住" : (eOpen ? "常开" : "关");
    setImage("img-manual", bypassOpen ? "img/ball-open.svg" : "img/ball-shut.svg");
    document.getElementById("txt-manual").textContent = bypassOpen ? "手动阀 开" : "手动阀 关";

    setValve("img-ball-s", "txt-ball-s", true);
    setValve("img-ball-r", "txt-ball-r", true);
    if (boiler === "stop") {
      document.getElementById("txt-ball-s").textContent = "球阀 仍开";
      document.getElementById("txt-ball-r").textContent = "球阀 仍开";
    }
    setPump("img-pump-b", "txt-pump-b", boilerHot, "炉泵");
    setPump("img-pump-s", "txt-pump-s", waterMoving(), "二次泵");
    setPump("img-pump-f", "txt-pump-f", floor, "地暖泵");
    document.getElementById("txt-ashp").textContent = hp ? "空气能 转" : "空气能 停";

    var moving = waterMoving();
    setPipes("water", moving);
    setPipes("evalve", moving && eOpen);
    setPipes("bypass", moving && bypassOpen);
    setPipes("hx", moving);
    setPipes("hp", hp);
    setPipes("floor", floor);

    document.querySelectorAll(".room").forEach(function (room) {
      var id = room.getAttribute("data-room");
      var open = !!rooms[id];
      room.classList.toggle("on", open);
      room.classList.toggle("heating", open && floor);
      setImage("zv-" + id, open ? "img/ball-open.svg" : "img/ball-shut.svg");
    });
    document.querySelectorAll(".roompipe").forEach(function (pipe) {
      var id = pipe.getAttribute("data-room");
      pipe.classList.toggle("flow", floor && !!rooms[id]);
    });

    statusEl.textContent = message(set, boilerHot, hp);
  }

  function message(set, boilerHot) {
    var stuck = valveStuck
      ? (bypassOpen
        ? "电动阀卡在关。手动阀已开，清水从旁通绕进板换。"
        : "电动阀卡在关。泵要是转了，水也过不去，炉水会憋住烧开。点开旁边的手动阀。")
      : "";
    if (boiler === "off" && !hp) {
      return "停机。电动阀停在常开，没电自己开着。手动阀平时关，只有电动阀卡住才打开。泵都停，水不转。" + (valveStuck ? "现在这只电动阀是卡住的。" : "");
    }
    if (boiler === "off" && hp) {
      return "锅炉停着，空气能开着。电动阀常开，炉泵不转，清水不动。乙二醇从空气能进水箱，再进开着的地暖。";
    }
    if (boiler === "burn" && !boilerHot) {
      return "炉水 " + temp + "℃，温控设在 " + set + "℃。还没到，温控器通电把常开电动阀关上，炉泵不转。没电或线圈坏了，这只阀会自己弹开，路不会被堵死。"
        + (hp ? "空气能已经在转。" : "空气能停着。")
        + (bypassOpen ? "手动阀开着，但泵还没转，水仍不循环。" : "");
    }
    if (boiler === "burn" && boilerHot && valveStuck && !bypassOpen) {
      return "炉水 " + temp + "℃，到了温控，炉泵在转。" + stuck + (hp ? "空气能那一路仍在进水箱。" : "");
    }
    if (boiler === "burn" && boilerHot && valveStuck && bypassOpen) {
      return "炉水 " + temp + "℃，到了温控。" + stuck + (hp ? "空气能也开着，两路一起进水箱。" : "空气能停着。");
    }
    if (boiler === "burn" && boilerHot) {
      return "炉水 " + temp + "℃，到了温控。温控器让电动阀打开，清水进板换再回炉，乙二醇从板换进水箱。"
        + (hp ? "空气能也开着，两路一起进水箱。" : "空气能停着，室外机那一路不流动。");
    }
    if (boiler === "stop" && hp) {
      return "关炉，空气能还开着。电动阀回到常开，炉泵停，清水不动。乙二醇从空气能进水箱，再进开着的地暖。";
    }
    return "关炉。火灭，温控器松开，电动阀回到常开。炉泵和二次泵停。手动阀不用动。供水球阀和回水球阀保持开着。";
  }

  function stopTimer() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function startBurn() {
    stopTimer();
    temp = 15;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      temp = setpoint() + 8;
      render();
      return;
    }
    timer = setInterval(function () {
      temp += 1;
      if (temp > setpoint() + 12) stopTimer();
      render();
    }, 280);
  }

  function paintButtons() {
    document.querySelectorAll("[data-boiler]").forEach(function (b) {
      b.classList.toggle("is-on", b.getAttribute("data-boiler") === boiler);
    });
    document.querySelectorAll("[data-hp]").forEach(function (b) {
      var wantOn = b.getAttribute("data-hp") === "on";
      b.classList.toggle("is-on", wantOn === hp);
    });
  }

  document.querySelectorAll("[data-boiler]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      boiler = btn.getAttribute("data-boiler");
      if (boiler === "off") hp = false;
      stopTimer();
      if (boiler === "burn") startBurn();
      paintButtons();
      render();
    });
  });

  document.querySelectorAll("[data-hp]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      hp = btn.getAttribute("data-hp") === "on";
      paintButtons();
      render();
    });
  });

  setInput.addEventListener("input", function () {
    render();
  });

  document.getElementById("valve-fault").addEventListener("click", function () {
    valveStuck = !valveStuck;
    this.classList.toggle("is-on", valveStuck);
    render();
  });

  document.getElementById("manual-hit").addEventListener("click", function () {
    bypassOpen = !bypassOpen;
    render();
  });

  document.querySelectorAll(".room").forEach(function (room) {
    room.addEventListener("click", function () {
      var id = room.getAttribute("data-room");
      rooms[id] = !rooms[id];
      render();
    });
  });

  render();
})();
